import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface ApiOptions {
  method?: string;
  body?: unknown;
}

interface SystemStatus {
  myID: string;
  tilde: string;
}

interface FolderConfig {
  id: string;
  label: string;
  path: string;
  devices: Array<{ deviceID: string }>;
}

interface TestState {
  deviceId: string;
  identitySha256: string;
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
const stateFile = `${stateDir}/state.json`;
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

const health = JSON.parse(exec(['curl', '-fsS', 'http://127.0.0.1:8384/rest/noauth/health'], true)) as { status: string };
assert.strictEqual(health.status, 'OK');
exec(['test', '-s', '/config/config.xml']);
exec(['test', '-s', '/config/cert.pem']);
exec(['test', '-s', '/config/key.pem']);
const apiKey = exec(['sh', '-c', "sed -n 's:.*<apikey>\\(.*\\)</apikey>.*:\\1:p' /config/config.xml"], true);
assert(apiKey, 'Syncthing API key is missing');

function rest<T>(path: string, { method = 'GET', body }: ApiOptions = {}): T {
  const args = ['curl', '-fsS', '-X', method, '-H', `X-API-Key: ${apiKey}`];
  if (body !== undefined) args.push('-H', 'Content-Type: application/json', '-d', JSON.stringify(body));
  args.push(`http://127.0.0.1:8384${path}`);
  const output = exec(args, true);
  return (output ? JSON.parse(output) : {}) as T;
}

const status = rest<SystemStatus>('/rest/system/status');
assert.match(status.myID, /^[A-Z2-7]{7}(?:-[A-Z2-7]{7}){7}$/, 'Invalid Syncthing device ID');
assert.strictEqual(status.tilde, '/config');
const identitySha256 = exec(['sh', '-c', 'cat /config/cert.pem /config/key.pem | sha256sum'], true).split(/\s+/)[0];

if (phase === 'initial') {
  rest<Record<string, never>>('/rest/config/folders', {
    method: 'POST',
    body: { id: 'ci-persistence', label: 'CI Persistence', path: '/data/ci-persistence', type: 'sendreceive' },
  });
  exec(['sh', '-c', 'for attempt in $(seq 1 30); do test -e /data/ci-persistence/.stfolder && break; sleep 1; done; test -e /data/ci-persistence/.stfolder']);
  exec(['sh', '-c', 'printf persistence-ok > /data/ci-persistence/marker.txt']);
  fs.writeFileSync(stateFile, `${JSON.stringify({ deviceId: status.myID, identitySha256 } satisfies TestState)}\n`);
} else {
  const state = JSON.parse(fs.readFileSync(stateFile, 'utf8')) as TestState;
  assert.strictEqual(status.myID, state.deviceId, 'Syncthing device ID changed after restart');
  assert.strictEqual(identitySha256, state.identitySha256, 'Syncthing device certificate changed after restart');
}

const folder = rest<FolderConfig>('/rest/config/folders/ci-persistence');
assert.strictEqual(folder.id, 'ci-persistence');
assert.strictEqual(folder.label, 'CI Persistence');
assert.strictEqual(folder.path, '/data/ci-persistence');
assert(folder.devices.some((device) => device.deviceID === status.myID), 'Folder is not assigned to the local device');
assert.strictEqual(exec(['cat', '/data/ci-persistence/marker.txt'], true), 'persistence-ok', 'Folder content did not persist');
exec(['test', '-e', '/data/ci-persistence/.stfolder']);
const databaseStatus = rest<{ state: string; error: string }>('/rest/db/status?folder=ci-persistence');
assert.notStrictEqual(databaseStatus.state, 'error', databaseStatus.error);
exec(['grep', '-q', 'id="ci-persistence"', '/config/config.xml']);
assert(exec(['syncthing', 'cli', '--home=/config', 'config', 'folders', 'list'], true).split('\n').includes('ci-persistence'));

console.log(`Syncthing ${phase} checks passed`);
