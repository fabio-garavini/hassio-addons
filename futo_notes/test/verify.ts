import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface PersistedObject {
  collectionId: string;
  objectId: string;
  blobKey: string;
}

interface ApiOptions {
  method?: string;
  token?: string;
  body?: unknown;
  raw?: string;
  headers?: string[];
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

function api<T>(path: string, { method = 'GET', token, body, raw, headers = [] }: ApiOptions = {}): T {
  const args = ['curl', '-kfsS', '-X', method];
  if (token) args.push('-H', `Authorization: Bearer ${token}`);
  if (body !== undefined) args.push('-H', 'Content-Type: application/json', '-d', JSON.stringify(body));
  if (raw !== undefined) args.push('-H', 'Content-Type: application/octet-stream', '--data-binary', raw);
  for (const header of headers) args.push('-H', header);
  args.push(`https://127.0.0.1:8080${path}`);
  return JSON.parse(exec(args, true)) as T;
}

interface Health {
  status: string;
  db: string;
}

interface Login {
  token: string;
  user: { id: string; email: string };
}

interface Collection {
  id: string;
  current_version: string;
}

interface NoteObject {
  id: string;
  collection_id: string;
  version: string;
  deleted: boolean;
  blob_key: string;
}

const health = api<Health>('/health');
assert.deepStrictEqual(health, { status: 'ok', db: 'connected' });
assert.strictEqual(exec(['curl', '-fsS', 'http://127.0.0.1:3000/health'], true), '{"status":"ok","db":"connected"}');
exec(['nginx', '-t']);
exec(['pg_isready', '-h', '/var/run/postgresql', '-U', 'futo_notes']);
assert.strictEqual(exec(['psql', '-h', '/var/run/postgresql', '-U', 'futo_notes', '-d', 'futo_notes', '-tAc', 'SELECT 1'], true), '1');

const capability = api<{ name: string; auth_mode: string }>('/');
assert.strictEqual(capability.name, 'futo-notes');
assert.strictEqual(capability.auth_mode, 'password');
const login = api<Login>('/api/auth/password/login', {
  method: 'POST',
  body: { password: 'test-password-not-for-production' },
});
assert(login.token, 'Password login did not return a session token');
assert.strictEqual(login.user.email, 'local@futo-notes.local');
assert.strictEqual(api<{ user: { id: string } }>('/api/auth', { token: login.token }).user.id, login.user.id);

const stateFile = `${stateDir}/object.json`;
let persisted: PersistedObject;
if (phase === 'initial') {
  const collectionResponse = api<{ collection: Collection }>('/api/collections', {
    method: 'POST',
    token: login.token,
  });
  const collectionId = collectionResponse.collection.id;
  assert(collectionId, 'Collection was not created');

  const keyResponse = api<{ key: { key_salt: string; encrypted_vault_key: string } }>(`/api/collections/${collectionId}/key`, {
    method: 'PUT',
    token: login.token,
    body: {
      key_salt: 'ci-salt',
      key_kdf: { kdf: 'ci-test', iterations: 1 },
      encrypted_vault_key: 'ci-encrypted-vault-key',
    },
  });
  assert.strictEqual(keyResponse.key.key_salt, 'ci-salt');
  assert.strictEqual(keyResponse.key.encrypted_vault_key, 'ci-encrypted-vault-key');

  const created = api<{ object: NoteObject; collectionVersion: number }>(`/api/collections/${collectionId}/blob-objects`, {
    method: 'POST',
    token: login.token,
    raw: 'ci-encrypted-note-v1',
    headers: ['Mutation-Id: ci-create-note-v1'],
  });
  assert.strictEqual(created.object.collection_id, collectionId);
  assert.strictEqual(created.object.version, '1');
  assert.strictEqual(created.object.deleted, false);
  assert(created.object.blob_key, 'Created object has no blob key');
  assert.strictEqual(created.collectionVersion, 1);
  persisted = { collectionId, objectId: created.object.id, blobKey: created.object.blob_key };
  fs.writeFileSync(stateFile, `${JSON.stringify(persisted)}\n`);
} else {
  persisted = JSON.parse(fs.readFileSync(stateFile, 'utf8')) as PersistedObject;
}

const key = api<{ key: { key_salt: string; encrypted_vault_key: string } }>(`/api/collections/${persisted.collectionId}/key`, {
  token: login.token,
});
assert.strictEqual(key.key.key_salt, 'ci-salt');
assert.strictEqual(key.key.encrypted_vault_key, 'ci-encrypted-vault-key');
const objectResponse = api<{ object: NoteObject }>(`/api/collections/${persisted.collectionId}/objects/${persisted.objectId}`, {
  token: login.token,
});
assert.strictEqual(objectResponse.object.id, persisted.objectId);
assert.strictEqual(objectResponse.object.blob_key, persisted.blobKey);
assert.strictEqual(objectResponse.object.deleted, false);
const blob = exec([
  'curl', '-kfsS', '-H', `Authorization: Bearer ${login.token}`,
  `https://127.0.0.1:8080/api/blobs/${persisted.blobKey}`,
], true);
assert.strictEqual(blob, 'ci-encrypted-note-v1', 'Encrypted note blob did not persist');
assert.strictEqual(
  exec(['psql', '-h', '/var/run/postgresql', '-U', 'futo_notes', '-d', 'futo_notes', '-tAc', `SELECT blob_key FROM public.objects WHERE id = '${persisted.objectId}'`], true),
  persisted.blobKey,
  'PostgreSQL object record did not persist',
);

console.log(`FUTO Notes ${phase} checks passed`);
