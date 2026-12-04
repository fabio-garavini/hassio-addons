# Hotpot 🔥

[![Source: Hotpot](https://img.shields.io/badge/Source-Hotpot-blue?logo=git)](https://github.com/erik/hotpot)

Hotpot renders customizable heatmaps from GPS tracks in GPX, TCX, and FIT files. It includes a web interface, an XYZ tile server, activity inspection, image rendering, and optional activity uploads.

## Quick start

1. Install Hotpot and start the app with its default settings.
1. Select **Open Web UI** to open Hotpot through Home Assistant Ingress. Enable **Show in sidebar** for quick access.
1. Copy GPX, TCX, or FIT files to `/share/hotpot` and restart the app to import them. You can skip this step if you prefer browser uploads.
1. Set an **Upload Token** to enable browser uploads and drag files into Hotpot's upload modal. Leave it empty to disable uploads.

All configuration changes require an app restart.

When upgrading from an earlier app release, note that **Activity Uploads** and **Strava Webhook** have been removed. Set an **Upload Token** to enable uploads and a **Strava Webhook Secret** to enable webhook endpoints. If you previously enabled uploads without a token, set a token after upgrading to keep them enabled.

## Configuration options

| Configuration field | Default value | Description |
| --- | --- | --- |
| SSL | `true` | Use HTTPS for direct access. A self-signed certificate is generated when no certificate is available. This does not affect Ingress. |
| SSL Certificate File | `fullchain.pem` | Certificate filename in Home Assistant's `/ssl` directory. |
| SSL Private Key File | `privkey.pem` | Private-key filename in Home Assistant's `/ssl` directory. |
| Image Rendering | `false` | Allow heatmap image exports through the `/render` endpoint. |
| Activity Inspection | `true` | Allow activity lookup near a point in the web UI. |
| External Activity Fetching | `false` | Allow pull imports from intervals.icu and Garmin Connect. The corresponding API key is required. |
| CORS | `false` | Allow cross-origin GET requests. |
| Log Level | `info` | Set the Bashio log level. All, trace, and debug also enable verbose Hotpot logs. Other levels use normal Hotpot info logging. |
| Activity Import Folder | `hotpot` | Folder relative to `/share` or an absolute path inside `/share` that is imported during startup. Leave it empty to disable folder imports. |
| Upload Token | None | Bearer token used to authenticate activity upload and fetch requests. Setting a token enables browser and HTTP uploads. Leave it empty to disable uploads. |
| intervals.icu API Key | None | API key used to import activities from intervals.icu. |
| Garmin Connect API Key | None | Personal API key used to import Garmin Connect activities from the last 30 days during startup. Leave it empty to disable automatic imports. |
| Strava Client ID | None | Client ID of your Strava API application. |
| Strava Client Secret | None | Client secret of your Strava API application. |
| Strava Webhook Secret | None | Secret used to validate Strava webhook requests. Setting a secret enables the webhook endpoints after OAuth setup. Leave it empty to disable them. |

## Storage and imports

Activities and privacy settings are stored in `/config/hotpot.sqlite3`. This is the persistent app-config directory, which you can access through Samba, SSH, or a file editor. It is included in app backups. Do not edit the SQLite database while Hotpot is running.

An existing `/data/hotpot.sqlite3` database is moved to app-config storage automatically during the first startup of this release. If both locations contain a database, the app-config database is used and a warning is logged.

The Home Assistant `share` directory is mounted read-only at `/share`. Copy activity files to `/share/hotpot` using Samba, SSH, or a file editor, then restart Hotpot. Subfolders are supported. Imports preserve source files and deduplicate them by canonical path. Repeating an import from the same folder is safe. Files imported from a different folder are treated as new files. Replacing an already imported file in place is skipped rather than refreshed.

## Direct access

Ingress is the recommended way to use Hotpot and needs no network configuration. To access Hotpot directly, map port `8080` in the app's network settings and restart the app. HTTPS is enabled by default. Direct access uses HTTP when SSL is disabled.

Hotpot does not provide authentication for viewing the web UI, heatmaps, tiles, or activity metadata. The upload token protects only upload and fetch requests. Publish the direct port only on networks you trust. For untrusted networks, use Ingress or an authenticated reverse proxy that you manage separately.

## intervals.icu

Create an API key under **Settings → Developer Settings** in intervals.icu. Add it to Hotpot and enable **External Activity Fetching**. Set an **Upload Token** to authenticate fetch requests.

When port `8080` is mapped, another app on the Home Assistant network can trigger a 30-day import with:

```bash
curl -k -X POST \
  'https://3b88f413-hotpot:8080/fetch/intervals.icu?lookback=30' \
  --header 'Authorization: Bearer ACCESS_TOKEN'
```

Replace `ACCESS_TOKEN` with your token. Replace the hostname and port with your Home Assistant address when calling from outside the app network. Use `-k` only with a self-signed certificate. A Home Assistant automation can call this endpoint periodically. Stable Hotpot does not schedule fetches itself.

## Garmin Connect

Create a Personal API key on the [Garmin Connect Personal API Key page](https://developer.garmin.com/gc-developer-program/personal/personal-api/) and add it to Hotpot. On every startup, Hotpot automatically imports new Garmin activities from the last 30 days. This works without opening port `8080` or enabling **External Activity Fetching**. Leave the key empty to disable automatic imports.

Startup import failures are logged and do not prevent the web interface from starting. An expired or invalid key can therefore delay startup while Hotpot attempts the import. Repeating the import is safe because Garmin activities are deduplicated.

Garmin API keys expire after 30 days to 1 year and cannot be refreshed. Replace the key in the app configuration when it expires.

For an additional import between restarts, enable **External Activity Fetching** and set an **Upload Token**. When port `8080` is mapped, another app on the Home Assistant network can trigger a 30-day import with:

```bash
curl -k -X POST \
  'https://3b88f413-hotpot:8080/fetch/garmin?lookback=30' \
  --header 'Authorization: Bearer ACCESS_TOKEN'
```

Replace `ACCESS_TOKEN` with your token. Replace the hostname and port with your Home Assistant address when calling from outside the app network. Use `-k` only with a self-signed certificate. A Home Assistant automation can call this endpoint periodically. Stable Hotpot does not schedule fetches itself.

Hotpot skips indoor activities and activities without GPS data. Activities already imported through intervals.icu are deduplicated, but activities imported from a Strava export are not.

## Strava

Strava integration requires a Strava API application, all three Strava credentials, a completed Hotpot OAuth flow, and a publicly reachable HTTPS callback. Setting **Strava Webhook Secret** enables the webhook endpoints. Leave it empty to disable them.

The app exposes the webhook endpoint but does not provide a guided `strava-auth` workflow. Consult the [upstream Hotpot documentation](https://github.com/erik/hotpot/tree/v0.5.1#strava-webhook) for the OAuth and callback requirements. Strava also applies its own membership and API restrictions.

## Advanced features and limitations

Hotpot's web interface supports editable heatmap gradients, activity filters, tile URLs, and optional image rendering. It includes palettes for light and dark basemaps and switches the basemap to match the selected gradient. Privacy masks, Strava export metadata joins, import trimming, database resets, and custom database paths are not exposed as app options. These advanced operations require manual container access and the upstream CLI documentation. The `sqlite3` command-line client is not installed in the app image.

## Help and license

Report app packaging problems in the [repository issue tracker](https://github.com/fabio-garavini/hassio-addons/issues). Report upstream Hotpot problems in the [Hotpot issue tracker](https://github.com/erik/hotpot/issues).

Hotpot is distributed under the [GNU General Public License v3.0](https://github.com/erik/hotpot/blob/v0.5.1/COPYING).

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
