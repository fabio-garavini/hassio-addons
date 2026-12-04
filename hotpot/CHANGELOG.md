# 0.5.1-ha6

## App features

- Expose the Garmin Connect Personal API key as an optional configuration field. Automatically import new Garmin activities from the last 30 days during startup when the key is set, without exposing an HTTP fetch endpoint.
- Enable browser and HTTP uploads automatically when an **Upload Token** is set. Disable uploads when the token is empty.

## Breaking changes

- Remove the **Activity Uploads** toggle. Existing installations that enabled uploads without an upload token must set a token to keep uploads enabled.
- Remove the **Strava Webhook** toggle. Setting a **Strava Webhook Secret** enables the webhook endpoints, while an empty secret disables them.

## Upstream Hotpot v0.5.1

Tiny version bump to clean up the CSS.

**Full Changelog**: https://github.com/erik/hotpot/compare/v0.5.0...v0.5.1

# 0.5.0-ha5

## What's Changed

### Features

* Add Garmin API activity import (#24)
* Add gradient editing UI
* Additional color palettes (including for light basemaps finally)

### Fixes

* Fix render bbox selection on mobile
* Fix `render_viewport` output for arbitrary dimensions

### Improvements

* Derive render output height from viewport aspect ratio
* Bump dependency versions and address `cargo audit` findings
* Basemap switches between dark/light based on chosen gradient

**Full Changelog**: https://github.com/erik/hotpot/compare/v0.4.0...v0.5.0
