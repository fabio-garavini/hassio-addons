# Grimoire 🧙

[![Source: Grimoire](https://img.shields.io/badge/Source-Grimoire-blue?logo=git)](https://github.com/goniszewski/grimoire)

Bookmark manager for the wizards 🧙

## Installation

To install Grimoire App, follow these steps:

1. Click **install** in the Grimoire app's page
1. **Open Web UI**
1. Create a new admin user

## Upgrading to Grimoire 1.6.0

Review these changes before installing this version:

- Grimoire no longer trusts the development-server origins `http://localhost:8080` and `http://localhost:5173` by default. If you use either origin, add it to **Trusted Browser Origins** as described below.
- If several devices share a backup folder, upgrade all of them before resuming scheduled backups. Older versions can delete snapshots made by another device. Scheduled-backup retention now preserves manual snapshots, encrypted packages, and snapshots from other devices.
- Backup schedules that run more often than hourly, or are disabled, are replaced by a daily run at 03:00 and reported as an error. Review **Settings → Backups** after upgrading.
- API clients must include `Z` or a UTC offset in date-time filters. Date-only values continue to work.
- Encrypted packages and S3 uploads omit media files larger than 512 MiB and report the omission. The database is always included. This limit applies to Grimoire backups, not Home Assistant app backups.

Restoring a Grimoire backup keeps the current device's backup destination, schedule, and S3 settings.

## Upgrading from Grimoire 0.4.4 or 0.5

Install the update normally. On the first startup, the app automatically imports bookmarks, categories, tags, notes, and available local media for every legacy user into the single Grimoire 1.x library. Duplicate URLs are merged, and no manual migration command is required.

The first startup can take longer for a large library. The original `db.sqlite` and `user-uploads` directory are preserved as a recovery copy. Legacy user accounts and passwords are not imported because Grimoire 1.x is single-user.

## Remote access

Localhost and IP addresses work by default. If you access Grimoire through a
custom hostname or reverse proxy, set **Trusted Browser Origins** to the exact
URL used in the browser, for example `https://grimoire.example.com`. Separate
multiple origins with commas and do not include paths or wildcards.

For non-browser clients that use another hostname, add that name to **Allowed
Hostnames**. Restart the app after changing either setting.

<!-- APP_AUTHOR_START -->
<hr>
<table>
  <tr>
    <td width="120" align="center" valign="bottom">
      <a href="https://github.com/fabio-garavini">
        <img src="https://www.gravatar.com/avatar/0237c9a30faa34297c155c9f794fe47e?s=112" alt="Fabio Garavini" width="112" height="112" style="border-radius: 50%;">
      </a>
    </td>
    <td valign="middle">
      <h3>App made by Fabio Garavini</h3>
      <p><sub>Help me create free and open-source Home Assistant apps for everyone!</sub></p>
      <a href="https://github.com/sponsors/fabio-garavini">
        <img src="https://img.shields.io/badge/support%20my%20work-GitHub%20Sponsors-fe8e86?style=for-the-badge&logo=github" alt="support my work">
      </a>
    </td>
  </tr>
</table>
<!-- APP_AUTHOR_END -->
