## Foldergram v1.4.2

### Admin password and setup

- Set an initial admin password with `INITIAL_ADMIN_PASSWORD` or a Docker secret using `INITIAL_ADMIN_PASSWORD_FILE`. Foldergram enables protection before accepting requests if the database has no saved admin password. Once saved, the password takes precedence on later starts and can be changed in Settings. [#146](https://github.com/foldergram/foldergram/pull/146)
- Foldergram stops startup if the password configuration is invalid, the database is unavailable, or saved authentication records are incomplete. Password changes are saved in a single database transaction. [#146](https://github.com/foldergram/foldergram/pull/146)
- The empty Home screen gives setup buttons and instructions more room on small screens. The installation guide also includes a one-click InstaPods deploy button. [#146](https://github.com/foldergram/foldergram/pull/146)

### Gallery, playback, and scanning

- Enable **Justified album grid** in **More → Display preferences** to fill rows while preserving media aspect ratios in albums, app-folders, and shared folders. It’s off by default and saved in the current browser. [#143](https://github.com/foldergram/foldergram/pull/143)
- Immich sources can use **High Quality** under **Advanced options** to load still-photo previews in Home, with thumbnails as a fallback. **Standard** uses thumbnails and is the default. [#142](https://github.com/foldergram/foldergram/pull/142)
- Use **Show download buttons** in **Settings → General Settings** to control button visibility. Original-file access still follows your access settings. [#86](https://github.com/foldergram/foldergram/pull/86)
- Reels now show loading placeholders. This release also fixes Back and Forward navigation, playback retries, and unwanted resumes after pausing. [#139](https://github.com/foldergram/foldergram/pull/139)
- In the default scan mode, unreadable subfolders keep their indexed content while readable folders continue scanning. Foldergram preserves carousel history until it can complete discovery. [#138](https://github.com/foldergram/foldergram/pull/138)
- Refreshed app icons, added a maskable icon for installed web apps, and updated the setup and development guides.

### Upgrading

You can upgrade with your current SQLite database and library index. Keep the database volume mounted and writable. Automatic filesystem watching in development is now opt-in. Set `GALLERY_WATCH_ENABLED=true`, restart Foldergram, then run a scan or rebuild to start watching. [#138](https://github.com/foldergram/foldergram/pull/138)

Thanks to [@daocuong11](https://github.com/daocuong11), [@justinthevoid](https://github.com/justinthevoid), and [@osxtext](https://github.com/osxtext) for their contributions.

**Full changelog** · [v1.4.1…v1.4.2](https://github.com/foldergram/foldergram/compare/v1.4.1...v1.4.2)
