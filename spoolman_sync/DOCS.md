# Spoolman Sync 🧵

[![Source: Spoolman Sync](https://img.shields.io/badge/Source-Spoolman%20Sync-blue?logo=git)](https://github.com/gibz104/SpoolmanSync)

## Install

Just click **Install** and **Open WebUI**

## Setup

Opening the app for the first time you need to set 3 things:

### **`Home Assistant URL`**

**Must be** the url you use to reach HA from your computer

### **`Spoolman URL`**

The url which `Spoolman Sync` uses to connect to `Spoolman` which if you are using Home Assistant OS should be `http://<spoolman hostname>:8000`

which by default should be:
```
http://3b88f413-spoolman:8000
```

### **`Spoolman Sync URL`**

In the **Automation** tab set the Spoolman Sync URL to `http://<spoolman sync hostname>:3000`

which by default should be:
```
http://3b88f413-spoolman-sync:3000
```

## Upgrading to 2.3.4

No configuration migration is required. This release improves printer discovery, Home Assistant state lookups, RFID assignments, filament estimates, and Ingress behavior.

If you configure or rotate a Home Assistant webhook token, restart Spoolman Sync before relying on token enforcement. Existing tray automations continue to work until the app restarts.

For supported official Bambu RFID spools, you can open the tray dialog and select **Use AMS est.** to copy the printer's remaining-weight estimate. This requires printer firmware that reports `remaining_weight_g`.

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
