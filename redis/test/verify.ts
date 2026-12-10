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

function redis(...args: string[]): string {
  return exec(['redis-cli', '--raw', ...args], true);
}

function config(name: string): string {
  const lines = redis('CONFIG', 'GET', name).split('\n');
  assert.strictEqual(lines[0], name);
  return lines[1];
}

assert.strictEqual(redis('PING'), 'PONG');
assert.strictEqual(config('dir'), '/config');
assert.strictEqual(config('maxmemory'), '268435456', 'redis_config maxmemory was not applied');
assert.strictEqual(config('maxmemory-policy'), 'allkeys-lru', 'redis_config policy was not applied');

if (phase === 'initial') {
  assert.strictEqual(redis('SET', 'app:ci:persistence', 'durable-value'), 'OK');
  assert.strictEqual(redis('JSON.SET', 'app:ci:json', '$', '{"source":"redis-stack","value":42}'), 'OK', 'RedisJSON is unavailable');
  assert.strictEqual(redis('TS.CREATE', 'app:ci:temperature'), 'OK', 'Redis TimeSeries is unavailable');
  assert.strictEqual(redis('TS.ADD', 'app:ci:temperature', '1', '21.5'), '1');
  assert.strictEqual(redis('SAVE'), 'OK', 'Redis RDB save failed');
}

assert.strictEqual(redis('GET', 'app:ci:persistence'), 'durable-value', 'Durable key did not survive restart');
assert.deepStrictEqual(
  JSON.parse(redis('JSON.GET', 'app:ci:json', '$')) as unknown,
  [{ source: 'redis-stack', value: 42 }],
  'RedisJSON value did not survive restart',
);
assert.strictEqual(redis('TS.GET', 'app:ci:temperature'), '1\n21.5', 'TimeSeries sample did not survive restart');
exec(['test', '-s', '/config/dump.rdb']);

exec(['/opt/redis-stack/nodejs/bin/node', '-e', `
  (async () => {
    for (let attempt = 0; attempt < 30; attempt++) {
      try {
        const metricsResponse = await fetch('http://127.0.0.1:9121/metrics');
        const metrics = await metricsResponse.text();
        if (!metricsResponse.ok || !/^redis_up 1$/m.test(metrics)) throw new Error('Redis Exporter is not healthy');
        const insightResponse = await fetch('http://127.0.0.1:8001/');
        const insight = await insightResponse.text();
        if (!insightResponse.ok || !insight.includes('window.appInfo')) throw new Error('Redis Insight is not healthy');
        return;
      } catch (error) {
        if (attempt === 29) throw error;
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }
  })().catch((error) => { console.error(error); process.exit(1); });
`]);

console.log(`Redis ${phase} checks passed`);
