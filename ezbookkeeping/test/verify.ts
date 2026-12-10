import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface ApiOptions {
  method?: string;
  body?: unknown;
  token?: string;
}

interface ApiEnvelope<T> {
  success: boolean;
  result: T;
}

interface Ids {
  account: string;
  parentCategory: string;
  category: string;
  transaction: string;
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

function api<T>(path: string, { method = 'GET', body, token }: ApiOptions = {}): T {
  const args = ['curl', '-kfsS', '-X', method, '-H', 'X-Timezone-Offset: 0'];
  if (token) args.push('-H', `Authorization: Bearer ${token}`);
  if (body !== undefined) args.push('-H', 'Content-Type: application/json', '-d', JSON.stringify(body));
  args.push(`https://127.0.0.1:8080${path}`);
  const response = JSON.parse(exec(args, true)) as ApiEnvelope<T>;
  assert.strictEqual(response.success, true, JSON.stringify(response));
  return response.result;
}

exec(['nginx', '-t']);
exec(['test', '-s', '/config/ezbookkeeping.db']);
assert.strictEqual(
  (JSON.parse(exec(['curl', '-fsS', 'http://127.0.0.1:80/healthz.json'], true)) as ApiEnvelope<unknown>).success,
  true,
  'Backend health check failed',
);
assert.strictEqual(api<unknown>('/healthz.json') !== undefined, true, 'TLS health check failed');

const credentials = { loginName: 'ciuser', password: 'test-password' };
const idsFile = `${stateDir}/bookkeeping-ids.json`;
let ids: Ids;

if (phase === 'initial') {
  api('/api/register.json', {
    method: 'POST',
    body: {
      username: credentials.loginName,
      email: 'ci@example.test',
      nickname: 'CI',
      password: credentials.password,
      language: 'en',
      defaultCurrency: 'USD',
      firstDayOfWeek: 1,
      expenseAmountColor: 0,
      incomeAmountColor: 0,
      categories: [],
    },
  });

  const token = api<{ token: string }>('/api/authorize.json', { method: 'POST', body: credentials }).token;
  const account = api<{ id: string }>('/api/v1/accounts/add.json', {
    method: 'POST',
    token,
    body: {
      name: 'CI Cash', category: 1, type: 1, icon: '1', iconType: 0, color: 'ff0000',
      currency: 'USD', balance: '10000', balanceTime: 1700000000, comment: 'CI account',
    },
  });
  const parentCategory = api<{ id: string }>('/api/v1/transaction/categories/add.json', {
    method: 'POST',
    token,
    body: { name: 'CI Expense', type: 2, parentId: '0', icon: '1', iconType: 0, color: '00ff00' },
  });
  const category = api<{ id: string }>('/api/v1/transaction/categories/add.json', {
    method: 'POST',
    token,
    body: {
      name: 'CI Expense Detail', type: 2, parentId: parentCategory.id, icon: '1', iconType: 0, color: '00ff00',
    },
  });
  const transaction = api<{ id: string }>('/api/v1/transactions/add.json', {
    method: 'POST',
    token,
    body: {
      type: 3, categoryId: category.id, time: 1700000100, utcOffset: 0,
      sourceAccountId: account.id, sourceAmount: 1234, comment: 'CI persistence',
    },
  });
  ids = { account: account.id, parentCategory: parentCategory.id, category: category.id, transaction: transaction.id };
  fs.writeFileSync(idsFile, `${JSON.stringify(ids)}\n`);
} else {
  ids = JSON.parse(fs.readFileSync(idsFile, 'utf8')) as Ids;
}

const token = api<{ token: string }>('/api/authorize.json', { method: 'POST', body: credentials }).token;
assert(token, 'Login did not return a token');
const profile = api<{ username: string }>('/api/v1/users/profile/get.json', { token });
assert.strictEqual(profile.username, credentials.loginName);

const transaction = api<{
  id: string;
  type: number;
  categoryId: string;
  sourceAccountId: string;
  sourceAmount: number;
  time: number;
  comment: string;
  category?: { id: string; parentId: string; name: string };
}>(`/api/v1/transactions/get.json?id=${ids.transaction}`, { token });
assert.strictEqual(transaction.id, ids.transaction);
assert.strictEqual(transaction.type, 3);
assert.strictEqual(transaction.categoryId, ids.category);
assert.strictEqual(transaction.sourceAccountId, ids.account);
assert.strictEqual(transaction.sourceAmount, 1234);
assert.strictEqual(transaction.time, 1700000100);
assert.strictEqual(transaction.comment, 'CI persistence');
assert.strictEqual(transaction.category?.parentId, ids.parentCategory);
assert.strictEqual(transaction.category?.name, 'CI Expense Detail');

const account = api<{ id: string; name: string; balance: string }>(`/api/v1/accounts/get.json?id=${ids.account}`, { token });
assert.strictEqual(account.id, ids.account);
assert.strictEqual(account.name, 'CI Cash');
assert.strictEqual(account.balance, '8766', 'Expense was not reflected in the durable account balance');

console.log(`ezBookkeeping ${phase} checks passed`);
