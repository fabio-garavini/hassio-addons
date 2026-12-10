import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface ExecOptions {
  capture?: boolean;
  cwd?: string;
}

interface ApiOptions {
  method?: string;
  token?: string;
  body?: unknown;
}

interface Toggle {
  enabled: boolean;
}

interface SystemConfig {
  machineLearning: {
    enabled: boolean;
    clip: Toggle;
    duplicateDetection: Toggle;
    facialRecognition: Toggle;
    ocr: Toggle;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

interface AssetState {
  assetId: string;
  ownerId: string;
  originalPath: string;
  sha256: string;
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

function exec(args: string[], { capture = false, cwd }: ExecOptions = {}): string {
  const execArgs = ['exec', '-T'];
  if (cwd) execArgs.push('-w', cwd);
  execArgs.push(service, ...args);
  return compose(execArgs, capture);
}

function jsonExec<T>(args: string[]): T {
  return JSON.parse(exec(args, { capture: true })) as T;
}

const apiBase = 'https://127.0.0.1:8080/api';

function api<T>(path: string, { method = 'GET', token, body }: ApiOptions = {}): T {
  const args = ['curl', '-kfsS', '-X', method];
  if (token) args.push('-H', `Authorization: Bearer ${token}`);
  if (body !== undefined) args.push('-H', 'Content-Type: application/json', '-d', JSON.stringify(body));
  args.push(`${apiBase}${path}`);
  return jsonExec<T>(args);
}

function psql(command: string): string {
  return exec([
    'psql', '-h', '/var/run/postgresql', '-U', 'immich', '-d', 'immich', '-tAc', command,
  ], { capture: true });
}

function psqlJson<T>(command: string): T {
  return JSON.parse(psql(command)) as T;
}

function fileHash(file: string, algorithm: 'sha1' | 'sha256'): string {
  return exec([`${algorithm}sum`, file], { capture: true }).split(/\s+/)[0];
}

assert.deepStrictEqual(api<{ res: string }>('/server/ping'), { res: 'pong' });
assert.deepStrictEqual(
  jsonExec<{ res: string }>(['curl', '-fsS', 'http://127.0.0.1:2283/api/server/ping']),
  { res: 'pong' },
);
const version = api<{ major: number; minor: number; patch: number }>('/server/version');
assert(version.major > 0, 'Immich returned an invalid server version');
assert.strictEqual(exec(['immich', '--version'], { capture: true }), `${version.major}.${version.minor}.${version.patch}`);
const web = exec(['curl', '-kfsS', 'https://127.0.0.1:8080/'], { capture: true });
assert(/<html[\s>]/i.test(web), 'Immich web application was not rendered');
exec(['nginx', '-t']);
assert.strictEqual(exec(['cat', '/run/s6/container_environment/IMMICH_MEDIA_LOCATION'], { capture: true }), '/media/immich');
exec(['test', '-s', '/media/immich/library/.immich']);

exec(['pg_isready', '-h', '/var/run/postgresql', '-U', 'immich', '-d', 'immich']);
const extensions = psqlJson<string[]>('SELECT json_agg(extname ORDER BY extname) FROM pg_extension');
for (const extension of ['cube', 'earthdistance', 'pg_trgm', 'unaccent', 'uuid-ossp', 'vchord', 'vector']) {
  assert(extensions.includes(extension), `PostgreSQL extension ${extension} is missing`);
}
const preloads = psql('SHOW shared_preload_libraries').split(',').map((library) => library.trim());
assert(preloads.includes('vchord.so') && preloads.includes('vectors.so'), 'PostgreSQL vector libraries were not preloaded');
assert.strictEqual(psql("SELECT vector_dims('[1,2,3]'::vector)"), '3', 'pgvector is not operational');
assert.strictEqual(psql('SHOW data_checksums'), 'on', 'PostgreSQL data checksums are disabled');

assert.strictEqual(exec(['redis-cli', '-s', '/var/run/redis/redis.sock', 'PING'], { capture: true }), 'PONG');
const redisKey = 'hassio:ci:persistence';
if (phase === 'initial') {
  assert.strictEqual(exec(['redis-cli', '-s', '/var/run/redis/redis.sock', 'SET', redisKey, 'asset-persistent'], { capture: true }), 'OK');
  assert.strictEqual(exec(['redis-cli', '-s', '/var/run/redis/redis.sock', 'SAVE'], { capture: true }), 'OK');
}
assert.strictEqual(exec(['redis-cli', '-s', '/var/run/redis/redis.sock', 'GET', redisKey], { capture: true }), 'asset-persistent');

exec(['node', '-e', `
  const assert = require('node:assert/strict');
  const bcrypt = require('bcrypt');
  const sharp = require('sharp');
  for (const name of ['pg', 'ioredis']) require(name);
  const passwordHash = bcrypt.hashSync('hassio-ci', 4);
  assert(bcrypt.compareSync('hassio-ci', passwordHash));
  (async () => {
    const info = await sharp({
      create: { width: 16, height: 12, channels: 4, background: { r: 20, g: 120, b: 220, alpha: 1 } },
    }).png().toFile('/tmp/hassio-ci.png');
    assert.strictEqual(info.width, 16);
    assert.strictEqual(info.height, 12);
    console.log('Immich native modules loaded and Sharp encoded a PNG');
  })().catch((error) => { console.error(error); process.exit(1); });
`], { cwd: '/app/immich/server' });
assert(/ffmpeg version/.test(exec(['ffmpeg', '-hide_banner', '-version'], { capture: true })));
assert(/^vips-/.test(exec(['vips', '--version'], { capture: true })));

const features = api<{
  smartSearch: boolean;
  facialRecognition: boolean;
  duplicateDetection: boolean;
  ocr: boolean;
}>('/server/features');
if (phase === 'initial') {
  assert(features.smartSearch && features.facialRecognition && features.duplicateDetection && features.ocr,
    'Immich machine-learning features are not enabled by default');
}
assert.strictEqual(exec(['printenv', 'DEVICE'], { capture: true }), 'openvino');
assert.strictEqual(exec(['printenv', 'MACHINE_LEARNING_MODEL_ARENA'], { capture: true }), 'true');
assert.strictEqual(exec(['printenv', 'MACHINE_LEARNING_CACHE_FOLDER'], { capture: true }), '/data/cache');
assert.strictEqual(exec(['curl', '-fsS', 'http://127.0.0.1:3003/ping'], { capture: true }), 'pong');
assert.deepStrictEqual(
  jsonExec<{ message: string }>(['curl', '-fsS', 'http://127.0.0.1:3003/']),
  { message: 'Immich ML' },
);
exec(['python3', '-c', `import ctypes
import importlib.metadata as metadata
import cv2
import numpy
import onnxruntime as ort
import PIL
import tokenizers
from pathlib import Path
assert metadata.version('onnxruntime-openvino') == ort.__version__
providers = ort.get_available_providers()
assert 'CPUExecutionProvider' in providers
assert 'OpenVINOExecutionProvider' in providers, providers
capi = Path(ort.__file__).parent / 'capi'
assert (capi / 'libonnxruntime_providers_openvino.so').is_file()
openvino = capi / 'libopenvino_c.so'
assert openvino.is_file()
ctypes.CDLL(str(openvino))
devices = ort.capi._pybind_state.get_available_openvino_device_ids()
assert 'CPU' in devices, devices
print('OpenVINO CPU backend and bundled libraries loaded:', ort.__version__, devices)
`], { cwd: '/app/immich/machine-learning' });

let state: AssetState | undefined;
const stateFile = `${stateDir}/asset.json`;
let ownerId: string;
if (phase === 'initial') {
  const config = api<{ isInitialized: boolean }>('/server/config');
  assert.strictEqual(config.isInitialized, false, 'Test requires a fresh Immich instance');
  ownerId = api<{ id: string }>('/auth/admin-sign-up', {
    method: 'POST',
    body: { email: 'ci@immich.test', password: 'Hassio-Immich-CI-2026!', name: 'CI Admin' },
  }).id;
} else {
  state = JSON.parse(fs.readFileSync(stateFile, 'utf8')) as AssetState;
  ownerId = state.ownerId;
  assert.strictEqual(api<{ isInitialized: boolean }>('/server/config').isInitialized, true);
}

const login = api<{ accessToken: string; userId: string; isAdmin: boolean }>('/auth/login', {
  method: 'POST',
  body: { email: 'ci@immich.test', password: 'Hassio-Immich-CI-2026!' },
});
assert.strictEqual(login.userId, ownerId, 'Admin account did not persist');
assert.strictEqual(login.isAdmin, true);
const token = login.accessToken;
assert(token, 'Immich login did not return an access token');

const systemConfig = api<SystemConfig>('/system-config', { token });
assert.strictEqual(systemConfig.machineLearning.enabled, true);
if (phase === 'initial') {
  // Prevent asset jobs from downloading models; ML itself remains running and is checked above.
  systemConfig.machineLearning.clip.enabled = false;
  systemConfig.machineLearning.duplicateDetection.enabled = false;
  systemConfig.machineLearning.facialRecognition.enabled = false;
  systemConfig.machineLearning.ocr.enabled = false;
  api<SystemConfig>('/system-config', { method: 'PUT', token, body: systemConfig });
}
const savedConfig = api<SystemConfig>('/system-config', { token });
for (const job of ['clip', 'duplicateDetection', 'facialRecognition', 'ocr'] as const) {
  assert.strictEqual(savedConfig.machineLearning[job].enabled, false, `${job} job setting did not persist`);
}

if (phase === 'initial') {
  const upload = jsonExec<{ id: string; status: string }>([
    'curl', '-kfsS', '-X', 'POST', '-H', `Authorization: Bearer ${token}`,
    '-F', 'fileCreatedAt=2026-01-02T03:04:05.000Z',
    '-F', 'fileModifiedAt=2026-01-02T03:04:05.000Z',
    '-F', 'isFavorite=false',
    '-F', 'assetData=@/tmp/hassio-ci.png;type=image/png',
    `${apiBase}/assets`,
  ]);
  assert.strictEqual(upload.status, 'created');
  state = { assetId: upload.id, ownerId, originalPath: '', sha256: '' };
}
assert(state);
assert.match(state.assetId, /^[0-9a-f-]{36}$/, 'Invalid persisted asset ID');

const asset = api<{
  id: string;
  ownerId: string;
  originalPath: string;
  originalFileName: string;
  type: string;
  fileCreatedAt: string;
}>(`/assets/${state.assetId}`, { token });
assert.strictEqual(asset.id, state.assetId);
assert.strictEqual(asset.ownerId, state.ownerId);
assert.strictEqual(asset.originalFileName, 'hassio-ci.png');
assert.strictEqual(asset.type, 'IMAGE');
assert.strictEqual(asset.fileCreatedAt, '2026-01-02T03:04:05.000Z');
assert(asset.originalPath.startsWith('/media/immich/upload/'), 'Asset was not stored in the configured media volume');
const sha256 = fileHash(asset.originalPath, 'sha256');
if (phase === 'initial') {
  state.originalPath = asset.originalPath;
  state.sha256 = sha256;
  fs.writeFileSync(stateFile, `${JSON.stringify(state, null, 2)}\n`);
} else {
  assert.strictEqual(asset.originalPath, state.originalPath, 'Asset path changed after restart');
  assert.strictEqual(sha256, state.sha256, 'Asset contents changed after restart');
}

exec([
  'curl', '-kfsS', '-H', `Authorization: Bearer ${token}`,
  '-o', '/tmp/hassio-ci-download.png', `${apiBase}/assets/${state.assetId}/original`,
]);
assert.strictEqual(fileHash('/tmp/hassio-ci-download.png', 'sha256'), sha256, 'Downloaded asset differs from stored original');

const databaseAsset = psqlJson<{
  id: string;
  ownerId: string;
  originalPath: string;
  originalFileName: string;
  checksum: string;
}>(`SELECT json_build_object('id', id, 'ownerId', "ownerId", 'originalPath', "originalPath", 'originalFileName', "originalFileName", 'checksum', encode(checksum, 'hex')) FROM asset WHERE id = '${state.assetId}'`);
assert.strictEqual(databaseAsset.id, state.assetId);
assert.strictEqual(databaseAsset.ownerId, state.ownerId);
assert.strictEqual(databaseAsset.originalPath, state.originalPath);
assert.strictEqual(databaseAsset.originalFileName, 'hassio-ci.png');
assert.strictEqual(databaseAsset.checksum, fileHash(asset.originalPath, 'sha1'), 'Database checksum differs from the asset');

console.log(`Immich OpenVINO ${phase} checks passed (CPU backend only, GPU inference not required)`);
