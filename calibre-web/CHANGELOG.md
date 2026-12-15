**!Attention! For this update "psutil" has to be installed !Attention!**

## New Features

- Improve detection of metadata for EPUP 3 files, including series and series index, when importing books. [#3707](https://github.com/janeczku/calibre-web/pull/3707)
- Improve online PDF reading over slow connections with larger range requests, page preloading, and faster navigation in supported PDF page trees. [#3734](https://github.com/janeczku/calibre-web/pull/3734)
- Introduce theme support and make CaliBlur a separate theme. The theme infrastructure requires `flask-themes2`.
- Migrate the standard and CaliBlur interfaces to Bootstrap 5, including replacing Bootstrap Select with Tom Select.
- Add a password visibility toggle on the login page.
- Allow bulk removal of languages, publishers, tags, ratings and series in the book table.
- Add a button to hide hidden files in the server-side file picker.
- Allow administrators to disable unrar and kepubify.
- Add GIF cover processing and improve EPUB cover extraction, including locally referenced images in HTML and SVG cover documents.
- Improve the book details, advanced search, and book editing layouts, update button alignment, and introduce an updated logo.
- Improve log viewer usability and update the UI for allowed/denied tags and custom-column selection.
- Add back-to-library buttons in all readers.
- Add configurable Kobo sync page size per operation.
- Allow overriding reverse proxy settings with environment variables.
- Hide read books from Discover. Related issue: [#2588](https://github.com/janeczku/calibre-web/issues/2588).
- Show Count of shelf books for sidebar badges
- AI assisted translations
- Include the French articles “Du”, “Au”, and “Aux” in title sorting. [#3738](https://github.com/janeczku/calibre-web/pull/3738)
- Replaced netifaces-plus with psutil
- Replaced faust-cchardet with ccharded for python 3.15

## Bugfixes

- Detect EPUB 3 covers marked with the `cover-image` manifest property. [#3682](https://github.com/janeczku/calibre-web/pull/3682)
- Quote library and temporary paths when embedding metadata, fixing operations such as sending books to an e-reader when paths contain spaces. [#3686](https://github.com/janeczku/calibre-web/pull/3686); related issue: [#3684](https://github.com/janeczku/calibre-web/issues/3684).
- Retry transient Google Books errors and distinguish a failed metadata search from a search with no results. [#3697](https://github.com/janeczku/calibre-web/pull/3697)
- Handle missing `author_sort` values in author lists and book editing. [#3706](https://github.com/janeczku/calibre-web/pull/3706); related issue: [#3702](https://github.com/janeczku/calibre-web/issues/3702).
- Serve the OpenSearch description with the correct content type. [#3712](https://github.com/janeczku/calibre-web/pull/3712)
- Create the destination author directory before moving a book. [#3713](https://github.com/janeczku/calibre-web/pull/3713)
- Avoid deep-copying every author when building the authors list, improving performance on large libraries. [#3720](https://github.com/janeczku/calibre-web/pull/3720)
- Return appropriately sized thumbnails on OPDS thumbnail routes. [#3725](https://github.com/janeczku/calibre-web/pull/3725)
- Fix the CaliBlur cover viewer. Related issue: [#3727](https://github.com/janeczku/calibre-web/issues/3727).
- Probe Wand/ImageMagick only once, avoiding slow startup when ImageMagick is unavailable. [#3729](https://github.com/janeczku/calibre-web/pull/3729)
- Correct log messages with mismatched formatting arguments. [#3744](https://github.com/janeczku/calibre-web/pull/3744)
- Fix Kobo profile settings when Kobo sync is enabled. Related issue: [#3748](https://github.com/janeczku/calibre-web/issues/3748).
- Prevent deletion of a book from removing shared text or enumeration custom-column values from other books. [#3752](https://github.com/janeczku/calibre-web/pull/3752)
- Correct punctuation and CJK quotation-mark handling when generating metadata search title tokens. [#3757](https://github.com/janeczku/calibre-web/pull/3757)
- Read EPUB 3 identifier types from their metadata values rather than the `id` attribute. [#3758](https://github.com/janeczku/calibre-web/pull/3758)
- Activate FTS5 search correctly by checking and querying the Calibre database schema. [#3759](https://github.com/janeczku/calibre-web/pull/3759)
- Fix kepubify binary discovery and avoid download failures when the configured binary directory is invalid. Related issues: [#3679](https://github.com/janeczku/calibre-web/issues/3679), [#3692](https://github.com/janeczku/calibre-web/issues/3692).
- Handle a missing native `python-magic` library without an unhandled file-not-found error. Related issue: [#3693](https://github.com/janeczku/calibre-web/issues/3693).
- Fix certificate verification failures on Windows 11.
- Remove leftover limit-related debug logging. Related issue: [#3691](https://github.com/janeczku/calibre-web/issues/3691).
- Wait for Calibre-Web to become available again after a restart.
- Improve Kobo synchronization of archived books, shelf changes, sync timestamps, and books selected through synced shelves.
- Fix Google Drive change notifications and metadata database refreshes, and avoid premature library uploads during ordinary book edits.
- Correct author directory renaming when the destination already exists or differs only in letter case.
- Retry Calibre database operations when another Calibre process or Calibre-Web instance holds the database lock, and handle conversion metadata output reliably.
- Update minimum dependency versions to address security issues and update comic archive handling for `comicapi` and `py7zr`, including CB7 files.
- Fix upload format data loss when adding additional formats and prevent duplicate format naming conflicts.
- Fix trusted reverse-proxy REMOTE_ADDR handling when `X-Forwarded-For` is used with configured trusted proxies.
- Fix Lubimyczytac metadata description extraction after upstream selector changes.
- Fix expired OAuth token renewal. Related issue: [#2763](https://github.com/janeczku/calibre-web/issues/2763).

## Security
- Fix missing permission checks on edit-object operations and missing restrictions during shelf arrangement.
- Apply book visibility restrictions to e-reader sending, shelf operations, and Calibre Companion metadata requests.
- Fix LDAP authentication for OPDS requests without a password.
- Fix link rendering and identifier display on book detail and audiobook pages.
