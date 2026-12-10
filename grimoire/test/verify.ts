import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface Bookmark {
  id: string;
  title: string;
  url: string;
  description?: string;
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

function api<T>(path: string, method = 'GET', body?: unknown): T {
  const args = ['curl', '-kfsS', '-X', method];
  if (body !== undefined) args.push('-H', 'Content-Type: application/json', '--data-binary', JSON.stringify(body));
  args.push(`https://127.0.0.1:8080${path}`);
  return JSON.parse(exec(args, true)) as T;
}

const health = api<{ status: string; version: string }>('/health');
const expectedVersion = fs.readFileSync(new URL('../Dockerfile', import.meta.url), 'utf8').match(
  /ARG GRIMOIRE_VERSION="v([^"]+)"/,
)?.[1];
assert(expectedVersion, 'GRIMOIRE_VERSION is missing from the Dockerfile');
assert.strictEqual(health.status, 'ok');
assert.strictEqual(health.version, expectedVersion);
const directHealth = JSON.parse(exec(['curl', '-fsS', 'http://127.0.0.1:3210/health'], true)) as { status: string };
assert.strictEqual(directHealth.status, 'ok');
exec(['test', '-s', '/config/db.sqlite']);
exec(['test', '-s', '/config/littleimp.db']);
exec(['test', '-s', '/config/.legacy-migration-complete']);

const migrated = api<{ data: Bookmark[] }>('/bookmarks?limit=100').data;
assert.deepStrictEqual(
  migrated.filter((bookmark) => bookmark.title.endsWith('bookmark')).map((bookmark) => bookmark.title).sort(),
  ['Alice bookmark', 'Bob bookmark'],
  'Both legacy owners were not migrated',
);

const bookmarkFile = `${stateDir}/bookmark-id`;
if (phase === 'initial') {
  const created = api<{ data: Bookmark }>('/bookmarks', 'POST', {
    url: 'https://ci.example.invalid/restart-persistence',
    title: 'CI persistence',
    notes: 'Created by the Grimoire API restart test',
  }).data;
  assert(created.id, 'Grimoire did not create a bookmark');
  fs.writeFileSync(bookmarkFile, `${created.id}\n`);
}

const bookmarkId = fs.readFileSync(bookmarkFile, 'utf8').trim();
assert(/^[a-f0-9]{32}$/.test(bookmarkId), 'Invalid saved bookmark ID');
const bookmark = api<{ data: Bookmark }>(`/bookmarks/${bookmarkId}`).data;
assert.strictEqual(bookmark.title, 'CI persistence');
assert.strictEqual(bookmark.url, 'https://ci.example.invalid/restart-persistence');
const nativeTitle = exec(['bun', '-e', `
  import { Database } from 'bun:sqlite';
  const db = new Database('/config/littleimp.db', { readonly: true });
  const row = db.query('SELECT title FROM bookmarks WHERE id = ?').get(${JSON.stringify(bookmarkId)});
  if (!row) process.exit(1);
  console.log(row.title);
  db.close();
`], true);
assert.strictEqual(nativeTitle, 'CI persistence', 'Bookmark row is missing from littleimp.db');

console.log(`Grimoire ${phase} checks passed`);
