import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface PersistedContact {
  userId: string;
  accountId: string;
  vaultId: string;
  contactId: string;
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
  return compose(['exec', '-T', '-w', '/var/www/html', service, ...args], capture);
}

function laravel<T>(code: string): T {
  const bootstrap = 'require "vendor/autoload.php"; $app = require "bootstrap/app.php"; $app->make(Illuminate\\Contracts\\Console\\Kernel::class)->bootstrap(); ';
  return JSON.parse(exec(['php', '-r', `${bootstrap}${code}`], true)) as T;
}

exec(['test', '-s', '/var/www/html/storage/database.sqlite']);
exec(['nginx', '-t']);
exec(['test', '-s', '/etc/nginx/includes/logging.conf']);
assert.strictEqual(exec(['curl', '-fsS', '-o', '/dev/null', '-w', '%{http_code}', 'http://127.0.0.1/login'], true), '200');
assert.strictEqual(exec(['curl', '-fsS', '-o', '/dev/null', '-w', '%{http_code}', 'http://127.0.0.1:8080/login'], true), '200');
const version = exec(['php', 'artisan', 'monica:getversion'], true);
assert(version.trim(), 'Monica version is missing');

const stateFile = `${stateDir}/contact.json`;
let persisted: PersistedContact;
if (phase === 'initial') {
  persisted = laravel<PersistedContact>(`
    $user = (new App\\Domains\\Settings\\CreateAccount\\Services\\CreateAccount)->execute([
      "first_name" => "CI",
      "last_name" => "Admin",
      "email" => "ci@example.test",
      "password" => "CI-password-Long-9!",
    ]);
    $vault = (new App\\Domains\\Vault\\ManageVault\\Services\\CreateVault)->execute([
      "account_id" => $user->account_id,
      "author_id" => $user->id,
      "type" => App\\Models\\Vault::TYPE_PERSONAL,
      "name" => "CI vault",
      "description" => "Durable test vault",
    ]);
    $contact = (new App\\Domains\\Contact\\ManageContact\\Services\\CreateContact)->execute([
      "account_id" => $user->account_id,
      "author_id" => $user->id,
      "vault_id" => $vault->id,
      "first_name" => "Ada",
      "last_name" => "Persistence",
      "listed" => true,
    ]);
    echo json_encode([
      "userId" => $user->id,
      "accountId" => $user->account_id,
      "vaultId" => $vault->id,
      "contactId" => $contact->id,
    ]);
  `);
  fs.writeFileSync(stateFile, `${JSON.stringify(persisted)}\n`);
} else {
  persisted = JSON.parse(fs.readFileSync(stateFile, 'utf8')) as PersistedContact;
}

const contact = laravel<{ id: string; vault_id: string; first_name: string; last_name: string; listed: boolean }>(`
  $contact = App\\Models\\Contact::findOrFail("${persisted.contactId}");
  echo json_encode($contact->only(["id", "vault_id", "first_name", "last_name", "listed"]));
`);
assert.strictEqual(contact.id, persisted.contactId);
assert.strictEqual(contact.vault_id, persisted.vaultId);
assert.strictEqual(contact.first_name, 'Ada');
assert.strictEqual(contact.last_name, 'Persistence');
assert.strictEqual(contact.listed, true);
const relationships = laravel<{ account: string; vault: string; user: string; feedItems: number }>(`
  $contact = App\\Models\\Contact::findOrFail("${persisted.contactId}");
  echo json_encode([
    "account" => App\\Models\\Vault::findOrFail("${persisted.vaultId}")->account_id,
    "vault" => $contact->vault_id,
    "user" => App\\Models\\User::findOrFail("${persisted.userId}")->account_id,
    "feedItems" => App\\Models\\ContactFeedItem::where("contact_id", $contact->id)->count(),
  ]);
`);
assert.strictEqual(relationships.account, persisted.accountId);
assert.strictEqual(relationships.vault, persisted.vaultId);
assert.strictEqual(relationships.user, persisted.accountId);
assert(relationships.feedItems >= 1, 'Contact creation feed item did not persist');

console.log(`Monica ${phase} checks passed`);
