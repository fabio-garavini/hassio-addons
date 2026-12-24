# 📦 ImmichFrame Release v1.0.41.0 – December 24, 2026

  <!-- Release notes generated using configuration in .github/release.yml at v1.0.41.0 -->

  ImmichFrame now supports Immich v4, and requires Immich v4.0.0 or newer.

  ---

  ## What's Changed

  ### ⚠️  Breaking Changes

  #### 💥 Immich v4 support, minimum Immich v4.0.0
  **PR [#765](https://github.com/immichFrame/ImmichFrame/pull/765) by @JW-CH**

  Immich v4 changed its search responses, so earlier ImmichFrame releases could not read them and failed to load photos ([#763](https://github.com/immichFrame/ImmichFrame/issues/763)). This release works with the new API. Update your Immich server to v4.0.0 or newer together with ImmichFrame: an older server, including a v4.0.0 pre-release, is logged as unsupported and the slideshow may not work. Nothing in your ImmichFrame config has to change.

  If you call the ImmichFrame API from your own scripts, note that asset, album, person and tag responses now contain fewer fields. For example, `originalPath`, `isFavorite` and the EXIF `latitude` and `longitude` are gone.

  ---

  ### ⚡ Fixes

  #### 🐛 Local development no longer hangs on "Launching the SPA proxy..."
  **PR [#758](https://github.com/immichFrame/ImmichFrame/pull/758) by @ZainnQureshii**

  If you run ImmichFrame from source with `make dev`, the page at `http://localhost:5217/` never got past "Launching the SPA proxy...". It was looking for the frontend dev server over HTTPS, while that server only speaks HTTP. The address is now correct.
  Docker installations were not affected.

  ---

  ## New Contributors

  - 🎉 @ZainnQureshii made their first contribution in [#758](https://github.com/immichFrame/ImmichFrame/pull/758) — welcome!

  ---

  **Full Changelog**: https://github.com/immichFrame/ImmichFrame/compare/v1.0.40.0...v1.0.41.0