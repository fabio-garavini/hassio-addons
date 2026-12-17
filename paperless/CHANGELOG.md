## paperless-ngx 3.6.2

### Features / Enhancements

- Tweak: clearer version numbering @shamoon ([#15081](https://github.com/paperless-ngx/paperless-ngx/pull/15081))

### Bug Fixes

- Fix: exclude soft-deleted custom fields during WF filters @shamoon ([#15096](https://github.com/paperless-ngx/paperless-ngx/pull/15096))
- Fix: avoid stale notes from prefetch @shamoon ([#15094](https://github.com/paperless-ngx/paperless-ngx/pull/15094))
- Fix: clear zone ocr date format field when changing from parse date @shamoon ([#15091](https://github.com/paperless-ngx/paperless-ngx/pull/15091))
- Fix: Check name uniqueness on update when the request doesn't include the owner @stumpylog ([#14960](https://github.com/paperless-ngx/paperless-ngx/pull/14960))
- Fix: require global view\_note even for document notes @shamoon ([#15077](https://github.com/paperless-ngx/paperless-ngx/pull/15077))
- Fix: Reject malformed saved view display fields with a 400 @stumpylog ([#14954](https://github.com/paperless-ngx/paperless-ngx/pull/14954))
- Fix: use pdf mime type for emailing archive version @shamoon ([#15085](https://github.com/paperless-ngx/paperless-ngx/pull/15085))
- Fix: show `non_field_errors` when creating objects from doc details @shamoon ([#15084](https://github.com/paperless-ngx/paperless-ngx/pull/15084))
- Fix: index the latest document version’s page count @shamoon ([#15071](https://github.com/paperless-ngx/paperless-ngx/pull/15071))
- Fix: fix dashboard card open button navigation @shamoon ([#15070](https://github.com/paperless-ngx/paperless-ngx/pull/15070))

### All App Changes

<details>
<summary>14 changes</summary>

- Fix: exclude soft-deleted custom fields during WF filters @shamoon ([#15096](https://github.com/paperless-ngx/paperless-ngx/pull/15096))
- Fix: avoid stale notes from prefetch @shamoon ([#15094](https://github.com/paperless-ngx/paperless-ngx/pull/15094))
- Performance: remove per-row queries in workflow matching and custom field lookups @stumpylog ([#15087](https://github.com/paperless-ngx/paperless-ngx/pull/15087))
- Fix: clear zone ocr date format field when changing from parse date @shamoon ([#15091](https://github.com/paperless-ngx/paperless-ngx/pull/15091))
- Fix: Check name uniqueness on update when the request doesn't include the owner @stumpylog ([#14960](https://github.com/paperless-ngx/paperless-ngx/pull/14960))
- Tweak: clearer version numbering @shamoon ([#15081](https://github.com/paperless-ngx/paperless-ngx/pull/15081))
- Fix: require global view\_note even for document notes @shamoon ([#15077](https://github.com/paperless-ngx/paperless-ngx/pull/15077))
- Fix: Reject malformed saved view display fields with a 400 @stumpylog ([#14954](https://github.com/paperless-ngx/paperless-ngx/pull/14954))
- Fix: use pdf mime type for emailing archive version @shamoon ([#15085](https://github.com/paperless-ngx/paperless-ngx/pull/15085))
- Fix: show `non_field_errors` when creating objects from doc details @shamoon ([#15084](https://github.com/paperless-ngx/paperless-ngx/pull/15084))
- Tweak: show 'original' instead of 'version 1' in versions dropdown @shamoon ([#15080](https://github.com/paperless-ngx/paperless-ngx/pull/15080))
- Fix: index the latest document version’s page count @shamoon ([#15071](https://github.com/paperless-ngx/paperless-ngx/pull/15071))
- Fix: fix dashboard card open button navigation @shamoon ([#15070](https://github.com/paperless-ngx/paperless-ngx/pull/15070))
- Chore/fix: remove stargazers direct link @shamoon ([#15065](https://github.com/paperless-ngx/paperless-ngx/pull/15065))
</details>
