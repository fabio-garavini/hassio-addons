## Highlights

- **Textures for the Nostalgia glow**: Nostalgia's top glow can wear Galaxy, Warp, Starfield, Constellations, Star trails, Milky Way, the original Squares or nothing. Past 100%, the Top glow slider lets the light fall on the cards. Galaxy is the new default. <!-- icon: Sparkles -->

<img width="600" alt="Galaxy, the new default texture" src="https://github.com/user-attachments/assets/5be7cfe8-4ce5-468f-8eff-07bf46b93f26" />
<img width="600" alt="Constellations under the dashboard glow" src="https://github.com/user-attachments/assets/d3c9524b-b15b-493f-a880-528f38b1c2a5" />
<img width="600" alt="Warp under the dashboard glow" src="https://github.com/user-attachments/assets/a9e97784-2b87-48a3-9363-cacbf7982514" />
<img width="600" alt="Star trails under the dashboard glow" src="https://github.com/user-attachments/assets/ad223f7d-1860-451b-a1f6-7be5e422c2eb" />
<img width="600" alt="Milky Way under the dashboard glow" src="https://github.com/user-attachments/assets/0a0e727b-d836-4c25-8b2d-69a6592a204b" />
<img width="600" alt="Pick a texture for the glow" src="https://github.com/user-attachments/assets/59a83ab0-0b7c-4b52-8dc9-783f2d336fc7" />

<hr>

- **Upload the book to close a request**: When a release never turns up, an approver can upload the files to the request instead. BookOrbit checks them first (wrong format, too large, several books), then imports, checks and files them like a download. iOS 1.13.0 adds Upload beside Pick Another Release and needs BookOrbit 3.11.0 or later. <!-- icon: Upload -->

<img width="600" alt="Upload files beside Try another release" src="https://github.com/user-attachments/assets/ff3d9fd2-921c-4beb-bde0-abe420bf3592" />
<img width="600" alt="The files are checked before anything is sent" src="https://github.com/user-attachments/assets/c4b231fd-535e-46d1-931b-7e3a9f344fc0" />

<hr>

- **Half-star ratings for every reader**: Rate a book or a past read in half stars, and readers no longer need permission to edit metadata to give a book their own rating. iOS 1.13.0 offers half stars on servers that support them. <!-- icon: Star -->

<img width="600" alt="A book rated four and a half stars" src="https://github.com/user-attachments/assets/48067f0f-23e6-401c-9bde-e0e6351b81de" />
<img width="600" alt="Half stars in the library table" src="https://github.com/user-attachments/assets/ed8ec119-6922-4ac2-9c1e-17a7d8455acf" />

<hr>

- **A night theme for the reader on iOS**: Under Auto, the reader can wear one theme by day and another at night, set from the Theme tab, Ebook Reader settings or the iPad More page. A book with its own page colour keeps it. <!-- icon: MoonStar -->

<img width="300" alt="The reader by day" src="https://github.com/user-attachments/assets/a484f46b-30dc-4fd2-92f2-20202afd2722" />
<img width="300" alt="The same book at night" src="https://github.com/user-attachments/assets/d57bc4bc-d9aa-4a7e-b530-66b1793f2ff1" />
<img width="300" alt="A gray page at night" src="https://github.com/user-attachments/assets/e88645e8-60da-4569-8e43-4237b1861a88" />
<img width="300" alt="Choosing a different theme for night" src="https://github.com/user-attachments/assets/11ea742f-843d-4114-b81a-a3655a234f51" />

<hr>

- **New Smart Scope rules, and scopes to share**: Gather books in series with gaps, comics by story arc and audiobooks by narrator, in Smart Scopes and the library filter. A scope can be shared as a template that others import, mapping libraries and fields to their own. iOS 1.13.0 offers the arc and narrator rules. <!-- icon: Funnel -->

<img width="600" alt="Narrator and series gap rules in a Smart Scope" src="https://github.com/user-attachments/assets/061156f4-eba3-44c5-96d8-7417bb247fb9" />
<img width="600" alt="Share a scope as a template" src="https://github.com/user-attachments/assets/fdc7934f-f73a-451d-9987-500d4a866594" />
<img width="600" alt="Import a shared story arc scope" src="https://github.com/user-attachments/assets/e077ea5c-5281-4cb2-86f3-d74727ecde3f" />

<hr>

