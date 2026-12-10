import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface AuthResponse {
  accessToken: string;
}

interface Library {
  id: number;
  name: string;
}

interface ApiOptions {
  method?: string;
  body?: unknown;
  token?: string;
  setupToken?: string;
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

function api<T>(path: string, { method = 'GET', body, token, setupToken }: ApiOptions = {}): T {
  const args = ['curl', '-fsS', '-X', method];
  if (token) args.push('-H', `Authorization: Bearer ${token}`);
  if (setupToken) args.push('-H', `X-Setup-Token: ${setupToken}`);
  if (body !== undefined) args.push('-H', 'Content-Type: application/json', '--data-binary', JSON.stringify(body));
  args.push(`http://127.0.0.1:3000/api/v1${path}`);
  return JSON.parse(exec(args, true)) as T;
}

const health = api<{ status: string; info: { database: { status: string } } }>('/health');
assert.strictEqual(health.status, 'ok');
assert.strictEqual(health.info.database.status, 'up');
const ingressHealth = JSON.parse(exec(['curl', '-kfsS', 'https://127.0.0.1:8080/api/v1/health'], true)) as { status: string };
assert.strictEqual(ingressHealth.status, 'ok');
exec(['pg_isready', '-h', '/var/run/postgresql', '-U', 'bookorbit']);
assert.strictEqual(
  exec(['psql', '-h', '/var/run/postgresql', '-U', 'bookorbit', '-d', 'bookorbit', '-tAc', "SELECT vector_dims(ARRAY[1,2,3]::vector)"], true),
  '3',
  'Bundled pgvector is not operational',
);
assert.strictEqual(
  exec(['psql', '-h', '/var/run/postgresql', '-U', 'bookorbit', '-d', 'bookorbit', '-tAc', "SELECT extversion FROM pg_extension WHERE extname = 'vector'"], true),
  '1.0.0',
  'The pgvector extension was not updated to 1.0.0',
);

const username = 'ci-admin';
const password = 'Ci-test-password-123';
const auth = phase === 'initial'
  ? api<AuthResponse>('/auth/setup', {
      method: 'POST',
      setupToken: 'bookorbit',
      body: { username, name: 'CI Admin', email: 'ci@example.invalid', password },
    })
  : api<AuthResponse>('/auth/login', { method: 'POST', body: { username, password } });
assert(auth.accessToken, 'BookOrbit did not return an access token');
const me = api<{ username: string; isSuperuser: boolean }>('/auth/me', { token: auth.accessToken });
assert.strictEqual(me.username, username);
assert.strictEqual(me.isSuperuser, true);

const libraryFile = `${stateDir}/library-id`;
if (phase === 'initial') {
  const library = api<Library>('/libraries', {
    method: 'POST',
    token: auth.accessToken,
    body: { name: 'CI persistence', icon: '📚', folders: ['/media/bookorbit/books'], watch: false },
  });
  assert(Number.isInteger(library.id), 'BookOrbit did not create a library');
  fs.writeFileSync(libraryFile, `${library.id}\n`);
}

const libraryId = fs.readFileSync(libraryFile, 'utf8').trim();
assert(/^\d+$/.test(libraryId), 'Invalid saved library ID');
const library = api<Library>(`/libraries/${libraryId}`, { token: auth.accessToken });
assert.strictEqual(library.name, 'CI persistence', 'Library did not persist');
assert.strictEqual(
  exec(['psql', '-h', '/var/run/postgresql', '-U', 'bookorbit', '-d', 'bookorbit', '-tAc', `SELECT name FROM libraries WHERE id = ${libraryId}`], true),
  'CI persistence',
  'Library row is missing from PostgreSQL',
);

console.log(`BookOrbit ${phase} checks passed`);
