import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface ApiOptions {
  method?: string;
  body?: unknown;
  tls?: boolean;
}

interface ActivityLog {
  id: string;
  type: string;
  message: string;
  details: string;
}

interface LogResponse {
  logs: ActivityLog[];
}

interface NativeState {
  setting: string;
  log: ActivityLog;
  unfinishedMigrations: number;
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
const certificateFile = `${stateDir}/certificate.sha256`;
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

function api<T>(path: string, { method = 'GET', body, tls = false }: ApiOptions = {}): T {
  const args = ['curl', '-fsS', '-X', method];
  if (tls) args.push('-k');
  if (body !== undefined) args.push('-H', 'Content-Type: application/json', '-d', JSON.stringify(body));
  args.push(`${tls ? 'https://127.0.0.1:8080' : 'http://127.0.0.1:3000'}${path}`);
  return JSON.parse(exec(args, true)) as T;
}

exec(['nginx', '-t']);
exec(['test', '-s', '/data/ssl/fullchain.pem']);
exec(['test', '-s', '/data/ssl/privkey.pem']);
assert.strictEqual(exec(['printenv', 'DATABASE_URL'], true), 'file:/data/spoolmansync.db');
assert.strictEqual(exec(['printenv', 'HA_MODE'], true), 'external');
api<LogResponse>('/api/logs');

const certificateSha256 = exec(['sha256sum', '/data/ssl/fullchain.pem'], true).split(/\s+/)[0];
if (phase === 'initial') {
  exec(['node', '-e', `
    const db = require('better-sqlite3')(process.env.DATABASE_URL.replace(/^file:/, ''));
    const now = Date.now();
    db.transaction(() => {
      db.prepare('INSERT INTO Settings (id, key, value, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?)')
        .run('ci-setting', 'ci-persistence', 'native-state', now, now);
      db.prepare('INSERT INTO ActivityLog (id, type, message, details, createdAt) VALUES (?, ?, ?, ?, ?)')
        .run('ci-log', 'spool_usage', 'CI print usage', JSON.stringify({ spoolId: 42, usedWeight: 12.5 }), now);
    })();
  `]);
  assert.deepStrictEqual(
    api<{ success: boolean; spoolmanAdjusted: boolean }>('/api/logs', {
      method: 'PATCH',
      body: { id: 'ci-log', usedWeight: 9.75, adjustSpoolman: false },
    }),
    { success: true, spoolmanAdjusted: false },
  );
  fs.writeFileSync(certificateFile, `${certificateSha256}\n`);
} else {
  assert.strictEqual(certificateSha256, fs.readFileSync(certificateFile, 'utf8').trim(), 'TLS certificate changed after restart');
}

const response = api<LogResponse>('/api/logs?filter=actions', { tls: true });
const log = response.logs.find((entry) => entry.id === 'ci-log');
assert(log, 'Edited activity log is missing from the HTTPS API');
assert.strictEqual(log.type, 'spool_usage');
assert.strictEqual(log.message, 'Usage event edited: 9.75g (spool #42)');
assert.deepStrictEqual(JSON.parse(log.details) as unknown, { spoolId: 42, usedWeight: 9.75 });

const native = JSON.parse(exec(['node', '-e', `
  const db = require('better-sqlite3')(process.env.DATABASE_URL.replace(/^file:/, ''), { readonly: true });
  const result = {
    setting: db.prepare("SELECT value FROM Settings WHERE key = 'ci-persistence'").get()?.value,
    log: db.prepare("SELECT id, type, message, details FROM ActivityLog WHERE id = 'ci-log'").get(),
    unfinishedMigrations: db.prepare('SELECT count(*) AS count FROM _prisma_migrations WHERE finished_at IS NULL AND rolled_back_at IS NULL').get().count,
  };
  console.log(JSON.stringify(result));
`], true)) as NativeState;
assert.strictEqual(native.setting, 'native-state', 'Settings row did not persist in SQLite');
assert.strictEqual(native.log.message, log.message, 'API and native database state disagree');
assert.strictEqual(native.log.details, log.details, 'Usage details did not persist in SQLite');
assert.strictEqual(native.unfinishedMigrations, 0, 'Prisma migrations are unfinished');

console.log(`Spoolman Sync ${phase} checks passed`);
