# 2.3.4

## Fixed

- Isolated Home Assistant state lookups from unrelated integrations that break the global `GET /api/states` endpoint. Printer discovery and the Virtual Printers environment sensor picker now fall back to per-entity state fetches, while Virtual Printer sensor reads, background moisture checks, and legacy entity cleanup query only their own entity IDs directly (#116).
- Restricted Bambu Lab and Creality printer discovery to `sensor.*` entities so non-sensor entities cannot be mistaken for AMS cabinet humidity, temperature, or drying sensors.
- Raised API path-segment validation to Home Assistant's 255-character entity ID limit so long sensor entity IDs work with per-entity state reads.

# 2.3.3

## Fixed

- Made webhook RFID auto-assignment idempotent so printer reconnects and reboots do not churn already-assigned trays. RFID auto-assignment now stamps `extra.last_dried` when it moves a spool out of a Virtual Printer marked as a dryer.
- Resolved legacy `sensor.*` tray keys before assignment cleanup and location sync so Spoolman's `active_tray` and `location` fields stay consistent across renames.
- Blocked scale weigh-in and **Use AMS est.** writes while the spool's tray is actively printing, while still allowing post-print updates when a printer is in `finish`, `failed`, or `cancelled` states.
- Normalized hyphenated finish-first filament material names and improved PA/TPU/hyphenated material density fallbacks for Creality length-to-weight conversion.
- Scaled unsplit Bambu single-tray plate runout estimates by remaining print progress so mid-print checks do not overestimate remaining filament needed.
- Included per-zone labels on AMS 3H/3P drying completion logs and recognized whole-hour drying countdown sensors without false `last_dried` stamps.
- Skipped pruning hidden printers during temporary Home Assistant integration failures on restart, and surfaced printer setup errors instead of silently dropping printers.
- Deferred Home Assistant add-on webhook token enforcement until restart after initial setup or token rotation so existing tray automations keep working until Home Assistant reloads.
- Shared a single `PrismaClient` instance across Next.js server module graphs to avoid duplicate SQLite connections.
- Emitted silent SSE refresh events after manual spool, drying, virtual printer, and write-back updates so open dashboards stay in sync without extra log noise.
- Added exponential backoff retry for transient Spoolman Tag Scan Relay disconnects while continuing to hide the feature cleanly on Spoolman versions before 0.27.
- Hardened Home Assistant Ingress URL rewriting and cookie path handling.
- Fixed navbar brand visibility, dashboard polling and error recovery, Reports loading state recovery, Settings error surfacing, Add Printer config-flow abort cleanup, QR scanner teardown, and scan/kiosk unmount and double-tap assignment guards.
- Improved mobile layouts and added missing human-readable Activity Log badge labels. The embedded Automations empty state now mentions Creality alongside Bambu Lab.

## Security

- Trusted `Sec-Fetch-Site: same-origin` and `none` in the cross-site API request guard so mutating requests work behind reverse proxies whose `Origin` host differs from the internal container host while still blocking cross-site requests.
- Restricted external-only Home Assistant OAuth routes in embedded and add-on modes and hardened base URL and origin parsing against spoofed forwarded headers.
- Removed `privileged: true` from the upstream Docker Compose files, stopped the Home Assistant entrypoint from making `/config` and `automations.yaml` world-writable, added nginx port and collision validation, and removed raw upstream/internal error text leakage from spool and printer setup API routes.

# 2.3.2

## Added

- Added one-click Bambu AMS weight estimate sync inside the tray dialog with **Use AMS est.** for official Bambu RFID spools on printers and firmware that report `remaining_weight_g` (#115).

## Fixed

- Finish-first filament material names such as `Silk PLA` and `Matte PETG` now resolve to their base material, fixing Bambu write-back profiles, tray mismatch checks, moisture and drying thresholds, and spool suggestions (#114).
- Dashboard and Automations now surface Home Assistant and Spoolman connection errors with a **Retry** button instead of falling back to "No Printer Found".
- Automations checks real Home Assistant printers without depending on Spoolman availability. Zero-printer discovery gaps are logged clearly (#116).

See the [upstream changelog](https://github.com/gibz104/SpoolmanSync/blob/main/CHANGELOG.md) for complete release notes and contributor links.
