# Immich Frame 🖼️

ImmichFrame displays photos from your Immich server as a slideshow in a browser or on a compatible TV.

## Quick start

1. Install and start the app.
2. Configure your Immich account and slideshow settings in the app **Configuration** tab. Changes apply on restart.
3. Open the Web UI. The default Immich account points to the Immich app installed from this repository.
4. To use `/admin`, set **Configuration Source** to `database` and restart. Check the logs for a generated **Admin Password** if you did not set one yourself, then open `/admin` on the same address and log in.

For example, the admin interface is available at `http://homeassistant.local:8089/admin` when the default host port is used. Use HTTPS instead of HTTP when you enable **SSL**.

## Admin password

The **Admin Password** option maps to ImmichFrame's `IMMICHFRAME_ADMIN_PASSWORD` environment variable. When this option is empty, the app generates a random password and stores it as `$APP_DATA_DIR/immichframe_admin_password`. It prints that password in the logs on every boot with a warning to change it.

Set an admin password in the Configuration tab to replace the generated value. The app uses your configured password and removes the generated password file. Restart the app after changing this option. The environment value overrides a password stored in ImmichFrame's database and can also recover access after an incorrect password change in the admin UI.

The admin UI exposes Immich API keys to authenticated administrators. Use HTTPS when the app is reachable outside your trusted network.

## Configuration source

**Configuration Source** controls how ImmichFrame reads slideshow and account settings.

| Configuration field | Default value | Description |
| --- | --- | --- |
| Admin Password | Randomly generated | Password for `/admin`. Restart after changing it. |
| Configuration Source | `file` | Apply Home Assistant options on restart. Select `database` to enable the admin UI. |
| Environment Variable Name | None | Name of a custom environment variable passed to ImmichFrame. |
| Environment Variable Value | None | Value assigned to the custom environment variable. |
| SSL | `false` | Serve the direct Web UI over HTTP. Enable this for HTTPS. |
| SSL Certificate File | `fullchain.pem` | Certificate file in `/ssl` used when SSL is enabled. |
| SSL Private Key File | `privkey.pem` | Private key file in `/ssl` used when SSL is enabled. |
| Client Authentication Secret | None | Bearer token required on every client when set. |
| Download Images | `false` | Cache images on the server instead of reading them only on demand. |
| Image Cache Renewal Days | `30` | Number of days before downloaded images are refreshed. |
| Webcalendars | `[]` | List of calendar URLs in iCalendar format. |
| Album and People Refresh Interval | `12` | Hours between album and people refreshes. |
| Photo Date Format | `MM/dd/yyyy` | Format used for photo dates. |
| Image Location Format | `City,State,Country` | Fields used for image location captions. |
| OpenWeatherMap API Key | `""` | API key used for weather information. |
| Unit System | `metric` | Units used for weather information. |
| Weather Coordinates | `40.730610,-73.935242` | Latitude and longitude used for weather information. |
| Language | `en` | Language used for weather descriptions. |
| Webhook URL | None | URL that receives event notifications. |
| Image Interval | `45` | Seconds each image is displayed. |
| Transition Duration | `2` | Seconds used for image transitions. |
| Show Clock | `true` | Display the current time. |
| Clock Format | `hh:mm` | Format used for the clock. |
| Clock Date Format | `eee, MMM d` | Format used for the clock date. |
| Show Progress Bar | `true` | Display slideshow progress. |
| Show Photo Date | `true` | Display the photo date. |
| Show Image Description | `true` | Display the image description. |
| Show People Description | `true` | Display people assigned to the image. |
| Show Tags Description | `true` | Display tags assigned to the image. |
| Show Album Name | `true` | Display the album name. |
| Show Image Location | `true` | Display the image location. |
| Primary Color | `#f5deb3` | Primary color used by the interface. |
| Secondary Color | `#000000` | Secondary color used by solid and transition styles. |
| Background Style | `none` | Background style for the clock and metadata. |
| Base Font Size | `17px` | Base font size for the interface. |
| Show Weather Description | `true` | Display the current weather description. |
| Weather Icon URL | `https://openweathermap.org/img/wn/{IconId}.png` | URL template used for weather icons. |
| Image Zoom | `true` | Gently zoom images during the slideshow. |
| Image Pan | `false` | Pan randomly across images. |
| Image Fill | `false` | Crop images to fill the display while preserving aspect ratio. |
| Play Audio | `false` | Play audio tracks for videos that include them. |
| Layout | `splitview` | Show two portrait images next to each other when possible. |
| Immich Server URL | `http://3b88f413-immich:2283` | Immich server used by the default account. |
| Immich API Key | None | API key used to read Immich content. Set this or **Immich API Key File**. |
| Immich API Key File | None | Path to a file containing the Immich API key. Set this or **Immich API Key**. |
| Images From Date | None | Show only images created after this date. |
| Show Memories | `false` | Include Immich memories. |
| Show On This Day Memories | `true` | Include photos taken on this date in previous years when memories are enabled. |
| Show Birthday Memories | `true` | Include birthday memories when memories are enabled and people have birth dates. |
| Show Favorites | `false` | Include favorite images. |
| Show Archived Images | `false` | Include archived images. |
| Show Videos | `false` | Include video assets in the slideshow. |
| Images From Days | None | Show images from this many recent days. |
| Images Until Date | None | Show only images created before this date. |
| Minimum Rating | None | Minimum star rating required for images. |
| Included Albums | `[]` | Album UUIDs included in the slideshow. |
| Excluded Albums | `[]` | Album UUIDs excluded from the slideshow. |
| Included People | `[]` | People UUIDs included in the slideshow. |
| Included Tags | `[]` | Full hierarchical tag paths included in the slideshow. |

### Database

Set **Configuration Source** to `database` to enable the admin interface. This is not the default.

ImmichFrame imports `Settings.json` into its database on the first startup. After that, the database is authoritative. Edit accounts and display settings in `/admin`, where changes apply without restarting. Later changes to **General** or **Accounts** in the Home Assistant Configuration tab are intentionally ignored by ImmichFrame.

The database is stored as `immichframe.db` in the app's configuration directory and is included in app backups.

### File

This is the default mode. Keep managing settings through the Home Assistant Configuration tab. The app writes your **General** and **Accounts** options to `Settings.json`, and ImmichFrame reads that file on every startup. Restart after making changes.

In this mode ImmichFrame disables `/admin`, does not create a settings database, and treats the file as the only source of truth. An existing database is preserved but ignored. Invalid or unknown settings can prevent startup.

See the [upstream configuration reference](https://github.com/immichFrame/ImmichFrame/blob/main/docs/docs/getting-started/configuration.md) for all available slideshow and account options.

## Storage and backups

The app configuration directory is `/app/config`. It contains `Settings.json` and, in database mode, `immichframe.db`. You can access these files through the app-specific configuration folder under `app_configs` with Samba, SSH, or a file editor. In file mode, you can edit `Settings.json` there and restart the app. In database mode, manage settings through `/admin` instead.

The directory is included in Home Assistant app backups. Keep a backup before changing configuration modes or upgrading.

## Test configuration

The test fixture intentionally uses the dummy password `ci-admin-password`, selects `database` to exercise the admin interface, and sets `TEST_IMMICH_FRAME_ENV=ci-env-value` to verify custom environment variables. Other tests verify generated-password file persistence, password output in boot logs, configured-password override and file removal, and option changes after restart in the default `file` mode.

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
