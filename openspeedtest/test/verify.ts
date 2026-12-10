import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface TestState {
  homepageHash: string;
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

function http(path: string, https = false): string {
  const args = ['wget', '-q', '-O', '-'];
  if (https) args.push('--no-check-certificate');
  args.push(`http${https ? 's' : ''}://127.0.0.1:${https ? '3001' : '3000'}${path}`);
  return exec(args, true);
}

exec(['nginx', '-t']);
const homepage = http('/');
assert.match(homepage, /<html[\s>]/i, 'OpenSpeedTest homepage was not rendered');
assert.match(homepage, /OpenSpeedTest/i, 'OpenSpeedTest branding is missing');
assert.strictEqual(http('/'), homepage, 'HTTP homepage responses are inconsistent');
assert.strictEqual(http('/', true), homepage, 'HTTPS homepage differs from HTTP');

const assets = Array.from(homepage.matchAll(/(?:src|href)=["']([^"']+\.(?:js|css))(?:\?[^"']*)?["']/gi), (match) => match[1]);
assert(assets.some((asset) => asset.endsWith('.js')), 'Homepage references no JavaScript assets');
assert(assets.some((asset) => asset.endsWith('.css')), 'Homepage references no stylesheet assets');
for (const asset of new Set(assets)) {
  const path = asset.startsWith('/') ? asset : `/${asset}`;
  assert(http(path).length > 100, `Static asset is empty: ${path}`);
}

// Exercise the actual payload endpoints used by the browser speed test.
exec(['sh', '-c', [
  'wget -q -O /tmp/hassio-ci-download http://127.0.0.1:3000/downloading',
  'test "$(wc -c < /tmp/hassio-ci-download)" -eq 31457280',
  'rm /tmp/hassio-ci-download',
].join(' && ')]);
exec(['wget', '-q', '-O', '/dev/null', '--post-data=hassio-ci-upload', 'http://127.0.0.1:3000/upload']);

const stateFile = `${stateDir}/state.json`;
const homepageHash = createHash('sha256').update(homepage).digest('hex');
if (phase === 'initial') {
  const state: TestState = { homepageHash };
  fs.writeFileSync(stateFile, `${JSON.stringify(state, null, 2)}\n`);
} else {
  const previous = JSON.parse(fs.readFileSync(stateFile, 'utf8')) as TestState;
  assert.strictEqual(homepageHash, previous.homepageHash, 'OpenSpeedTest homepage changed after restart');
}

console.log(`OpenSpeedTest ${phase} checks passed (HTTP/HTTPS, static assets, 30 MiB download, upload)`);
