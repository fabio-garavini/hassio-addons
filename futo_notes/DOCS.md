# FUTO Notes (Server) 📒

[![Source: FUTO Notes (Server)](https://img.shields.io/badge/Source-FUTO%20Notes%20(Server)-blue?logo=git)](https://notes.futo.tech)

**FUTO Notes** is an end-to-end encrypted notes app. This app runs the self-hosted **sync server**: it stores opaque encrypted blobs of your notes and never sees plaintext content.

- Upstream: [gitlab.futo.org/futo-notes/futo-notes-server](https://gitlab.futo.org/futo-notes/futo-notes-server)
- All-in-one: bundles the FUTO Notes server **and** its own PostgreSQL 16

---

## 🛠 Installation

1. **Add the repository** (if not already added) from the App Store.
2. **Install** this app.
3. Open **Configuration** and set **FUTO Notes Admin Password** to the sync
   password you will also enter in the FUTO Notes app.
4. **Start** the app.
5. In the FUTO Notes app, go to **Settings → Sync** and enter:
   - **Server URL**: `http://<HOME_ASSISTANT_IP>:3005`
   - **Password**: the same sync password from step 3.

---

## ⚙️ Configuration

| Parameter | Required | Default | Description |
|---|---|---|---|
| `FUTO_NOTES_PASSWORD` | Yes | — | Sync password. Enter the same password in the FUTO Notes app. |
| `LOG_LEVEL` | No | `info` | Server log verbosity: `trace`, `debug`, `info`, `warn`, `error`, `fatal`, `panic`, `disabled`, or `silent`. |
| `ssl` / `certfile` / `keyfile` | No | `true` / `fullchain.pem` / `privkey.pem` | Controls HTTPS for the app's nginx endpoint; the internal FUTO Notes server speaks HTTP. |

The server now has fixed protocol limits. Login attempts are limited to 10 per
60 seconds per client address, blob uploads to 100 MiB, batch uploads to 32 MiB,
and retained blob versions to 365 days. The former `TRUST_PROXY`,
`AUTH_RATE_LIMIT`, `AUTH_RATE_LIMIT_WINDOW_MS`, `MAX_BLOB_BYTES`, and
`BLOB_RETENTION_DAYS` options are no longer supported.

---

## 🌐 Accessing the server

- **Default**: `http://<HOME_ASSISTANT_IP>:3005`
- App port `8080` ↔ host port `3005` (the internal server listens on `3000`).

### HTTPS

For remote access, place a reverse proxy in front that terminates TLS — e.g. the
**Cloudflared** app, Caddy, or your existing nginx. The app also serves HTTPS on
port `8080` when `ssl` is enabled, using the configured certificate.

The server does not trust forwarded client addresses. Behind a reverse proxy,
all clients share the proxy's address for login rate limiting.

---

## 💾 Where your data lives

- `/data/blobs/` — encrypted note content (opaque to the server)
- `/data/postgres/` — PostgreSQL data (sync metadata)

Both are inside the app data folder and are included in **cold backups**.

---

## 🛡 Backup & Restore

- **Backup**: take a Home Assistant backup of the app.
- **Restore**: restore the app backup. If the app configuration was not
  restored, set `FUTO_NOTES_PASSWORD` to the same sync password again.

---

## 🚨 Troubleshooting

- **Won't start**: check **Supervisor → FUTO Notes → Logs**. Confirm that
  `FUTO_NOTES_PASSWORD` is set.
- **Can't log in from the app**: confirm the **Server URL** is reachable from
  the device running FUTO Notes and that the password matches.
- **Login returns `429`**: the fixed limit of 10 login attempts per minute was
  reached. Wait for the retry interval; behind a reverse proxy, all clients
  share one rate-limit bucket.

---

## ❓ Support

- [GitHub Issues](https://github.com/fabio-garavini/hassio-addons/issues)
- [Home Assistant Community Forum](https://community.home-assistant.io)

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
