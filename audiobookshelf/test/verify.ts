import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface ApiOptions {
  method?: string;
  token?: string;
  body?: unknown;
}

interface TestState {
  libraryId: string;
  userId: string;
  certificateHash: string;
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

function apiRaw(path: string, { method = 'GET', token, body }: ApiOptions = {}): string {
  const args = ['curl', '-kfsS', '-X', method];
  if (token) args.push('-H', `Authorization: Bearer ${token}`);
  if (body !== undefined) args.push('-H', 'Content-Type: application/json', '-d', JSON.stringify(body));
  args.push(`https://127.0.0.1:8080${path}`);
  return exec(args, true);
}

function api<T>(path: string, options: ApiOptions = {}): T {
  return JSON.parse(apiRaw(path, options)) as T;
}

exec(['nginx', '-t']);
exec(['pgrep', '-f', 'node index.js']);
assert(/ffmpeg version/.test(exec(['ffmpeg', '-version'], true)));
assert(/ffprobe version/.test(exec(['ffprobe', '-version'], true)));
const appInfo = fs.readFileSync(new URL('../app_info.yaml', import.meta.url), 'utf8');
const expectedVersion = /^  current_version:\s*(\S+)\s*$/m.exec(appInfo)?.[1];
assert(expectedVersion, 'Audiobookshelf source.current_version is missing from app_info.yaml');

const status = api<{ app: string; serverVersion: string; isInit: boolean }>('/status');
assert.strictEqual(status.app, 'audiobookshelf');
assert.strictEqual(status.serverVersion, expectedVersion);
assert.deepStrictEqual(
  JSON.parse(exec(['curl', '-fsS', 'http://127.0.0.1/ping'], true)),
  { success: true },
  'Direct Audiobookshelf service is unreachable',
);

const stateFile = `${stateDir}/state.json`;
let state: TestState;
if (phase === 'initial') {
  assert.strictEqual(status.isInit, false, 'Test requires a fresh Audiobookshelf instance');
  assert.strictEqual(apiRaw('/init', {
    method: 'POST',
    body: { newRoot: { username: 'hassio-ci', password: 'Hassio-ABS-CI-2026!' } },
  }), 'OK');
  const login = api<{ user: { id: string; accessToken: string } }>('/login', {
    method: 'POST',
    body: { username: 'hassio-ci', password: 'Hassio-ABS-CI-2026!' },
  });
  const library = api<{ id: string }>('/api/libraries', {
    method: 'POST',
    token: login.user.accessToken,
    body: { name: 'Hassio CI', mediaType: 'book', folders: [{ path: '/media/hassio-ci' }] },
  });
  state = {
    libraryId: library.id,
    userId: login.user.id,
    certificateHash: exec(['sha256sum', '/data/ssl/fullchain.pem'], true).split(/\s+/)[0],
  };
  fs.writeFileSync(stateFile, JSON.stringify(state));
} else {
  state = JSON.parse(fs.readFileSync(stateFile, 'utf8')) as TestState;
  assert.strictEqual(status.isInit, true, 'Audiobookshelf initialization did not persist');
  assert.strictEqual(
    exec(['sha256sum', '/data/ssl/fullchain.pem'], true).split(/\s+/)[0],
    state.certificateHash,
    'TLS certificate changed after restart',
  );
}

const login = api<{ user: { id: string; username: string; accessToken: string } }>('/login', {
  method: 'POST',
  body: { username: 'hassio-ci', password: 'Hassio-ABS-CI-2026!' },
});
assert.strictEqual(login.user.id, state.userId, 'Admin account did not persist');
assert.strictEqual(login.user.username, 'hassio-ci');
assert(login.user.accessToken, 'Audiobookshelf login did not return a token');
const library = api<{
  id: string;
  name: string;
  mediaType: string;
  folders: Array<{ fullPath: string }>;
}>(`/api/libraries/${state.libraryId}`, { token: login.user.accessToken });
assert.strictEqual(library.id, state.libraryId);
assert.strictEqual(library.name, 'Hassio CI');
assert.strictEqual(library.mediaType, 'book');
assert(library.folders.some((folder) => folder.fullPath === '/media/hassio-ci'), 'Library folder did not persist');
const items = api<{ total: number; results: unknown[] }>(`/api/libraries/${state.libraryId}/items`, {
  token: login.user.accessToken,
});
assert.strictEqual(items.total, 0, 'Unexpected media in the empty test library');
assert.deepStrictEqual(items.results, []);

console.log(`Audiobookshelf ${phase} checks passed`);
