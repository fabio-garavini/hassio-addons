import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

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

interface NextcloudStatus {
  installed: boolean;
  maintenance: boolean;
  needsDbUpgrade: boolean;
  versionstring: string;
}

const status = JSON.parse(exec(['occ', 'status', '--output=json'], true)) as NextcloudStatus;
assert.strictEqual(status.installed, true);
assert.strictEqual(status.maintenance, false);
assert.strictEqual(status.needsDbUpgrade, false);
assert(status.versionstring, 'Nextcloud version is missing');
exec(['nginx', '-t']);
assert.strictEqual(exec(['redis-cli', '-s', '/var/run/redis/redis.sock', 'PING'], true), 'PONG');
assert.strictEqual(exec(['occ', 'config:system:get', 'redis', 'host'], true), '/var/run/redis/redis.sock');
assert.strictEqual(exec(['occ', 'config:system:get', 'memcache.locking'], true), '\\OC\\Memcache\\Redis');
assert.strictEqual(exec(['mariadb', '-h', '127.0.0.1', '-u', 'nextcloud', '-pnextcloud', 'nextcloud', '-Nse', 'SELECT 1'], true), '1');

const instanceId = exec(['occ', 'config:system:get', 'instanceid'], true);
assert(instanceId, 'Nextcloud instance ID is missing');
const instanceFile = `${stateDir}/instance-id`;
if (phase === 'initial') {
  fs.writeFileSync(instanceFile, `${instanceId}\n`);
  exec([
    'curl', '-kfsS', '-u', 'admin-user:admin-password', '-X', 'PUT',
    '-H', 'Content-Type: text/plain', '--data-binary', 'Nextcloud CI durable content',
    'https://127.0.0.1/remote.php/dav/files/admin-user/ci-persistence.txt',
  ]);
} else {
  assert.strictEqual(instanceId, fs.readFileSync(instanceFile, 'utf8').trim(), 'Nextcloud instance ID changed after restart');
}

const content = exec([
  'curl', '-kfsS', '-u', 'admin-user:admin-password',
  'https://127.0.0.1/remote.php/dav/files/admin-user/ci-persistence.txt',
], true);
assert.strictEqual(content, 'Nextcloud CI durable content', 'WebDAV file content did not persist');
assert.strictEqual(exec(['cat', '/share/nextcloud/admin-user/files/ci-persistence.txt'], true), 'Nextcloud CI durable content');
assert.strictEqual(
  exec(['mariadb', '-h', '127.0.0.1', '-u', 'nextcloud', '-pnextcloud', 'nextcloud', '-Nse', "SELECT path FROM oc_filecache WHERE path = 'files/ci-persistence.txt'"], true),
  'files/ci-persistence.txt',
  'Nextcloud filecache record did not persist',
);
const user = JSON.parse(exec([
  'curl', '-kfsS', '-u', 'admin-user:admin-password', '-H', 'OCS-APIRequest: true',
  'https://127.0.0.1/ocs/v1.php/cloud/users/admin-user?format=json',
], true)) as { ocs: { meta: { status: string }; data: { id: string; enabled: boolean } } };
assert.strictEqual(user.ocs.meta.status, 'ok');
assert.strictEqual(user.ocs.data.id, 'admin-user');
assert.strictEqual(user.ocs.data.enabled, true);

console.log(`Nextcloud ${phase} checks passed`);
