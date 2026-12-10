import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface OwnCloudStatus {
  installed: boolean;
  version: string;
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

function dav(path: string, method = 'GET', body?: string): string {
  const args = ['curl', '-kfsS', '-u', 'admin:admin123', '-X', method];
  if (method === 'PROPFIND') {
    args.push('-H', 'Depth: 0', '-H', 'Content-Type: application/xml');
  }
  if (body !== undefined) args.push('--data-binary', body);
  args.push(`https://127.0.0.1:8000${path}`);
  return exec(args, true);
}

const status = JSON.parse(exec(['curl', '-kfsS', 'https://127.0.0.1:8000/status.php'], true)) as OwnCloudStatus;
assert.strictEqual(status.installed, true);
assert(status.version, 'ownCloud version is missing');
exec(['grep', '-q', "'datadirectory' => '/share/owncloud'", '/var/www/owncloud/config/config.php']);
exec(['nginx', '-t']);
assert.strictEqual(exec(['printenv', 'OWNCLOUD_REDIS_ENABLED'], true), 'false');
exec(['test', '-s', '/defaults/redis.conf']);
assert.strictEqual(exec(['jq', '-r', '.data_location', '/data/owncloud.json'], true), '/share/owncloud');
exec(['test', '-s', '/share/owncloud/owncloud.db']);

const filePath = '/remote.php/dav/files/admin/ci-persistence/message.txt';
const fixture = 'ownCloud file content survived the restart.';
if (phase === 'initial') {
  dav('/remote.php/dav/files/admin/ci-persistence/', 'MKCOL');
  dav(filePath, 'PUT', fixture);
}
assert.strictEqual(dav(filePath), fixture, 'ownCloud file did not persist');
exec(['test', '-f', '/share/owncloud/admin/files/ci-persistence/message.txt']);
assert.strictEqual(
  exec(['sqlite3', '/share/owncloud/owncloud.db', "SELECT COUNT(*) FROM oc_filecache WHERE path = 'files/ci-persistence/message.txt';"], true),
  '1',
  'ownCloud file cache row is missing',
);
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

console.log(`ownCloud ${phase} checks passed`);
