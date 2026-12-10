> [!IMPORTANT]
> This is a rolling release. Learn here about the [release types and lifecycle](https://docs.opencloud.eu/docs/admin/resources/lifecycle#release-types).

## [9.3.0](https://github.com/opencloud-eu/opencloud/releases/tag/v9.3.0) - 2026-12-08

### ❤️ Thanks to all contributors! ❤️

@aduffeck, @AlexAndBear, @asaah262, @butonic, @dragonchaser, @dschmidt, @eriktews, @flash7777, @fschade, @harrismalik, @JammingBen, @junkerderprovinz, @kulmann, @maki5, @micbar, @michaelstingl, @pbleser-oc, @rhafer, @RyoKusnadi, @Supportlik, @tammi-23, @timseiband, @treee111, @v-scharf, @xhzeem, @zerox80

# 🛡️  Security

> [!IMPORTANT]
> The following Advisories are now fixed with this version
> - https://github.com/opencloud-eu/web/security/advisories/GHSA-62q6-882c-chf5
> - https://github.com/opencloud-eu/opencloud/security/advisories/GHSA-wrv2-rmfx-j2jv
> - https://github.com/opencloud-eu/opencloud/security/advisories/GHSA-wj8x-m9gv-8fw9

# 🤩 What's new

1. **Sign and edit PDFs in OpenCloud.** No download, no upload.
2. **Old file versions clean themselves up.** Storage stops growing with every save.
3. **An audit log your SIEM reads.** Including failed and denied actions.
4. **Uploads of 10,000 files stay fast.** Finishing them: 11.6 s → 4 ms.
5. **Right-to-left interface** for Arabic, Persian, Hebrew and Uyghur.

# 🛠️ Admins: after the update

All steps are optional.

1. **Preview version cleanup** (about 10 minutes). Set `STORAGE_USERS_FILEMETADATA_CACHE_STORE=nats-js-kv`, then run as the OpenCloud user:
   ```bash
   opencloud storage-users revisions cleanup --all --strategy "7d, auto, 90d" --dry-run --verbose
   ```
   It deletes nothing and shows what would go and how much space you'd free.
2. **Turn version cleanup on** (about 5 minutes). Set `STORAGE_USERS_REVISIONS_CLEANUP_STRATEGY`. Run the command once without `--dry-run`, then nightly.
3. **Turn the audit log on** (about 5 minutes). Set `OC_AUDIT_ENABLED=true` and `OC_ADD_RUN_SERVICES=audit`.
4. **Check `PROXY_TRUSTED_PROXIES`** if your reverse proxy isn't in a private network. Otherwise every audit record shows the proxy's address.

# Highlights

## 📄 PDF viewer: sign, annotate, fill in forms

Edit PDFs directly in OpenCloud and save them back in place.

- **Sign:** draw, type or upload a signature.
- **Annotate and comment:** highlight, add text, draw, insert images, comment on text.
- **Forms:** fill in, save, print.
- **Pages:** delete and reorder.
- **Saving:** writes a standard PDF back into OpenCloud.

Built on PDF.js, the PDF engine of Firefox. It replaces the old viewer under the same app id.

Good to know:

- **No autosave.** Save with the button or Ctrl+S. Closing with unsaved changes asks first.
- **No PDF scripts.** Forms work, calculated fields and script validation don't.
- **Signatures aren't stored** in the browser. SVG signatures are refused.
- **Read-only users** see no editing tools. They can fill in a form to print it.

## 🧹 Clean up old file versions automatically

OpenCloud deletes old file versions by rules the admin sets, so storage stops growing with every save.

Pick a strategy:

- `10` keeps the ten newest versions.
- `30d` deletes versions older than 30 days.
- `auto` thins out with age: one per minute for the last hour, per hour for the last day, per day for 30 days, then per week.
- `7d, auto, 90d` keeps everything for 7 days, thins out up to 90, deletes older.

Cleanup runs in the background every time a file gets a new version. The command covers files nobody touches anymore.

- **Current content is never touched.**
- **Files still uploading are skipped.**
- **A restore can be undone** until the file changes again.
- **Prometheus metrics** for deleted versions, freed bytes and failures.

Version age now counts from when the version was created. Older versions get an estimated time. Details are in the storage-users README.

## 🛡️ New audit log for SIEM and compliance

A log of every security relevant action, in a format SIEM tools read directly.

Each event records who acted, how they signed in, from where, on what and with what result. Failed logins and denied actions are included.

- **SIEM ready:** one JSON line per event, OpenTelemetry field names, OCSF mapping. Splunk, Elastic and AWS Security Lake read it without a custom parser.
- **Private:** no passwords, tokens or file content.
- **Nothing lost:** events are buffered in NATS for 7 days.
- **Outputs:** stdout, optionally an OpenTelemetry Collector.
- **Compliance:** supports ISO/IEC 27001, BSI IT-Grundschutz, BSI C5, NIS2 and GDPR. Certification and tamper-proof storage stay with the operator.

The old audit log keeps running and is deprecated. Details are in the audit service README.

# Files

1. ✨ **One-click create:** buttons above the file list for notes, documents and presentations. Developers: `quickCreate: true` on `newFileMenu` or the extension point `app.files.quick-create`.
2. ⭐ **Favorite spaces and shares,** not only files and folders.
3. 🗑️ **Drag to trash:** drop files on "Deleted files" in the sidebar. Undo works.
4. 📑 **Duplicate:** copies a file or folder into the same folder.
5. 🔗 **Public link details:** type, password, expiry, creator.

Also: ♾️ infinite scrolling with "All" under items per page (by @eriktews), and 🔄 metadata like tags and photo locations appears without a reload (by Dominik Schmidt).

# Editors

- ✍️ **Inline code** button in notes and Markdown.
- 👥 **Presence pill:** who's editing, and a red "Offline" when the connection drops.
- 💾 **Quiet saving:** a progress bar replaces the "File autosaved" toast.

# Web UI

- 🚀 **Faster large uploads:** conflict and quota checks for 10,000 files: 11.5 s → 4 ms. Upload overlay with 1,000 entries: 3.5 s → 6 ms.
- ↔️ **Right-to-left layout,** checked with native speakers. By @xhzeem.
- 🧭 **Polish:** a collapsible support card, red cards for critical updates, and links to Easy Language and Sign Language pages.

# Lab

## 🤖 [OpenCloud MCP server](https://github.com/opencloud-eu/opencloud-mcp)

The [OpenCloud MCP server](https://github.com/opencloud-eu/opencloud-mcp) lets AI assistants search, read, file and share in OpenCloud, always with the signed-in user's permissions.

- **57 tools in 10 groups.** Limit them with `--toolsets` or `--read-only`.
- **No copy of your data.** Use a local model and nothing leaves your network.
- **Works with** Claude, LibreChat, Open WebUI and local models.


## OpenCloud
### 🔒 Security

- fix: harden authentication middlewares and bump reva to 3.1.0 [[#4267](https://github.com/opencloud-eu/opencloud/pull/4267)]

### ✨ Features

- [full-ci] feat(userlog): notify users about received ocm shares [[#4071](https://github.com/opencloud-eu/opencloud/pull/4071)]

### 📈 Enhancement

- feat(search): add a taken date to videos [[#4259](https://github.com/opencloud-eu/opencloud/pull/4259)]
- feat(collaboration): support Collabora remote links [[#4184](https://github.com/opencloud-eu/opencloud/pull/4184)]
- feat(search): geo predicates in KQL (distance, bbox, polygon) [[#3212](https://github.com/opencloud-eu/opencloud/pull/3212)]
- feat(search): sort results via sortProperties / order_by [[#3298](https://github.com/opencloud-eu/opencloud/pull/3298)]
- feat(search): geohash cells as aggregation filter tokens [[#4206](https://github.com/opencloud-eu/opencloud/pull/4206)]
- feat(search): geohash aggregation [[#3272](https://github.com/opencloud-eu/opencloud/pull/3272)]
- fix(devtools): allow Collabora in connect-src of the CSP [[#4202](https://github.com/opencloud-eu/opencloud/pull/4202)]
- feat(search): geohash support in bleve [[#3519](https://github.com/opencloud-eu/opencloud/pull/3519)]
- feat(webdav): make the Tika thumbnail preset configurable [[#4189](https://github.com/opencloud-eu/opencloud/pull/4189)]
- feat(webdav): extract thumbnails through Tika [[#3332](https://github.com/opencloud-eu/opencloud/pull/3332)]
- feat(authguest): respond with pin true/false in renewal endpoint [[#3795](https://github.com/opencloud-eu/opencloud/pull/3795)]
- chore(graph): log the resource and the tags in AssignTags [[#4156](https://github.com/opencloud-eu/opencloud/pull/4156)]
- feat(policies): pass request lengths to the proxy policies [[#3903](https://github.com/opencloud-eu/opencloud/pull/3903)]
- feat(clientlog): send item-metadata-changed over SSE [[#3779](https://github.com/opencloud-eu/opencloud/pull/3779)]
- [full-ci] chore: bump reva to 04b14c99507e [[#4159](https://github.com/opencloud-eu/opencloud/pull/4159)]
- feat(search): graph search query endpoint with aggregations [[#3211](https://github.com/opencloud-eu/opencloud/pull/3211)]
- feat(proxy): accept lists and globs for the CSP config file locations [[#3686](https://github.com/opencloud-eu/opencloud/pull/3686)]
- feat(graph): accept user name or id in GetUserDrive [[#3243](https://github.com/opencloud-eu/opencloud/pull/3243)]
- feat(graph): return the creator of a public link [[#4149](https://github.com/opencloud-eu/opencloud/pull/4149)]
- refactor(config): extract BindSourcesToStructs into pkg/config/binder [[#3270](https://github.com/opencloud-eu/opencloud/pull/3270)]
- feat(search): add a command to optimize the search index [[#4136](https://github.com/opencloud-eu/opencloud/pull/4136)]
- [full-ci] feat: new audit log [[#3864](https://github.com/opencloud-eu/opencloud/pull/3864)]
- [full-ci] build: bump reva to the first part of the audit log [[#4134](https://github.com/opencloud-eu/opencloud/pull/4134)]
- feat(search): retry extractions tika could not answer during a walk [[#4123](https://github.com/opencloud-eu/opencloud/pull/4123)]
- fix(proxy): add includeSubDomains to the Strict-Transport-Security header [[#4116](https://github.com/opencloud-eu/opencloud/pull/4116)]
- feat(search): keep tika out of tag updates and retry incomplete extractions [[#4113](https://github.com/opencloud-eu/opencloud/pull/4113)]
- feat(audit): log the space name when a space is deleted [[#4112](https://github.com/opencloud-eu/opencloud/pull/4112)]
- feat(webdav): add facets to REPORT hits [[#3652](https://github.com/opencloud-eu/opencloud/pull/3652)]
- fix(proxy): set Secure, HttpOnly and SameSite=Strict on the policy selector cookie [[#4101](https://github.com/opencloud-eu/opencloud/pull/4101)]
- feat(search): return photo metadata and allow ranges on numeric fields [[#4096](https://github.com/opencloud-eu/opencloud/pull/4096)]
- feat(graph): limit the length of tags [[#4017](https://github.com/opencloud-eu/opencloud/pull/4017)]
- feat(graph): expose the favorite state on drives and sharedWithMe [[#4036](https://github.com/opencloud-eu/opencloud/pull/4036)]

### 🐛 Bug Fixes

- fix(proxy): refresh user after group synchronization [[#4256](https://github.com/opencloud-eu/opencloud/pull/4256)]
- fix(proxy): keep reading the request body while forwarding the response [[#4244](https://github.com/opencloud-eu/opencloud/pull/4244)]
- fix: don't follow symlinks out of the asset directories [[#4157](https://github.com/opencloud-eu/opencloud/pull/4157)]
- [full-ci] chore: bump reva to 80d7b8e06fb8 [[#4238](https://github.com/opencloud-eu/opencloud/pull/4238)]
- [full-ci] chore: bump reva to 2a704e12acc3 [[#4229](https://github.com/opencloud-eu/opencloud/pull/4229)]
- fix: say which time zone the revision cleanup uses [[#4203](https://github.com/opencloud-eu/opencloud/pull/4203)]
- fix(storage-users): keep purging the trash-bin when one item fails [[#4208](https://github.com/opencloud-eu/opencloud/pull/4208)]
- fix(kql): tell operators, words and group keys apart [[#4210](https://github.com/opencloud-eu/opencloud/pull/4210)]
- fix(webdav): don't pass internal search errors on to clients [[#4192](https://github.com/opencloud-eu/opencloud/pull/4192)]
- fix(search): repair the unit test build on main [[#4213](https://github.com/opencloud-eu/opencloud/pull/4213)]
- fix(graph): list tags through a terms aggregation [[#4154](https://github.com/opencloud-eu/opencloud/pull/4154)]
- fix(graph): resolve share jail ids in activity notifications [[#4137](https://github.com/opencloud-eu/opencloud/pull/4137)]
- fix(proxy): reject tokens covered by a backchannel logout [[#3477](https://github.com/opencloud-eu/opencloud/pull/3477)]
- fix(collaboration): use the edit action for Collabora in read/write mode [[#4178](https://github.com/opencloud-eu/opencloud/pull/4178)]
- fix(graph): look up the user drive by id when the user is unknown [[#4151](https://github.com/opencloud-eu/opencloud/pull/4151)]
- [full-ci] fix: audit log follow-ups from the review [[#4141](https://github.com/opencloud-eu/opencloud/pull/4141)]
- fix(search): extract the metadata of files over the size limit [[#4133](https://github.com/opencloud-eu/opencloud/pull/4133)]
- fix(web): serve the index fallback without recursion and handle file errors [[#4125](https://github.com/opencloud-eu/opencloud/pull/4125)]
- fix(proxy): redirect to HTTPS on the host of OC_URL [[#4120](https://github.com/opencloud-eu/opencloud/pull/4120)]
- fix(search): answer text on numeric and date fields the same on both engines [[#4122](https://github.com/opencloud-eu/opencloud/pull/4122)]
- fix(mise): run the pinned golangci-lint in the check:lint task [[#4015](https://github.com/opencloud-eu/opencloud/pull/4015)]
- fix(cli): pass --root and --node on to the decomposedfs metadata subcommands [[#4087](https://github.com/opencloud-eu/opencloud/pull/4087)]
- test: log all headers of requests and responses in the acceptance tests [[#4105](https://github.com/opencloud-eu/opencloud/pull/4105)]
- fix: return 404 when creating an app token for an unknown user [[#4097](https://github.com/opencloud-eu/opencloud/pull/4097)]
- fix(search): descend into unchanged folders and skip failed uploads [[#4094](https://github.com/opencloud-eu/opencloud/pull/4094)]
- fix(ocs): never hand out signing keys to link visitors [[#4093](https://github.com/opencloud-eu/opencloud/pull/4093)]
- fix(graph): list the tags in use sorted and cut at a fixed limit [[#3891](https://github.com/opencloud-eu/opencloud/pull/3891)]
- fix(postprocessing): ignore UploadReady events without an upload [[#3966](https://github.com/opencloud-eu/opencloud/pull/3966)]
- fix(search): run the debounced work once when both timers fire [[#4030](https://github.com/opencloud-eu/opencloud/pull/4030)]
- fix(graph): keep the permissions list query options with $top=0 [[#4035](https://github.com/opencloud-eu/opencloud/pull/4035)]
- Fix/propfind sharetype [[#3845](https://github.com/opencloud-eu/opencloud/pull/3845)]
- feat(permissions): new permissions for personal spaces [[#3876](https://github.com/opencloud-eu/opencloud/pull/3876)]
- fix(graph): return / instead of . for space root resources path [[#4089](https://github.com/opencloud-eu/opencloud/pull/4089)]
- fix(activitylog): expire old activities with the configured store TTL [[#4115](https://github.com/opencloud-eu/opencloud/pull/4115)]
- fix(graph): keep shares visible in sharedWithMe when a resource cannot be statted [[#4130](https://github.com/opencloud-eu/opencloud/pull/4130)]
- fix(backup): recheck obsolete entries [[#4131](https://github.com/opencloud-eu/opencloud/pull/4131)]
- Fix search reindex running out of memory after a file with a lot of text [[#4132](https://github.com/opencloud-eu/opencloud/pull/4132)]
- fix(graph): keep permissions whose share creator was deleted [[#4143](https://github.com/opencloud-eu/opencloud/pull/4143)]
- fix(postprocessing): keep events unacked when reading the upload from the store fails [[#4165](https://github.com/opencloud-eu/opencloud/pull/4165)]
- fix(search): retry indexing a space with a delay when tika is unreachable [[#4195](https://github.com/opencloud-eu/opencloud/pull/4195)]
- fix(natsjsregistry): do not leave a connection behind on every NATS reconnect [[#4258](https://github.com/opencloud-eu/opencloud/pull/4258)]

### ✅ Tests

- test: avoid needless requests in the Given steps that create shares [[#4255](https://github.com/opencloud-eu/opencloud/pull/4255)]
- test: wait for the received share before accepting or declining it [[#4232](https://github.com/opencloud-eu/opencloud/pull/4232)]
- test(acceptance): assert COPY and MOVE preserve the source mtime [[#2904](https://github.com/opencloud-eu/opencloud/pull/2904)]
- test: commit the composer.lock files of the PHP test dependencies [[#4198](https://github.com/opencloud-eu/opencloud/pull/4198)]
- test(search): build the bleve geo test against the new backend signature [[#4201](https://github.com/opencloud-eu/opencloud/pull/4201)]
- test: get the audit records from the ocwrapper [[#4174](https://github.com/opencloud-eu/opencloud/pull/4174)]
- test: acceptance tests for the audit log [[#4152](https://github.com/opencloud-eu/opencloud/pull/4152)]
- test: wait for the share sync in the Given steps that create shares [[#4158](https://github.com/opencloud-eu/opencloud/pull/4158)]
- test(guest-link): check share types of resources shared with a guest [[#4128](https://github.com/opencloud-eu/opencloud/pull/4128)]
- tests: remove unused tags, run the search properties scenarios as expected failures [[#4142](https://github.com/opencloud-eu/opencloud/pull/4142)]
- tests: use mailpit instead of inbucket as the email server [[#4138](https://github.com/opencloud-eu/opencloud/pull/4138)]
- tests: renew the bearer token on 401 instead of checking it before each request [[#4126](https://github.com/opencloud-eu/opencloud/pull/4126)]
- tests: set the response only in When steps [[#4121](https://github.com/opencloud-eu/opencloud/pull/4121)]
- tests: check access of guests and sharees outside of the shared resource [[#3771](https://github.com/opencloud-eu/opencloud/pull/3771)]
- test(auth-app): cover custom labels of app tokens and document the label parameter [[#4114](https://github.com/opencloud-eu/opencloud/pull/4114)]
- test(proxy): cover the authentication challenges for basic auth and app tokens [[#4092](https://github.com/opencloud-eu/opencloud/pull/4092)]
- fix(ci): let the openldap image import the test LDIF files [[#4057](https://github.com/opencloud-eu/opencloud/pull/4057)]

## Reva

### ✨ Features

- feat(events): emit ArbitraryMetadataChanged when arbitrary metadata is set or unset [[#898](https://github.com/opencloud-eu/reva/pull/898)]
- feat: 4076: a revision cleanup strategy per type of space [[#1042](https://github.com/opencloud-eu/reva/pull/1042)]
- feat: clean up old revisions according to a cleanup strategy [[#895](https://github.com/opencloud-eu/reva/pull/895)]
- feat(sharing): allow disabling the creation of new shares [[#1022](https://github.com/opencloud-eu/reva/pull/1022)]
- feat(decomposedfs): personal space permissions [[#963](https://github.com/opencloud-eu/reva/pull/963)]

### 🐛 Bug Fixes

- fix(appauth): cache token IDs instead of password objects [[#1124](https://github.com/opencloud-eu/reva/pull/1124)]
- fix(posix): only stop the inotifywait processes of crashed posix watchers [[#1108](https://github.com/opencloud-eu/reva/pull/1108)]
- fix(ocm): name the executant in the ocm core share delete event [[#1075](https://github.com/opencloud-eu/reva/pull/1075)]
- fix(revisions): let "auto" thin out by the days of the local time zone [[#1097](https://github.com/opencloud-eu/reva/pull/1097)]
- fix(sciencemesh): use a gateway selector in the shares handler [[#1100](https://github.com/opencloud-eu/reva/pull/1100)]
- fix(ocdav): answer 425 to a COPY of a file being processed [[#1010](https://github.com/opencloud-eu/reva/pull/1010)]
- fix(posix): give new files their id before they get their name [[#1076](https://github.com/opencloud-eu/reva/pull/1076)]
- fix(decomposedfs): replace the space index atomically [[#1082](https://github.com/opencloud-eu/reva/pull/1082)]
- fix: don't cache a nil map after a failed xattr read, and don't panic on one [[#1074](https://github.com/opencloud-eu/reva/pull/1074)]
- ci: raise golangci-lint timeout to 15m [[#1065](https://github.com/opencloud-eu/reva/pull/1065)]
- fix(scope): only accept id based references in the resourceinfo scope [[#1071](https://github.com/opencloud-eu/reva/pull/1071)]
- fix(sharing): return the real status code instead of 500 when updating a share fails [[#1054](https://github.com/opencloud-eu/reva/pull/1054)]
- fix(dataprovider): only warn about an incomplete nats configuration [[#1069](https://github.com/opencloud-eu/reva/pull/1069)]
- docs: 1419: describe the age of a revision as the time it was created [[#1041](https://github.com/opencloud-eu/reva/pull/1041)]
- fix(gateway): issue a view only token only to users without download permission [[#1053](https://github.com/opencloud-eu/reva/pull/1053)]
- fix: take only webdav permissions from ocm permission change notifications [[#1037](https://github.com/opencloud-eu/reva/pull/1037)]
- fix(ocm): use gateway selectors in the received storage and the ocmshares auth manager [[#1034](https://github.com/opencloud-eu/reva/pull/1034)]
- fix(ocm): align ocm share permissions with the shared resource type [[#1035](https://github.com/opencloud-eu/reva/pull/1035)]
- fix(ocm): fix wildcard providers and invite error handling [[#1027](https://github.com/opencloud-eu/reva/pull/1027)]
- fix: set the share jail root as parent id of listed shares [[#1020](https://github.com/opencloud-eu/reva/pull/1020)]
- fix(storage): with disabled versioning on updating the node remove old blob [[#966](https://github.com/opencloud-eu/reva/pull/966)]
- fix(share_types): renamed guest share type [[#999](https://github.com/opencloud-eu/reva/pull/999)]
- fix: require delete permission for move [[#1023](https://github.com/opencloud-eu/reva/pull/1023)]
- fix(conversions): fix role conversion [[#1024](https://github.com/opencloud-eu/reva/pull/1024)]
- fix(metadata): prevent share metadata corruption from concurrent writes to the disk storage [[#1055](https://github.com/opencloud-eu/reva/pull/1055)]
- fix(ocdav): report public-link-item-type file on single-file link root [[#1056](https://github.com/opencloud-eu/reva/pull/1056)]
- fix(jsoncs3): bound received-share cache retries with backoff and context cancellation [[#1057](https://github.com/opencloud-eu/reva/pull/1057)]
- fix(jsoncs3): create empty share cache files on first sync to stop the 404 log flood [[#1058](https://github.com/opencloud-eu/reva/pull/1058)]
- Serialize concurrent tus requests for one upload [[#1093](https://github.com/opencloud-eu/reva/pull/1093)]

### 📈 Enhancement

- feat(events): add NakWithDelay and NumDelivered to raw.Event [[#1090](https://github.com/opencloud-eu/reva/pull/1090)]
- Auditing NG Part 1 [[#956](https://github.com/opencloud-eu/reva/pull/956)]

### ✅ Tests

- test(posix): wait until a new directory is watched before writing into it [[#1008](https://github.com/opencloud-eu/reva/pull/1008)]
- ci: give the benchmark 30 minutes and sample every GetMD [[#1063](https://github.com/opencloud-eu/reva/pull/1063)]
- test(decomposedfs): run the lookup specs and update them to the current layout [[#1050](https://github.com/opencloud-eu/reva/pull/1050)]

### 📦️ Dependencies

- chore(deps): bump golang.org/x/sys from 0.48.0 to 0.49.0 [[#983](https://github.com/opencloud-eu/reva/pull/983)]
- chore(deps): bump go.opentelemetry.io/otel/sdk from 1.46.0 to 1.47.0 in the go_modules group across 1 directory [[#1004](https://github.com/opencloud-eu/reva/pull/1004)]

## Web

### 💥 Breaking changes

- refactor(web-client)!: remove the webdav search [[#4693](https://github.com/opencloud-eu/web/pull/4693)]
- refactor!: define sort fields per list instead of guessing them [[#4621](https://github.com/opencloud-eu/web/pull/4621)]
- refactor!: move SpaceImageModal to the files app as ImageCropperModal [[#4622](https://github.com/opencloud-eu/web/pull/4622)]
- feat: invite OX address book contacts as guests [[#4581](https://github.com/opencloud-eu/web/pull/4581)]
- fix: keep sorting in local storage only [[#4586](https://github.com/opencloud-eu/web/pull/4586)]
- fix: keep view options in local storage only [[#4571](https://github.com/opencloud-eu/web/pull/4571)]

### 🔒 Security

- fix: load EPUB resources that browsers render as documents as data URLs [[#4745](https://github.com/opencloud-eu/web/pull/4745)]
- fix: set the folder hint for screen readers as plain text [[#4589](https://github.com/opencloud-eu/web/pull/4589)]
- fix: sanitize inlined SVGs [[#4559](https://github.com/opencloud-eu/web/pull/4559)]
- chore: check translations for markup after compiling [[#4561](https://github.com/opencloud-eu/web/pull/4561)]

### ✅ Tests

- test: wait for async clipboard writes in e2e link steps [[#4755](https://github.com/opencloud-eu/web/pull/4755)]
- test: add e2e tests for sorting the files list [[#4619](https://github.com/opencloud-eu/web/pull/4619)]
- test: add e2e test for the favorites filters [[#4592](https://github.com/opencloud-eu/web/pull/4592)]
- test(e2e): add favorites tests for spaces and shares [[#4563](https://github.com/opencloud-eu/web/pull/4563)]

### 📈 Enhancement

- feat: sort "Shared with me" by "Shared by" [[#4752](https://github.com/opencloud-eu/web/pull/4752)]
- feat: allow camera access in external app iframe [[#4732](https://github.com/opencloud-eu/web/pull/4732)]
- feat: hide disabled personal space from the space list [[#4723](https://github.com/opencloud-eu/web/pull/4723)]
- perf: throttle upload info and read dropped folders concurrently [[#4626](https://github.com/opencloud-eu/web/pull/4626)]
- feat: reload resources on item-metadata-changed SSE events [[#3973](https://github.com/opencloud-eu/web/pull/3973)]
- feat: delete links from the "Shared via link" view [[#4664](https://github.com/opencloud-eu/web/pull/4664)]
- feat: add quick-create buttons above the file list [[#4655](https://github.com/opencloud-eu/web/pull/4655)]
- feat: show details for public links [[#4654](https://github.com/opencloud-eu/web/pull/4654)]
- feat: show the editor sync state as a presence pill [[#4653](https://github.com/opencloud-eu/web/pull/4653)]
- feat: drag files and folders into the trash [[#4643](https://github.com/opencloud-eu/web/pull/4643)]
- feat: show a save indicator instead of a toast when saving [[#4644](https://github.com/opencloud-eu/web/pull/4644)]
- feat: add inline code to the ocnote toolbar [[#4649](https://github.com/opencloud-eu/web/pull/4649)]
- feat(pdf-viewer): view, annotate and edit PDFs based on PDF.js [[#4614](https://github.com/opencloud-eu/web/pull/4614)]
- perf: avoid quadratic work when uploading many files [[#4617](https://github.com/opencloud-eu/web/pull/4617)]
- feat: files infinite scroll [[#4429](https://github.com/opencloud-eu/web/pull/4429)]
- feat: show critical updates more prominently [[#4623](https://github.com/opencloud-eu/web/pull/4623)]
- feat: let apps flush their content before saving [[#4219](https://github.com/opencloud-eu/web/pull/4219)]
- feat: make the support card collapsible instead of dismissable [[#4590](https://github.com/opencloud-eu/web/pull/4590)]
- feat: allow dismissing the support card in the sidebar [[#4560](https://github.com/opencloud-eu/web/pull/4560)]
- feat: read critical versions from a semver range in the version check [[#4551](https://github.com/opencloud-eu/web/pull/4551)]
- feat: add duplicate action for files and folders [[#4534](https://github.com/opencloud-eu/web/pull/4534)]
- feat(sharing): hide the invite form when user sharing is disabled [[#4548](https://github.com/opencloud-eu/web/pull/4548)]
- feat: add favorites for project spaces and share roots [[#4547](https://github.com/opencloud-eu/web/pull/4547)]
- feat: add easy and sign language menu to the top bar [[#4537](https://github.com/opencloud-eu/web/pull/4537)]
- feat: add right-to-left layout support [[#3540](https://github.com/opencloud-eu/web/pull/3540)]
- feat(files): add space header extension point [[#2725](https://github.com/opencloud-eu/web/pull/2725)]
- feat(external): support Collabora remote links [[#4680](https://github.com/opencloud-eu/web/pull/4680)]

### 🐛 Bug Fixes

- fix: hide "Shared via link" when public link sharing is disabled [[#4750](https://github.com/opencloud-eu/web/pull/4750)]
- fix: ask for credentials again when an app fails to load a file with 401 [[#4735](https://github.com/opencloud-eu/web/pull/4735)]
- fix: disable page overscroll while an external app is open [[#4733](https://github.com/opencloud-eu/web/pull/4733)]
- fix: reject names containing the right-to-left override character [[#4725](https://github.com/opencloud-eu/web/pull/4725)]
- fix(web-runtime): check child routes when apps announce their routes [[#4718](https://github.com/opencloud-eu/web/pull/4718)]
- fix(ocm): stop polling for connections when the view is left while loading [[#4719](https://github.com/opencloud-eu/web/pull/4719)]
- fix: show owner display name on public upload page [[#4724](https://github.com/opencloud-eu/web/pull/4724)]
- fix(preview): don't delete the file from the error page via shortcut [[#4690](https://github.com/opencloud-eu/web/pull/4690)]
- fix: keep the document title when a navigation is cancelled [[#4688](https://github.com/opencloud-eu/web/pull/4688)]
- fix: describe locked files as in use [[#4685](https://github.com/opencloud-eu/web/pull/4685)]
- fix: keep inline svgs from showing a stale src [[#4684](https://github.com/opencloud-eu/web/pull/4684)]
- fix: show an error instead of an empty trash when loading it fails [[#4696](https://github.com/opencloud-eu/web/pull/4696)]
- fix: do not crash uploads when the server does not support TUS [[#4697](https://github.com/opencloud-eu/web/pull/4697)]
- fix: don't add downloadURL to the default dav properties [[#4683](https://github.com/opencloud-eu/web/pull/4683)]
- fix: disable sidebar toggle on app pages without a sidebar [[#4666](https://github.com/opencloud-eu/web/pull/4666)]
- fix: prevent clipped descenders in the breadcrumb [[#4665](https://github.com/opencloud-eu/web/pull/4665)]
- fix: reload the space quota before refusing an upload [[#4637](https://github.com/opencloud-eu/web/pull/4637)]
- fix: allow replacing a folder via a drop on an ancestor [[#4667](https://github.com/opencloud-eu/web/pull/4667)]
- fix: offer sharer as mention in files shared with me [[#4645](https://github.com/opencloud-eu/web/pull/4645)]
- fix: follow the open folder when another session moves it [[#4638](https://github.com/opencloud-eu/web/pull/4638)]
- fix: keep the counter at the end of folder names with a dot [[#4639](https://github.com/opencloud-eu/web/pull/4639)]
- fix: open the details panel for permanent links to folders [[#4641](https://github.com/opencloud-eu/web/pull/4641)]
- fix: resolve stale share URLs relative to the share root [[#4640](https://github.com/opencloud-eu/web/pull/4640)]
- fix: show a loading spinner while app tokens are loading [[#4602](https://github.com/opencloud-eu/web/pull/4602)]
- fix: wrap long names on the encrypted folder setup page [[#4600](https://github.com/opencloud-eu/web/pull/4600)]
- fix: let Back leave Deleted files for users without project spaces [[#4599](https://github.com/opencloud-eu/web/pull/4599)]
- fix: clear the admin Users search on Escape [[#4601](https://github.com/opencloud-eu/web/pull/4601)]
- fix: keep long app versions from overlapping the release date [[#4603](https://github.com/opencloud-eu/web/pull/4603)]
- fix: keep the invite hint visible next to long names [[#4609](https://github.com/opencloud-eu/web/pull/4609)]
- fix: show searching instead of no results while the preview search is pending [[#4611](https://github.com/opencloud-eu/web/pull/4611)]
- fix: show the server message for failed folders in the upload info [[#4610](https://github.com/opencloud-eu/web/pull/4610)]
- fix: enable new button in editable shares within viewer spaces [[#4579](https://github.com/opencloud-eu/web/pull/4579)]
- fix: show the loading spinner on the public upload page [[#4572](https://github.com/opencloud-eu/web/pull/4572)]
- fix: don't define the mail attachment string twice [[#4566](https://github.com/opencloud-eu/web/pull/4566)]
- fix: skip disabled resources when selecting all via keyboard [[#4522](https://github.com/opencloud-eu/web/pull/4522)]
- fix: limit keyboard selection in the spaces overview to the current page [[#4530](https://github.com/opencloud-eu/web/pull/4530)]
- fix: replace history entries of redirect-only steps [[#4523](https://github.com/opencloud-eu/web/pull/4523)]
- fix: show an error message when loading the group memberships fails [[#4529](https://github.com/opencloud-eu/web/pull/4529)]
- fix: report a failed people search instead of showing no results [[#4532](https://github.com/opencloud-eu/web/pull/4532)]
- fix: keep public link password form after a temporary error [[#4533](https://github.com/opencloud-eu/web/pull/4533)]
- fix: ignore arrow keys in the search preview while it is loading or empty [[#4501](https://github.com/opencloud-eu/web/pull/4501)]
- fix: don't confirm modals on Enter while the confirm button is disabled [[#4507](https://github.com/opencloud-eu/web/pull/4507)]
- fix: keep share space id on resources loaded via sse [[#4499](https://github.com/opencloud-eu/web/pull/4499)]
- fix: show full chapter titles in the epub reader [[#4495](https://github.com/opencloud-eu/web/pull/4495)]
- fix: keep preview video inside the stage when its size changes [[#4500](https://github.com/opencloud-eu/web/pull/4500)]
- fix: show an error message when the spaces or trash overview fails to load [[#4521](https://github.com/opencloud-eu/web/pull/4521)]
- fix: shorten duplicate names to fit into 255 bytes [[#4520](https://github.com/opencloud-eu/web/pull/4520)]
- fix: wrap long group names in the user groups field [[#4494](https://github.com/opencloud-eu/web/pull/4494)]
- fix: wrap long text in the preview stage [[#4489](https://github.com/opencloud-eu/web/pull/4489)]
- fix: disable sidebar toggle on account sub pages [[#4490](https://github.com/opencloud-eu/web/pull/4490)]
- fix: reload the quota when the user menu is opened [[#4741](https://github.com/opencloud-eu/web/pull/4741)]