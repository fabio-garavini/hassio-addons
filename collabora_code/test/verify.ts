import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { get as httpsGet } from 'node:https';
import { setTimeout as sleep } from 'node:timers/promises';

type Phase = 'initial' | 'restart';

interface Capabilities {
  'convert-to': { available: boolean };
  hasMobileSupport: boolean;
  productName: string;
  productVersion: string;
}

interface TestState {
  discoveryHash: string;
  productVersion: string;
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

assert(compose(['ps', '--status', 'running', '--services'], true).split('\n').includes(service));

// The upstream Collabora image has no shell or HTTP client. Probe its published
// HTTPS endpoint from the test runner instead of adding tools to the image.
function https(path: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const request = httpsGet({
      hostname: '127.0.0.1',
      port: 9980,
      path,
      rejectUnauthorized: false,
    }, (response) => {
      if (response.statusCode !== 200) {
        response.resume();
        reject(new Error(`GET ${path} returned HTTP ${response.statusCode}`));
        return;
      }
      response.setEncoding('utf8');
      let body = '';
      response.on('data', (chunk: string) => { body += chunk; });
      response.on('end', () => resolve(body));
      response.on('error', reject);
    });
    request.setTimeout(10000, () => request.destroy(new Error(`GET ${path} timed out`)));
    request.on('error', reject);
    request.end();
  });
}

let discovery = '';
for (let attempt = 0; attempt < 60; attempt++) {
  try {
    discovery = await https('/hosting/discovery');
    break;
  } catch (error) {
    if (attempt === 59) throw error;
    await sleep(2000);
  }
}
assert.match(discovery, /<wopi-discovery>/, 'Collabora WOPI discovery document is missing');
assert.match(discovery, /<app\s/i, 'WOPI discovery advertises no applications');
assert.match(discovery, /<action\s/i, 'WOPI discovery advertises no document actions');
assert.match(discovery, /urlsrc=/i, 'WOPI actions have no document editor URL');
assert((discovery.match(/<action\s/gi) ?? []).length >= 10, 'Unexpectedly few WOPI document actions');

const capabilities = JSON.parse(await https('/hosting/capabilities')) as Capabilities;
assert.match(capabilities.productName, /Collabora/i);
assert.match(capabilities.productVersion, /^26\.04\./, 'Unexpected Collabora product version');
assert.strictEqual(capabilities['convert-to'].available, true, 'Document conversion is unavailable');
assert.strictEqual(capabilities.hasMobileSupport, true, 'Collabora mobile support is unavailable');

const stateFile = `${stateDir}/state.json`;
const state: TestState = {
  discoveryHash: createHash('sha256').update(discovery).digest('hex'),
  productVersion: capabilities.productVersion,
};
if (phase === 'initial') {
  fs.writeFileSync(stateFile, `${JSON.stringify(state, null, 2)}\n`);
} else {
  const previous = JSON.parse(fs.readFileSync(stateFile, 'utf8')) as TestState;
  assert.strictEqual(state.productVersion, previous.productVersion, 'Collabora version changed after restart');
  assert.strictEqual(state.discoveryHash, previous.discoveryHash, 'WOPI discovery changed after restart');
}

console.log(`Collabora CODE ${phase} checks passed (WOPI endpoints; no external WOPI host required)`);
