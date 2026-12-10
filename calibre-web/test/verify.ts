import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface TestState {
  bookId: number;
  certificateHash: string;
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

const cookieJar = '/tmp/hassio-ci-cookies.txt';

function login(): string {
  exec(['rm', '-f', cookieJar]);
  const page = exec(['curl', '-kfsS', '-c', cookieJar, 'https://127.0.0.1:8080/login'], true);
  const csrfToken = /name="csrf_token" value="([^"]+)"/.exec(page)?.[1];
  assert(csrfToken, 'Calibre Web login form did not provide a CSRF token');
  exec([
    'curl', '-kfsSL', '-b', cookieJar, '-c', cookieJar,
    '--data-urlencode', 'username=admin',
    '--data-urlencode', 'password=admin123',
    '--data-urlencode', `csrf_token=${csrfToken}`,
    '--data-urlencode', 'next=/',
    'https://127.0.0.1:8080/login',
  ], true);
  return csrfToken;
}

function authenticated(path: string): string {
  return exec(['curl', '-kfsS', '-b', cookieJar, '-c', cookieJar, `https://127.0.0.1:8080${path}`], true);
}

exec(['nginx', '-t']);
exec(['pgrep', '-f', 'python3 /app/calibre-web/cps.py']);
const expectedCalibreVersion = /^ARG MOD_VERSION="v(\d+\.\d+\.\d+)"$/m.exec(
  fs.readFileSync(new URL('../Dockerfile', import.meta.url), 'utf8'),
)?.[1];
assert(expectedCalibreVersion, 'Could not read the expected Calibre version from the Dockerfile');
const reportedCalibreVersion = expectedCalibreVersion.split('.').slice(0, 2).join('.');
const calibreVersion = exec(['calibredb', '--version'], true);
assert(calibreVersion.includes(`calibre ${reportedCalibreVersion}`), `Expected Calibre ${reportedCalibreVersion}, got: ${calibreVersion}`);
assert.strictEqual(exec([
  'sqlite3', '/config/app.db',
  "SELECT config_reverse_proxy_login_header_name || '|' || config_allow_reverse_proxy_header_login FROM settings",
], true), 'X-WebAuth-User|1', 'Ingress reverse-proxy authentication is not configured');
const nginxConfig = exec(['cat', '/etc/nginx/servers/direct.conf'], true);
assert(nginxConfig.includes('proxy_set_header X-WebAuth-User $ingress_user;'));
assert(nginxConfig.includes('set $ingress_user admin;'));

const library = '/share/calibre-web-ci';
const stateFile = `${stateDir}/state.json`;
let state: TestState;
const csrfToken = login();
if (phase === 'initial') {
  exec(['sh', '-c', `mkdir -p '${library}' && chown abc:abc '${library}'`]);
  exec(['s6-setuidgid', 'abc', 'env', 'HOME=/config', 'calibredb', 'list', '--library-path', library]);
  exec(['sh', '-c', "printf 'Hassio CI book content.\\n' > /tmp/hassio-ci.txt && chown abc:abc /tmp/hassio-ci.txt"]);
  exec([
    's6-setuidgid', 'abc', 'env', 'HOME=/config', 'ebook-convert',
    '/tmp/hassio-ci.txt', '/tmp/hassio-ci.epub',
    '--title', 'Hassio CI Book', '--authors', 'CI Author',
  ]);
  exec(['s6-setuidgid', 'abc', 'env', 'HOME=/config', 'calibredb', 'add', '--library-path', library, '/tmp/hassio-ci.epub']);
  exec([
    'curl', '-kfsS', '-b', cookieJar, '-c', cookieJar,
    '--data-urlencode', `config_calibre_dir=${library}`,
    '--data-urlencode', `csrf_token=${csrfToken}`,
    'https://127.0.0.1:8080/admin/ajaxdbconfig',
  ], true);
  state = { bookId: 0, certificateHash: exec(['sha256sum', '/data/ssl/fullchain.pem'], true).split(/\s+/)[0] };
} else {
  state = JSON.parse(fs.readFileSync(stateFile, 'utf8')) as TestState;
  assert.strictEqual(
    exec(['sha256sum', '/data/ssl/fullchain.pem'], true).split(/\s+/)[0],
    state.certificateHash,
    'TLS certificate changed after restart',
  );
}
assert.strictEqual(authenticated('/admin/alive'), '', 'Admin session was not accepted');

interface BookList {
  total: number;
  rows: Array<{ id: number; title: string }>;
}

const books = JSON.parse(authenticated('/ajax/listbooks')) as BookList;
assert.strictEqual(books.total, 1, 'Calibre library does not contain exactly the test book');
assert.strictEqual(books.rows[0]?.title, 'Hassio CI Book');
if (phase === 'initial') {
  state.bookId = books.rows[0].id;
  fs.writeFileSync(stateFile, JSON.stringify(state));
} else {
  assert.strictEqual(books.rows[0]?.id, state.bookId, 'Book ID changed after restart');
}

for (const base of ['https://127.0.0.1:8080', 'http://127.0.0.1:8083']) {
  const stats = JSON.parse(exec([
    'curl', '-kfsS', '-u', 'admin:admin123', `${base}/opds/stats`,
  ], true)) as { books: number; authors: number };
  assert.strictEqual(stats.books, 1, `OPDS book count is wrong at ${base}`);
  assert.strictEqual(stats.authors, 1, `OPDS author count is wrong at ${base}`);
}
const feed = exec([
  'curl', '-kfsS', '-u', 'admin:admin123', 'https://127.0.0.1:8080/opds/new',
], true);
assert(feed.includes('<feed'), 'OPDS did not return an Atom feed');
assert(feed.includes('Hassio CI Book'), 'OPDS feed does not contain the persisted book');
exec([
  'curl', '-kfsS', '-u', 'admin:admin123', '-o', '/tmp/hassio-ci-download.epub',
  `https://127.0.0.1:8080/opds/download/${state.bookId}/epub/`,
]);
const metadata = exec(['ebook-meta', '/tmp/hassio-ci-download.epub'], true);
assert(metadata.includes('Hassio CI Book'), 'Downloaded EPUB is not the persisted test book');

console.log(`Calibre Web ${phase} checks passed`);
