## Added

- Save pages from your phone’s Share menu. Use the Apple Shortcut on iPhone or iPad, or install the Grimoire web app on Android and choose **Save bookmark** after reviewing the shared link. Setup is under **Settings → Save from your phone**.

## Changed

- Suspected duplicate bookmarks now go to the Review Queue. Each suggestion shows which URL Grimoire will keep and which it will move to Trash. If you have used embeddings, you can review past automatic removals in the Timeline and restore bookmarks that are still in Trash.
- Filtering by a category now includes its subcategories in the library, search, export, the API, and MCP.
- The library’s initial download is smaller. Screens such as Settings and the Review Queue load when you open them. Bookmark favicons use local media or a generated letter icon instead of contacting external sites.

## Fixed

- The command palette shows the results returned by the daemon. Keyword search prioritizes titles and highlights matches in summaries, tags, or page content when those fields contain the match.
- The MCP `list_bookmarks` category filter accepts category IDs.
- The native installer works with macOS’s built-in Bash 3.2. The installer and CLI updater can verify signed downloads using Grimoire’s published signing key without changing your personal GnuPG keyring. If the `v1.4.0` CLI cannot verify the upgrade, use the updated `install.sh --upgrade` or import the official `grimoire-release-key.asc` before retrying.
- Saved webpage titles and authors preserve apostrophes and decode HTML entities. Pages with a supported declared encoding are decoded before Grimoire extracts their text.
- Android share capture preserves punctuation in the shared URL.

## Security

- The daemon rejects requests addressed to unknown hostnames to protect the local library against DNS rebinding. If you use a custom hostname, such as a Tailscale Serve address, add it to `ALLOWED_HOSTS` or configure its exact browser origin in `CORS_ORIGINS`.
