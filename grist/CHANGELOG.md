## What's Changed

### New features

* **Sign out everywhere else**. A new button on the Account page signs you out of Grist on all your other browsers and devices, for example after a lost laptop. Install admins can do the same for any user with `POST /api/users/:userId/reset-sessions` ([commit](https://github.com/gristlabs/grist-core/commit/db2dff27))

### Improvements

* UI/UX
  * `Ctrl+Shift+F` (`Cmd+Shift+F` on Mac) maximizes the active widget, and pressing it again restores it, which helps on a small screen. Contributed by @sofianebeloucif (#2508)
  * Typing or pasting a date in a format other than its column's is faster (#2849)
* Assistant
  * The AI assistant can be turned off for everyone on a site, in "Site settings", or "Account settings" for a personal site ([commit](https://github.com/gristlabs/grist-core/commit/e2b825b2))
* Security
  * People whose only access to a document is through public sharing can no longer change its structure, such as tables, columns or pages, whatever the access rules say. They can still view or edit data as shared, and can make a copy and change that ([commit](https://github.com/gristlabs/grist-core/commit/953324fb))
  * Webhooks, `REQUEST()` formulas and "Import from URL" now refuse internal network addresses, such as loopback, private ranges and cloud metadata, when no proxy is set in `GRIST_PROXY_FOR_UNTRUSTED_URLS`. These features were already off by default, since they can be misused to reach a server's internal network. If you point them at internal services, list those in `GRIST_EGRESS_ALLOWED_INTERNAL_IPS`, or set it to `*` to turn the check off ([commit](https://github.com/gristlabs/grist-core/commit/2fb36ca2))
* Email
  * Emails can skip loading images and fonts from SendGrid, Amazon and Google, so recipients' mail apps don't contact outside servers. Set `GRIST_SMTP_ASSETS_MODE` to `installation` to serve images from Grist itself, or `text` for plain-text emails ([commit](https://github.com/gristlabs/grist-core/commit/df25042a))
* Storage
  * On Amazon EKS, S3 document storage can use the pod's IAM role (IRSA) instead of access keys, so there are no long-lived keys to store and rotate. Set `GRIST_DOCS_S3_USE_AWS_CREDENTIAL_CHAIN` to use it. Contributed by @Anany-k (#1716)
* Monitoring
  * Log lines can carry the reverse proxy's request id and the client's IP address, to see where a session is used from or match lines with load balancer logs. See `GRIST_REQUEST_ID_HEADER`, `GRIST_LOG_CLIENT_IP` and `GRIST_TRUST_PROXY` ([commit](https://github.com/gristlabs/grist-core/commit/5e2716d7))
  * New Prometheus metrics report open documents, their memory use, doc worker load and home database connections. They are served on `GRIST_PROMCLIENT_PORT`. Contributed by @RaitoBezarius (#2777)
  * A doc worker that drops out of the pool after a temporary failure adds itself back, rather than sitting idle until restarted. Contributed by @RaitoBezarius (#2779)

### Fixes

* Bitwarden's inline menu no longer covers the dropdown in Choice List cell editors and other fields that complete as you type (#2844)
* Autocomplete suggestions in the formula editor could fail to appear when the server was slow to answer (#2855)
* In the form editor, pasting an element right after cutting or copying it could do nothing (#2875)
* A read-only form could be scrolled to reveal buttons that didn't work. It no longer scrolls (#2787)
* The "Maximum characters" setting of a form's Text question had no room to show its value (#2864)
* A form with no saved layout showed visitors only its first 9 fields. It now shows all of them ([commit](https://github.com/gristlabs/grist-core/commit/f442cbfa))
* Text in forms is sanitized more strictly. A `<style>` at the very start of the text, which used to be dropped, now applies ([commit](https://github.com/gristlabs/grist-core/commit/2620b8cb))
* The Access Rules page asked to discard unsaved changes when there were none (#2826)
* Leaving document settings, or closing some dialogs, while they loaded could show a "Cannot read properties of null" error (#2853)
* With widgets linked to each other, clicking a cell before they all loaded could put every cursor on the "add row" (#2751)
* Only people who can manage access can now remove public access from a site, workspace or document. Preferences of logged-out visitors are kept only in their own browser ([commit](https://github.com/gristlabs/grist-core/commit/6516f9b2))
* The original formula assistant now requires full read access to the document ([commit](https://github.com/gristlabs/grist-core/commit/451d1bdc))
* The assistant now needs a signed-in user, and fetching a file from a URL for an import needs edit access ([commit](https://github.com/gristlabs/grist-core/commit/f0d60d38))
* Renaming attachments now needs permission to change structure ([commit](https://github.com/gristlabs/grist-core/commit/ca9e86e9))
* Connecting to Google Drive for an import or export has tighter checks ([commit](https://github.com/gristlabs/grist-core/commit/5bcbda40))
* A migration removes leftover custom URLs of documents moved to another site before 1.7.22. Contributed by @fflorent (#2867)

### Full Grist edition extensions

* Table syncing
  * A "Cross-document tables" button on the Raw Data page shows how to sync tables between documents. On the community edition, install admins can switch to the full edition from there. Owners and editors can now allow several tables for syncing at once. See the [synced tables](https://support.getgrist.com/synced-tables/) docs ([commit](https://github.com/gristlabs/grist-core/commit/899531c8))
* OAuth apps
  * A new `doc.users:read` scope lets an OAuth app list the users who can access a document ([commit](https://github.com/gristlabs/grist-core/commit/11072a57))

## Contributions

* Grist Labs: @berhalak, @dsagal, @paulfitz, @Spoffy
* @RaitoBezarius: Prometheus metrics (#2777), doc workers rejoining the pool (#2779), newer gVisor releases (#2847)
* @Anany-k: S3 storage with IAM roles (#1716)
* @sofianebeloucif: shortcut to maximize a widget (#2508)
* @fflorent: cleanup of leftover document URLs (#2867)
* @sabarishknight: docs link and spelling fixes (#2918)

### Translations

* bittin
* David Heide
* Martin Harari Thuresson
* Orwa Diraneyya
* RaywanS
* Romain Thoyer

**Full Changelog**: https://github.com/gristlabs/grist-core/compare/v1.7.23...v1.7.24

[Join our Discord Community](https://discord.gg/MYKpYQ3fbP) if you'd like to get into development of Grist.
