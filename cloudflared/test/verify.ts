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

console.log(exec(['cloudflared', '--version'], true));
exec(['jq', '-e', '.token == "" and .network_routings == [] and (.ingress | length == 2)', '/data/options.json']);
assert.strictEqual(
  exec(['s6-svstat', '-o', 'up', '/run/service/svc-cloudflared'], true),
  'true',
  'Cloudflared is not running under s6',
);
const expectedTunnelRuns = phase === 'initial' ? 'ci-tunnel' : 'ci-tunnel\nci-tunnel';
assert.strictEqual(
  exec(['cat', '/data/ci-tunnel-runs'], true),
  expectedTunnelRuns,
  'The production service did not run exactly once per startup',
);

const configPath = '/config/config.yml';
const configState = `${stateDir}/config.yml`;
exec(['test', '-s', configPath]);
if (phase === 'initial') {
  fs.writeFileSync(configState, `${exec(['cat', configPath], true)}\n`);
}
assert.strictEqual(
  `${exec(['cat', configPath], true)}\n`,
  fs.readFileSync(configState, 'utf8'),
  'Ingress configuration changed after restart',
);
assert.strictEqual(exec(['yq', '-r', '.originRequest.connectTimeout', configPath], true), '5s');
assert.strictEqual(exec(['yq', '-r', '.ingress[0].service', configPath], true), 'http://127.0.0.1:18080');
assert.strictEqual(exec(['yq', '-r', '."warp-routing".enabled // "absent"', configPath], true), 'absent');

// These subcommands parse and match locally; they never contact Cloudflare or need tunnel credentials.
const validation = exec([
  'bash', '-c', `cloudflared --no-autoupdate tunnel --config ${configPath} ingress validate 2>&1`,
], true);
assert.match(validation, /Validating rules/);
assert.doesNotMatch(validation, /unused keys detected|yaml:\s*unmarshal errors/i, validation);
const apiRule = exec(['bash', '-c', `cloudflared --no-autoupdate tunnel --config ${configPath} ingress rule https://app.example.test/api/health 2>&1`], true);
assert.match(apiRule, /Matched rule #0/);
assert.match(apiRule, /service: http:\/\/127\.0\.0\.1:18080/);
const fallbackRule = exec(['bash', '-c', `cloudflared --no-autoupdate tunnel --config ${configPath} ingress rule https://app.example.test/other 2>&1`], true);
assert.match(fallbackRule, /Matched rule #1/);
assert.match(fallbackRule, /service: http_status:503/);

console.log(`Cloudflared ${phase} checks passed`);