- **A new look for the book grid**: Hovering a cover now shows one panel at its foot: format stripes, title and author, then Read, Continue or Listen with the progress, quick view and the menu. Long titles show in full on hover or focus, and the metadata score moves into the Details card. <!-- icon: LayoutGrid -->

<img width="600" alt="The hover panel on a book in progress" src="https://github.com/user-attachments/assets/bb780ec7-3466-480a-9f3c-00b837bf43bb" />
<img width="300" alt="The hover panel up close" src="https://github.com/user-attachments/assets/7d4b2a6a-19e2-45d8-9699-f8c6b58ee214" />

<hr>

- **Audiobooks on Apple Watch, easier to reach on iOS**: The Digital Crown turns the volume and double tap plays or pauses. Books on their way from iPhone show on Watch Home and Library with their progress, and dropped transfers resume. <!-- icon: Watch -->

<hr>

- **Statistics that open their books**: Click a genre, author, series or one of the largest books on the Statistics page to open its page, with a single selected library carried over so the count matches the chart. Books that have left the library can be removed from reading history. <!-- icon: ChartPie -->

<hr>

- **Notes on comic and DjVu pages**: Pages with no text to select can now hold a note. The Notes panel lists them with page thumbnails, noted pages are marked on the slider, notes take the highlight colours, and a two-page spread asks which page the note is for. <!-- icon: StickyNote -->

<hr>

- **Read-only libraries on network shares**: Mark a library read-only and BookOrbit leaves its files alone, which suits a share mounted without write access: metadata edits stay in BookOrbit and deleting a book removes only its record. Folder watching switches to polling, and the web app and iOS 1.13.0 explain what is off. <!-- icon: Lock -->

<hr>

