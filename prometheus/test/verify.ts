import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

type Phase = 'initial' | 'restart';

interface ApiEnvelope<T> {
  status: string;
  data: T;
}

interface QuerySample {
  metric: Record<string, string>;
  value: [number, string];
}

interface QueryData {
  resultType: string;
  result: QuerySample[];
}

interface PersistedState {
  snapshot: string;
  processStart: QuerySample;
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

function api<T>(path: string, post = false): T {
  const args = ['wget', '-q', '-O', '-'];
  if (post) args.push('--post-data=');
  args.push(`http://127.0.0.1:9090${path}`);
  const response = JSON.parse(exec(args, true)) as ApiEnvelope<T>;
  assert.strictEqual(response.status, 'success', `Prometheus API failed: ${path}`);
  return response.data;
}

function query(expression: string, time?: number): QueryData {
  const timestamp = time === undefined ? '' : `&time=${encodeURIComponent(time)}`;
  return api<QueryData>(`/api/v1/query?query=${encodeURIComponent(expression)}${timestamp}`);
}

function oneSample(data: QueryData): QuerySample {
  assert.strictEqual(data.resultType, 'vector');
  assert.strictEqual(data.result.length, 1, `Expected one sample, got ${JSON.stringify(data)}`);
  return data.result[0];
}

const appInfo = fs.readFileSync(new URL('../app_info.yaml', import.meta.url), 'utf8');
const expectedVersion = /^  current_version:\s*v?(\S+)\s*$/m.exec(appInfo)?.[1];
assert(expectedVersion, 'Prometheus source.current_version is missing from app_info.yaml');

assert(exec(['prometheus', '--version'], true).includes(`version ${expectedVersion}`));
assert(exec(['promtool', '--version'], true).includes(`version ${expectedVersion}`));
exec(['promtool', 'check', 'config', '/etc/prometheus/prometheus.yml']);
assert(exec(['wget', '-q', '-O', '-', 'http://127.0.0.1:9090/-/ready'], true).includes('Prometheus Server is Ready'));
const build = api<{ version: string }>('/api/v1/status/buildinfo');
assert.strictEqual(build.version, expectedVersion);
const runtimeConfig = api<{ yaml: string }>('/api/v1/status/config');
assert(runtimeConfig.yaml.includes('job_name: prometheus'));
assert(runtimeConfig.yaml.includes('scrape_interval: 1s'));

let up: QuerySample | undefined;
for (let attempt = 0; attempt < 30; attempt++) {
  const result = query('up{job="prometheus"}').result;
  if (result[0]?.value[1] === '1') {
    up = result[0];
    break;
  }
  await sleep(1000);
}
assert(up, 'Prometheus did not scrape its own metrics endpoint');

let processStart = oneSample(query('process_start_time_seconds{job="prometheus"}'));
const stateFile = `${stateDir}/prometheus.json`;
if (phase === 'initial') {
  const snapshot = api<{ name: string }>('/api/v1/admin/tsdb/snapshot', true);
  assert(snapshot.name, 'Prometheus did not return a snapshot name');
  const state: PersistedState = { snapshot: snapshot.name, processStart };
  fs.writeFileSync(stateFile, `${JSON.stringify(state, null, 2)}\n`);
}

const state = JSON.parse(fs.readFileSync(stateFile, 'utf8')) as PersistedState;
assert(state.snapshot, 'Missing snapshot from initial phase');
exec(['test', '-d', `/prometheus/snapshots/${state.snapshot}`]);
assert(
  exec(['find', `/prometheus/snapshots/${state.snapshot}`, '-name', 'meta.json', '-print', '-quit'], true),
  'Prometheus snapshot contains no TSDB block metadata',
);
assert(exec(['promtool', 'tsdb', 'list', `/prometheus/snapshots/${state.snapshot}`], true).includes('BLOCK ULID'));

if (phase === 'restart') {
  for (let attempt = 0; attempt < 30 && processStart.value[1] === state.processStart.value[1]; attempt++) {
    await sleep(1000);
    processStart = oneSample(query('process_start_time_seconds{job="prometheus"}'));
  }
  const historical = oneSample(query('process_start_time_seconds{job="prometheus"}', state.processStart.value[0]));
  assert.strictEqual(
    historical.value[1],
    state.processStart.value[1],
    'The pre-restart process start sample was not replayed from persistent TSDB storage',
  );
  assert.notStrictEqual(
    processStart.value[1],
    state.processStart.value[1],
    'Prometheus process did not actually restart',
  );
}

console.log(`Prometheus ${phase} checks passed`);
