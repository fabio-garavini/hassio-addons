import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

type Phase = 'initial' | 'restart';

interface TestState {
  bookId: number;
  serverConfigHash: string;
}

interface Book {
  id: number;
  title: string;
  authors: string[];
  formats: string[];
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

async function waitFor(args: string[]): Promise<void> {
  // Calibre can take several minutes to start with an existing configuration.
  for (let attempt = 0; attempt < 180; attempt++) {
    const result = spawnSync('docker', ['compose', '-f', composeFile, 'exec', '-T', service, ...args], { stdio: 'ignore' });
    if (result.error) throw result.error;
    if (result.status === 0) return;
    await sleep(1000);
  }
  exec(args);
}

await waitFor(['pgrep', '-x', 'calibre']);
await waitFor(['curl', '-kfsS', '-o', '/dev/null', 'https://127.0.0.1:8181/']);
exec(['pgrep', '-f', 'selkies.*--addr']);
const expectedCalibreVersion = /^  current_version: v(\d+\.\d+\.\d+)-ls\d+$/m.exec(
  fs.readFileSync(new URL('../app_info.yaml', import.meta.url), 'utf8'),
)?.[1];
assert(expectedCalibreVersion, 'Could not read the expected Calibre version from app_info.yaml');
const reportedCalibreVersion = expectedCalibreVersion.split('.').slice(0, 2).join('.');
const calibreVersion = exec(['calibredb', '--version'], true);
assert(calibreVersion.includes(`calibre ${reportedCalibreVersion}`), `Expected Calibre ${reportedCalibreVersion}, got: ${calibreVersion}`);
for (const url of ['https://127.0.0.1:8181/', 'http://127.0.0.1:8080/']) {
  const page = exec(['curl', '-kfsS', url], true);
  assert(/<html[\s>]/i.test(page), `Calibre desktop was not rendered at ${url}`);
  assert(/<script[\s>]/i.test(page), `Calibre desktop client is missing at ${url}`);
}
assert.strictEqual(exec(['cat', '/config/.config/calibre/server-config.txt'], true), 'port 8081');

const library = '/config/Calibre Library';
const stateFile = `${stateDir}/state.json`;
let state: TestState;
if (phase === 'initial') {
  exec(['sh', '-c', `mkdir -p '${library}' && chown abc:abc '${library}'`]);
  exec(['s6-setuidgid', 'abc', 'env', 'HOME=/config', 'calibre-debug', '-c', `
from calibre.db.legacy import LibraryDatabase
db = LibraryDatabase(${JSON.stringify(library)})
db.close()
`]);
  exec(['sh', '-c', "printf 'Hassio CI book content.\\n' > /tmp/hassio-ci.txt && chown abc:abc /tmp/hassio-ci.txt"]);
  exec([
    's6-setuidgid', 'abc', 'env', 'HOME=/config', 'ebook-convert',
    '/tmp/hassio-ci.txt', '/tmp/hassio-ci.epub',
    '--title', 'Hassio CI Book', '--authors', 'CI Author',
  ]);
  exec(['s6-setuidgid', 'abc', 'env', 'HOME=/config', 'calibre-debug', '-c', `
from calibre.db.legacy import LibraryDatabase
from calibre.ebooks.metadata.book.base import Metadata
db = LibraryDatabase(${JSON.stringify(library)})
book_id = db.import_book(Metadata('Hassio CI Book', ['CI Author']), ['/tmp/hassio-ci.epub'])
assert book_id > 0
db.close()
`]);
  state = {
    bookId: 0,
    serverConfigHash: exec(['sha256sum', '/config/.config/calibre/server-config.txt'], true).split(/\s+/)[0],
  };
} else {
  state = JSON.parse(fs.readFileSync(stateFile, 'utf8')) as TestState;
  assert.strictEqual(
    exec(['sha256sum', '/config/.config/calibre/server-config.txt'], true).split(/\s+/)[0],
    state.serverConfigHash,
    'Calibre Content server configuration changed after restart',
  );
}

const books = JSON.parse(exec([
  's6-setuidgid', 'abc', 'env', 'HOME=/config', 'calibre-debug', '-c', `
import json
from calibre.db.legacy import LibraryDatabase
db = LibraryDatabase(${JSON.stringify(library)}, read_only=True)
books = []
for book_id in db.new_api.all_book_ids():
    metadata = db.new_api.get_metadata(book_id)
    formats = [db.new_api.format_abspath(book_id, fmt) for fmt in db.new_api.formats(book_id)]
    books.append({'id': book_id, 'title': metadata.title, 'authors': list(metadata.authors), 'formats': formats})
print(json.dumps(books))
db.close()
`,
], true)) as Book[];
assert.strictEqual(books.length, 1, 'Calibre library does not contain exactly the test book');
const book = books[0];
assert.strictEqual(book.title, 'Hassio CI Book');
assert.deepStrictEqual(book.authors, ['CI Author']);
assert(book.formats.some((path) => path.toLowerCase().endsWith('.epub')), 'EPUB was not stored in the Calibre library');
if (phase === 'initial') {
  state.bookId = book.id;
  fs.writeFileSync(stateFile, JSON.stringify(state));
} else {
  assert.strictEqual(book.id, state.bookId, 'Book ID changed after restart');
}
exec(['test', '-s', book.formats.find((path) => path.toLowerCase().endsWith('.epub'))!]);
const metadata = exec(['ebook-meta', book.formats.find((path) => path.toLowerCase().endsWith('.epub'))!], true);
assert(metadata.includes('Hassio CI Book'), 'Stored EPUB metadata is invalid');

console.log(`Calibre ${phase} checks passed`);
