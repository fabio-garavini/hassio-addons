# Grimoire 🧙

[![Source: Grimoire](https://img.shields.io/badge/Source-Grimoire-blue?logo=git)](https://github.com/goniszewski/grimoire)

Bookmark manager for the wizards 🧙

## Installation

To install Grimoire App, follow these steps:

1. Click **install** in the Grimoire app's page
1. **Open Web UI**
1. Create a new admin user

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
