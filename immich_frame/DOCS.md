# Immich Frame 🖼️

ImmichFrame displays photos from your Immich server as a slideshow in a browser or on a compatible TV.

## Quick start

1. Install and start the app.
2. Open **Configuration** and review the **Admin Password**. If it was empty, the app generated a random password and saved it there.
3. Open the Web UI. The default Immich account points to the Immich app installed from this repository.
4. Open `/admin` on the same address and log in with the admin password to change the account and slideshow settings.

For example, the admin interface is available at `http://homeassistant.local:8089/admin` when the default host port is used. Use HTTPS instead of HTTP when you enable **SSL**.

## Admin password

The **Admin Password** option maps to ImmichFrame's `IMMICHFRAME_ADMIN_PASSWORD` environment variable. The app generates and saves a random password when this option is empty, so existing installations can access `/admin` without editing the Dockerfile.

Restart the app after changing this option. The environment value overrides a password stored in ImmichFrame's database and can also recover access after an incorrect password change in the admin UI.

The admin UI exposes Immich API keys to authenticated administrators. Use HTTPS when the app is reachable outside your trusted network.

## Configuration source

**Configuration Source** controls how ImmichFrame reads slideshow and account settings.

| Configuration field | Default value | Description |
| --- | --- | --- |
| Configuration Source | `database` | Manage settings in the admin UI. Home Assistant options are imported only on the first startup. |
| Admin Password | Randomly generated | Password for `/admin`. Restart after changing it. |

### Database

This is the default and the recommended mode when you want to use `/admin`.

ImmichFrame imports `Settings.json` into its database on the first startup. After that, the database is authoritative. Edit accounts and display settings in `/admin`, where changes apply without restarting. Later changes to **General** or **Accounts** in the Home Assistant Configuration tab are intentionally ignored by ImmichFrame.

The database is stored as `immichframe.db` in the app's configuration directory and is included in app backups.

### File

Select `file` to keep managing settings through the Home Assistant Configuration tab. The app writes your **General** and **Accounts** options to `Settings.json`, and ImmichFrame reads that file on every startup. Restart after making changes.

In this mode ImmichFrame disables `/admin`, does not create a settings database, and treats the file as the only source of truth. An existing database is preserved but ignored. Invalid or unknown settings can prevent startup.

See the [upstream configuration reference](https://immichframe.online/docs/getting-started/configuration) for all available slideshow and account options.

## Storage and backups

The app configuration directory is `/app/config`. It contains `Settings.json` and, in database mode, `immichframe.db`. It is included in Home Assistant app backups. Keep a backup before changing configuration modes or upgrading.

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
