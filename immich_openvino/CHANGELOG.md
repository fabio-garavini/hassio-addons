# v4.0.0

Welcome to Immich `v4.0.0`!

At the end of the year, we're back with one last major version: `v4.0.0`! 🎉 Not only that, FUTO Backups has also entered its public beta, and you'll find it in Immich `v4.0.0`. Please give it a try and let us know how it goes and where we can improve (we are exceedingly good at hearing and acting on feedback)! For support, please join the Immich Discord and head to [#backups-general](https://discord.gg/JtcrRtMQT). 

We wish everyone a great holiday season and to those who celebrate: have a nice Christmas! The Immich team is also going to slow down with development now. Expect us to be back with even more energy in the new year!

## Breaking changes

This release includes several breaking changes; read the full migration guide [here](https://immich.app/blog/v4-migration). Notably, there is now an easy migration path to newer Postgres versions. We encourage people to update to pg19. 

For the default install using our docker-compose file, it is as simple as replacing the Postgres image: 

```diff
[...]

  database:
    container_name: immich_postgres
-   image: ghcr.io/immich-app/postgres:14-vectorchord0.4.3-pgvectors0.2.0@sha256:bcf63357191b76a916ae5eb93464d65c07511da41e3bf7a8416db519b40b1c23
+   image: ghcr.io/immich-app/postgres:19-vectorchord1.5.0-upgrade
    environment:
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_USER: ${DB_USERNAME}
      POSTGRES_DB: ${DB_DATABASE_NAME}
      POSTGRES_INITDB_ARGS: '--data-checksums'
      # Uncomment the DB_STORAGE_TYPE: 'HDD' var if your database isn't stored on SSDs
      # DB_STORAGE_TYPE: 'HDD'
    volumes:
[...]
```

Further, we also recommend mounting `/cache` inside the Immich server container now:

```diff
  immich-server:
    container_name: immich_server
    image: ghcr.io/immich-app/immich-server:${IMMICH_VERSION:-release}
    # extends:
    #   file: hwaccel.transcoding.yml
    #   service: cpu # set to one of [nvenc, quicksync, rkmpp, vaapi, vaapi-wsl] for accelerated transcoding
    volumes:
      # Do not edit the next line. If you want to change the media storage location on your system, edit the value of UPLOAD_LOCATION in the .env file
      - ${UPLOAD_LOCATION}:/data
+     # change the left side to wherever the cache data should be stored
+     - ./cache:/cache
      - /etc/localtime:/etc/localtime:ro
      
[...]
```

For more details refer to the [migration guide](https://immich.app/blog/v4-migration).

## How to update

First, update the `IMMICH_VERSION` in your `.env` file to `v4`:

```diff
- IMMICH_VERSION=v3
+ IMMICH_VERSION=v4
```

Then run the usual update commands:

```bash
docker compose pull && docker compose up -d
```


## Highlights

* FUTO Backups
* Passkeys
* Notifications with Apprise
* System config as environment variables
* HDR preview images
* Bulk updating tags (web)
* Security and performance improvements


### FUTO Backups

FUTO Backups will be transitioning to a paid product early next year (mid-to-late January), pricing is $3/month minimum, with 500GB included, then $6.50/TB if you exceed the included 500GB. Earliest paid transition date is January 15th but we might delay until end of January, depending on how things go.

Between now and then, you’ll be able to use FUTO Backups fully for free on all platforms (Immich, Standalone, Mac, Windows). When we do get to the “billing start date”, we’ll start collecting usage every day and bill you at the end of the period, or at the end of a subsequent period if you have not reached our minimum billing threshold, which is $9.

Right now, FUTO Backups only supports backing up to FUTO “Cloud”, but we’ll add support for arbitrary S3 providers *before* we transition to a fully paid product, with buddy backups planned soon afterwards.

It’s been an absolutely massive amount of work to get here. We want to thank every one of our beta testers that have been flagging issues for us for months now. Over the holidays, the Backups team will slow down and our incident response for anything not security related will be best-effort, as it’s our last holiday season without paying customers, and as such, on-call.

Again, you can reach out to us on discord in the [#backups-general](https://discord.gg/JtcrRtMQT) channel.

### Passkeys

Immich now has passkeys support. Create a passkey under User Settings => Passkeys and use it to login. Similar to password login and OAuth login, passkeys can be turned on or off in admin settings.

<img width="1207" height="492" alt="User passkey settings with a Bitwarden passkey entry" src="https://github.com/user-attachments/assets/6b409eb6-8fff-4643-9030-c5c01d94dc56" />
<img width="1809" height="997" alt="Immich login page with a new _Login with passkey_ button" src="https://github.com/user-attachments/assets/30eb349d-c30b-4907-a868-35703a503138" />


### Apprise notifications

In addition to email, Immich now supports sending notifications via [Apprise](https://github.com/caronc/apprise). This lets users receive notifications through *over 200* services, such as Signal, ntfy, Discord, Telegram, and many more. Similar to Email, notifications for events such as being invited to an album can be individually toggled. After an administrator set up the connection to the Apprise API server, users can configure URLs for services they want to receive notifications through. This can easily be done with [Apprise's URL builder](https://appriseit.com/url-builder/).

<img width="1280" height="720" alt="User notification Apprise settings showing two URLs being configured  Their content is hidden" src="https://github.com/user-attachments/assets/f0b36d11-6415-477e-ba33-b72ab44092d0" />

Additionally, users may also choose tags that are available on the Apprise API server from a dropdown for quick access. Those need to be configured by an administrator in Apprise beforehand.

<img width="1280" height="720" alt="User notification Apprise settings showing an open dropdown with the tags available on the Apprise server" src="https://github.com/user-attachments/assets/6093b975-7dbf-4a96-9205-7a02308c3263" />

### System config improvements: env support!

Every system config setting can now be set through a corresponding environment variable. All system config environment variables are prefixed with `IMMICH_CONFIG_`, followed by the path to the setting in `UPPER_SNAKE_CASE`. For instance, the password for an Apprise server can be set with `IMMICH_CONFIG_NOTIFICATIONS_APPRISE_PASSWORD`. This is particularly helpful for passing secrets to Immich.

Further, using a JSON config file does not fully disable the admin settings in the web interface anymore. Only the fields that are actually set in either the config file or through an env variable will become read-only in the web interface. The priority hereby is always `env > config file > web UI`.

<img width="890" height="163" alt="Apprise password field is disabled and shows a disclaimer that it has been set through the environment variable" src="https://github.com/user-attachments/assets/44bd7eba-ee3d-420f-baf4-d0bb38704e57" />

### HDR preview images

A long-requested feature, the server can now generate HDR images when the target format is JPEG or JPEG XL and the original is a compatible HDR image. This needed a proper HDR pipeline that went beyond the capabilities of our existing processing, so we revamped our image processing as part of this, collaborating with libvips to make this possible.

<img width="1622" height="1080" alt="A cat watches over a sunlit garden with dappled shadows, potted flowers and mossy cobblestones  The image will render as HDR or SDR depending on where you view it" src="https://github.com/user-attachments/assets/ef38e6bf-e514-4042-aeb0-762553153dec" />

For the generated images to be HDR, the original image must be either native HDR (with CICP metadata), Ultra HDR JPEG, or a RAW image format. Developing previews for RAW images required a new algorithm for auto-exposure and other color processing, so RAW images will likely look different (and hopefully better!) than before.

To take advantage of these changes, you can go to the [Image Settings](https://my.immich.app/admin/system-settings?isOpen=image+preview-settings) and ensure the target format is JPEG or JPEG XL for the sizes you’d like to be HDR. Note that JPEG XL outputs support HDR natively, so they will be smaller than JPEG images as they don’t need a gain map. If your browser clients are all new enough to use JPEG XL, we recommend using it as the target format.

#### Caveats

* The mobile app does not render images in HDR just yet, though the web app does
* JXL and HEIF images with gain maps (e.g. HEIFs from iPhones) won’t be recognised as HDR, so the outputs will be SDR for these images
* Targeting WebP will always output SDR

We intend to address these limitations in later updates.

### Bulk updating tags (web)

On web it is now possible to edit tags of multiple assets at once. While browsing the timeline, multiple assets can be selected, and get added/removed tags. 

<img width="1165" height="624" alt="Multiple assets are selected, a menu with the option _Add_Edit tags_ highlighted is open" src="https://github.com/user-attachments/assets/bf853ffe-28f4-4793-9f4a-1567fa08bc85" />

## Better library scanning

This release includes some significant work on external library scanning. Here is a fancy graph showing before and after results:

<img width="1692" height="778" alt="A chart showing a 12.9x performance increase with 1M assets, 14.1x with 5M assets, and 10M cannot even be scanned on v3.4.2" src="https://github.com/user-attachments/assets/4fea9209-c09c-4a8e-a567-067982ea86cd" />


When re-scanning a library without any changes, we measured an up to 14x performance increase while also lowering memory requirements significantly. In short, we wrote a custom, Rust based file walking implementation tailored and optimized for Immich use cases. It has better memory management with back pressure, multi-threading, improved error handling, and streaming. The in-house implementation is published to NPM as `@immich/walkrs`  and the source code is available on GitHub at <https://github.com/immich-app/walkrs>. Please let us know if you use external libraries and if you notice any improvement, issues, or other problems with scanning.


## Postgres 19

As many of you probably already heard at this point, PostgreSQL 14 has reached its end of life. Immich's recommended version has been pg14 ever since it started, so most instances out there are on a now-outdated version of postgres. `v4.0.0` changes the default to PostgreSQL 19 and includes a migrator image for easy upgrades. See the [Migration Guide](https://immich.app/blog/v4-migration) for more information.


## What's Changed

### 🚨 Breaking Changes

* fix!: strict birthdate validation by @danieldietzler in <https://github.com/immich-app/immich/pull/33250>
* fix(server): default shared links to not allow uploads by @bo0tzz in <https://github.com/immich-app/immich/pull/32622>
* fix(server): mark jobs as failed when handler throws (#32815) by @tech00exploere in <https://github.com/immich-app/immich/pull/32860>
* feat!: nullable empty string fields by @jrasm91 in <https://github.com/immich-app/immich/pull/33520>
* chore(server)!: remove deprecated items by @danieldietzler in <https://github.com/immich-app/immich/pull/33591>
* fix(server)!: only accept form bodies on endpoints that need them by @bo0tzz in <https://github.com/immich-app/immich/pull/33705>
* feat(server)!: layered config sources by @jrasm91 in <https://github.com/immich-app/immich/pull/33633>
* chore!: make PATCH the default in the sdk for updateAdminConfig by @danieldietzler in <https://github.com/immich-app/immich/pull/33780>
* feat(server)!: enable helmet by default by @bo0tzz in <https://github.com/immich-app/immich/pull/33837>
* chore(ml)!: make v2 models default by @mertalev in <https://github.com/immich-app/immich/pull/33838>
* chore!: remove "me" album user shortcut by @timonrieger in <https://github.com/immich-app/immich/pull/33874>
* chore!: remove deprecated deviceId and deviceAssetId by @timonrieger in <https://github.com/immich-app/immich/pull/33871>
* fix(server)!: reject empty passwords by @timonrieger in <https://github.com/immich-app/immich/pull/33870>
* fix: trim activity comments by @timonrieger in <https://github.com/immich-app/immich/pull/33973>
* chore!: remove backups feature flag by @jrasm91 in <https://github.com/immich-app/immich/pull/33927>
* feat(server)!: remove albums and facets from search response by @timonrieger in <https://github.com/immich-app/immich/pull/33936>
* feat(server): return a documented view of validation errors by @timonrieger in <https://github.com/immich-app/immich/pull/34036>
* chore: mount cache dir by @danieldietzler in <https://github.com/immich-app/immich/pull/34194>

### 🔒 Security

* fix(server): reject cross-origin requests that use the session cookie by @bo0tzz in <https://github.com/immich-app/immich/pull/33288>
* fix(server): redact credentials in request logs by @bo0tzz in <https://github.com/immich-app/immich/pull/33682>

### 🚀 Features

* feat(mobile): login with passkey by @santoshakil in <https://github.com/immich-app/immich/pull/32782>
* feat(mobile): avif decoder by @santoshakil in <https://github.com/immich-app/immich/pull/32809>
* feat: filter by GPS coordinates in geolocation utility by @yoshovski in <https://github.com/immich-app/immich/pull/22227>
* feat(server): use libvips directly for HDR previews by @mertalev in <https://github.com/immich-app/immich/pull/33735>
* feat(server): ultra hdr images by @mertalev in <https://github.com/immich-app/immich/pull/33757>
* feat(server): config environment variables by @jrasm91 in <https://github.com/immich-app/immich/pull/33636>
* feat: per-setting config locks by @jrasm91 in <https://github.com/immich-app/immich/pull/33640>
* feat(web): tag bulk update by @jorbrock in <https://github.com/immich-app/immich/pull/28570>
* feat(server): run futo backups across multiple api workers by @nutgood in <https://github.com/immich-app/immich/pull/33820>
* feat: hdr previews for camera raws by @mertalev in <https://github.com/immich-app/immich/pull/33810>
* feat: support pinning albums to top of list by @aweeri in <https://github.com/immich-app/immich/pull/30893>
* feat: Apprise notifications by @caronc in <https://github.com/immich-app/immich/pull/32605>
* feat: unhide FUTO Backups by @nutgood in <https://github.com/immich-app/immich/pull/33864>
* feat(server): resumable uploads by @mertalev in <https://github.com/immich-app/immich/pull/22385>
* feat(backups): futo backups 1.36.0 by @nutgood in <https://github.com/immich-app/immich/pull/34134>
* feat(backups): futo backups 1.39.1 by @nutgood in <https://github.com/immich-app/immich/pull/34175>

### 🌟 Enhancements

* feat(mobile): passkeys page with new passkey by @santoshakil in <https://github.com/immich-app/immich/pull/32781>
* feat(mobile): list passkeys by @santoshakil in <https://github.com/immich-app/immich/pull/32783>
* feat(mobile): rename passkeys by @santoshakil in <https://github.com/immich-app/immich/pull/32784>
* feat(mobile): delete passkeys by @santoshakil in <https://github.com/immich-app/immich/pull/32785>
* feat(server): count finished jobs per queue in telemetry by @kevinpark1217 in <https://github.com/immich-app/immich/pull/33025>
* feat(server): thumbnail effort by @mertalev in <https://github.com/immich-app/immich/pull/33335>
* feat: workflow tag filter children matching by @danieldietzler in <https://github.com/immich-app/immich/pull/33213>
* perf(mobile): leaner thumbnail tiles by @mertalev in <https://github.com/immich-app/immich/pull/33378>
* feat: add 360p thumbnail resolution by @mertalev in <https://github.com/immich-app/immich/pull/33376>
* fix(server): preserve library filenames in downloads by @dkleber89 in <https://github.com/immich-app/immich/pull/32853>
* chore(mobile): remove swipe to delete album by @alextran1502 in <https://github.com/immich-app/immich/pull/33581>
* perf(server): scan libraries with walkrs by @jrasm91 in <https://github.com/immich-app/immich/pull/33527>
* feat(web): add none rating search by @dschodits in <https://github.com/immich-app/immich/pull/33594>
* feat(mobile): passkeys through the server's web page by @santoshakil in <https://github.com/immich-app/immich/pull/33453>
* feat(server): per-property config locks by @jrasm91 in <https://github.com/immich-app/immich/pull/33634>
* feat(ui): show personal storage usage for unlimited quotas by @0xshuzo in <https://github.com/immich-app/immich/pull/31888>
* feat(server): keyset cursor pagination by @timonrieger in <https://github.com/immich-app/immich/pull/32458>
* feat(server): change default to `ViT-B-16-SigLIP2__webli` for new instances by @mertalev in <https://github.com/immich-app/immich/pull/33842>
* feat(server): memory-efficient vector indexing by @mertalev in <https://github.com/immich-app/immich/pull/33836>
* feat(server): setup complete flag by @danieldietzler in <https://github.com/immich-app/immich/pull/33923>
* feat: Convert buttons calling goto to links by @TyHil in <https://github.com/immich-app/immich/pull/33803>

### 🐛 Bug fixes

* fix(server): convert to nv12 before hwupload for VAAPI with software decoding by @arno0392 in <https://github.com/immich-app/immich/pull/32474>
* fix(mobile): use the same album sort labels as web by @santoshakil in <https://github.com/immich-app/immich/pull/32822>
* fix(mobile): show view in timeline for photos opened from a deep link by @santoshakil in <https://github.com/immich-app/immich/pull/33001>
* fix(mobile): clear the app's cookies on logout by @santoshakil in <https://github.com/immich-app/immich/pull/32965>
* fix(mobile): delete leftover share files when the app starts by @santoshakil in <https://github.com/immich-app/immich/pull/32989>
* fix(mobile): prevent spam taps in memories viewer by @moepanda in <https://github.com/immich-app/immich/pull/32869>
* fix(mobile): show memories right after the first login by @santoshakil in <https://github.com/immich-app/immich/pull/33030>
* fix(web): search for unknown city by @jrasm91 in <https://github.com/immich-app/immich/pull/33047>
* fix(web): tag navigation from a missing path by @jrasm91 in <https://github.com/immich-app/immich/pull/33052>
* fix(mobile): ignore taps on a button while its action runs by @santoshakil in <https://github.com/immich-app/immich/pull/33029>
* fix(mobile): handle links to locked and trashed photos by @santoshakil in <https://github.com/immich-app/immich/pull/33034>
* fix(mobile): keep the store cache in sync with the db by @santoshakil in <https://github.com/immich-app/immich/pull/32966>
* fix(mobile): align memory ordering with server by @CodeByArnob in <https://github.com/immich-app/immich/pull/33060>
* fix(mobile): don't cache error and redirect answers on android by @santoshakil in <https://github.com/immich-app/immich/pull/33107>
* fix(mobile): don't crash on relative redirects on android by @santoshakil in <https://github.com/immich-app/immich/pull/33196>
* fix(mobile): scroll timeline to the closed photo by @santoshakil in <https://github.com/immich-app/immich/pull/33158>
* fix(server): sync transaction isolation by @mertalev in <https://github.com/immich-app/immich/pull/32820>
* fix(server): respect thumbnail settings for face thumbnails by @mertalev in <https://github.com/immich-app/immich/pull/33333>
* fix(web): setting input label by @jrasm91 in <https://github.com/immich-app/immich/pull/33365>
* fix(server): remove upgrade-insecure-requests from csp by @bo0tzz in <https://github.com/immich-app/immich/pull/33276>
* fix(web): load email template preview from the server by @bo0tzz in <https://github.com/immich-app/immich/pull/33344>
* fix: render storage template previews on the server by @bo0tzz and @danishjoseph in <https://github.com/immich-app/immich/pull/33282>
* fix(web): people thumbnail refresh by @jrasm91 in <https://github.com/immich-app/immich/pull/33361>
* fix(web): person merge suggestion name by @jrasm91 in <https://github.com/immich-app/immich/pull/33368>
* fix(mobile): add background uploads to synced albums by @santoshakil in <https://github.com/immich-app/immich/pull/33162>
* fix(server): remove includeSubDomains from hsts by @bo0tzz in <https://github.com/immich-app/immich/pull/33279>
* fix(mobile): keep assets selected after upload by @santoshakil in <https://github.com/immich-app/immich/pull/33242>
* fix(web): pass locale to heatmap start date for weekday alignment by @abdul-karim-mia in <https://github.com/immich-app/immich/pull/33324>
* fix(mobile): keep the newest logs when trimming the app log by @santoshakil in <https://github.com/immich-app/immich/pull/33489>
* fix(mobile): handle server url redirects on login by @santoshakil in <https://github.com/immich-app/immich/pull/33477>
* fix(server): remux fragmented mp4 by @jrasm91 in <https://github.com/immich-app/immich/pull/33502>
* fix(server): keep source timestamps when transcoding VFR video by @alexzeitgeist in <https://github.com/immich-app/immich/pull/31407>
* fix(mobile): skip files the server doesn't accept in backup by @santoshakil in <https://github.com/immich-app/immich/pull/33320>
* fix(mobile): preload only the preview of big neighbor photos by @santoshakil in <https://github.com/immich-app/immich/pull/33481>
* fix(mobile): skip original load when local preview is already full size by @LeLunZ in <https://github.com/immich-app/immich/pull/33513>
* fix(web): keep video settings menu above the controls by @nornewman in <https://github.com/immich-app/immich/pull/33544>
* fix(web): reveal the timeline before focusing the jumped-to asset by @bo0tzz in <https://github.com/immich-app/immich/pull/33543>
* fix(web): ignore timeline top section height while the viewer is open by @bo0tzz in <https://github.com/immich-app/immich/pull/33542>
* fix(web): force focus-visible when jumping to a timeline asset by @bo0tzz in <https://github.com/immich-app/immich/pull/33541>
* fix(mobile): dispose image frames in the photo view by @santoshakil in <https://github.com/immich-app/immich/pull/33584>
* fix(mobile): birthday memory lane order by @alextran1502 in <https://github.com/immich-app/immich/pull/33580>
* fix: add reset sync for mobile OCR reset by @F-Ethan in <https://github.com/immich-app/immich/pull/32812>
* fix(mobile): better scrubber position on iPhone Duo by @alextran1502 in <https://github.com/immich-app/immich/pull/33598>
* fix(server): don't use raw sensor data as embedded preview by @bo0tzz in <https://github.com/immich-app/immich/pull/31831>
* fix(web): allow decimals in workflow number fields without a precision by @m86hussein in <https://github.com/immich-app/immich/pull/33588>
* fix(web): Show the confirmation dialog when closing the editor with the Escape key if there are unsaved changes by @tvangemert in <https://github.com/immich-app/immich/pull/33299>
* fix(server): cross-origin media embeds with helmet enabled by @bo0tzz in <https://github.com/immich-app/immich/pull/33718>
* fix(mobile): use the picked date for time zone offsets by @santoshakil in <https://github.com/immich-app/immich/pull/33596>
* fix(web): remove the Chrome HDR seam workaround by @mertalev in <https://github.com/immich-app/immich/pull/33736>
* fix(server): apply editor rotate/mirror edits to person thumbnails by @Nardann in <https://github.com/immich-app/immich/pull/33270>
* fix(web): crop favicon to match the old behavior by @cevdetch in <https://github.com/immich-app/immich/pull/33467>
* fix(mobile): keep the glide after a pan when animations are disabled by @santoshakil in <https://github.com/immich-app/immich/pull/33768>
* fix(server): face detection on edited previews by @danieldietzler in <https://github.com/immich-app/immich/pull/33778>
* fix(server): order edits by sequence by @danieldietzler in <https://github.com/immich-app/immich/pull/33776>
* fix(mobile): bool selects in generated translations by @santoshakil in <https://github.com/immich-app/immich/pull/33770>
* fix(mobile): decode big originals one at a time on iOS by @santoshakil in <https://github.com/immich-app/immich/pull/33775>
* fix(mobile): memory card image decode size by @LeLunZ in <https://github.com/immich-app/immich/pull/33506>
* fix(web): Fix trackpad zoom/pinch speed by @medienbaecker in <https://github.com/immich-app/immich/pull/33456>
* fix(ml): fetch onnxruntime source from intel's fork by @bo0tzz in <https://github.com/immich-app/immich/pull/33832>
* fix(web): allow selecting OCR text under toolbar by @LauraKotalczyk in <https://github.com/immich-app/immich/pull/33468>
* fix(web): show video control tooltips above the activity buttons by @nornewman in <https://github.com/immich-app/immich/pull/33545>
* fix(web): workflow layout on small screens  by @YarosMallorca in <https://github.com/immich-app/immich/pull/33564>
* fix(web): workflow json editor styles with csp by @bo0tzz in <https://github.com/immich-app/immich/pull/33353>
* fix(server): widen video timestamps and bitrates to bigint by @sifferman in <https://github.com/immich-app/immich/pull/33786>
* fix(server): add onConflict method to embeddings insertion by @gregorgombac in <https://github.com/immich-app/immich/pull/33834>
* fix(mobile): wait for the frame before the next big decode by @santoshakil in <https://github.com/immich-app/immich/pull/33830>
* fix(server): use decoder for raw image dimensions by @mertalev in <https://github.com/immich-app/immich/pull/33839>
* fix(web): hide the progress bar stop dot by @nutgood in <https://github.com/immich-app/immich/pull/33866>
* fix: enum schema check by @danieldietzler in <https://github.com/immich-app/immich/pull/33917>
* fix: trim shared link slug by @timonrieger in <https://github.com/immich-app/immich/pull/33970>
* fix(web): timeline stops loading after switching person by @YarosMallorca in <https://github.com/immich-app/immich/pull/33984>
* fix(web): cancel timeline init on destroy by @danieldietzler in <https://github.com/immich-app/immich/pull/33985>
* fix(web): fill the search input when going back from a person's page by @Ale988 in <https://github.com/immich-app/immich/pull/33934>
* fix(mobile): drop big originals from the image cache by @santoshakil in <https://github.com/immich-app/immich/pull/33865>
* fix: properly load prerelease server version by @danieldietzler in <https://github.com/immich-app/immich/pull/33998>
* fix(server): valid openapi spec by @timonrieger in <https://github.com/immich-app/immich/pull/34012>
* fix(server): persist video timebase numerator by @mertalev in <https://github.com/immich-app/immich/pull/33840>
* fix(mobile): decode big local originals one at a time on iOS by @santoshakil in <https://github.com/immich-app/immich/pull/33981>
* fix(server): limit webp full-size images to 16383 px by @pcc0x in <https://github.com/immich-app/immich/pull/34009>
* fix: upgrade to exiftool 13.69 by @danieldietzler in <https://github.com/immich-app/immich/pull/34152>
* fix(mobile): rebuild the timeline when its service changes by @santoshakil in <https://github.com/immich-app/immich/pull/34153>
* fix(server): remove asset.replace from api keys by @jrasm91 in <https://github.com/immich-app/immich/pull/34155>
* fix(server): remove empty upload files by @jrasm91 in <https://github.com/immich-app/immich/pull/34160>
* fix(server): workflow number field precision by @jrasm91 in <https://github.com/immich-app/immich/pull/34156>
* fix(server): trash assets removed while watching by @jrasm91 in <https://github.com/immich-app/immich/pull/34164>
* fix(web): panorama initial heading by @danieldietzler in <https://github.com/immich-app/immich/pull/34167>
* fix(web): skip unsaved changes prompt after deleting a workflow by @jrasm91 in <https://github.com/immich-app/immich/pull/34171>
* fix(web): timeline unclickable after closing viewer by @jrasm91 in <https://github.com/immich-app/immich/pull/34168>
* fix(server): show smtp verify error by @jrasm91 in <https://github.com/immich-app/immich/pull/34174>
* fix(server): crop edited raw thumbnails at full size by @jrasm91 in <https://github.com/immich-app/immich/pull/34181>
* fix(server): skip merging duplicate group into itself by @jrasm91 in <https://github.com/immich-app/immich/pull/34182>
* fix(server): restore owner rewrite for longer role names by @jrasm91 in <https://github.com/immich-app/immich/pull/34192>

### 📚 Documentation

* docs: render the README logo as a non-clickable image by @Master3307 in <https://github.com/immich-app/immich/pull/33547>
* fix(docs): various fixes by @mmomjian in <https://github.com/immich-app/immich/pull/33312>
* fix(docs): sentence case headings, typos and name capitalization by @bo0tzz in <https://github.com/immich-app/immich/pull/33700>
* docs: csp note for custom map styles by @bo0tzz in <https://github.com/immich-app/immich/pull/33413>
* docs: note on restricting the published port behind a reverse proxy by @anupamck in <https://github.com/immich-app/immich/pull/33540>
* docs: layered config by @jrasm91 in <https://github.com/immich-app/immich/pull/33645>
* docs: correct pin code digit count by @timonrieger in <https://github.com/immich-app/immich/pull/33966>
* docs(server): document uploads api by @timonrieger in <https://github.com/immich-app/immich/pull/34067>
* chore(server): bump pgvector to v1 by @mmomjian in <https://github.com/immich-app/immich/pull/34007>
* docs: document cache directory by @jrasm91 in <https://github.com/immich-app/immich/pull/34196>

### 🌐 Translations

* chore(web): update translations by @hosted-weblate[bot] in <https://github.com/immich-app/immich/pull/33351>
* chore(web): update translations by @hosted-weblate[bot] in <https://github.com/immich-app/immich/pull/33357>

## New Contributors

* @arno0392 made their first contribution in <https://github.com/immich-app/immich/pull/32474>
* @moepanda made their first contribution in <https://github.com/immich-app/immich/pull/32869>
* @kevinpark1217 made their first contribution in <https://github.com/immich-app/immich/pull/33025>
* @CodeByArnob made their first contribution in <https://github.com/immich-app/immich/pull/33060>
* @Master3307 made their first contribution in <https://github.com/immich-app/immich/pull/33135>
* @danishjoseph made their first contribution in <https://github.com/immich-app/immich/pull/33282>
* @dkleber89 made their first contribution in <https://github.com/immich-app/immich/pull/32853>
* @alextyhwang made their first contribution in <https://github.com/immich-app/immich/pull/33232>
* @alexzeitgeist made their first contribution in <https://github.com/immich-app/immich/pull/31407>
* @dschodits made their first contribution in <https://github.com/immich-app/immich/pull/33594>
* @m86hussein made their first contribution in <https://github.com/immich-app/immich/pull/33588>
* @anupamck made their first contribution in <https://github.com/immich-app/immich/pull/33540>
* @Nardann made their first contribution in <https://github.com/immich-app/immich/pull/33270>
* @0xshuzo made their first contribution in <https://github.com/immich-app/immich/pull/31888>
* @LauraKotalczyk made their first contribution in <https://github.com/immich-app/immich/pull/33468>
* @sifferman made their first contribution in <https://github.com/immich-app/immich/pull/33786>
* @gregorgombac made their first contribution in <https://github.com/immich-app/immich/pull/33834>
* @aweeri made their first contribution in <https://github.com/immich-app/immich/pull/30893>
* @caronc made their first contribution in <https://github.com/immich-app/immich/pull/32605>
* @TyHil made their first contribution in <https://github.com/immich-app/immich/pull/33803>
* @Ale988 made their first contribution in <https://github.com/immich-app/immich/pull/33934>
* @pcc0x made their first contribution in <https://github.com/immich-app/immich/pull/34009>

**Full Changelog**: <https://github.com/immich-app/immich/compare/v3.4.3...v4.0.0>



