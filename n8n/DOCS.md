# n8n (all in one) ✨

[![Source: n8n](https://img.shields.io/badge/Source-n8n-blue?logo=git)](https://n8n.io)

**n8n** is a workflow automation platform that gives technical teams the flexibility of code with the speed of no-code. With 400+ integrations, native AI capabilities, and a fair-code license, n8n lets you build powerful automations while maintaining full control over your data and deployments.

## 🧩 All-in-One Components

This monolithic package includes:

- **n8n**: workflow automations
- **Redis**: Real-time notifications and caching

[Official n8n Documentation](https://docs.n8n.io/)

---

## 🛠 Installation Guide

1. **Install the App**:
   - Navigate to **Home Assistant Supervisor** → **App Store**
   - Search for "n8n" → Click **Install**
1. **Initial Setup**:
   - Start the app
   - Click **OPEN WEB UI** and follow first-run wizard
1. **Configure Libraries** (see Storage section below)

## ⬆️ Upgrade Notes

### n8n 3.x

n8n 3.x includes a **one-way database migration** and removes legacy nodes,
expression helpers, and environment variables. Before upgrading from 2.x:

1. Take a Home Assistant backup of the app. Rolling back to 2.x requires
   restoring a pre-upgrade backup.
2. On the 2.x instance, open **Settings → Migration Report** and resolve the
   workflow and instance findings. The report is no longer available after
   upgrading to n8n 3.5 or later.
3. Review the official [n8n 3.0 breaking changes](https://docs.n8n.io/changelog/v30-breaking-changes/)
   for removed nodes and behavior changes. Workflows using removed nodes fail
   when run, and published workflows containing them do not activate.

The following app settings and behavior changes need particular attention:

- **Storage migration:** n8n automatically renames `binaryData` to `storage`
  in its user folder (`/config` in this app). Startup fails if both directories
  exist; merge the old contents into `storage` and remove `binaryData` before
  restarting. `N8N_MIGRATE_FS_STORAGE_PATH` has been removed and should also be
  removed from any custom `env_vars` entries.
- **Unverified community nodes:** `N8N_UNVERIFIED_PACKAGES_ENABLED` now
  defaults to `false`. Set it to `true` to keep installing and loading
  unverified community nodes, or migrate to verified nodes.
- **Code node timeout:** `N8N_RUNNERS_TASK_TIMEOUT` now defaults to 60 seconds.
  Set it to `300` to restore the previous five-minute limit.
- **Compression limits:** the defaults are now 256 MiB of decompressed data and
  1,000 ZIP entries. Set
  `N8N_COMPRESSION_NODE_MAX_DECOMPRESSED_SIZE_BYTES: 2147483648` and
  `N8N_COMPRESSION_NODE_MAX_ZIP_ENTRIES: 5000` to restore the previous limits.
- **Content Security Policy:** CSP is enforced by default. Remove scripts or
  conflicting CSP headers injected by a reverse proxy or CDN if the editor
  stops loading correctly.
- **Chat Hub:** disabled by default. To keep it during the 3.x line, add
  `chat-hub` to `N8N_ENABLED_MODULES` through `env_vars`, preserving any modules
  you already enable.

If you use custom `env_vars`, also remove obsolete settings such as
`N8N_PRE_EXECUTE_ERROR_CREATES_EXECUTION`, `N8N_WORKFLOW_TAGS_DISABLED`, and
`OFFLOAD_MANUAL_EXECUTIONS_TO_WORKERS`. Replace `N8N_DB_PING_TIMEOUT` with
`DB_PING_TIMEOUT_MS`.

### Deprecated nodes (n8n 2.43.3 and later)

The **Function**, **Function Item**, and **LangChain Code** nodes are deprecated. By default, n8n blocks adding or editing these nodes and may block imports or sub-workflows that contain them. Existing, unchanged workflows generally continue to run. Migrate affected workflows to supported nodes before making changes.

If you need more time to migrate, you can temporarily disable this enforcement in the app configuration:

```yaml
env_vars:
  - key: N8N_DEPRECATED_NODES_BLOCK
    value: "false"
```

This is only a temporary opt-out; remove it after migrating your workflows.

### Other behavior changes

- **n8n 2.43.0:** Workflow publishing validates required inputs more strictly.
- **n8n 2.45.0:** The durable scheduler is enabled. `N8N_SCHEDULER_MIN_INTERVAL` was removed and no longer has any effect.
- **n8n 2.46.0:** Granular credential sharing is always enabled.

## 📄 Redis

Redis is running on `localhost` or `127.0.0.1` with port `6379`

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
