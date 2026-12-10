import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface ExecOptions {
  capture?: boolean;
  cwd?: string;
}

interface SettingRow {
  id: string;
  key: string;
  value: string;
  owner_id: string | null;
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

function node<T>(script: string): T {
  return JSON.parse(exec(['node', '-e', script], { cwd: '/app', capture: true })) as T;
}

for (const url of ['http://127.0.0.1:80/api/health', 'https://127.0.0.1:8080/api/health']) {
  assert.strictEqual(
    jsonExec<{ status: string }>(['curl', '-kfsS', url]).status,
    'healthy',
  );
}
exec(['nginx', '-t']);
assert.strictEqual(exec(['/command/with-contenv', 'printenv', 'IMMICH_URL'], { capture: true }), 'http://3b88f413-immich:2283');
assert.strictEqual(exec(['/command/with-contenv', 'printenv', 'DB_HOST'], { capture: true }), '3b88f413-immich');
assert.strictEqual(exec(['/command/with-contenv', 'printenv', 'SECURE_COOKIE'], { capture: true }), 'true');
assert(exec(['/command/with-contenv', 'printenv', 'JWT_SECRET'], { capture: true }).length >= 64, 'JWT_SECRET was not loaded');
assert(exec(['/command/with-contenv', 'printenv', 'POWER_TOOLS_ENDPOINT_URL'], { capture: true }).startsWith('https://'));
exec(['node', '-e', `
  for (const name of ['@libsql/client', 'pg', 'jsonwebtoken', 'sharp']) {
    require(name);
    console.log(name + ': loaded');
  }
`], { cwd: '/app' });
exec(['test', '-s', '/app/data/app.db']);

if (phase === 'initial') {
  exec(['node', '-e', `
    const { createClient } = require('@libsql/client');
    (async () => {
      const db = createClient({ url: 'file:/app/data/app.db' });
      await db.execute({
        sql: 'INSERT INTO settings (id, key, value, owner_id) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET value = excluded.value',
        args: ['ci-persistence', 'ci.persistence', 'persisted-through-restart', null],
      });
      db.close();
    })().catch((error) => { console.error(error); process.exit(1); });
  `], { cwd: '/app' });
}

const rows = node<SettingRow[]>(`
  const { createClient } = require('@libsql/client');
  (async () => {
    const db = createClient({ url: 'file:/app/data/app.db' });
    const result = await db.execute("SELECT id, key, value, owner_id FROM settings WHERE id = 'ci-persistence'");
    console.log(JSON.stringify(result.rows));
    db.close();
  })().catch((error) => { console.error(error); process.exit(1); });
`);
assert.strictEqual(rows.length, 1, 'Power Tools setting is missing');
const expected: SettingRow = {
  id: 'ci-persistence',
  key: 'ci.persistence',
  value: 'persisted-through-restart',
  owner_id: null,
};
assert.deepStrictEqual(rows[0], expected, 'Power Tools setting did not persist');

const stateFile = `${stateDir}/setting.json`;
if (phase === 'initial') {
  fs.writeFileSync(stateFile, `${JSON.stringify(rows[0])}\n`);
} else {
  assert.deepStrictEqual(rows[0], JSON.parse(fs.readFileSync(stateFile, 'utf8')) as SettingRow);
}

console.log(`Immich Power Tools ${phase} checks passed`);
