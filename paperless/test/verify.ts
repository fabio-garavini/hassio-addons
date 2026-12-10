import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

type Phase = 'initial' | 'restart';

interface Document {
  id: number;
  title: string;
  versions: Array<{ checksum: string; is_root: boolean }>;
}

interface DocumentPage {
  count: number;
  results: Document[];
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

function api<T>(path: string, token: string, method = 'GET', body?: unknown): T {
  const args = ['curl', '-fsS', '-H', `Authorization: Token ${token}`, '-X', method];
  if (body !== undefined) args.push('-H', 'Content-Type: application/json', '--data-binary', JSON.stringify(body));
  args.push(`http://127.0.0.1:8000/api${path}`);
  return JSON.parse(exec(args, true)) as T;
}

exec(['pg_isready', '-h', '/var/run/postgresql', '-U', 'paperless']);
assert.strictEqual(exec(['redis-cli', '-s', '/var/run/redis/redis.sock', 'PING'], true), 'PONG');
assert.match(exec(['curl', '-fsS', 'http://127.0.0.1:9998/version'], true), /^Apache Tika /);
const gotenberg = JSON.parse(exec(['curl', '-fsS', 'http://127.0.0.1:3000/health'], true)) as {
  status: string;
  details: Record<string, { status: string }>;
};
assert.strictEqual(gotenberg.status, 'up');
assert.strictEqual(gotenberg.details.chromium.status, 'up');
assert.strictEqual(gotenberg.details.libreoffice.status, 'up');
exec(['nginx', '-t']);

const auth = JSON.parse(exec([
  'curl', '-fsS', '-X', 'POST', '-H', 'Content-Type: application/json',
  '--data-binary', JSON.stringify({ username: 'ci-admin', password: 'Ci-test-password-123!' }),
  'http://127.0.0.1:8000/api/token/',
], true)) as { token: string };
assert(auth.token, 'Paperless admin authentication failed');
exec(['curl', '-kfsS', '-H', `Authorization: Token ${auth.token}`, '-o', '/dev/null', 'https://127.0.0.1:8080/api/documents/']);

const documentFile = `${stateDir}/document-id`;
if (phase === 'initial') {
  exec(['sh', '-c', "printf '%s\\n' 'Paperless document content survived the restart.' > /tmp/paperless-ci.txt"]);
  const taskId = JSON.parse(exec([
    'curl', '-fsS', '-H', `Authorization: Token ${auth.token}`,
    '-F', 'title=CI persistence', '-F', 'document=@/tmp/paperless-ci.txt;type=text/plain',
    'http://127.0.0.1:8000/api/documents/post_document/',
  ], true)) as string;
  assert(taskId, 'Paperless did not queue the uploaded document');

  let document: Document | undefined;
  for (let attempt = 0; attempt < 60; attempt++) {
    const page = api<DocumentPage>('/documents/?title__iexact=CI%20persistence', auth.token);
    document = page.results.find((candidate) => candidate.title === 'CI persistence');
    if (document) break;
    await sleep(1000);
  }
  assert(document, 'Paperless did not consume the uploaded document');
  const checksum = document.versions.find((version) => version.is_root)?.checksum;
  assert(checksum, 'Paperless did not store the original document checksum');
  fs.writeFileSync(documentFile, `${document.id}\n`);
  fs.writeFileSync(`${stateDir}/document.sha256`, `${checksum}\n`);
}

const documentId = fs.readFileSync(documentFile, 'utf8').trim();
assert(/^\d+$/.test(documentId), 'Invalid saved document ID');
const document = api<Document>(`/documents/${documentId}/`, auth.token);
assert.strictEqual(document.title, 'CI persistence');
assert.strictEqual(document.versions.find((version) => version.is_root)?.checksum, fs.readFileSync(`${stateDir}/document.sha256`, 'utf8').trim());
assert.strictEqual(
  exec(['curl', '-fsS', '-H', `Authorization: Token ${auth.token}`, `http://127.0.0.1:8000/api/documents/${documentId}/download/?original=true`], true),
  'Paperless document content survived the restart.',
  'Original document content did not persist',
);
assert.strictEqual(
  exec(['psql', '-h', '/var/run/postgresql', '-U', 'paperless', '-d', 'paperless', '-tAc', `SELECT title FROM documents_document WHERE id = ${documentId}`], true),
  'CI persistence',
  'Document row is missing from PostgreSQL',
);

console.log(`Paperless ${phase} checks passed`);
