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

function psql(sql: string, capture = true): string {
  return exec(['psql', '-v', 'ON_ERROR_STOP=1', '-U', 'homeassistant', '-d', 'homeassistant', '-tAc', sql], capture);
}

exec(['pg_isready', '-U', 'homeassistant', '-d', 'homeassistant']);
assert.match(psql('SHOW server_version'), /^16\./, 'PostgreSQL 16 is not running');
assert.strictEqual(psql('SHOW data_directory'), '/config');
assert.strictEqual(psql('SHOW random_page_cost'), '1.2', 'SSD storage settings were not applied');
assert.strictEqual(psql('SHOW shared_preload_libraries'), 'vchord.so, vectors.so');
assert.strictEqual(
  exec(['sh', '-c', 'PGPASSWORD=secure_password psql -h 127.0.0.1 -U homeassistant -d homeassistant -tAc "SELECT 1"'], true),
  '1',
  'Password authentication over TCP failed',
);

if (phase === 'initial') {
  psql('CREATE EXTENSION IF NOT EXISTS vector', false);
  psql('CREATE EXTENSION IF NOT EXISTS vchord', false);
  psql('CREATE EXTENSION IF NOT EXISTS vectors', false);
  psql(`
    CREATE TABLE app_ci_persistence (
      id integer PRIMARY KEY,
      note text NOT NULL,
      embedding vector(3) NOT NULL
    );
    INSERT INTO app_ci_persistence VALUES (1, 'persisted across restart', '[1,2,3]');
    CREATE INDEX app_ci_persistence_embedding_idx
      ON app_ci_persistence USING vchordrq (embedding vector_l2_ops);
  `, false);
}

assert.deepStrictEqual(
  JSON.parse(psql("SELECT json_agg(extname ORDER BY extname) FROM pg_extension WHERE extname IN ('vector', 'vchord', 'vectors')")) as string[],
  ['vchord', 'vector', 'vectors'],
  'PostgreSQL extensions are missing after restart',
);
assert.strictEqual(psql("SELECT 1 FROM pg_indexes WHERE tablename = 'app_ci_persistence' AND indexname = 'app_ci_persistence_embedding_idx'"), '1');
assert.deepStrictEqual(
  JSON.parse(psql("SELECT json_build_object('id', id, 'note', note, 'embedding', embedding::text) FROM app_ci_persistence WHERE id = 1")),
  { id: 1, note: 'persisted across restart', embedding: '[1,2,3]' },
  'Table row or vector value did not persist',
);
assert.strictEqual(psql("SELECT 1 FROM app_ci_persistence WHERE embedding <-> '[1,2,3.5]'::vector < 1"), '1', 'pgvector distance query failed');

console.log(`PostgreSQL ${phase} checks passed`);
