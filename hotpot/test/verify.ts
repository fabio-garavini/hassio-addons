import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface ActivityInfo {
  file_name: string;
  title: string | null;
  start_time: string | null;
  created_at: string | null;
  properties: Record<string, unknown>;
  tile_count: number;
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

function curlText(baseUrl: string, path: string): string {
  const args = ['curl'];
  if (baseUrl.startsWith('https:')) args.push('-k');
  args.push('-fsS', `${baseUrl}${path}`);
  return exec(args, true);
}

exec(['nginx', '-t']);
exec(['test', '-s', '/config/hotpot.sqlite3']);
exec(['test', '!', '-e', '/data/hotpot.sqlite3']);
assert.strictEqual(
  exec(['sha256sum', '/share/hotpot/sample.fit'], true).split(/\s+/)[0],
  'c255847ab508e5dc291fc9df501bc03498c899334f18275e174e29cbd5bae954',
  'FIT seed fixture changed',
);
assert.strictEqual(curlText('http://127.0.0.1:8081', '/api/activity-count'), '1');
assert.strictEqual(curlText('https://127.0.0.1:8080', '/api/activity-count'), '1');

const ingress = exec([
  'curl', '-kfsS', '--compressed', '-H', 'X-Ingress-Path: /api/hassio_ingress/test',
  'https://127.0.0.1:8080/',
], true);
assert(ingress.includes('src="/api/hassio_ingress/test/static/main.js"'), 'Ingress asset URL was not rewritten');
assert.strictEqual(exec([
  'curl', '-sS', '-o', '/dev/null', '-w', '%{http_code}', 'http://127.0.0.1:8099/',
], true), '403', 'Ingress port bypassed path validation');

const activityLines = exec(['hotpot', '--db', '/config/hotpot.sqlite3', 'activities'], true).split('\n');
assert.strictEqual(activityLines.length, 1, 'Expected exactly one imported activity');
const activity = JSON.parse(activityLines[0]) as ActivityInfo;
assert(activity.file_name.endsWith('/sample.fit'), 'Imported activity does not reference the FIT fixture');
assert(activity.tile_count > 0, 'FIT import did not generate activity tiles');

const activityFile = `${stateDir}/activity.json`;
if (phase === 'initial') {
  fs.writeFileSync(activityFile, `${JSON.stringify(activity)}\n`);
  exec([
    'hotpot', '--db', '/config/hotpot.sqlite3', 'mask', 'add', 'ci-persistence',
    '--latlng=-45.123,-120.456', '--radius', '123',
  ]);
} else {
  assert.deepStrictEqual(activity, JSON.parse(fs.readFileSync(activityFile, 'utf8')) as ActivityInfo);
}

const masks = exec(['hotpot', '--db', '/config/hotpot.sqlite3', 'mask', 'list'], true);
assert(
  masks.includes('ci-persistence - -45.12300,-120.45600 (radius: 123m)'),
  'Privacy mask did not persist in the Hotpot database',
);

let renderedTile = false;
for (let x = 0; x < 4 && !renderedTile; x++) {
  for (let y = 0; y < 4 && !renderedTile; y++) {
    exec(['rm', '-f', '/tmp/hotpot-ci-tile.png']);
    const status = exec([
      'curl', '-kfsS', '-o', '/tmp/hotpot-ci-tile.png', '-w', '%{http_code}',
      `https://127.0.0.1:8080/tile/2/${x}/${y}`,
    ], true);
    assert(status === '200' || status === '204', `Unexpected tile response: ${status}`);
    if (status === '200') {
      assert.strictEqual(
        exec(['od', '-An', '-tx1', '-N8', '/tmp/hotpot-ci-tile.png'], true).replace(/\s+/g, ' ').trim(),
        '89 50 4e 47 0d 0a 1a 0a',
        'Tile endpoint did not return a PNG',
      );
      renderedTile = true;
    }
  }
}
assert(renderedTile, 'No non-empty tile rendered the imported FIT activity');

console.log(`Hotpot ${phase} checks passed`);
