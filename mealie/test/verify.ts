import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface TokenResponse {
  access_token: string;
}

interface Recipe {
  id: string;
  slug: string;
  name: string;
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
  const args = ['curl', '-fsS', '-X', method];
  if (token) args.push('-H', `Authorization: Bearer ${token}`);
  if (body !== undefined) args.push('-H', 'Content-Type: application/json', '--data-binary', JSON.stringify(body));
  args.push(`http://127.0.0.1:9000/api${path}`);
  return JSON.parse(exec(args, true)) as T;
}

const appInfo = fs.readFileSync(new URL('../app_info.yaml', import.meta.url), 'utf8');
const expectedVersion = /^  current_version:\s*(\S+)\s*$/m.exec(appInfo)?.[1];
assert(expectedVersion, 'Mealie source.current_version is missing from app_info.yaml');

const about = api<{ version: string; production: boolean; allowSignup: boolean }>('/app/about');
assert.strictEqual(about.version, expectedVersion);
assert.strictEqual(about.production, true);
assert.strictEqual(about.allowSignup, false);
const auth = JSON.parse(exec([
  'curl', '-fsS', '-X', 'POST', '-H', 'Content-Type: application/x-www-form-urlencoded',
  '--data', 'username=changeme%40example.com&password=MyPassword',
  'http://127.0.0.1:9000/api/auth/token',
], true)) as TokenResponse;
assert(auth.access_token, 'Mealie default admin login failed');
exec(['test', '-s', '/app/data/mealie.db']);
exec(['test', '-s', '/app/data/.secret']);

const recipeFile = `${stateDir}/recipe-id`;
if (phase === 'initial') {
  const slug = api<string>('/recipes', 'POST', { name: 'CI persistence' }, auth.access_token);
  assert.strictEqual(slug, 'ci-persistence');
  const recipe = api<Recipe>(`/recipes/${slug}`, 'GET', undefined, auth.access_token);
  assert(recipe.id, 'Mealie did not assign the recipe a persistent ID');
  fs.writeFileSync(recipeFile, `${recipe.id}\n`);
}

const recipeId = fs.readFileSync(recipeFile, 'utf8').trim();
assert(/^[a-f0-9-]{36}$/.test(recipeId), 'Invalid saved recipe ID');
const recipe = api<Recipe>('/recipes/ci-persistence', 'GET', undefined, auth.access_token);
assert.strictEqual(recipe.id, recipeId, 'Recipe ID changed after restart');
assert.strictEqual(recipe.name, 'CI persistence');
const nativeName = exec(['/opt/mealie/bin/python', '-c', `
import sqlite3
connection = sqlite3.connect('file:/app/data/mealie.db?mode=ro', uri=True)
row = connection.execute('SELECT name FROM recipes WHERE slug = ?', ('ci-persistence',)).fetchone()
assert row is not None
print(row[0])
connection.close()
`], true);
assert.strictEqual(nativeName, 'CI persistence', 'Recipe row is missing from mealie.db');

console.log(`Mealie ${phase} checks passed`);
