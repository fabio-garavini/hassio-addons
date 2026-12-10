import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import dgram from 'node:dgram';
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

function send(socket: dgram.Socket, packet: Buffer): Promise<void> {
  return new Promise((resolve, reject) => {
    socket.send(packet, 30000, '127.0.0.1', (error) => error ? reject(error) : resolve());
  });
}

async function verifyGameProtocol(): Promise<void> {
  const socket = dgram.createSocket('udp4');
  try {
    const response = await new Promise<Buffer>((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Luanti UDP handshake timed out')), 5000);
      socket.once('error', (error) => {
        clearTimeout(timeout);
        reject(error);
      });
      socket.once('message', (message) => {
        clearTimeout(timeout);
        resolve(message);
      });
      socket.bind(0, '127.0.0.1', () => {
        // Empty RELIABLE(ORIGINAL()) connection request, with the initial sequence number.
        send(socket, Buffer.from('4f45740300000003ffdc01', 'hex')).catch(reject);
      });
    });

    assert.strictEqual(response.readUInt32BE(0), 0x4f457403, 'Invalid Luanti protocol identifier');
    assert.strictEqual(response.readUInt16BE(4), 1, 'Handshake did not come from the server peer');
    const reliable = response[7] === 3;
    const controlOffset = reliable ? 10 : 7;
    assert(response.length >= controlOffset + 4, 'Truncated Luanti handshake');
    assert.strictEqual(response[controlOffset], 0, 'Expected a control packet');
    assert.strictEqual(response[controlOffset + 1], 1, 'Expected SET_PEER_ID');
    const peerId = response.readUInt16BE(controlOffset + 2);
    assert(peerId > 1, 'Server assigned an invalid peer ID');

    if (reliable) {
      const ack = Buffer.alloc(11);
      response.copy(ack, 0, 0, 4);
      ack.writeUInt16BE(peerId, 4);
      ack[6] = 0;
      ack[7] = 0;
      ack[8] = 0;
      response.copy(ack, 9, 8, 10);
      await send(socket, ack);
    }
    const disconnect = Buffer.alloc(9);
    response.copy(disconnect, 0, 0, 4);
    disconnect.writeUInt16BE(peerId, 4);
    disconnect[6] = 0;
    disconnect[7] = 0;
    disconnect[8] = 3;
    await send(socket, disconnect);
  } finally {
    socket.close();
  }
}

exec(['pgrep', '-x', 'luantiserver']);
assert.match(exec(['luantiserver', '--version'], true), /Luanti 5\.18\.1/);
exec(['test', '-s', '/config/.minetest/games/devtest/game.conf']);
const world = '/config/.minetest/worlds/world';
const worldConfig = exec(['cat', `${world}/world.mt`], true);
assert.match(worldConfig, /^gameid = devtest$/m);
assert.match(worldConfig, /^backend = sqlite3$/m);
assert.strictEqual(exec(['stat', '-c', '%u:%g', `${world}/world.mt`], true), '1000:1000');
assert.strictEqual(exec([
  'sqlite3', `${world}/map.sqlite`,
  "SELECT count(*) FROM sqlite_master WHERE type='table' AND name='blocks'",
], true), '1', 'World map database was not initialized');
assert.strictEqual(exec([
  'sqlite3', `${world}/mod_storage.sqlite`,
  "SELECT count(*) FROM sqlite_master WHERE type='table' AND name='entries'",
], true), '1', 'Mod storage database was not initialized');

if (phase === 'initial') {
  exec([
    'sqlite3', `${world}/mod_storage.sqlite`,
    "INSERT INTO entries(modname, key, value) VALUES('hassio-ci', 'restart', 'persisted')",
  ]);
  fs.writeFileSync(`${stateDir}/world.sha256`, exec(['sha256sum', `${world}/world.mt`], true).split(/\s+/)[0]);
} else {
  assert.strictEqual(
    exec(['sha256sum', `${world}/world.mt`], true).split(/\s+/)[0],
    fs.readFileSync(`${stateDir}/world.sha256`, 'utf8').trim(),
    'World configuration changed after restart',
  );
}
assert.strictEqual(exec([
  'sqlite3', `${world}/mod_storage.sqlite`,
  "SELECT CAST(value AS TEXT) FROM entries WHERE modname='hassio-ci' AND key='restart'",
], true), 'persisted', 'Luanti mod storage did not persist');

await verifyGameProtocol();
console.log(`Luanti ${phase} checks passed`);
