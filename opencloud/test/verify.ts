import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface Identity {
  id: string;
}

interface Drive {
  id: string;
  driveType: string;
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

function graph<T>(path: string): T {
  return JSON.parse(exec([
    'curl', '-kfsS', '-u', 'admin:changeme', '-H', 'Accept: application/json',
    `https://127.0.0.1:8080/graph/v1.0${path}`,
  ], true)) as T;
}

function dav(path: string, method = 'GET', body?: string): string {
  const args = ['curl', '-kfsS', '-u', 'admin:changeme', '-X', method];
  if (method === 'PROPFIND') {
    args.push('-H', 'Depth: 0', '-H', 'Content-Type: application/xml');
  }
  if (body !== undefined) args.push('--data-binary', body);
  args.push(`https://127.0.0.1:8080${path}`);
  return exec(args, true);
}

console.log(exec(['opencloud', '--version'], true));
exec(['nginx', '-t']);
assert.strictEqual(exec(['cat', '/var/run/s6/container_environment/PROXY_ENABLE_BASIC_AUTH'], true), 'true');
assert.strictEqual(exec(['jq', '-r', '.data_location', '/config/opencloud.json'], true), '/share/opencloud');
exec(['grep', '-q', 'https://embed.diagrams.net/', '/csp.yaml']);
const apps = exec(['ls', '-1', '/share/opencloud/web/assets/apps'], true).split(/\r?\n/);
for (const app of ['unzip', 'json-viewer', 'draw-io', 'progress-bars', 'maps']) {
  assert(apps.some((entry) => entry.includes(app)), `Bundled web app ${app} is missing`);
}

const me = graph<Identity>('/me');
assert(me.id, 'OpenCloud did not return the admin identity');
const drive = graph<Drive>('/me/drive');
assert(drive.id, 'OpenCloud did not return the admin personal drive');
assert.strictEqual(drive.driveType, 'personal');
const driveFile = `${stateDir}/drive-id`;
if (phase === 'initial') {
  fs.writeFileSync(driveFile, `${drive.id}\n`);
} else {
  assert.strictEqual(drive.id, fs.readFileSync(driveFile, 'utf8').trim(), 'Personal drive changed after restart');
}

const spacePath = `/remote.php/dav/spaces/${encodeURIComponent(drive.id)}`;
const filePath = `${spacePath}/ci-persistence/message.txt`;
const fixture = 'OpenCloud file content survived the restart.';
if (phase === 'initial') {
  dav(`${spacePath}/ci-persistence/`, 'MKCOL');
  dav(filePath, 'PUT', fixture);
}
assert.strictEqual(dav(filePath), fixture, 'OpenCloud file did not persist');
const properties = dav(filePath, 'PROPFIND', `<?xml version="1.0"?>
<d:propfind xmlns:d="DAV:" xmlns:oc="http://owncloud.org/ns"><d:prop><oc:fileid /></d:prop></d:propfind>`);
const fileId = properties.match(/<(?:[A-Za-z0-9]+:)?fileid>([^<]+)</i)?.[1];
assert(fileId, 'WebDAV did not return a persistent file ID');
const fileIdFile = `${stateDir}/file-id`;
if (phase === 'initial') {
  fs.writeFileSync(fileIdFile, `${fileId}\n`);
} else {
  assert.strictEqual(fileId, fs.readFileSync(fileIdFile, 'utf8').trim(), 'WebDAV file ID changed after restart');
}

console.log(`OpenCloud ${phase} checks passed`);
