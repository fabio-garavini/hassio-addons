#!/usr/bin/env node

'use strict';

let yaml;
try {
  yaml = require('yaml');
} catch {
  const { execSync } = require('child_process');
  execSync('npm install yaml', { stdio: 'inherit' });
  yaml = require('yaml');
}

const fs = require('fs');
const path = require('path');
const { formatVersion } = require('./version-format');

const GITHUB_API_BASE = 'https://api.github.com';
const CHANGELOG_TIMEOUT_MS = 30_000;
const CHANGELOG_FALLBACK_HEADER = '# ';

main(process.argv[2]).catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});

async function main(appSlug) {
  const appSlugs = resolveAppSlugs(appSlug);
  for (const slug of appSlugs) {
    await updateApp(slug);
  }
}

function resolveAppSlugs(appSlug) {
  const dataFile = process.env.RENOVATE_POST_UPGRADE_COMMAND_DATA_FILE;
  if (!dataFile) {
    if (!appSlug) {
      throw new Error('Usage: node app-update.js <app-slug>');
    }
    return [appSlug];
  }

  const upgrades = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  if (!Array.isArray(upgrades)) {
    throw new Error('Renovate post-upgrade data must be an array');
  }

  const appSlugs = [
    ...new Set(
      upgrades
        .map((upgrade) => upgrade?.packageFileDir)
        .filter((dir) => typeof dir === 'string' && dir.length > 0)
    ),
  ];
  if (appSlugs.length === 0 && appSlug) appSlugs.push(appSlug);
  return appSlugs;
}

async function updateApp(appSlug) {
  const ctx = loadContext(appSlug);

  const previousVersion = ctx.config.version;
  ctx.info.config.build = incrementBuildCounter(ctx.info.config);
  const configVersion = renderVersionTemplate(ctx, ctx.info.config.version_template);
  ctx.config.version = configVersion;

  const changelog = await renderChangelog(ctx);
  const buildResult = renderBuild(ctx);
  resolveImage(ctx, buildResult != null);

  writeAll(ctx, { changelog, buildResult });

  console.log(`updated ${appSlug}: ${previousVersion} -> ${configVersion}`);
}

function loadContext(appSlug) {
  if (!fs.existsSync(appSlug)) {
    throw new Error(`App directory "${appSlug}" does not exist`);
  }

  const appInfoFile = path.join(appSlug, 'app_info.yaml');
  const configFile = path.join(appSlug, 'config.yaml');

  const info = readYamlFile(appInfoFile);
  const config = readYamlFile(configFile);

  if (!info?.source) throw new Error(`${appInfoFile}: missing "source" section`);
  if (!info?.config) throw new Error(`${appInfoFile}: missing "config" section`);
  if (!info.source.current_version) {
    throw new Error(`${appInfoFile}: missing "source.current_version"`);
  }
  if (!info.config.version_template) {
    throw new Error(`${appInfoFile}: missing "config.version_template"`);
  }

  return {
    appSlug,
    appInfoFile,
    configFile,
    info,
    config,
    currentVersion: info.source.current_version,
    versionRegex: resolveVersionRegex(info.source.version_template, appInfoFile),
  };
}

function resolveVersionRegex(versionTemplate, source) {
  if (typeof versionTemplate !== 'string' || !versionTemplate.startsWith('regex:')) {
    throw new Error(
      `${source}: unsupported version_template ${JSON.stringify(versionTemplate)} (only "regex:" is supported)`
    );
  }
  return new RegExp(versionTemplate.slice('regex:'.length));
}

function readYamlFile(file) {
  try {
    return yaml.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    throw new Error(`Failed to read/parse ${file}: ${err.message}`);
  }
}

function incrementBuildCounter(configSection) {
  if (configSection.build == null) configSection.build = 0;
  configSection.build += 1;
  return configSection.build;
}

function renderVersionTemplate(ctx, template) {
  try {
    return formatVersion(ctx.currentVersion, ctx.versionRegex, template, {
      app_build: ctx.info.config.build,
    });
  } catch (err) {
    throw new Error(
      `${ctx.appInfoFile}: failed to render version template ${JSON.stringify(template)}: ${err.message}`
    );
  }
}

function resolveImage(ctx, buildEnabled) {
  if (buildEnabled) {
    if (ctx.info.config?.image != null) ctx.config.image = ctx.info.config.image;
  } else {
    ctx.config.image = ctx.info.source.image ?? ctx.info.config.image;
  }
}

