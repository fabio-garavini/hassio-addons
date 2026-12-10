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
  serverId: string;
  userId: string;
  libraryId: string;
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
  const authorization = 'MediaBrowser Client="Hassio CI", Device="OpenCode", DeviceId="hassio-ci", Version="1.0.0"'
    + (token ? `, Token="${token}"` : '');
  const args = ['curl', '-fsS', '-X', method, '-H', `Authorization: ${authorization}`];
  if (body !== undefined) args.push('-H', 'Content-Type: application/json', '-d', JSON.stringify(body));
  args.push(`http://127.0.0.1:8096${path}`);
  return exec(args, true);
}

function api<T>(path: string, options: ApiOptions = {}): T {
  return JSON.parse(apiRaw(path, options)) as T;
}

exec(['nginx', '-t']);
assert.match(exec(['s6-svstat', '/run/service/svc-jellyfin'], true), /^up \(pid /);
exec(['test', '-x', '/jellyfin/jellyfin']);
assert.match(exec(['/usr/lib/jellyfin-ffmpeg/ffmpeg', '-version'], true), /ffmpeg version/);
assert.strictEqual(exec(['curl', '-fsS', 'http://127.0.0.1:8096/health'], true), 'Healthy');
assert.strictEqual(exec(['curl', '-kfsS', 'https://127.0.0.1:8080/health'], true), 'Healthy');
exec(['test', '-s', '/config/config/system.xml']);
const publicInfo = api<{ Id: string; Version: string; StartupWizardCompleted: boolean }>('/System/Info/Public');
assert.match(publicInfo.Version, /^12\.4/);
assert(publicInfo.Id, 'Jellyfin did not return a server ID');
const proxiedInfo = JSON.parse(exec([
  'curl', '-kfsS', 'https://127.0.0.1:8080/System/Info/Public',
], true)) as { Id: string };
assert.strictEqual(proxiedInfo.Id, publicInfo.Id, 'NGINX and Jellyfin returned different servers');

const stateFile = `${stateDir}/state.json`;
const previousState = phase === 'restart' ? JSON.parse(fs.readFileSync(stateFile, 'utf8')) as TestState : undefined;
if (phase === 'initial') {
  assert.strictEqual(publicInfo.StartupWizardCompleted, false, 'Test requires a fresh Jellyfin instance');
  api<{ Name: string }>('/Startup/User');
  assert.strictEqual(apiRaw('/Startup/User', {
    method: 'POST',
    body: { Name: 'hassio-ci', Password: 'Hassio-Jellyfin-CI-2026!' },
  }), '');
  assert.strictEqual(apiRaw('/Startup/Complete', { method: 'POST' }), '');
} else {
  assert(previousState, 'Missing initial test state');
  assert.strictEqual(publicInfo.StartupWizardCompleted, true, 'Startup wizard completion did not persist');
  assert.strictEqual(publicInfo.Id, previousState.serverId, 'Jellyfin server ID changed after restart');
  assert.strictEqual(
    exec(['sha256sum', '/data/ssl/fullchain.pem'], true).split(/\s+/)[0],
    previousState.certificateHash,
    'TLS certificate changed after restart',
  );
}

const login = api<{
  AccessToken: string;
  User: { Id: string; Name: string; Policy: { IsAdministrator: boolean } };
}>('/Users/AuthenticateByName', {
  method: 'POST',
  body: { Username: 'hassio-ci', Pw: 'Hassio-Jellyfin-CI-2026!' },
});
assert(login.AccessToken, 'Jellyfin login did not return an access token');
assert.strictEqual(login.User.Name, 'hassio-ci');
assert.strictEqual(login.User.Policy.IsAdministrator, true);
if (previousState) assert.strictEqual(login.User.Id, previousState.userId, 'Admin account did not persist');
const token = login.AccessToken;
const me = api<{ Id: string; Name: string }>('/Users/Me', { token });
assert.strictEqual(me.Id, login.User.Id);

if (phase === 'initial') {
  exec(['mkdir', '-p', '/media/hassio-ci']);
  assert.strictEqual(apiRaw('/Library/VirtualFolders?name=Hassio%20CI&collectionType=homevideos&paths=%2Fmedia%2Fhassio-ci&refreshLibrary=false', {
    method: 'POST',
    token,
    body: {},
  }), '');
}
const folders = api<Array<{ ItemId: string; Name: string; Locations: string[] }>>('/Library/VirtualFolders', { token });
const library = folders.find((folder) => folder.Name === 'Hassio CI');
assert(library, 'Jellyfin media library did not persist');
assert(library.Locations.includes('/media/hassio-ci'), 'Jellyfin media path did not persist');
if (phase === 'initial') {
  const state: TestState = {
    serverId: publicInfo.Id,
    userId: login.User.Id,
    libraryId: library.ItemId,
    certificateHash: exec(['sha256sum', '/data/ssl/fullchain.pem'], true).split(/\s+/)[0],
  };
  fs.writeFileSync(stateFile, JSON.stringify(state));
} else {
  assert.strictEqual(library.ItemId, previousState?.libraryId, 'Media library ID changed after restart');
}
const media = api<{ Items: Array<{ Id: string; Name: string }>; TotalRecordCount: number }>('/Library/MediaFolders', { token });
assert(media.TotalRecordCount >= 1);
assert(media.Items.some((folder) => folder.Id === library.ItemId && folder.Name === 'Hassio CI'));

console.log(`Jellyfin ${phase} checks passed`);
