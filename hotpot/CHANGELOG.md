# 0.4.0-ha4

## Features

- Import GPX, TCX, and FIT files from `/share/hotpot` during startup. The import folder can be relative to `/share` or an absolute path inside it. Repeated imports from the same folder are deduplicated by canonical path.

## Improvements

- Use the shared Debian base installer and current Home Assistant image label.
- Disable upstream compression before applying Ingress URL rewrites.
- Mount the activity import folder read-only inside the app.
- Align configuration documentation, translations, tests, and artwork with repository conventions.
- Simplify startup services and reuse shared log-level normalization.

## Upstream Hotpot v0.4.0

### Features

- Add activity inspector feature in web UI (run server with `--inspect`)
- Add basemap styles from OpenFreeMap

### Fixes

- Fix mixing of ground meter and Mercator meter units
- Fix orphaned tile data and empty line segments in DB
- Fix straight line points draw across large gaps
- Stricter input validations for web endpoints

### Improvements

- Improve tile rendering performance by ~75%
- Improve bulk import runtime by ~40%
- Drop dependencies where possible

**Full Changelog**: https://github.com/erik/hotpot/compare/v0.3.0...v0.4.0