async function renderChangelog(ctx) {
  const { info, appSlug } = ctx;
  if (!(info.changelog?.enabled ?? true)) return null;

  const changelogVersion = renderVersionTemplate(ctx, info.changelog?.version_template ?? '{{major}}.{{minor}}.{{patch}}');
  const fallback = `# ${changelogVersion}`;

  const changelogSource = info.changelog?.source ?? info.source?.type ?? 'none';
  if (changelogSource !== 'github-releases') {
    return fallback;
  }

  const repo = info.changelog?.repo ?? info.source?.repo;
  const tag = info.changelog?.source != null ? changelogVersion : ctx.currentVersion;
  const body = await fetchGithubReleaseBody(ctx.appInfoFile, repo, tag);
  return body ?? fallback;
}

async function fetchGithubReleaseBody(source, repo, tag) {
  if (!repo) {
    console.error(`${source}: changelog source is "github-releases" but no repo is configured, using fallback`);
    return null;
  }

  const url = `${GITHUB_API_BASE}/repos/${repo}/releases/tags/${encodeURIComponent(tag)}`;
  const headers = {
    'User-Agent': 'hassio-addons-renovate',
    'Accept': 'application/vnd.github+json',
  };
  if (process.env.RENOVATE_TOKEN) {
    headers['Authorization'] = `Bearer ${process.env.RENOVATE_TOKEN}`;
  }

  try {
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(CHANGELOG_TIMEOUT_MS) });
    if (!res.ok) {
      console.error(`Changelog fetch for ${repo}@${tag} failed with HTTP ${res.status}, using fallback`);
      return null;
    }
    const release = await res.json();
    return release?.body || null;
  } catch (err) {
    console.error(`Changelog fetch for ${repo}@${tag} failed: ${err.message}, using fallback`);
    return null;
  }
}

function renderBuild(ctx) {
  const { info, config, appSlug } = ctx;
  if (info.build == null || !(info.build?.enabled ?? true)) return null;

  const dockerfile = path.join(appSlug, 'Dockerfile');
  const buildVersion =
    info.build?.version_template != null ? renderVersionTemplate(ctx, info.build.version_template) : null;
  const buildImage = info.build?.image ?? info.source.image;

  if (!fs.existsSync(dockerfile)) {
    throw new Error(`${dockerfile} not found but a build section is present`);
  }
  let dockerfileContent = fs.readFileSync(dockerfile, 'utf8');
  if (buildImage) {
    const fromRegex = new RegExp(
      `^FROM\\s+${escapeRegExp(buildImage)}(?<suffix>[^\\s]*)(?<stage>\\s+AS\\s+.*)?$`,
      'im'
    );
    const fromMatch = fromRegex.exec(dockerfileContent);
    const sourceBuilt = buildImage === info.source.repo && dockerfileContent.includes(`https://github.com/${info.source.repo}/`);
    if (!fromMatch && !sourceBuilt) {
      throw new Error(`${dockerfile}: base image FROM not found for ${buildImage}`);
    }
    if (fromMatch) {
      const versionSuffix = buildVersion != null ? `:${buildVersion}` : fromMatch.groups.suffix;
      const stage = fromMatch.groups.stage ?? '';
      dockerfileContent = dockerfileContent.replace(fromRegex, `FROM ${buildImage}${versionSuffix}${stage}`);
    }
  }
  if (info.build?.source_version_arg != null) {
    dockerfileContent = replaceDockerfileArg(
      dockerfileContent,
      info.build.source_version_arg,
      info.source.current_version,
      dockerfile,
      true
    );
  }
  // BUILD_VERSION may legitimately be declared without an inline default
  // (e.g. "ARG BUILD_VERSION \" with the value passed as a build arg)
  dockerfileContent = replaceDockerfileArg(dockerfileContent, 'BUILD_VERSION', config.version, dockerfile, false);

  return { dockerfileContent, dockerfile };
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function replaceDockerfileArg(content, name, value, file, required) {
  const argRegex = new RegExp(`^ARG ${name}=.*$`, 'm');
  if (!argRegex.test(content)) {
    if (!required) return content;
    throw new Error(`${file}: missing "ARG ${name}=" line`);
  }
  return content.replace(argRegex, `ARG ${name}=${value}`);
}

function writeAll(ctx, { changelog, buildResult }) {
  fs.writeFileSync(ctx.appInfoFile, yaml.stringify(ctx.info), 'utf8');
  fs.writeFileSync(ctx.configFile, yaml.stringify(ctx.config), 'utf8');

  if (changelog != null) {
    fs.writeFileSync(path.join(ctx.appSlug, 'CHANGELOG.md'), changelog, 'utf8');
  }

  if (buildResult != null) {
    fs.writeFileSync(buildResult.dockerfile, buildResult.dockerfileContent, 'utf8');
  }
}
