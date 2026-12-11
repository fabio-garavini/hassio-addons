## Before you upgrade

- The one-command installer now requires `gpg` and a signed release. On macOS, install it first with `brew install gnupg`.
- Installed daemons no longer trust the dev-server origins (`localhost:8080`, `localhost:5173`). If you rely on one, add it to `CORS_ORIGINS`.
- If several devices share a backup folder, upgrade all of them. An older version still prunes the whole folder.
- Backup schedules that run more often than hourly, or never, are replaced by a daily run at 03:00 and reported as an error.
- API clients: date-time filters must include `Z` or a UTC offset. Date-only values still work.

## Added

- Requesty is available as an AI provider under **Settings → AI**.
- Backup snapshots show which device made them, in Settings and in `grimoire backup list`.

## Changed

- Scheduled-backup retention only deletes scheduled snapshots made by this device. Manual snapshots, encrypted packages and other devices' snapshots are kept.
- Restoring a backup keeps this device's backup destination, schedule and S3 settings.
- `<DATA_DIR>/.env` is now read at startup, and `config.json` stores only the settings you changed.
- Encrypted packages and S3 uploads leave out media above 512 MiB and say so. The database is always included.

## Fixed

- Backups, restores and upgrades fail more safely: a failed S3 upload is reported, backups can't overlap, restore no longer permanently deletes newer media, and a failed upgrade restores the previous install.
- Migrating from v0.5 no longer restores trashed bookmarks on a second run, and keeps original update times.
- Saving and processing pages no longer hangs on stalled servers, and retries no longer overwrite stored summaries or descriptions.
- Many fixes to errors, keyboard access and dialogs across the library, Trash, Archive, tags, import and Settings.

## Performance

- Search-index updates are much faster on large libraries, and old finished jobs are pruned.
- Large imports, large page conversion and the initial page load are faster.

## Security

- App Lock now protects every page.
- Restoring a backup no longer revives revoked or rotated integration tokens.
- URL query strings and fragments are removed from logs, and CSV export no longer allows formula injection.
- The OpenAI key saved in Settings is never sent to another embedding host.

See [CHANGELOG.md](https://github.com/goniszewski/grimoire/blob/v1.6.0/CHANGELOG.md) for the full list.
