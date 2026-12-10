import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface Org {
  id: number;
  name: string;
}

interface Workspace {
  id: number;
  name: string;
}

interface RecordPage {
  records: Array<{ id: number; fields: { A?: string; B?: number } }>;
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

const bootKey = 'ci-test-boot-key';
function api<T>(path: string, method = 'GET', body?: unknown): T {
  const args = ['curl', '-kfsS', '-X', method, '-H', `X-Boot-Key: ${bootKey}`];
  if (body !== undefined) args.push('-H', 'Content-Type: application/json', '--data-binary', JSON.stringify(body));
  args.push(`https://127.0.0.1:8080${path}`);
  return JSON.parse(exec(args, true)) as T;
}

const status = exec(['curl', '-kfsS', 'https://127.0.0.1:8080/status?db=1&ready=1'], true);
assert.match(status, /db ok/);
assert.match(status, /ready ok/);
exec(['test', '-s', '/persist/home.sqlite3']);

if (phase === 'initial') {
  exec([
    'curl', '-kfsS', '-X', 'POST', '-H', 'Content-Type: application/json',
    '--data-binary', JSON.stringify({ bootKey, adminEmail: 'example@mail.com' }),
    'https://127.0.0.1:8080/boot/login',
  ]);
}

const orgs = api<Org[]>('/api/orgs');
const org = orgs.find((candidate) => candidate.name === 'Personal');
assert(org, 'Grist personal organization is missing');
const workspaces = api<Workspace[]>(`/api/orgs/${org.id}/workspaces`);
assert(workspaces.length > 0, 'Grist personal workspace is missing');

const documentFile = `${stateDir}/document-id`;
if (phase === 'initial') {
  const documentId = api<string>('/api/docs', 'POST', {
    workspaceId: workspaces[0].id,
    documentName: 'CI persistence',
  });
  assert(documentId, 'Grist did not create a document');
  const created = api<{ records: Array<{ id: number }> }>(`/api/docs/${documentId}/tables/Table1/records`, 'POST', {
    records: [{ fields: { A: 'survived restart', B: 42 } }],
  });
  assert.strictEqual(created.records[0]?.id, 1, 'Grist did not create the test record');
  exec([
    'curl', '-kfsS', '-X', 'POST', '-H', `X-Boot-Key: ${bootKey}`,
    `https://127.0.0.1:8080/api/docs/${documentId}/flush`,
  ]);
  fs.writeFileSync(documentFile, `${documentId}\n`);
}

const documentId = fs.readFileSync(documentFile, 'utf8').trim();
assert(/^[A-Za-z0-9]+$/.test(documentId), 'Invalid saved Grist document ID');
const records = api<RecordPage>(`/api/docs/${documentId}/tables/Table1/records`);
assert(records.records.some((record) => record.fields.A === 'survived restart' && record.fields.B === 42), 'Grist record did not persist');
exec(['test', '-s', `/persist/docs/${documentId}.grist`]);
const nativeRecord = exec(['/usr/bin/python3', '-c', `
import json
import sqlite3
connection = sqlite3.connect('file:/persist/docs/${documentId}.grist?mode=ro', uri=True)
row = connection.execute('SELECT A, B FROM "Table1" WHERE id = 1').fetchone()
assert row is not None
print(json.dumps(row))
connection.close()
`], true);
assert.deepStrictEqual(JSON.parse(nativeRecord), ['survived restart', 42], 'Grist SQLite record is missing');

console.log(`Grist ${phase} checks passed`);
