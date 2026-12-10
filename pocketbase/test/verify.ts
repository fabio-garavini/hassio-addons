import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface ApiOptions {
  method?: string;
  token?: string;
  body?: unknown;
}

interface AuthResponse {
  token: string;
  record: { email: string };
}

interface Collection {
  id: string;
  name: string;
  type: string;
  fields: Array<{ name: string; type: string }>;
}

interface RecordItem {
  id: string;
  title: string;
  count: number;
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

function api<T>(path: string, { method = 'GET', token, body }: ApiOptions = {}): T {
  const args = ['curl', '-fsS', '-X', method];
  if (token) args.push('-H', `Authorization: ${token}`);
  if (body !== undefined) args.push('-H', 'Content-Type: application/json', '-d', JSON.stringify(body));
  args.push(`http://127.0.0.1:8090${path}`);
  return JSON.parse(exec(args, true)) as T;
}

assert(exec(['/pb/pocketbase', '--version'], true).includes('0.40.6'));
assert.strictEqual(api<{ code: number }>('/api/health').code, 200);
exec(['curl', '-fsS', '-o', '/dev/null', 'http://127.0.0.1:8090/_/']);
exec(['test', '-s', '/data/data.db']);
exec(['test', '-s', '/data/auxiliary.db']);
for (const directory of ['pb_hooks', 'pb_migrations', 'pb_public']) {
  exec(['test', '-d', `/config/${directory}`]);
}
assert.strictEqual(exec(['/command/with-contenv', 'printenv', 'ENCRYPTION_KEY'], true), 'xogmwSqmcMauBi8wootWVdBz4PCMEjC8');
assert.strictEqual(
  exec(['curl', '-sS', '-o', '/dev/null', '-w', '%{http_code}', 'http://127.0.0.1:8090/api/collections'], true),
  '401',
  'Collection administration should require superuser authentication',
);

const auth = api<AuthResponse>('/api/collections/_superusers/auth-with-password', {
  method: 'POST',
  body: { identity: 'ci@pocketbase.test', password: 'ci-password-123' },
});
assert(auth.token, 'PocketBase did not return a superuser token');
assert.strictEqual(auth.record.email, 'ci@pocketbase.test');
const settings = api<{ meta: { appName: string } }>('/api/settings', { token: auth.token });
assert(settings.meta.appName, 'Encrypted application settings could not be read');

const recordFile = `${stateDir}/record-id`;
if (phase === 'initial') {
  const collection = api<Collection>('/api/collections', {
    method: 'POST',
    token: auth.token,
    body: {
      name: 'ci_notes',
      type: 'base',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'count', type: 'number', required: true },
      ],
      listRule: null,
      viewRule: null,
      createRule: null,
      updateRule: null,
      deleteRule: null,
    },
  });
  assert.strictEqual(collection.name, 'ci_notes');
  const record = api<RecordItem>('/api/collections/ci_notes/records', {
    method: 'POST',
    token: auth.token,
    body: { title: 'Persistent CI record', count: 42 },
  });
  assert(record.id, 'PocketBase did not return a record ID');
  fs.writeFileSync(recordFile, `${record.id}\n`);
}

const recordId = fs.readFileSync(recordFile, 'utf8').trim();
assert(recordId, 'Missing record ID from initial phase');
const collection = api<Collection>('/api/collections/ci_notes', { token: auth.token });
assert.strictEqual(collection.type, 'base');
assert.deepStrictEqual(
  collection.fields.filter((field) => ['title', 'count'].includes(field.name)).map((field) => [field.name, field.type]),
  [['title', 'text'], ['count', 'number']],
);
const record = api<RecordItem>(`/api/collections/ci_notes/records/${recordId}`, { token: auth.token });
assert.deepStrictEqual(
  { id: record.id, title: record.title, count: record.count },
  { id: recordId, title: 'Persistent CI record', count: 42 },
  'PocketBase record or schema did not persist after restart',
);

console.log(`PocketBase ${phase} checks passed`);
