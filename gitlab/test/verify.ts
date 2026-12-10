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
    maxBuffer: 10 * 1024 * 1024,
    stdio: capture ? ['ignore', 'pipe', 'inherit'] : 'inherit',
  });
  if (result.error) throw result.error;
  assert.strictEqual(result.status, 0, `docker compose ${args.join(' ')} failed`);
  return capture ? String(result.stdout).trim() : '';
}

function exec(args: string[], capture = false): string {
  return compose(['exec', '-T', service, ...args], capture);
}

const readiness = JSON.parse(exec(['curl', '-fsS', 'http://127.0.0.1/-/readiness'], true)) as { status: string };
assert.strictEqual(readiness.status, 'ok');
const services = exec(['gitlab-ctl', 'status'], true);
for (const name of ['gitaly', 'gitlab-workhorse', 'nginx', 'postgresql', 'puma', 'redis', 'sidekiq']) {
  assert.match(services, new RegExp(`^run: ${name}:`, 'm'), `${name} is not running`);
}
assert.strictEqual(exec(['gitlab-psql', '-d', 'gitlabhq_production', '-tAc', 'SELECT 1'], true), '1');
assert.strictEqual(exec(['gitlab-redis-cli', '-s', '/var/opt/gitlab/redis/redis.socket', 'PING'], true), 'PONG');
exec(['test', '-s', '/var/opt/gitlab/gitlab.rb']);

const fixture = 'GitLab repository content survived the restart.';
const projectFile = `${stateDir}/project-id`;
if (phase === 'initial') {
  const output = exec(['gitlab-rails', 'runner', `
    user = User.find_by_username!('root')
    project = Project.find_by_full_path('root/ci-persistence')
    unless project
      project = Projects::CreateService.new(user, {
        name: 'ci-persistence',
        path: 'ci-persistence',
        description: 'Native CI restart persistence fixture',
        visibility_level: Gitlab::VisibilityLevel::PRIVATE,
        initialize_with_readme: true
      }).execute
    end
    raise project.errors.full_messages.join(', ') unless project.persisted?
    raise 'Unexpected project path' unless project.full_path == 'root/ci-persistence'
    branch = project.default_branch
    raise 'Project repository was not initialized' if branch.blank?
    unless project.repository.ls_files(branch).include?('ci-persistence.txt')
      project.repository.create_file(user, 'ci-persistence.txt', ${JSON.stringify(fixture)},
        branch_name: branch, message: 'Add CI persistence fixture')
    end
    content = project.repository.blob_at_branch(branch, 'ci-persistence.txt')&.data
    raise 'Project file content mismatch' unless content == ${JSON.stringify(fixture)}
    puts "CI_PROJECT_ID=#{project.id}"
  `], true);
  const projectId = output.match(/^CI_PROJECT_ID=(\d+)$/m)?.[1];
  assert(projectId, 'GitLab Rails did not create the persistent project');
  fs.writeFileSync(projectFile, `${projectId}\n`);
} else {
  const projectId = fs.readFileSync(projectFile, 'utf8').trim();
  assert(/^\d+$/.test(projectId), 'Invalid saved project ID');
  exec(['gitlab-rails', 'runner', `
    project = Project.find(${projectId})
    raise 'Unexpected project path' unless project.full_path == 'root/ci-persistence'
    raise 'Project description changed' unless project.description == 'Native CI restart persistence fixture'
    content = project.repository.blob_at_branch(project.default_branch, 'ci-persistence.txt')&.data
    raise 'Project file did not persist' unless content == ${JSON.stringify(fixture)}
    puts "Verified project #{project.full_path} and #{project.default_branch}"
  `]);
}

const hostKeyFile = `${stateDir}/ssh-host-key.sha256`;
const hostKeyHash = exec(['sha256sum', '/etc/gitlab/ssh_host_ed25519_key'], true).split(/\s+/)[0];
if (phase === 'initial') {
  fs.writeFileSync(hostKeyFile, `${hostKeyHash}\n`);
} else {
  assert.strictEqual(hostKeyHash, fs.readFileSync(hostKeyFile, 'utf8').trim(), 'SSH host key changed after restart');
}

console.log(`GitLab ${phase} checks passed`);
