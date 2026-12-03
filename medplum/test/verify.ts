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

exec(['pg_isready', '-h', '/var/run/postgresql', '-U', 'medplum']);
assert.strictEqual(exec(['psql', '-h', '/var/run/postgresql', '-U', 'medplum', '-d', 'medplum', '-tAc', 'SELECT 1'], true), '1');
assert.strictEqual(exec(['redis-cli', '-s', '/var/run/redis/redis.sock', 'PING'], true), 'PONG');
assert(!/:5432 |:6379 /.test(exec(['ss', '-ltn'], true)), 'PostgreSQL or Redis is listening on TCP');
exec(['nginx', '-t']);
exec(['test', '-s', '/etc/nginx/includes/logging.conf']);
exec(['grep', '-q', 'medplum-direct-rewrite.conf', '/etc/nginx/servers/direct.conf']);
exec(['curl', '-fsS', '-o', '/dev/null', 'http://127.0.0.1:8080/signin']);
exec(['curl', '-fsS', '-o', '/dev/null', 'http://127.0.0.1:8103/healthcheck']);

const ingress = exec([
  'curl', '-fsS', '-H', 'X-Ingress-Path: /api/hassio_ingress/test',
  'http://127.0.0.1:8099/web/',
], true);
assert(ingress.includes('<div id="root"></div>'), 'Ingress app HTML was not rendered');

const signingKey = exec(['sha256sum', '/config/medplum/signing-key.pem'], true).split(/\s+/)[0];
const keyFile = `${stateDir}/signing-key.sha256`;
if (phase === 'initial') {
  fs.writeFileSync(keyFile, `${signingKey}\n`);
} else {
  assert.strictEqual(signingKey, fs.readFileSync(keyFile, 'utf8').trim(), 'Signing key changed after restart');
}

console.log(`Medplum ${phase} checks passed`);
