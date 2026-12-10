import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface FrigateConfig {
  mqtt: { enabled: boolean };
  detectors: Record<string, { type: string; model?: { path?: string } }>;
  cameras: Record<string, unknown>;
  database: { path: string };
  ui: { timezone: string };
}

interface Stats {
  service: { uptime: number };
  detectors: Record<string, { pid?: number }>;
}

interface DatabaseState {
  path: string;
  integrity: string;
  userVersion: number;
  tables: string[];
}

interface TestState {
  version: string;
  database: DatabaseState;
}

const appName = 'Frigate TensorRT JP6';
const runtimeProbe = `
import importlib.util
spec = importlib.util.find_spec('tensorrt')
assert spec is not None, 'TensorRT Python package is missing'
print('TensorRT Python package available:', spec.origin)
`;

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

function request(path: string, method = 'GET', body?: unknown): string {
  return exec(['python3', '-c', `
import sys
import urllib.request
payload = sys.argv[3].encode() if sys.argv[3] else None
request = urllib.request.Request(
    'http://127.0.0.1:5000' + sys.argv[1],
    data=payload,
    method=sys.argv[2],
    headers={'Content-Type': 'application/json'} if payload else {},
)
with urllib.request.urlopen(request, timeout=30) as response:
    sys.stdout.buffer.write(response.read())
`, path, method, body === undefined ? '' : JSON.stringify(body)], true);
}

function api<T>(path: string, method = 'GET', body?: unknown): T {
  return JSON.parse(request(`/api${path}`, method, body)) as T;
}

function inspectDatabase(path: string): DatabaseState {
  const result = exec(['python3', '-c', `
import json
import sqlite3
import sys
connection = sqlite3.connect(f'file:{sys.argv[1]}?mode=ro', uri=True)
integrity = connection.execute('PRAGMA integrity_check').fetchone()[0]
user_version = connection.execute('PRAGMA user_version').fetchone()[0]
tables = [row[0] for row in connection.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")]
connection.close()
print(json.dumps({'path': sys.argv[1], 'integrity': integrity, 'userVersion': user_version, 'tables': tables}))
`, path], true);
  return JSON.parse(result) as DatabaseState;
}

exec(['python3', '-c', runtimeProbe]);
assert.strictEqual(request('/api/'), 'Frigate is running. Alive and healthy!');
const version = request('/api/version');
assert.match(version, /^0\.18\.4/, 'Unexpected Frigate version');
assert.match(request('/'), /<html[\s>]/i, 'Frigate web UI was not rendered');

const config = api<FrigateConfig>('/config');
assert.strictEqual(config.mqtt.enabled, false, 'Offline test must not require MQTT');
assert.deepStrictEqual(config.cameras, {}, 'Offline test must not start camera streams');
assert.strictEqual(config.detectors.cpu?.type, 'cpu', 'Frigate is not using the CPU detector');
assert.strictEqual(config.detectors.cpu.model?.path, '/cpu_model.tflite');
const stats = api<Stats>('/stats');
assert(stats.service.uptime >= 0, 'Frigate stats contain an invalid uptime');
assert((stats.detectors.cpu?.pid ?? 0) > 0, 'CPU detector process is not running');
assert.match(request('/api/metrics'), /frigate_/i, 'Frigate metrics endpoint is empty');

const stateFile = `${stateDir}/state.json`;
let previous: TestState | undefined;
if (phase === 'initial') {
  assert.strictEqual(config.ui.timezone, 'Europe/London');
  const update = api<{ success: boolean }>('/config/set', 'PUT', {
    config_data: { ui: { timezone: 'Etc/UTC' } },
    requires_restart: 1,
  });
  assert.strictEqual(update.success, true, 'Frigate did not save the test UI setting');
  assert.match(exec(['cat', '/config/frigate.yml'], true), /timezone: Etc\/UTC/);
} else {
  previous = JSON.parse(fs.readFileSync(stateFile, 'utf8')) as TestState;
  assert.strictEqual(previous.version, version, 'Frigate version changed after restart');
  assert.strictEqual(config.ui.timezone, 'Etc/UTC', 'UI setting did not survive restart');
}

const database = inspectDatabase(config.database.path);
assert.strictEqual(database.integrity, 'ok', 'Frigate SQLite database is corrupt');
for (const table of ['event', 'timeline']) {
  assert(database.tables.includes(table), `Frigate database table is missing: ${table}`);
}
if (phase === 'initial') {
  const state: TestState = { version, database };
  fs.writeFileSync(stateFile, `${JSON.stringify(state, null, 2)}\n`);
} else {
  assert(previous, 'Missing initial test state');
  assert.strictEqual(database.path, previous?.database.path, 'Database path changed after restart');
  assert.strictEqual(database.userVersion, previous?.database.userVersion, 'Database schema version changed after restart');
  assert.deepStrictEqual(database.tables, previous?.database.tables, 'Database schema changed after restart');
}

console.log(`${appName} ${phase} checks passed (CPU detector only; accelerator inference not tested)`);
