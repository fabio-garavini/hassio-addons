## Security

v2.2.0 contains a fix for a security issue. In earlier versions of
Syncthing a trusted peer device could craft requests to receive block data
recently sent to a different peer and folder, thereby bypassing folder
separation.

This release is also available as:

* APT repository: https://apt.syncthing.net/

* Docker image: `docker.io/syncthing/syncthing:2.2.0` or `ghcr.io/syncthing/syncthing:2.2.0`
  (`{docker,ghcr}.io/syncthing/syncthing:2` to follow just the major version)

## What's Changed
### Fixes
* fix: invalid files on remote devices are not "available" (fixes #10943) by @calmh in https://github.com/syncthing/syncthing/pull/10944
### Features
* feat(api): magic token authentication from `syncthing browse` by @tbodt in https://github.com/syncthing/syncthing/pull/10810
* feat: add max size config to trashcan and simple versioner (fixes #9581) by @calmh in https://github.com/syncthing/syncthing/pull/10930
### Other
* refactor(discover): simplify cache handling by moving to the cachedFinder by @calmh in https://github.com/syncthing/syncthing/pull/10956
* chore(gui): remove empty translation files by @acolomb in https://github.com/syncthing/syncthing/pull/10959
* build: add hash references to actions where it was missing by @calmh in https://github.com/syncthing/syncthing/pull/10962
* build(deps): bump the dependencies group with 11 updates by @dependabot[bot] in https://github.com/syncthing/syncthing/pull/10963
* build(deps): bump the actions group across 1 directory with 15 updates by @dependabot[bot] in https://github.com/syncthing/syncthing/pull/10964
* build(deps): bump the dependencies group with 2 updates by @dependabot[bot] in https://github.com/syncthing/syncthing/pull/10973
* build(deps): bump actions/setup-go from 7.0.0 to 7.1.0 in the actions group by @dependabot[bot] in https://github.com/syncthing/syncthing/pull/10974

**Full Changelog**: https://github.com/syncthing/syncthing/compare/v2.1.7...v2.2.0