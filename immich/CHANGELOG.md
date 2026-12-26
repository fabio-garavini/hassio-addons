This patch release includes various bug fixes, many around image processing. Notably, the plugin version upgrade has also been fixed and works now.
Further, we forgot to mention a breaking change in the v4 release notes: We no longer support VectorChord `v0.3`, the minimum version is now `v0.4`. You can simply upgrade by changing the Postgres database image to a newer one. This can also be combined with upgrading to a later Postgres version. I.e., just changing the database image to `ghcr.io/immich-app/postgres:19-vectorchord1.5.0-upgrade` should be everything that's needed. For more details refer to the [v4 migration guide](https://immich.app/blog/v4-migration).

## What's Changed
### 🚨 Breaking Changes
* chore(server)!: raise vchord minimum by @mertalev in https://github.com/immich-app/immich/pull/34271
### 🐛 Bug fixes
* fix(mobile): send the backup delay to the android worker by @santoshakil in https://github.com/immich-app/immich/pull/34014
* fix(server): plugin version upgrade by @jrasm91 in https://github.com/immich-app/immich/pull/34218
* fix(server): online returning library files by @jrasm91 in https://github.com/immich-app/immich/pull/34243
* fix(server): allow saving jpeg images larger than 8192x8192 by @mertalev in https://github.com/immich-app/immich/pull/34246
* fix(server): normalize embeddings when converting to halfvec by @mertalev in https://github.com/immich-app/immich/pull/34249
* fix(server): handle colour interpretation in native core by @mertalev in https://github.com/immich-app/immich/pull/34279
* fix(native): avoid gamma underflow by @mertalev in https://github.com/immich-app/immich/pull/34317
* fix(ml): apply icc profiles by @mertalev in https://github.com/immich-app/immich/pull/34281
* fix(mobile): hide version warning when version read fails by @santoshakil in https://github.com/immich-app/immich/pull/34292
* fix(web): show contributor counts in shared album options by @tech00exploere in https://github.com/immich-app/immich/pull/34260
* feat(backups): futo backups 1.47.0 by @nutgood in https://github.com/immich-app/immich/pull/34348

**Full Changelog**: https://github.com/immich-app/immich/compare/v4.0.0...v4.0.1