- **Volumes, chapters and issues kept apart**: A series now knows whether each book is a volume, a chapter or an issue, so manga volumes and chapters no longer share one number line. Comic runs sort run by run (v2 #1, v2 #2, v3 #1), and gaps, counts and the next book follow. iOS 1.13.0 shows Vol., Ch. and # labels too. <!-- icon: Library -->

<hr>


### Features

* **ai:** add OpenCode Go and Zen provider presets ([#2276](https://github.com/bookorbit/bookorbit/issues/2276)) ([b774777](https://github.com/bookorbit/bookorbit/commit/b7747775100a97bef5c2a8e3326afe05fe2b13f8)) by @apoapostolov, closes [#2275](https://github.com/bookorbit/bookorbit/issues/2275) [#2275](https://github.com/bookorbit/bookorbit/issues/2275)
* **annotations:** add page notes to the comic and DjVu reader ([d632625](https://github.com/bookorbit/bookorbit/commit/d632625c1fff7ee5ae87daf2e563b92f7b48ac8b)) by @neonsolstice, closes [#438](https://github.com/bookorbit/bookorbit/issues/438)
* **annotations:** include book authors in exports ([8095c7d](https://github.com/bookorbit/bookorbit/commit/8095c7db5b539363e46f76f9fa532d3e13dea138)) by @neonsolstice, closes [#2217](https://github.com/bookorbit/bookorbit/issues/2217)
* **book-requests:** upload files to close a request ([a65b77d](https://github.com/bookorbit/bookorbit/commit/a65b77d5354d9d4db98502b054e03af40915332d)) by @neonsolstice, closes [#2071](https://github.com/bookorbit/bookorbit/issues/2071)
* **books:** move metadata score to Details, show progress by status ([966ebf2](https://github.com/bookorbit/bookorbit/commit/966ebf27fd7818d908d676f4f454301e5e553160)) by @neonsolstice, closes [#1258](https://github.com/bookorbit/bookorbit/issues/1258)
* **books:** rebuild the grid card hover as an editorial dock ([35f5ef0](https://github.com/bookorbit/bookorbit/commit/35f5ef0fa6736efc44e038dc2d09e3e36e8b77c3)) by @neonsolstice
* **books:** reveal clipped book card labels ([0cedff0](https://github.com/bookorbit/bookorbit/commit/0cedff019479120faab5f2af7db28c99ad023c56)) by @neonsolstice, closes [#2144](https://github.com/bookorbit/bookorbit/issues/2144)
* **books:** support personal half-star ratings ([2596beb](https://github.com/bookorbit/bookorbit/commit/2596bebefa39949250ac26113148283d0b36988e)) by @neonsolstice, closes [#1429](https://github.com/bookorbit/bookorbit/issues/1429) [#2212](https://github.com/bookorbit/bookorbit/issues/2212) [#962](https://github.com/bookorbit/bookorbit/issues/962)
* **client:** let the Nostalgia top glow brighten and light the cards ([b7bbbfd](https://github.com/bookorbit/bookorbit/commit/b7bbbfd4d774ff9202d21f41d8b50cdadd7e68cf)) by @neonsolstice
* **client:** search Library Dock from the command palette ([da0d73b](https://github.com/bookorbit/bookorbit/commit/da0d73b2b3a9edfdffada269c609767fe1ec5d80)) by @neonsolstice, closes [#1937](https://github.com/bookorbit/bookorbit/issues/1937)
* **client:** show book formats in the request fulfilment picker ([a7bc4d0](https://github.com/bookorbit/bookorbit/commit/a7bc4d0053daef2a6fb85394f8ae43d08b08c714)) by @neonsolstice, closes [#1899](https://github.com/bookorbit/bookorbit/issues/1899)
* **library:** add indexed series and first year to file naming ([f7a2a5d](https://github.com/bookorbit/bookorbit/commit/f7a2a5df406ac913b5fc6603c0b2465ec5356f98)) by @neonsolstice, closes [#1142](https://github.com/bookorbit/bookorbit/issues/1142)
* **library:** edit tags in the Library Dock ([5dafc9f](https://github.com/bookorbit/bookorbit/commit/5dafc9fd4368674793db5aee25a1ba580e8db239)) by @neonsolstice, closes [#1472](https://github.com/bookorbit/bookorbit/issues/1472)
* **library:** support read-only libraries on network shares ([e944953](https://github.com/bookorbit/bookorbit/commit/e944953b09767cf81727b2b6eb797613f002403b)) by @neonsolstice, closes [#1960](https://github.com/bookorbit/bookorbit/issues/1960)
* **reader:** add an epub toolbar pinning default ([031d5fe](https://github.com/bookorbit/bookorbit/commit/031d5febfee6a996460da9d3a4801e72b587bca5)) by @neonsolstice, closes [#2313](https://github.com/bookorbit/bookorbit/issues/2313)
* **scanner:** send large web uploads in resumable chunks ([bdd98c5](https://github.com/bookorbit/bookorbit/commit/bdd98c5da5e65a78a0f6ec965690cb78904daee8)) by @neonsolstice, closes [#1745](https://github.com/bookorbit/bookorbit/issues/1745)
* **series:** order chapters and issues run by run ([9ffc1bf](https://github.com/bookorbit/bookorbit/commit/9ffc1bf32a6064f8c630ab319fffeb3da7c7d871)) by @neonsolstice, closes [#1](https://github.com/bookorbit/bookorbit/issues/1) [#1](https://github.com/bookorbit/bookorbit/issues/1) [#1](https://github.com/bookorbit/bookorbit/issues/1) [#2](https://github.com/bookorbit/bookorbit/issues/2) [#1](https://github.com/bookorbit/bookorbit/issues/1) [#2043](https://github.com/bookorbit/bookorbit/issues/2043)
* **series:** tell volumes, chapters and issues apart in a series ([78cda2d](https://github.com/bookorbit/bookorbit/commit/78cda2d1ced09f4a37a489123f4d38c2ce4549e6)) by @neonsolstice, closes [#1070](https://github.com/bookorbit/bookorbit/issues/1070)
* **server:** file audiobook and comic grabs under their own categories ([29001f4](https://github.com/bookorbit/bookorbit/commit/29001f49889cb231ee48371fe4bf0069f95a660a)) by @neonsolstice, closes [#1506](https://github.com/bookorbit/bookorbit/issues/1506)
* **settings:** let Nostalgia users pick the top glow texture ([e881ac3](https://github.com/bookorbit/bookorbit/commit/e881ac330addc318f51d7f7dd8c2eceaa1fc3d5d)) by @neonsolstice
* **smart-scope:** add template sharing and import ([50e4ea3](https://github.com/bookorbit/bookorbit/commit/50e4ea3d04c4b34963d63c572412da88295d35d1)) by @neonsolstice
* **smart-scope:** filter books by narrator ([e53e980](https://github.com/bookorbit/bookorbit/commit/e53e980780da6cd14a29ddd935acc5c2ce87a316)) by @neonsolstice, closes [#1930](https://github.com/bookorbit/bookorbit/issues/1930)
* **smart-scope:** filter books to series with gaps ([dd74a0b](https://github.com/bookorbit/bookorbit/commit/dd74a0b9d3c1c44badfd15b1f2dab4eef0bfef55)) by @neonsolstice, closes [#941](https://github.com/bookorbit/bookorbit/issues/941)
* **smart-scope:** filter comics by story arc ([a2bcac5](https://github.com/bookorbit/bookorbit/commit/a2bcac541969b12415f36ddb466aa8187c416184)) by @neonsolstice, closes [#980](https://github.com/bookorbit/bookorbit/issues/980)
* **stats:** let readers remove history entries for deleted books ([dcb084d](https://github.com/bookorbit/bookorbit/commit/dcb084d295b2fabc45d839f122a5e94aa33c4775)) by @neonsolstice, closes [#2048](https://github.com/bookorbit/bookorbit/issues/2048)
* **stats:** open the books behind statistics chart entries ([5fcb524](https://github.com/bookorbit/bookorbit/commit/5fcb524f14235ac744dc8ab6b41a7654382f8e16)) by @neonsolstice, closes [#1671](https://github.com/bookorbit/bookorbit/issues/1671)
* **users:** configure starting permissions and Kindle recipients ([fbe6931](https://github.com/bookorbit/bookorbit/commit/fbe69319742256c225c7323bc813080a38e0a055)) by @neonsolstice, closes [#635](https://github.com/bookorbit/bookorbit/issues/635)
* **users:** make invitation link expiry configurable ([9f64bcb](https://github.com/bookorbit/bookorbit/commit/9f64bcbe44b1006143dea7c6fcd5c8d3557a3e16)) by @neonsolstice, closes [#2045](https://github.com/bookorbit/bookorbit/issues/2045)


### Bug Fixes

* **auth:** accept username case variants at password login ([1b46a8a](https://github.com/bookorbit/bookorbit/commit/1b46a8a8e65bda2fe30f8b4fbe8cbc5c2c5232a3)) by @neonsolstice, closes [#2018](https://github.com/bookorbit/bookorbit/issues/2018)
* **authors:** skip Goodreads edit links in biographies ([c251e49](https://github.com/bookorbit/bookorbit/commit/c251e4908ec6405db0ae033505e0aa68fe31b298)) by @neonsolstice, closes [#2372](https://github.com/bookorbit/bookorbit/issues/2372)
* **book-requests:** search books/comics for ebook requests ([2ae17f8](https://github.com/bookorbit/bookorbit/commit/2ae17f8e7ddcf3a2548d8c6437b4b679c606ed8d)) by @neonsolstice, closes [#2105](https://github.com/bookorbit/bookorbit/issues/2105)
* **book-requests:** treat hash-named formats as one book ([b84f716](https://github.com/bookorbit/bookorbit/commit/b84f716c380b87b2a228b3a0d2f1cccaa6c5b976)) by @neonsolstice, closes [#2310](https://github.com/bookorbit/bookorbit/issues/2310)
* **books:** honor the reading threshold for first attempts ([da1abb7](https://github.com/bookorbit/bookorbit/commit/da1abb7fe11e901dc239319624b8e4e2e852f458)) by @neonsolstice, closes [#2371](https://github.com/bookorbit/bookorbit/issues/2371)
* **books:** keep library files when cleaning missing books ([d49876a](https://github.com/bookorbit/bookorbit/commit/d49876aa982aa3dc8b65ea5350264fb238079e0c)) by @neonsolstice, closes [#1729](https://github.com/bookorbit/bookorbit/issues/1729)
* **books:** label finished books consistently ([201ae74](https://github.com/bookorbit/bookorbit/commit/201ae74090487f9fafdf67679593b70a7a8ea54d)) by @neonsolstice, closes [#1908](https://github.com/bookorbit/bookorbit/issues/1908)
* **books:** let interrupted Watch downloads resume ([cedb8c4](https://github.com/bookorbit/bookorbit/commit/cedb8c4ab07271df04ac95ceef96c6c513db36da)) by @neonsolstice
* **books:** preserve audiobook drafts on chapter save conflicts ([adb5f33](https://github.com/bookorbit/bookorbit/commit/adb5f3302855305e17f961847d80e2fc7c0acb6d)) by @neonsolstice, closes [#2388](https://github.com/bookorbit/bookorbit/issues/2388)
* **books:** prevent duplicate reads when syncing finish dates ([ba5dbe0](https://github.com/bookorbit/bookorbit/commit/ba5dbe05f0c368667fd11b01281238274b1f3643)) by @neonsolstice, closes [#1771](https://github.com/bookorbit/bookorbit/issues/1771)
* **books:** show VIP badges for Prowlarr MAM releases ([302a3c9](https://github.com/bookorbit/bookorbit/commit/302a3c947bfa406e5b637315638c8beeb6be99c9)) by @neonsolstice, closes [#1932](https://github.com/bookorbit/bookorbit/issues/1932)
* **cover:** include AudNexus in manual audiobook cover search ([dcc28d3](https://github.com/bookorbit/bookorbit/commit/dcc28d3820900fd63254d676cd43d7d4edea603f)) by @neonsolstice, closes [#2373](https://github.com/bookorbit/bookorbit/issues/2373)
* **docker:** build shared types before bundling the client ([51a91d5](https://github.com/bookorbit/bookorbit/commit/51a91d515551961db51fa184e180c420c57e3fa5)) by @neonsolstice
* **koreader:** list On device books offline without waking Wi-Fi ([e26bfdf](https://github.com/bookorbit/bookorbit/commit/e26bfdf946c810fab319c2f1993c4f4e1aaac5d7)) by @neonsolstice, closes [#2361](https://github.com/bookorbit/bookorbit/issues/2361)
* **library:** preserve existing sidecars when joining book formats ([9860253](https://github.com/bookorbit/bookorbit/commit/986025314b8827b96651651176284d040e2365d9)) by @neonsolstice, closes [#2176](https://github.com/bookorbit/bookorbit/issues/2176)
* **metadata:** compare stored comic fields ([f648cac](https://github.com/bookorbit/bookorbit/commit/f648cac5399d0b17897a9a168fa37f0da679c62b)) by @neonsolstice, closes [#2396](https://github.com/bookorbit/bookorbit/issues/2396)
* **metadata:** decode legacy Ghostscript XMP text ([a954912](https://github.com/bookorbit/bookorbit/commit/a9549124505ddc818d56cb348cd9cb619e02293e)) by @neonsolstice, closes [#2344](https://github.com/bookorbit/bookorbit/issues/2344)
* **opds:** show account names beside the read-aloud delivery picker ([deaaeb8](https://github.com/bookorbit/bookorbit/commit/deaaeb8a535e3d8c908e51f1f47dc31e586571eb)) by @neonsolstice, closes [#2054](https://github.com/bookorbit/bookorbit/issues/2054)
* **reader:** open EPUBs with obfuscated fonts over HTTP ([17ffd73](https://github.com/bookorbit/bookorbit/commit/17ffd73efc41bfe7d471204799f5e4462a7c1b03)) by @neonsolstice, closes [#2397](https://github.com/bookorbit/bookorbit/issues/2397)
* **reader:** reflow epub content beside the pinned sidebar ([fc6ef3e](https://github.com/bookorbit/bookorbit/commit/fc6ef3ec094b0a7998e794fce9449ea9bad06d47)) by @neonsolstice, closes [#2382](https://github.com/bookorbit/bookorbit/issues/2382)
* **scanner:** keep same-stem sidecars with folder books ([245d5c7](https://github.com/bookorbit/bookorbit/commit/245d5c7fcb3335037d4e7b83b1f84bb8e72387bc)) by @neonsolstice, closes [#2175](https://github.com/bookorbit/bookorbit/issues/2175)
* **series:** restore the library filter on phones ([22d6ca8](https://github.com/bookorbit/bookorbit/commit/22d6ca8ac8db80b1e6e14586f6d59912472aa4cb)) by @neonsolstice, closes [#2215](https://github.com/bookorbit/bookorbit/issues/2215)
* **server:** run app-info update checks in the background ([3c798fa](https://github.com/bookorbit/bookorbit/commit/3c798fa2f365d53db73d5029a710c8c4ff4238e1)) by @neonsolstice, closes [#2346](https://github.com/bookorbit/bookorbit/issues/2346)
* **server:** settle held requests filed or discarded in the library dock ([197c7ca](https://github.com/bookorbit/bookorbit/commit/197c7ca829b42bc3bda6a54e4229acc0d74fddeb)) by @neonsolstice, closes [#2341](https://github.com/bookorbit/bookorbit/issues/2341)
* **settings:** restore manual tts voice entry and LocalAI import ([690841c](https://github.com/bookorbit/bookorbit/commit/690841c4bd24801c68465c06de4f76e046c56c14)) by @neonsolstice, closes [#1522](https://github.com/bookorbit/bookorbit/issues/1522)
* **smart-scope:** count audiobook playback in reading progress ([03ab268](https://github.com/bookorbit/bookorbit/commit/03ab268609e9bc0b1793e51e0f8b75da6d8c74b1)) by @neonsolstice, closes [#2177](https://github.com/bookorbit/bookorbit/issues/2177)
* **stats:** count reading sessions once in author-genre chord ([6f8c255](https://github.com/bookorbit/bookorbit/commit/6f8c255c97e5c42be659df9705fd4870545485c9)) by @neonsolstice, closes [#2345](https://github.com/bookorbit/bookorbit/issues/2345)
* **stats:** keep reading sessions when their book file is deleted ([8f72742](https://github.com/bookorbit/bookorbit/commit/8f7274204448e2f652ceeabef328c8c134526176)) by @neonsolstice
* **stats:** record rereads from KOReader page statistics ([0792640](https://github.com/bookorbit/bookorbit/commit/07926403dc885b5b0250f9eec372464a1b275ea4)) by @neonsolstice, closes [#2356](https://github.com/bookorbit/bookorbit/issues/2356)


### Internationalization

* **client:** sync translations from Crowdin ([#2364](https://github.com/bookorbit/bookorbit/issues/2364)) ([3f2c882](https://github.com/bookorbit/bookorbit/commit/3f2c88295c9517af52c136913fc78d0a379ce009)) by @neonsolstice
* **client:** sync translations from Crowdin ([#2376](https://github.com/bookorbit/bookorbit/issues/2376)) ([1b6847e](https://github.com/bookorbit/bookorbit/commit/1b6847ee4c66103a9b9cfb56ab39d8958a2b1e2b)) by @neonsolstice
* **koreader:** load plugin translations, add Spanish and Russian ([#2343](https://github.com/bookorbit/bookorbit/issues/2343)) ([594f7b8](https://github.com/bookorbit/bookorbit/commit/594f7b82ff2258dbc5850e4bfcf3da822430555b)) by @zeedif, closes [#2274](https://github.com/bookorbit/bookorbit/issues/2274) [#1750](https://github.com/bookorbit/bookorbit/issues/1750)


### Security

* **koreader:** rate-limit failed KOReader header sign-ins ([17aba9e](https://github.com/bookorbit/bookorbit/commit/17aba9e9974f1ac333c8707a3510077d16667b24)) by @neonsolstice, closes [#2202](https://github.com/bookorbit/bookorbit/issues/2202)


### Performance

* **books:** use trigram indexes for quick search ([240d7c1](https://github.com/bookorbit/bookorbit/commit/240d7c1f95ab14018ae0c3876493bd8c08825f0c)) by @neonsolstice, closes [#2393](https://github.com/bookorbit/bookorbit/issues/2393)
* **library:** pause watchers during book moves instead of restarting them ([4911c65](https://github.com/bookorbit/bookorbit/commit/4911c65c9ec31d96035f49dfb9e6368ff4766181)) by @neonsolstice, closes [#2348](https://github.com/bookorbit/bookorbit/issues/2348)
* **scanner:** cut per-book work in full library scans ([1d52fb6](https://github.com/bookorbit/bookorbit/commit/1d52fb655a09f6832cf9aa873b81cabda10255db)) by @neonsolstice, closes [#2349](https://github.com/bookorbit/bookorbit/issues/2349)
* **server:** fetch accessible library IDs directly ([55144d1](https://github.com/bookorbit/bookorbit/commit/55144d1d756e4850b117782f1ecc80f7361bcf25)) by @neonsolstice, closes [#2347](https://github.com/bookorbit/bookorbit/issues/2347)

---

**Docker**

```bash
docker pull ghcr.io/bookorbit/bookorbit:3.11.0
```

Multi-arch: `linux/amd64` and `linux/arm64`.
