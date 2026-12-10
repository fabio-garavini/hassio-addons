import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface Habit {
  uuid: string;
  name: string;
  color: number;
  group: string;
  progressComputation: {
    dailyReachableValue: number;
    unit: string;
    targetDays: number;
  };
}

interface HabitRecord {
  uuid: string;
  habitUuid: string;
  epochDay: number;
  recordValue: number;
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

function api<T>(baseUrl: string, path: string, body?: unknown): T {
  const args = ['curl'];
  if (baseUrl.startsWith('https:')) args.push('-k');
  args.push('-fsS', '-u', 'test:test');
  if (body !== undefined) args.push('-H', 'Content-Type: application/json', '-d', JSON.stringify(body));
  args.push(`${baseUrl}${path}`);
  return JSON.parse(exec(args, true)) as T;
}

exec(['nginx', '-t']);
exec(['test', '-s', '/data/habittracker-db.mv.db']);
assert.strictEqual(api<{ status: string }>('http://127.0.0.1:6842', '/actuator/health').status, 'UP');
assert.strictEqual(api<{ status: string }>('https://127.0.0.1:8080', '/actuator/health').status, 'UP');

const auth = api<{
  authenticated: boolean;
  approved: boolean;
  user: { username: string; type: string };
}>('https://127.0.0.1:8080', '/api/auth/status');
assert.strictEqual(auth.authenticated, true);
assert.strictEqual(auth.approved, true);
assert.strictEqual(auth.user.username, 'test');
assert.strictEqual(auth.user.type, 'form');
const passwordHash = exec(['cat', '/var/run/s6/container_environment/APP_SECURITY_BASIC-AUTH-USERS_test'], true);
assert(passwordHash.startsWith('$2y$'), 'Configured password was not bcrypt hashed');

const stateFile = `${stateDir}/habit.json`;
let habitUuid: string;
let recordUuid: string;

if (phase === 'initial') {
  const habit = api<Habit>('https://127.0.0.1:8080', '/api/habit', {
    name: 'CI persistence',
    color: 3,
    group: 'CI',
    progressComputation: {
      dailyDefault: '1',
      dailyReachableValue: 1,
      unit: 'times',
      targetDays: 30,
      frequencyType: 'X_TIMES_PER_Y_DAYS',
      frequency: 1,
      timesPerXDays: 1,
      isNegative: false,
      weekdayFilterWhitelist: [],
    },
  });
  assert(habit.uuid, 'Habit creation did not return a UUID');
  const record = api<HabitRecord>('https://127.0.0.1:8080', `/api/record/${habit.uuid}`, {
    epochDay: 20000,
    recordValue: 2.5,
  });
  assert(record.uuid, 'Record creation did not return a UUID');
  habitUuid = habit.uuid;
  recordUuid = record.uuid;
  fs.writeFileSync(stateFile, `${JSON.stringify({ habitUuid, recordUuid })}\n`);
} else {
  const state = JSON.parse(fs.readFileSync(stateFile, 'utf8')) as { habitUuid: string; recordUuid: string };
  habitUuid = state.habitUuid;
  recordUuid = state.recordUuid;
}

const habit = api<Habit>('https://127.0.0.1:8080', `/api/habit/${habitUuid}`);
assert.strictEqual(habit.uuid, habitUuid);
assert.strictEqual(habit.name, 'CI persistence');
assert.strictEqual(habit.color, 3);
assert.strictEqual(habit.group, 'CI');
assert.strictEqual(habit.progressComputation.dailyReachableValue, 1);
assert.strictEqual(habit.progressComputation.unit, 'times');
assert.strictEqual(habit.progressComputation.targetDays, 30);

const records = api<HabitRecord[]>(
  'https://127.0.0.1:8080',
  `/api/record/${habitUuid}?epochDayFrom=20000&epochDayTo=20000`,
);
const record = records.find((item) => item.uuid === recordUuid);
assert(record, `Habit record ${recordUuid} was not found after ${phase} startup`);
assert.strictEqual(record.habitUuid, habitUuid);
assert.strictEqual(record.epochDay, 20000);
assert.strictEqual(record.recordValue, 2.5);

console.log(`HabitSync ${phase} checks passed`);
