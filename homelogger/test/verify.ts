import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface Appliance {
  id: number;
  applianceName: string;
  manufacturer: string;
  modelNumber: string;
  serialNumber: string;
  yearPurchased: string;
  purchasePrice: string;
  location: string;
  type: string;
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

function jsonCurl<T>(url: string, body?: unknown): T {
  const args = ['curl'];
  if (url.startsWith('https:')) args.push('-k');
  args.push('-fsS');
  if (body !== undefined) args.push('-H', 'Content-Type: application/json', '-d', JSON.stringify(body));
  args.push(url);
  return JSON.parse(exec(args, true)) as T;
}

function checkHealth(url: string): void {
  const health = jsonCurl<{ status: string; db: string; demo: boolean; currency: string }>(`${url}/api/health`);
  assert.strictEqual(health.status, 'ok');
  assert.strictEqual(health.db, 'ok');
  assert.strictEqual(health.demo, false);
  assert.strictEqual(health.currency, 'USD');
}

exec(['nginx', '-t']);
exec(['test', '-s', '/config/homelogger/db/homelogger.db']);
assert.strictEqual(exec(['readlink', '-f', '/root/data'], true), '/config/homelogger');
checkHealth('http://127.0.0.1:80');
checkHealth('https://127.0.0.1:8080');

const expected = {
  applianceName: 'CI Boiler',
  manufacturer: 'Example Industries',
  modelNumber: 'CI-100',
  serialNumber: 'CI-PERSISTENCE',
  yearPurchased: '2024',
  purchasePrice: '1234.50',
  location: 'Utility Room',
  type: 'HVAC',
};
const idFile = `${stateDir}/appliance-id`;
let id: number;

if (phase === 'initial') {
  const appliance = jsonCurl<Appliance>('https://127.0.0.1:8080/api/appliances/add', expected);
  assert(appliance.id > 0, 'Appliance creation did not return an ID');
  id = appliance.id;
  fs.writeFileSync(idFile, `${id}\n`);
} else {
  id = Number(fs.readFileSync(idFile, 'utf8').trim());
  assert(Number.isInteger(id) && id > 0, 'Saved appliance ID is invalid');
}

const appliances = jsonCurl<Appliance[]>('https://127.0.0.1:8080/api/appliances');
const appliance = appliances.find((item) => item.id === id);
assert(appliance, `Appliance ${id} was not found after ${phase} startup`);
assert.strictEqual(appliance.applianceName, expected.applianceName);
assert.strictEqual(appliance.manufacturer, expected.manufacturer);
assert.strictEqual(appliance.modelNumber, expected.modelNumber);
assert.strictEqual(appliance.serialNumber, expected.serialNumber);
assert.strictEqual(appliance.yearPurchased, expected.yearPurchased);
assert.strictEqual(appliance.purchasePrice, expected.purchasePrice);
assert.strictEqual(appliance.location, expected.location);
assert.strictEqual(appliance.type, expected.type);

console.log(`HomeLogger ${phase} checks passed`);
