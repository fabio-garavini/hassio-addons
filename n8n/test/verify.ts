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

interface Health {
  status: string;
}

const health = JSON.parse(exec(['curl', '-kfsS', 'https://127.0.0.1:5678/healthz'], true)) as Health;
assert.strictEqual(health.status, 'ok');
assert.strictEqual(exec(['redis-cli', '-s', '/var/run/redis/redis.sock', 'PING'], true), 'PONG');
assert.strictEqual(exec(['redis-cli', '-h', '127.0.0.1', 'PING'], true), 'PONG');
exec(['nc', '-z', '127.0.0.1', '5679']);
const runnerHealth = JSON.parse(exec(['curl', '-fsS', 'http://127.0.0.1:5680/healthz'], true)) as Health;
assert.strictEqual(runnerHealth.status, 'ok', 'Task runner launcher is not healthy');

const workflowFile = `${stateDir}/workflow.json`;
if (phase === 'initial') {
  fs.writeFileSync(workflowFile, `${JSON.stringify({
    id: 'ci-persistence',
    name: 'CI durable workflow',
    nodes: [
      {
        parameters: {},
        id: 'manual-trigger',
        name: 'Manual trigger',
        type: 'n8n-nodes-base.manualTrigger',
        typeVersion: 1,
        position: [0, 0],
      },
      {
        parameters: {
          assignments: {
            assignments: [{ id: 'ci-result', name: 'result', value: 'ci-ok', type: 'string' }],
          },
          options: {},
        },
        id: 'set-result',
        name: 'Set result',
        type: 'n8n-nodes-base.set',
        typeVersion: 3.4,
        position: [220, 0],
      },
    ],
    connections: {
      'Manual trigger': {
        main: [[{ node: 'Set result', type: 'main', index: 0 }]],
      },
    },
    settings: { executionOrder: 'v1' },
  }, null, 2)}\n`);
  compose(['cp', workflowFile, `${service}:/tmp/ci-workflow.json`]);
  exec(['n8n', 'import:workflow', '--input=/tmp/ci-workflow.json']);
}

assert(exec(['n8n', 'list:workflow'], true).split('\n').includes('ci-persistence|CI durable workflow'));
exec(['n8n', 'export:workflow', '--id=ci-persistence', '--output=/tmp/ci-exported.json']);
const exported = JSON.parse(exec(['cat', '/tmp/ci-exported.json'], true)) as Array<{
  id: string;
  name: string;
  nodes: Array<{ name: string }>;
}>;
assert.strictEqual(exported.length, 1);
assert.strictEqual(exported[0]?.id, 'ci-persistence');
assert.strictEqual(exported[0]?.name, 'CI durable workflow');
assert.deepStrictEqual(exported[0]?.nodes.map((node) => node.name), ['Manual trigger', 'Set result']);

const execution = exec([
  'env', 'N8N_RUNNERS_BROKER_PORT=5690', 'n8n', 'execute', '--id=ci-persistence', '--rawOutput',
], true);
assert(/"status"\s*:\s*"success"/.test(execution), `Workflow execution failed: ${execution}`);
assert(/"result"\s*:\s*"ci-ok"/.test(execution), `Workflow result was not produced: ${execution}`);

const encryptionKey = JSON.parse(exec(['cat', '/config/.n8n/config'], true)) as { encryptionKey?: string };
assert(encryptionKey.encryptionKey, 'n8n encryption key is missing');
const keyFile = `${stateDir}/encryption-key`;
if (phase === 'initial') {
  fs.writeFileSync(keyFile, `${encryptionKey.encryptionKey}\n`);
} else {
  assert.strictEqual(encryptionKey.encryptionKey, fs.readFileSync(keyFile, 'utf8').trim(), 'n8n encryption key changed after restart');
}

console.log(`n8n ${phase} checks passed`);
