# Grist 🧮

[![Source: Grist](https://img.shields.io/badge/Source-Grist-blue?logo=git)](https://www.getgrist.com)

Grist is a spreadsheet application for organizing data, formulas, dashboards, and collaborative documents.

## Quick start

1. Install and start the app.
2. Open **Web UI** and complete the setup form with your administrator email and boot key.
3. Create or import your first document.

The app serves HTTPS on host port `8484` by default. Accept the self-signed certificate warning or install your own certificate.

## Setup secrets

The app generates a unique **Boot Key** and **Session Secret** on first start. The boot key is stored in `/persist/boot_key`, and the session secret is stored in `/persist/session_secret`. Both persist across restarts and backups.

You can find the boot key in the app configuration folder when needed for the setup form. Set **Boot Key** in the app options only if you need a known value for unattended setup. Replace the default `invent-a-secret-here` session value only when supplying your own secret.

## Configuration options

| Configuration field | Default value | Description |
|---|---|---|
| SSL | `true` | Serve the Web UI over HTTPS. |
| SSL Certificate File | `fullchain.pem` | Certificate file in `/ssl/`, used before the generated self-signed certificate. |
| SSL Private Key File | `privkey.pem` | Private key file in `/ssl/`, used with the configured certificate. |
| Boot Key | Automatically generated | Key for the first-run administrator gate. |
| Session Secret | Automatically generated | Secret used to sign user sessions. |
| Administrator Email | `example@mail.com` | Email for the initial administrator. Change it during setup. |
| Home URL | None | Public base URL for the application. |
| Document URL | None | Public URL for document links and sharing. |
| Single Organization Domain | None | Restrict the installation to one organization domain. |
| Anonymous Playground | `false` | Allow visitors to try documents without signing in. |
| Require Login | `false` | Require visitors to sign in before accessing documents. |

## Storage and backups

Documents, users, settings, and generated secrets are stored in `/persist`. Backups include this data but exclude cache and log directories. The app uses cold backups for consistency.

## Sign-in

Use the administrator email configured during setup. You can restrict public access with **Require Login**. Anonymous playground access is disabled by default.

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
