#### Important: New authentication system was added in [v2.26.0](https://github.com/advplyr/audiobookshelf/releases/tag/v2.26.0). See https://github.com/advplyr/audiobookshelf/discussions/4460 for details.

### Added

- API: Podcast episode batch get, update, delete, and download endpoints by @mikiher in #5799

### Fixed

- Server crash during quick match when a series or book link already exists #4775 #5215 by @mikiher in #5710
- Server crash when adding a book that is already in the collection, including batch add by @mikiher in #5716
- Upload reporting success when a file was not written, and silently replacing an existing file #5745 by @mikiher in #5772
- API cache storing a response that was invalidated while the request was still running #5787 by @mikiher in #5788
- Collections list returning books the user cannot access
- Server crash on share endpoints when the start time or current time is invalid
- Cover search socket event crashing on an invalid payload
- Non-admin users able to sync another user's playback session
- Playlist endpoints accepting an item from another library, or a podcast episode from a different podcast
- Series endpoints accessible without access to the series library
- Get series endpoint returning a series when the user cannot access any of its books
- Non-root admin able to unlink the root user from OpenID
- E-reader device updates allowed without the create e-reader permission
- Author image and library item cover endpoints accepting an id that is not a UUID
- RSS feed endpoints accepting a slug that contains a null byte

### Updated

- Failed logins use one server-wide limit, and failed password changes are limited per user. Refresh and OpenID routes are no longer rate-limited by @mikiher in #5705
- Uploads can add files to an existing item folder, and overwrite existing files only when requested #5745 by @mikiher in #5772
- Path exists check uses the same rules as upload by @mikiher in #5772
- Author descriptions are sanitized before they are stored or returned by @mikiher in #5748
- HTML sanitizer strips encoded tags
- API: Media progress updates only apply progress fields
- Faster expanded podcast loading for batch, playlist, in-progress, and library download requests by @mikiher in #5799
- More strings translated
  - German by cebo29

### Internal

- Pin Node.js 24 in `.nvmrc`, `package.json` engines, and GitHub workflows
- Add SECURITY.md

**Full Changelog**: https://github.com/advplyr/audiobookshelf/compare/v2.38.0...v2.39.0