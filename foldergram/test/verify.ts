import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface FeedItem {
  id: number;
  filename: string;
  sourcePath: string;
  width: number;
  height: number;
  mediaType: string;
  thumbnailUrl: string;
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

interface ExecOptions {
  capture?: boolean;
  cwd?: string;
}

function exec(args: string[], { capture = false, cwd }: ExecOptions = {}): string {
  const execArgs = ['exec', '-T'];
  if (cwd) execArgs.push('-w', cwd);
  execArgs.push(service, ...args);
  return compose(execArgs, capture);
}

function api<T>(baseUrl: string, path: string, body?: unknown): T {
  const args = ['curl'];
  if (baseUrl.startsWith('https:')) args.push('-k');
  args.push('-fsS');
  if (body !== undefined) {
    args.push('-H', 'X-Foldergram-Intent: 1', '-H', 'Content-Type: application/json', '-d', JSON.stringify(body));
  }
  args.push(`${baseUrl}${path}`);
  return JSON.parse(exec(args, { capture: true })) as T;
}

exec(['nginx', '-t']);
exec(['test', '-s', '/config/foldergram/db/gallery.sqlite']);
for (const baseUrl of ['http://127.0.0.1:4141', 'https://127.0.0.1:8080']) {
  const health = api<{
    ok: boolean;
    storage: { available: boolean; usingInMemoryDatabase: boolean };
  }>(baseUrl, '/api/health');
  assert.strictEqual(health.ok, true);
  assert.strictEqual(health.storage.available, true);
  assert.strictEqual(health.storage.usingInMemoryDatabase, false);
}

const ingress = exec([
  'curl', '-kfsS', '-H', 'X-Ingress-Path: /api/hassio_ingress/test', 'https://127.0.0.1:8080/',
], { capture: true });
assert(ingress.includes('<base href="/api/hassio_ingress/test/"'), 'Ingress base URL was not rewritten');
assert.strictEqual(exec([
  'curl', '-sS', '-o', '/dev/null', '-w', '%{http_code}', 'http://127.0.0.1:8099/',
], { capture: true }), '403', 'Ingress port bypassed path validation');

const idFile = `${stateDir}/image-id`;
let id: number;
if (phase === 'initial') {
  exec(['node', '--input-type=module', '-e', `
    import fs from 'node:fs';
    import sharp from 'sharp';
    fs.mkdirSync('/media/foldergram/ci-album', { recursive: true });
    await sharp({ create: { width: 16, height: 12, channels: 3, background: { r: 12, g: 34, b: 56 } } })
      .png().toFile('/media/foldergram/ci-album/persistence.png');
  `], { cwd: '/app/server' });
  const scan = api<{ ok: boolean; lastScan: { status: string; new_files: number } }>(
    'https://127.0.0.1:8080', '/api/admin/rescan', { repairDerivatives: true },
  );
  assert.strictEqual(scan.ok, true);
  assert.strictEqual(scan.lastScan.status, 'completed');
  assert.strictEqual(scan.lastScan.new_files, 1);

  const page = api<{ items: FeedItem[] }>(
    'https://127.0.0.1:8080', '/api/folders/ci-album/images?page=1&limit=10',
  );
  const image = page.items.find((item) => item.filename === 'persistence.png');
  assert(image, 'Scanned image was not indexed');
  id = image.id;
  fs.writeFileSync(idFile, `${id}\n`);
} else {
  id = Number(fs.readFileSync(idFile, 'utf8').trim());
  assert(Number.isInteger(id) && id > 0, 'Saved image ID is invalid');
}

const page = api<{ total: number; items: FeedItem[] }>(
  'https://127.0.0.1:8080', '/api/folders/ci-album/images?page=1&limit=10',
);
const image = page.items.find((item) => item.id === id);
assert(image, `Indexed image ${id} was not found after ${phase} startup`);
assert.strictEqual(page.total, 1);
assert.strictEqual(image.filename, 'persistence.png');
assert.strictEqual(image.sourcePath, 'ci-album/persistence.png');
assert.strictEqual(image.width, 16);
assert.strictEqual(image.height, 12);
assert.strictEqual(image.mediaType, 'image');

const row = JSON.parse(exec(['node', '--input-type=module', '-e', `
  import { DatabaseSync } from 'node:sqlite';
  const db = new DatabaseSync('/config/foldergram/db/gallery.sqlite', { readOnly: true });
  const row = db.prepare(
    'SELECT id, filename, width, height, thumbnail_path, preview_path FROM images WHERE id = ?',
  ).get(${id});
  console.log(JSON.stringify(row));
`], { cwd: '/app/server', capture: true })) as {
  id: number;
  filename: string;
  width: number;
  height: number;
  thumbnail_path: string;
  preview_path: string;
};
assert.strictEqual(row.id, id);
assert.strictEqual(row.filename, 'persistence.png');
assert.strictEqual(row.width, 16);
assert.strictEqual(row.height, 12);
exec(['test', '-s', `/config/foldergram/thumbnails/${row.thumbnail_path}`]);
exec(['test', '-s', `/config/foldergram/previews/${row.preview_path}`]);

exec(['curl', '-kfsS', '-o', '/tmp/foldergram-ci-thumbnail', `https://127.0.0.1:8080${image.thumbnailUrl}`]);
assert.strictEqual(exec(['head', '-c', '4', '/tmp/foldergram-ci-thumbnail'], { capture: true }), 'RIFF');
exec(['curl', '-kfsS', '-o', '/tmp/foldergram-ci-original', `https://127.0.0.1:8080/api/originals/${id}`]);
const sourceHash = exec(['sha256sum', '/media/foldergram/ci-album/persistence.png'], { capture: true }).split(/\s+/)[0];
const servedHash = exec(['sha256sum', '/tmp/foldergram-ci-original'], { capture: true }).split(/\s+/)[0];
assert.strictEqual(servedHash, sourceHash, 'Original media changed or was not served correctly');

console.log(`Foldergram ${phase} checks passed`);
