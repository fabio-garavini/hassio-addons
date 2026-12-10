import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface ApiOptions {
  method?: string;
  body?: unknown;
  tls?: boolean;
}

interface Vendor {
  id: number;
  name: string;
  external_id: string;
}

interface Filament {
  id: number;
  name: string;
  material: string;
  weight: number;
  vendor: Vendor;
}

interface Spool {
  id: number;
  remaining_weight: number;
  used_weight: number;
  location: string;
  lot_nr: string;
  filament: Filament;
}

interface TestState {
  vendorId: number;
  filamentId: number;
  spoolId: number;
  certificateSha256: string;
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
const stateFile = `${stateDir}/state.json`;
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

function api<T>(path: string, { method = 'GET', body, tls = false }: ApiOptions = {}): T {
  const args = ['curl', '-fsS', '-X', method];
  if (tls) args.push('-k');
  if (body !== undefined) args.push('-H', 'Content-Type: application/json', '-d', JSON.stringify(body));
  args.push(`${tls ? 'https://127.0.0.1:8080' : 'http://127.0.0.1:8000'}${path}`);
  return JSON.parse(exec(args, true)) as T;
}

exec(['nginx', '-t']);
exec(['test', '-s', '/data/ssl/fullchain.pem']);
exec(['test', '-s', '/data/ssl/privkey.pem']);
const info = api<{ data_dir: string; db_type: string }>('/api/v1/info');
assert.strictEqual(info.data_dir, '/home/app/.local/share/spoolman');
assert.strictEqual(info.db_type, 'sqlite');
assert.strictEqual(api<{ status: string }>('/api/v1/health', { tls: true }).status, 'healthy');

const certificateSha256 = exec(['sha256sum', '/data/ssl/fullchain.pem'], true).split(/\s+/)[0];
let state: TestState;
if (phase === 'initial') {
  const vendor = api<Vendor>('/api/v1/vendor', {
    method: 'POST',
    body: { name: 'CI Vendor', external_id: 'app-ci' },
  });
  const filament = api<Filament>('/api/v1/filament', {
    method: 'POST',
    body: {
      name: 'CI PLA',
      vendor_id: vendor.id,
      material: 'PLA',
      density: 1.24,
      diameter: 1.75,
      weight: 1000,
      color_hex: '336699',
      external_id: 'app-ci-pla',
    },
  });
  const spool = api<Spool>('/api/v1/spool', {
    method: 'POST',
    body: { filament_id: filament.id, initial_weight: 1000, remaining_weight: 750, location: 'CI Shelf', lot_nr: 'CI-LOT-001' },
  });
  state = { vendorId: vendor.id, filamentId: filament.id, spoolId: spool.id, certificateSha256 };
  fs.writeFileSync(stateFile, `${JSON.stringify(state)}\n`);
} else {
  state = JSON.parse(fs.readFileSync(stateFile, 'utf8')) as TestState;
  assert.strictEqual(certificateSha256, state.certificateSha256, 'TLS certificate changed after restart');
}

const vendor = api<Vendor>(`/api/v1/vendor/${state.vendorId}`, { tls: true });
const filament = api<Filament>(`/api/v1/filament/${state.filamentId}`, { tls: true });
const spool = api<Spool>(`/api/v1/spool/${state.spoolId}`, { tls: true });
assert.strictEqual(vendor.name, 'CI Vendor');
assert.strictEqual(vendor.external_id, 'app-ci');
assert.strictEqual(filament.name, 'CI PLA');
assert.strictEqual(filament.vendor.id, vendor.id);
assert.strictEqual(filament.weight, 1000);
assert.strictEqual(spool.filament.id, filament.id);
assert.strictEqual(spool.remaining_weight, 750);
assert.strictEqual(spool.used_weight, 250);
assert.strictEqual(spool.location, 'CI Shelf');
assert.strictEqual(spool.lot_nr, 'CI-LOT-001');

const databaseRow = JSON.parse(exec(['python3', '-c', `
import json, sqlite3, sys
db = sqlite3.connect('file:/home/app/.local/share/spoolman/spoolman.db?mode=ro', uri=True)
assert db.execute('PRAGMA integrity_check').fetchone()[0] == 'ok'
row = db.execute('''
  SELECT v.name, f.name, s.initial_weight, s.used_weight, s.location, s.lot_nr
  FROM spool s
  JOIN filament f ON f.id = s.filament_id
  JOIN vendor v ON v.id = f.vendor_id
  WHERE s.id = ?
''', (int(sys.argv[1]),)).fetchone()
print(json.dumps(row))
`, String(state.spoolId)], true)) as unknown[];
assert.deepStrictEqual(databaseRow, ['CI Vendor', 'CI PLA', 1000, 250, 'CI Shelf', 'CI-LOT-001'], 'Native SQLite state did not persist');

console.log(`Spoolman ${phase} checks passed`);
