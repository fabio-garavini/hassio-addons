# Hotpot tests

`options.json` matches the explicit app defaults. Optional unset fields and the Supervisor-provided `TZ` environment variable are intentionally omitted.

The seed service copies the options and upstream FIT fixture into named Docker volumes before Hotpot starts. On the first run only, it also uses stable Hotpot to import the fixture from `/share/hotpot` into a legacy database in `/data`. Using the app's canonical import path lets the healthcheck prove both migration and deduplication. The guard skips this step when `/config/hotpot.sqlite3` already exists, so restart checks do not recreate the legacy file. No host bind mounts are used. The healthcheck verifies migration to app-config storage, FIT import, and Ingress URL rewriting.
