import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

type Phase = 'initial' | 'restart';

interface ExecOptions {
  capture?: boolean;
  cwd?: string;
}

interface MeiliOptions {
  method?: string;
  body?: unknown;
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

async function jsonExecWhenReady<T>(args: string[]): Promise<T> {
  for (let attempt = 0; attempt < 30; attempt++) {
    const result = spawnSync('docker', ['compose', '-f', composeFile, 'exec', '-T', service, ...args], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    if (result.error) throw result.error;
    if (result.status === 0) {
      try {
        return JSON.parse(String(result.stdout)) as T;
      } catch {
        // The service may still be replacing its response during startup.
      }
    }
    await sleep(1000);
  }
  return jsonExec<T>(args);
}

console.log(exec(['/bin/meilisearch', '--version'], { capture: true }));
console.log(exec(['chromium', '--version'], { capture: true }));
assert.strictEqual(jsonExec<{ status: string }>(['curl', '-fsS', 'http://127.0.0.1:7700/health']).status, 'available');
const browserVersion = await jsonExecWhenReady<{ webSocketDebuggerUrl?: string }>([
  'curl', '-fsS', '--max-time', '2', 'http://127.0.0.1:9222/json/version',
]);
assert(browserVersion.webSocketDebuggerUrl);
assert.strictEqual(jsonExec<{ status: string }>(['curl', '-fsS', 'http://127.0.0.1:3000/api/health']).status, 'ok');
assert.strictEqual(jsonExec<{ status: string }>(['curl', '-kfsS', 'https://127.0.0.1:8080/api/health']).status, 'ok');

exec(['node', '-e', `
  for (const name of ['better-sqlite3', 'sharp']) {
    require(name);
    console.log(name + ': loaded');
  }
`], { cwd: '/app' });

const meiliKey = exec(['printenv', 'MEILI_MASTER_KEY'], { capture: true });
assert(meiliKey, 'MEILI_MASTER_KEY is missing');

function meili<T>(path: string, { method = 'GET', body }: MeiliOptions = {}): T {
  const args = ['curl', '-fsS', '-X', method, '-H', `Authorization: Bearer ${meiliKey}`];
  if (body !== undefined) {
    args.push('-H', 'Content-Type: application/json', '-d', JSON.stringify(body));
  }
  args.push(`http://127.0.0.1:7700${path}`);
  return JSON.parse(exec(args, { capture: true })) as T;
}

if (phase === 'initial') {
  const task = meili<{ taskUid: number }>('/indexes/karakeep-ci/documents?primaryKey=id', {
    method: 'POST',
    body: { id: 1, name: 'CI persistence' },
  });
  assert(task.taskUid !== undefined, 'Meilisearch did not return a task UID');

  let status: string | undefined;
  for (let attempt = 0; attempt < 30; attempt++) {
    const result = meili<{ status: string }>(`/tasks/${task.taskUid}`);
    status = result.status;
    if (status === 'succeeded') break;
    assert.notStrictEqual(status, 'failed', JSON.stringify(result));
    await sleep(1000);
  }
  assert.strictEqual(status, 'succeeded', 'Meilisearch document indexing timed out');
}

assert.deepStrictEqual(
  meili<{ id: number; name: string }>('/indexes/karakeep-ci/documents/1'),
  { id: 1, name: 'CI persistence' },
  'Meilisearch document did not persist',
);

const tableCount = exec(['node', '-e', `
  const Database = require('better-sqlite3');
  const db = new Database('/share/karakeep/db.db', { readonly: true });
  const result = db.prepare('SELECT count(*) AS count FROM sqlite_master WHERE type = ?').get('table');
  if (result.count < 1) process.exit(1);
  console.log(result.count);
`], { cwd: '/app', capture: true });
assert(Number(tableCount) > 0, 'Application database has no tables');

const tableCountFile = `${stateDir}/database-table-count`;
if (phase === 'initial') {
  fs.writeFileSync(tableCountFile, `${tableCount}\n`);
} else {
  assert.strictEqual(tableCount, fs.readFileSync(tableCountFile, 'utf8').trim(), 'Application database changed after restart');
}

console.log(`Karakeep ${phase} checks passed`);
