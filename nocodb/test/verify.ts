import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface Base {
  id: string;
  title: string;
}

interface Table {
  id: string;
  title: string;
}

interface RecordList {
  list: Array<{ Id: number; Title: string }>;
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

function api<T>(path: string, method = 'GET', body?: unknown, token?: string): T {
  const args = ['curl', '-kfsS', '-X', method];
  if (token) args.push('-H', `xc-auth: ${token}`);
  if (body !== undefined) args.push('-H', 'Content-Type: application/json', '--data-binary', JSON.stringify(body));
  args.push(`https://127.0.0.1:8080${path}`);
  return JSON.parse(exec(args, true)) as T;
}

const health = api<{ message: string }>('/api/v1/health');
assert.strictEqual(health.message, 'OK');
const signin = api<{ token: string }>('/api/v1/auth/user/signin', 'POST', {
  email: 'ci@example.invalid',
  password: 'Ci-test-password-123!',
});
assert(signin.token, 'NocoDB admin sign-in failed');
exec(['test', '-s', '/config/noco.db']);

const baseFile = `${stateDir}/base-id`;
const tableFile = `${stateDir}/table-id`;
if (phase === 'initial') {
  const base = api<Base>('/api/v2/meta/bases/', 'POST', { title: 'CI persistence' }, signin.token);
  assert(base.id, 'NocoDB did not create a base');
  const table = api<Table>(`/api/v2/meta/bases/${base.id}/tables/`, 'POST', {
    table_name: 'ci_persistence',
    title: 'CI Persistence',
    columns: [{ title: 'Title', column_name: 'Title', uidt: 'SingleLineText' }],
  }, signin.token);
  assert(table.id, 'NocoDB did not create a table');
  api(`/api/v2/tables/${table.id}/records`, 'POST', { Title: 'survived restart' }, signin.token);
  fs.writeFileSync(baseFile, `${base.id}\n`);
  fs.writeFileSync(tableFile, `${table.id}\n`);
}

const baseId = fs.readFileSync(baseFile, 'utf8').trim();
const tableId = fs.readFileSync(tableFile, 'utf8').trim();
const base = api<Base>(`/api/v2/meta/bases/${baseId}`, 'GET', undefined, signin.token);
assert.strictEqual(base.title, 'CI persistence');
const table = api<Table>(`/api/v2/meta/tables/${tableId}`, 'GET', undefined, signin.token);
assert.strictEqual(table.title, 'CI Persistence');
const records = api<RecordList>(`/api/v2/tables/${tableId}/records?limit=10`, 'GET', undefined, signin.token);
assert(records.list.some((record) => record.Title === 'survived restart'), 'NocoDB record did not persist');
const nativeTitle = exec(['node', '-e', `
  const sqlite3 = require('/usr/src/app/node_modules/sqlite3');
  const db = new sqlite3.Database('/config/noco.db', sqlite3.OPEN_READONLY);
  db.get('SELECT title FROM nc_models_v2 WHERE id = ?', [${JSON.stringify(tableId)}], (error, row) => {
    if (error) throw error;
    if (!row) process.exitCode = 1;
    else console.log(row.title);
    db.close();
  });
`], true);
assert.strictEqual(nativeTitle, 'CI Persistence', 'Table metadata is missing from noco.db');

console.log(`NocoDB ${phase} checks passed`);
