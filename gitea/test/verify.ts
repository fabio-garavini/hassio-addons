import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

type Phase = 'initial' | 'restart';

interface Repository {
  id: number;
  name: string;
  full_name: string;
  default_branch: string;
  empty: boolean;
}

interface RepositoryContent {
  name: string;
  content: string;
  encoding: string;
  sha: string;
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

const username = 'ci-admin';
const password = 'ci-test-password-123';
const repositoryName = 'ci-persistence';
const fixture = 'Gitea repository content survived the restart.';

function api<T>(path: string, method = 'GET', body?: unknown): T {
  const args = [
    'curl', '-fsS', '-u', `${username}:${password}`,
    '-H', 'Accept: application/json', '-X', method,
  ];
  if (body !== undefined) args.push('-H', 'Content-Type: application/json', '--data-binary', JSON.stringify(body));
  args.push(`http://127.0.0.1:3000/api/v1${path}`);
  return JSON.parse(exec(args, true)) as T;
}

console.log(exec(['gitea', '--version'], true));
const health = JSON.parse(exec(['curl', '-fsS', 'http://127.0.0.1:3000/api/healthz'], true)) as { status: string };
assert.strictEqual(health.status, 'pass');
exec(['test', '-s', '/data/gitea/conf/app.ini']);
exec(['test', '-s', '/config/gitea.db']);
exec(['grep', '-q', 'PATH = /config/gitea.db', '/data/gitea/conf/app.ini']);
exec(['grep', '-q', 'ROOT = /share/gitea/repositories', '/data/gitea/conf/app.ini']);
exec(['grep', '-q', 'PATH = /share/gitea/lfs', '/data/gitea/conf/app.ini']);

if (phase === 'initial') {
  exec([
    'su-exec', 'git', 'gitea', '--config', '/data/gitea/conf/app.ini',
    'admin', 'user', 'create', '--username', username, '--password', password,
    '--email', 'ci@example.invalid', '--admin', '--must-change-password=false',
  ]);
  const repository = api<Repository>('/user/repos', 'POST', {
    name: repositoryName,
    private: true,
    auto_init: true,
    description: 'CI restart persistence fixture',
  });
  assert.strictEqual(repository.full_name, `${username}/${repositoryName}`);
  assert.strictEqual(repository.empty, false);
  fs.writeFileSync(`${stateDir}/repository-id`, `${repository.id}\n`);
  api<RepositoryContent>(`/repos/${repository.full_name}/contents/ci.txt`, 'PUT', {
    message: 'Add restart persistence fixture',
    content: Buffer.from(fixture).toString('base64'),
    branch: repository.default_branch,
  });
}

const repositoryId = fs.readFileSync(`${stateDir}/repository-id`, 'utf8').trim();
const repository = api<Repository>(`/repos/${username}/${repositoryName}`);
assert.strictEqual(String(repository.id), repositoryId);
const content = api<RepositoryContent>(`/repos/${username}/${repositoryName}/contents/ci.txt`);
assert.strictEqual(content.encoding, 'base64');
assert.strictEqual(Buffer.from(content.content, 'base64').toString('utf8'), fixture);
const shaState = `${stateDir}/content-sha`;
if (phase === 'initial') {
  fs.writeFileSync(shaState, `${content.sha}\n`);
} else {
  assert.strictEqual(content.sha, fs.readFileSync(shaState, 'utf8').trim(), 'Repository blob changed after restart');
}

const repositoryPath = `/share/gitea/repositories/${username}/${repositoryName}.git`;
assert.strictEqual(exec(['git', `--git-dir=${repositoryPath}`, 'rev-parse', '--is-bare-repository'], true), 'true');
assert(exec(['git', `--git-dir=${repositoryPath}`, 'cat-file', '-e', `${content.sha}^{blob}`], true) === '');

console.log(`Gitea ${phase} checks passed`);
