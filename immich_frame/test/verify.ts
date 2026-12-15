import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';

type Phase = 'initial' | 'restart';

interface ExecOptions {
  capture?: boolean;
  target?: string;
}

interface ApiOptions {
  method?: string;
  body?: unknown;
  admin?: boolean;
  key?: boolean;
}

interface ClientConfig {
  interval: number;
  layout: string;
  language: string;
  [key: string]: unknown;
}

interface RawSettings {
  General: { interval: number; [key: string]: unknown };
  Accounts: unknown[];
}

interface ImmichUser {
  id: string;
  email: string;
  isAdmin: boolean;
}

interface SystemConfig {
  machineLearning: { enabled: boolean; [key: string]: unknown };
  [key: string]: unknown;
}

interface Asset {
  id: string;
  originalFileName?: string;
}

interface PersistedState {
  assetId: string;
  interval: number;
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
process.env.BUILD_ARCH = service.endsWith('-aarch64') ? 'aarch64' : 'amd64';
const stateDir = requiredEnv('TEST_STATE_DIR');
fs.mkdirSync(stateDir, { recursive: true });
const immichApiKey = 'hkQkAy8A1RV8jt9bfZUMdVRHyyYC0NnlzyFwamH4kPo';

function compose(args: string[], capture = false): string {
  const result = spawnSync('docker', ['compose', '-f', composeFile, ...args], {
    encoding: 'utf8',
    stdio: capture ? ['ignore', 'pipe', 'inherit'] : 'inherit',
  });
  if (result.error) throw result.error;
  assert.strictEqual(result.status, 0, `docker compose ${args.join(' ')} failed`);
  return capture ? String(result.stdout).trim() : '';
}

function exec(args: string[], { capture = false, target = service }: ExecOptions = {}): string {
  return compose(['exec', '-T', target, ...args], capture);
}

function composeFor(file: string, args: string[], capture = false): string {
  const result = spawnSync('docker', ['compose', '-f', file, ...args], {
    encoding: 'utf8',
    stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
  });
  if (result.error) throw result.error;
  assert.strictEqual(result.status, 0, `docker compose -f ${file} ${args.join(' ')} failed`);
  return capture ? `${String(result.stdout)}${String(result.stderr)}`.trim() : '';
}

function execFor(file: string, args: string[], { capture = false, target = service }: ExecOptions = {}): string {
  return composeFor(file, ['exec', '-T', target, ...args], capture);
}

function startMode(file: string): void {
  const profile = process.env.BUILD_ARCH ?? 'amd64';
  composeFor(file, ['--profile', profile, 'build', 'seed']);
  composeFor(file, ['--profile', profile, 'up', '-d', '--no-build', '--wait', '--wait-timeout', '240']);
}

async function verifyGeneratedPassword(): Promise<void> {
  const file = fileURLToPath(new URL('docker-compose.generation.yml', import.meta.url));
  try {
    startMode(file);
    const readPassword = () => execFor(file, ['cat', '/data/immichframe_admin_password'], { capture: true });
    const generatedPassword = readPassword();
    assert.match(generatedPassword, /^[0-9a-f]{48}$/, 'The generated admin password was not persisted');
    assert.strictEqual((JSON.parse(execFor(file, ['curl', '-fsS', 'http://127.0.0.1:80/api/Admin/Status'], { capture: true })) as { state: string }).state, 'login');
    assert(composeFor(file, ['--profile', process.env.BUILD_ARCH ?? 'amd64', 'logs'], true).includes(generatedPassword), 'The generated admin password was not printed in the boot logs');

    composeFor(file, ['--profile', process.env.BUILD_ARCH ?? 'amd64', 'restart']);
    startMode(file);
    assert.strictEqual(readPassword(), generatedPassword, 'The generated admin password changed after restart');
    assert.strictEqual((JSON.parse(execFor(file, ['curl', '-fsS', 'http://127.0.0.1:80/api/Admin/Status'], { capture: true })) as { state: string }).state, 'login');
    assert(composeFor(file, ['--profile', process.env.BUILD_ARCH ?? 'amd64', 'logs'], true).includes(generatedPassword), 'The generated admin password was not printed in the restart logs');

    composeFor(file, [
      'run', '--rm', '--no-deps', 'seed', '/bin/sh', '-c',
      'cp /fixtures/immich-frame-options.json /frame-data/options.json',
    ]);
    composeFor(file, ['--profile', process.env.BUILD_ARCH ?? 'amd64', 'restart']);
    startMode(file);
    execFor(file, ['test', '!', '-e', '/data/immichframe_admin_password']);
    const settings = JSON.parse(execFor(file, [
      'curl', '-fsS', '-H', 'Authorization: Bearer ci-admin-password', 'http://127.0.0.1:80/api/Admin/Settings',
    ], { capture: true })) as RawSettings;
    assert.strictEqual(settings.Accounts.length, 1, 'The configured admin password did not override the generated password');
  } finally {
    composeFor(file, ['--profile', process.env.BUILD_ARCH ?? 'amd64', 'down', '-v']);
  }
}

async function verifyFileMode(): Promise<void> {
  const file = fileURLToPath(new URL('docker-compose.file.yml', import.meta.url));
  try {
    startMode(file);
    assert.strictEqual((JSON.parse(execFor(file, ['curl', '-fsS', 'http://127.0.0.1:80/api/Admin/Status'], { capture: true })) as { state: string }).state, 'file');
    execFor(file, ['test', '!', '-f', '/app/config/immichframe.db']);
    const original = JSON.parse(execFor(file, ['curl', '-fsS', 'http://127.0.0.1:80/api/Config'], { capture: true })) as ClientConfig;
    assert.strictEqual(original.interval, 45);

    composeFor(file, [
      'run', '--rm', '--no-deps', 'seed', '/bin/sh', '-c',
      'sed -i \'s/"Interval": 45/"Interval": 47/\' /frame-data/options.json',
    ]);
    composeFor(file, ['--profile', process.env.BUILD_ARCH ?? 'amd64', 'restart']);
    startMode(file);
    const updated = JSON.parse(execFor(file, ['curl', '-fsS', 'http://127.0.0.1:80/api/Config'], { capture: true })) as ClientConfig;
    assert.strictEqual(updated.interval, 47, 'File-mode options did not apply after restart');
    assert.strictEqual(execFor(file, ['jq', '-r', '.General.Interval', '/app/config/Settings.json'], { capture: true }), '47');
    execFor(file, ['test', '!', '-f', '/app/config/immichframe.db']);
  } finally {
    composeFor(file, ['--profile', process.env.BUILD_ARCH ?? 'amd64', 'down', '-v']);
  }
}

function frameApi<T>(path: string, { method = 'GET', body, admin = false }: ApiOptions = {}): T {
  const args = ['curl', '-fsS', '-X', method];
  if (admin) args.push('-H', 'Authorization: Bearer ci-admin-password');
  if (body !== undefined) args.push('-H', 'Content-Type: application/json', '-d', JSON.stringify(body));
  args.push(`http://127.0.0.1:80${path}`);
  return JSON.parse(exec(args, { capture: true })) as T;
}

function immichApi<T>(path: string, { method = 'GET', body, key = true }: ApiOptions = {}): T {
  const args = ['curl', '-fsS', '-X', method];
  if (key) args.push('-H', `x-api-key: ${immichApiKey}`);
  if (body !== undefined) args.push('-H', 'Content-Type: application/json', '-d', JSON.stringify(body));
  args.push(`http://127.0.0.1:2283${path}`);
  return JSON.parse(exec(args, { capture: true, target: 'immich' })) as T;
}

const runtimes = exec(['dotnet', '--list-runtimes'], { capture: true });
assert(runtimes.includes('Microsoft.NETCore.App'));
assert(runtimes.includes('Microsoft.AspNetCore.App'));
exec(['test', '-s', '/app/ImmichFrame.Core.dll']);
exec(['test', '-s', '/app/ImmichFrame.WebApi.dll']);
assert(!exec(['ldd', '/app/libe_sqlite3.so'], { capture: true }).includes('not found'));
exec(['test', '-s', '/app/config/immichframe.db']);
exec(['bash', '-c', 'pid="$(pgrep -x dotnet)"; tr "\\0" "\\n" < "/proc/${pid}/environ" | grep -Fxq "IMMICHFRAME_ADMIN_PASSWORD=ci-admin-password" && tr "\\0" "\\n" < "/proc/${pid}/environ" | grep -Fxq "IMMICHFRAME_CONFIG_SOURCE=database" && tr "\\0" "\\n" < "/proc/${pid}/environ" | grep -Fxq "TEST_IMMICH_FRAME_ENV=ci-env-value"']);
const settingsKeys = JSON.parse(exec(['jq', '-c', 'keys', '/app/config/Settings.json'], { capture: true })) as string[];
for (const key of ['IMMICHFRAME_ADMIN_PASSWORD', 'IMMICHFRAME_CONFIG_SOURCE', 'env_vars', 'ssl', 'certfile', 'keyfile']) {
  assert(!settingsKeys.includes(key), `${key} leaked into ImmichFrame's Settings.json`);
}
exec(['nginx', '-t']);
assert.strictEqual(exec(['curl', '-fsS', 'http://127.0.0.1:80/api/Config/Version'], { capture: true }), '1.0.40.0');
assert.strictEqual(frameApi<{ state: string }>('/api/Admin/Status').state, 'login');

const originalConfig = frameApi<ClientConfig>('/api/Config');
assert.strictEqual(originalConfig.layout, 'splitview');
assert.strictEqual(originalConfig.language, 'en');
assert(!JSON.stringify(originalConfig).includes(immichApiKey), 'The Immich API key leaked into client configuration');
assert.strictEqual(
  exec(['jq', '-r', '.General.Interval', '/app/config/Settings.json'], { capture: true }),
  '45',
);
const nginxConfig = JSON.parse(exec(['curl', '-fsS', 'http://127.0.0.1:8080/api/Config'], { capture: true })) as ClientConfig;
assert.deepStrictEqual(nginxConfig, originalConfig);

const stateFile = `${stateDir}/frame.json`;
if (phase === 'initial') {
  const user = immichApi<ImmichUser>('/api/auth/admin-sign-up', {
    method: 'POST',
    key: false,
    body: { email: 'frame-ci@example.com', password: 'frame-ci-password', name: 'Frame CI' },
  });
  assert(user.id && user.isAdmin, 'Immich admin setup failed');
  const keyHash = createHash('sha256').update(immichApiKey).digest('hex');
  exec([
    'psql', '-h', '/var/run/postgresql', '-U', 'immich', '-d', 'immich', '-v', 'ON_ERROR_STOP=1',
    '-c', `INSERT INTO api_key (name, key, "userId", permissions) SELECT 'immich-frame-ci', decode('${keyHash}', 'hex'), '${user.id}', ARRAY['all']`,
  ], { target: 'immich' });
  assert.strictEqual(immichApi<{ name: string }>('/api/api-keys/me').name, 'immich-frame-ci');

  // Disable model jobs before upload so the integration test never downloads ML models.
  const systemConfig = immichApi<SystemConfig>('/api/system-config');
  systemConfig.machineLearning.enabled = false;
  const updatedConfig = immichApi<SystemConfig>('/api/system-config', { method: 'PUT', body: systemConfig });
  assert.strictEqual(updatedConfig.machineLearning.enabled, false);

  compose(['cp', fileURLToPath(new URL('../icon.png', import.meta.url)), 'immich:/tmp/immich-frame-ci.png']);
  const upload = JSON.parse(exec([
    'curl', '-fsS', '-H', `x-api-key: ${immichApiKey}`,
    '-F', 'deviceId=immich-frame-ci',
    '-F', 'deviceAssetId=immich-frame-ci-image',
    '-F', 'fileCreatedAt=2026-01-02T03:04:05.000Z',
    '-F', 'fileModifiedAt=2026-01-02T03:04:05.000Z',
    '-F', 'isFavorite=false',
    '-F', 'assetData=@/tmp/immich-frame-ci.png;type=image/png',
    'http://127.0.0.1:2283/api/assets',
  ], { capture: true, target: 'immich' })) as { id: string; status: string };
  assert(upload.id, 'Immich did not return an asset ID');

  assert.strictEqual(originalConfig.interval, 45);
  const settings = frameApi<RawSettings>('/api/Admin/Settings', { admin: true });
  settings.General.interval = 46;
  const update = frameApi<{ warnings: string[] }>('/api/Admin/Settings', {
    method: 'PUT',
    admin: true,
    body: settings,
  });
  assert.deepStrictEqual(update.warnings, [], 'Immich account validation failed');
  const state: PersistedState = { assetId: upload.id, interval: 46 };
  fs.writeFileSync(stateFile, `${JSON.stringify(state, null, 2)}\n`);
}

const state = JSON.parse(fs.readFileSync(stateFile, 'utf8')) as PersistedState;
assert(state.assetId, 'Missing Immich asset from initial phase');
assert.strictEqual(immichApi<{ name: string }>('/api/api-keys/me').name, 'immich-frame-ci');
assert.strictEqual(immichApi<SystemConfig>('/api/system-config').machineLearning.enabled, false);
assert.strictEqual(immichApi<Asset>(`/api/assets/${state.assetId}`).id, state.assetId);

const currentConfig = frameApi<ClientConfig>('/api/Config');
assert.strictEqual(currentConfig.interval, state.interval, 'ImmichFrame database setting did not survive restart');
const rawSettings = frameApi<RawSettings>('/api/Admin/Settings', { admin: true });
assert.strictEqual(rawSettings.General.interval, state.interval);
assert.strictEqual(rawSettings.Accounts.length, 1);

let assets: Asset[] = [];
for (let attempt = 0; attempt < 30; attempt++) {
  assets = frameApi<Asset[]>('/api/Asset');
  if (assets.some((asset) => asset.id === state.assetId)) break;
  await sleep(1000);
}
assert(assets.some((asset) => asset.id === state.assetId), 'ImmichFrame did not retrieve the uploaded Immich asset');
const assetInfo = frameApi<Asset>(`/api/Asset/${state.assetId}/AssetInfo`);
assert.strictEqual(assetInfo.id, state.assetId);
assert.strictEqual(assetInfo.originalFileName, 'immich-frame-ci.png');

if (phase === 'initial') {
  await verifyGeneratedPassword();
  await verifyFileMode();
}

console.log(`Immich Frame ${phase} checks passed`);
