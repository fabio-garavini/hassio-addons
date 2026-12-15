## paperless-ngx 3.6.1

### Bug Fixes

- Fix: create a missing search index directory on disk and flag it in the status @stumpylog ([#15061](https://github.com/paperless-ngx/paperless-ngx/pull/15061))
- Fix: remove NUL characters from parsed text so documents with them can be stored @stumpylog ([#15056](https://github.com/paperless-ngx/paperless-ngx/pull/15056))
- Fix: accept an app logo too large to hold in memory instead of failing with a server error @stumpylog ([#14953](https://github.com/paperless-ngx/paperless-ngx/pull/14953))
- Fix: correctly request full permissions for ocr templates @shamoon ([#15028](https://github.com/paperless-ngx/paperless-ngx/pull/15028))
- Fix: Reject a bulk selection with invalid filters instead of selecting everything @stumpylog ([#14955](https://github.com/paperless-ngx/paperless-ngx/pull/14955))
- Fix: recheck document permissions on bundle rebuild @shamoon ([#15013](https://github.com/paperless-ngx/paperless-ngx/pull/15013))

### Documentation

- Documentation: remove liblept\* package from bare metal instructions @shamoon ([#15014](https://github.com/paperless-ngx/paperless-ngx/pull/15014))

### Dependencies

- Chore: bump django and filelock for security fixes @stumpylog ([#15060](https://github.com/paperless-ngx/paperless-ngx/pull/15060))

### All App Changes

<details>
<summary>9 changes</summary>

- Chore: update some npm packages @shamoon ([#15062](https://github.com/paperless-ngx/paperless-ngx/pull/15062))
- Performance: Update zone OCR to reduce timeouts during rendering @stumpylog ([#15055](https://github.com/paperless-ngx/paperless-ngx/pull/15055))
- Fix: create a missing search index directory on disk and flag it in the status @stumpylog ([#15061](https://github.com/paperless-ngx/paperless-ngx/pull/15061))
- Chore: bump django and filelock for security fixes @stumpylog ([#15060](https://github.com/paperless-ngx/paperless-ngx/pull/15060))
- Fix: remove NUL characters from parsed text so documents with them can be stored @stumpylog ([#15056](https://github.com/paperless-ngx/paperless-ngx/pull/15056))
- Fix: accept an app logo too large to hold in memory instead of failing with a server error @stumpylog ([#14953](https://github.com/paperless-ngx/paperless-ngx/pull/14953))
- Fix: correctly request full permissions for ocr templates @shamoon ([#15028](https://github.com/paperless-ngx/paperless-ngx/pull/15028))
- Fix: Reject a bulk selection with invalid filters instead of selecting everything @stumpylog ([#14955](https://github.com/paperless-ngx/paperless-ngx/pull/14955))
- Fix: recheck document permissions on bundle rebuild @shamoon ([#15013](https://github.com/paperless-ngx/paperless-ngx/pull/15013))
</details>
