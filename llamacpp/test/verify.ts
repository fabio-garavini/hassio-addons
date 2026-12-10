import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface ModelList {
  object: string;
  data: unknown[];
}

interface RouterProps {
  role: string;
  max_instances: number;
  models_autoload: boolean;
  model_path: string;
  ui_settings: Record<string, unknown>;
  build_info: string;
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

function api<T>(path: string, authenticated = true): T {
  const args = ['curl', '-fsS'];
  if (authenticated) args.push('-H', 'Authorization: Bearer ci-llama-key');
  args.push(`http://127.0.0.1:9931${path}`);
  return JSON.parse(exec(args, true)) as T;
}

const version = exec(['sh', '-c', '/app/llama-server --version 2>&1'], true);
assert(version.includes('build 12359'), version);
assert(!exec(['ldd', '/app/llama-server'], true).includes('not found'), 'llama-server has missing shared libraries');
exec(['nginx', '-t']);
assert.strictEqual(exec(['/command/with-contenv', 'printenv', 'LLAMA_ARG_OFFLINE'], true), 'true');
assert.strictEqual(exec(['/command/with-contenv', 'printenv', 'HF_HOME'], true), '/data/cache');
exec(['test', '-d', '/data/models']);
exec(['test', '-d', '/data/cache']);

assert.strictEqual(api<{ status: string }>('/health', false).status, 'ok');
const models = api<ModelList>('/models');
assert.strictEqual(models.object, 'list');
assert.deepStrictEqual(models.data, [], 'The offline test must not download or discover external models');
const props = api<RouterProps>('/props');
assert.strictEqual(props.role, 'router');
assert.strictEqual(props.max_instances, 2);
assert.strictEqual(props.models_autoload, true);
assert.strictEqual(props.model_path, 'none');
assert.strictEqual(props.build_info, 'b12359-b1b770d90');
assert.deepStrictEqual(props.ui_settings, { ciSetting: 'persisted' });

const nginxProps = JSON.parse(exec([
  'curl', '-fsS', '-H', 'Authorization: Bearer ci-llama-key', 'http://127.0.0.1:8080/props',
], true)) as RouterProps;
assert.deepStrictEqual(nginxProps, props, 'nginx did not proxy the llama.cpp router API');

const completionArgs = [
  'curl', '-sS', '-o', '/dev/null', '-w', '%{http_code}', '-H', 'Content-Type: application/json',
  '-d', '{"model":"ci-no-model","messages":[{"role":"user","content":"hello"}],"max_tokens":1}',
  'http://127.0.0.1:9931/v1/chat/completions',
];
assert.strictEqual(exec(completionArgs, true), '401', 'Protected inference API accepted a missing API key');
completionArgs.splice(4, 0, '-H', 'Authorization: Bearer ci-llama-key');
assert.strictEqual(exec(completionArgs, true), '400', 'An unknown local model should fail without downloading anything');
assert.strictEqual(
  exec(['curl', '-sS', '-o', '/dev/null', '-w', '%{http_code}', 'http://127.0.0.1:8099/'], true),
  '403',
  'Ingress should reject requests without Supervisor authentication',
);
assert.strictEqual(exec(['find', '/data/models', '/data/cache', '-name', '*.gguf', '-print', '-quit'], true), '');

const stateFile = `${stateDir}/router.json`;
if (phase === 'initial') {
  fs.writeFileSync(stateFile, `${JSON.stringify({ models, props }, null, 2)}\n`);
} else {
  assert.deepStrictEqual(
    { models, props },
    JSON.parse(fs.readFileSync(stateFile, 'utf8')) as { models: ModelList; props: RouterProps },
    'Offline router configuration or model state changed after restart',
  );
}

console.log(`llama.cpp ${phase} checks passed`);
