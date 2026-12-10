import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface ApiOptions {
  method?: string;
  token?: string;
  body?: unknown;
}

const argument = process.argv[2];
assert(argument === 'initial' || argument === 'restart', 'Usage: npm run test -- initial|restart');
const phase: Phase = argument;

function requiredEnv(name: string): string {
  const value = process.env[name];
  assert(value, `${name} is required`);
  return value;
}

const composeFile = requiredEnv('APP_COMPOSE_FILE');
const service = requiredEnv('APP_SERVICE');
const stateDir = requiredEnv('TEST_STATE_DIR');
fs.mkdirSync(stateDir, { recursive: true });

function compose(args: string[], capture = false): string {
  const result = spawnSync('docker', ['compose', '-f', composeFile, ...args], {
    encoding: 'utf8',
    stdio: capture ? ['ignore', 'pipe', 'inherit'] : 'inherit',
  });
  if (result.error) throw result.error;
  assert.strictEqual(result.status, 0, `docker compose ${args.join(' ')} failed`);
  return capture ? String(result.stdout).trim() : '';
}

function exec(args: string[], capture = false): string {
  return compose(['exec', '-T', service, ...args], capture);
}

function api<T>(path: string, { method = 'GET', token, body }: ApiOptions = {}): T {
  const args = ['curl', '-kfsS', '-X', method];
  if (token) args.push('-H', `Authorization: Bearer ${token}`);
  if (body !== undefined) args.push('-H', 'Content-Type: application/json', '-d', JSON.stringify(body));
  args.push(`https://127.0.0.1:5230${path}`);
  return JSON.parse(exec(args, true)) as T;
}

interface InstanceProfile {
  version: string;
  needsSetup: boolean;
}

interface Login {
  accessToken: string;
  user: { name: string; username: string; role: string };
}

interface Memo {
  name: string;
  creator: string;
  content: string;
  visibility: string;
  state: string;
}

exec(['pg_isready', '-h', '127.0.0.1', '-U', 'memos']);
assert.strictEqual(exec(['psql', '-h', '127.0.0.1', '-U', 'memos', '-d', 'memos', '-tAc', 'SELECT 1'], true), '1');
exec(['nginx', '-t']);
exec(['test', '-s', '/etc/nginx/includes/logging.conf']);
assert.strictEqual(exec(['curl', '-fsS', 'http://127.0.0.1/healthz'], true), 'Service ready.');

let profile = api<InstanceProfile>('/api/instance/profile');
assert(profile.version, 'Memos version is missing');
if (phase === 'initial') {
  assert.strictEqual(profile.needsSetup, true, 'Fresh Memos instance should require setup');
  const user = api<{ name: string; username: string; role: string }>('/api/users', {
    method: 'POST',
    body: { username: 'ci-admin', password: 'ci-password', displayName: 'CI Admin' },
  });
  assert.strictEqual(user.name, 'users/ci-admin');
  assert.strictEqual(user.role, 'ADMIN', 'First Memos user was not made an administrator');
}

profile = api<InstanceProfile>('/api/instance/profile');
assert.strictEqual(profile.needsSetup, false);
const login = api<Login>('/api/auth/signin', {
  method: 'POST',
  body: { passwordCredentials: { username: 'ci-admin', password: 'ci-password' } },
});
assert(login.accessToken, 'Memos sign-in did not return an access token');
assert.strictEqual(login.user.name, 'users/ci-admin');

if (phase === 'initial') {
  const memo = api<Memo>('/api/memos?memoId=ci-persistence', {
    method: 'POST',
    token: login.accessToken,
    body: { content: 'CI durable memo', visibility: 'PRIVATE' },
  });
  assert.strictEqual(memo.name, 'memos/ci-persistence');
  assert.strictEqual(memo.creator, 'users/ci-admin');
}

const memo = api<Memo>('/api/memos/ci-persistence', { token: login.accessToken });
assert.strictEqual(memo.name, 'memos/ci-persistence');
assert.strictEqual(memo.content, 'CI durable memo');
assert.strictEqual(memo.visibility, 'PRIVATE');
assert.strictEqual(memo.state, 'NORMAL');
assert.strictEqual(
  exec(['psql', '-h', '127.0.0.1', '-U', 'memos', '-d', 'memos', '-tAc', "SELECT content FROM memo WHERE uid = 'ci-persistence'"], true),
  'CI durable memo',
  'PostgreSQL memo record did not persist',
);

console.log(`Memos ${phase} checks passed`);
