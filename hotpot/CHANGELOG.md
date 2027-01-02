## What's Changed

### Features
* Run entirely in the browser with no backend server via WebAssembly (#29)
* Support multiple heatmap layers at once
* Add saved filters and saved gradients
* Add globe view
* Add more basemap styles from VersaTiles
* Drag and drop whole folders into the upload modal
* ... lots of small polishing

### Fixes
* Stricter input validation and escaping across the API and web UI (#28)
* Fix filter parser error for unicode fractions
* Fix GPX files without a metadata timestamp, which now use the first point's time
* Accept uppercase activity file extensions
* Fix stale activity counts when changing filters quickly or after uploading

Thanks to @c0nsumer for suggesting a bunch of these changes in https://github.com/erik/hotpot/issues/25

**Full Changelog**: https://github.com/erik/hotpot/compare/v0.5.2...v0.6.0