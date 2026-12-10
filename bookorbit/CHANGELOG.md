## Highlights

- **Join the BookOrbit community on Reddit**: r/BookOrbit is now open. Ask for help, show a setup or a library, and trade ideas with other BookOrbit users. Join at https://www.reddit.com/r/BookOrbit/ <!-- icon: MessagesSquare -->

<hr>

- **Share story guides across copies and servers**: Reuse a guide across matching copies, even in different formats. Export and import `.storyguide` files across servers, one at a time or in batches. Importing uses no AI, and guides wait for missing books. Connect GitHub to publish from the book page. Download and share public guides on https://guides.bookorbit.app <!-- icon: BookCopy -->

<img width="600" alt="Browse recently published story guides on Guide Hub" src="https://github.com/user-attachments/assets/0ac3c002-2616-4c37-ab15-20ce86f51966" />
<img width="370" alt="The story guide shows that it came from another file of the same book" src="https://github.com/user-attachments/assets/b8f6121f-8705-42e0-b327-e8cf766f0cba" />
<img width="500" alt="Export a story guide for another server" src="https://github.com/user-attachments/assets/caaf320e-8d0f-485f-8f13-11572136db35" />

<hr>

- **Queue story guides and read-alouds from the library**: Use Create for one book or select several and queue them together. Jobs shows which books were queued or skipped. Guide builds respect the AI budget and can pause when a provider quota runs out, then resume when it resets. Jobs can show the reset time, and AI managers can inspect provider errors. <!-- icon: ListPlus -->

<img width="400" alt="Choose language and highlighting for a read-aloud batch" src="https://github.com/user-attachments/assets/b3ec4312-2650-48b9-b36e-aa94d242c1ba" />

<hr>

- **Bring highlights and notes into BookOrbit**: Import a CSV or JSON file and review which books it matches before saving. BookOrbit looks for each quote in the text so it can appear in the reader. Quotes that need a closer look stay in Needs review, and importing the same file again skips duplicates. <!-- icon: Highlighter -->

<img width="600" alt="Choose a CSV or JSON file to import highlights" src="https://github.com/user-attachments/assets/a1328b3f-1644-4ca1-9ecd-b2137d96e44b" />
<img width="600" alt="Review book matches and highlights that are already present" src="https://github.com/user-attachments/assets/1531117a-6cce-45c6-8981-83a41988eeb1" />

<hr>

- **See more before picking a release**: Compare cover art, audiobook narrators, series positions and edition details where sources provide them. Filter by narrator or series, hide abridged or dramatized editions and open full-size covers where available. <!-- icon: ListFilter -->

<img width="600" alt="Compare audiobook releases by cover, narrator and edition" src="https://github.com/user-attachments/assets/5722be38-af67-49e5-9fa4-1342d431387b" />

<hr>

- **Start counting achievements from a chosen day**: Reset reading achievements and choose the date BookOrbit starts counting from. This makes it possible to exclude older imported reading activity while picking up newer reads. Library achievements are recalculated immediately. <!-- icon: Trophy -->

<img width="400" alt="Choose the first day that counts for reading achievements" src="https://github.com/user-attachments/assets/5535c656-e5f3-49a7-9911-d3697549b3f3" />

<hr>

- **Volume numbers in comic and chapter filenames**: Add `{volume}` to a library naming pattern to keep issues or chapters in the right volume when their numbering starts over. Unnumbered specials sort after the numbered books in a series. <!-- icon: FolderTree -->

<img width="600" alt="The volume token places a comic issue inside its volume folder" src="https://github.com/user-attachments/assets/4033179e-4f81-49d9-b942-c40f527cd9ee" />

<hr>

### Features

* **achievements:** let readers reset achievements from a chosen day ([6b80803](https://github.com/bookorbit/bookorbit/commit/6b80803d9e63a51c74582027865baae6afc232ed)) by @neonsolstice, closes [#1841](https://github.com/bookorbit/bookorbit/issues/1841)
* **ai:** wait for a used-up AI quota to reset instead of failing ([42f8508](https://github.com/bookorbit/bookorbit/commit/42f85086f8218fe0c60f613638872488a0f7fad3)) by @neonsolstice
* **annotations:** import highlights and notes from a file ([7c8c8bf](https://github.com/bookorbit/bookorbit/commit/7c8c8bf7aab06109f26478287927d1c3e4cbf5f8)) by @neonsolstice, closes [#955](https://github.com/bookorbit/bookorbit/issues/955)
* **book-requests:** check and install a single plugin update from its row ([001f6dc](https://github.com/bookorbit/bookorbit/commit/001f6dcc83b6fb5602713537b94aa4f03a178bbb)) by @neonsolstice
* **book-requests:** show audiobook narrators in the release picker ([ea4e4e0](https://github.com/bookorbit/bookorbit/commit/ea4e4e0ffa78dd695e202dd36c982e1a82c035a3)) by @neonsolstice
* **book-requests:** show release covers, series, editions and source accounts ([6ad6f99](https://github.com/bookorbit/bookorbit/commit/6ad6f9922f5616d54b210f8d0ef2525fe54d6d67)) by @neonsolstice
* **books:** add story guide and read-aloud to grouped book menus ([083e917](https://github.com/bookorbit/bookorbit/commit/083e9179dc5a115c5d30b881f873c1f2b8ffe05c)) by @neonsolstice
* **books:** make personal reviews readable in details and history ([016c28c](https://github.com/bookorbit/bookorbit/commit/016c28cfce59aafd0eea652f8235338b8e9e791c)) by @neonsolstice, closes [#2408](https://github.com/bookorbit/bookorbit/issues/2408)
* **books:** publish story guides from the book page ([fca1cf3](https://github.com/bookorbit/bookorbit/commit/fca1cf3c66b3a6d6d3248beea2c3d241e8bd2287)) by @neonsolstice
* **books:** queue read-alouds and story guides from the grid ([fe5c630](https://github.com/bookorbit/bookorbit/commit/fe5c63097936093d7adfb20f39e5163a31c58619)) by @neonsolstice
* **books:** share guides between copies, servers and files ([709cd0a](https://github.com/bookorbit/bookorbit/commit/709cd0a3fa0484bd45b88108886e7c7a722e3945)) by @neonsolstice
* **docker:** let the read-aloud worker run on an AMD or Intel GPU ([432fb10](https://github.com/bookorbit/bookorbit/commit/432fb10ed00e4ad2ae6f345f7a82a3b24eb3eb12)) by @neonsolstice, closes [#2386](https://github.com/bookorbit/bookorbit/issues/2386)
* **koreader:** add German translation ([#2440](https://github.com/bookorbit/bookorbit/issues/2440)) ([99dcf5b](https://github.com/bookorbit/bookorbit/commit/99dcf5bab6910e62f97156ae5ee90a4e389a9b3f)) by @MobiusOne1
* **koreader:** add Italian translation ([#2459](https://github.com/bookorbit/bookorbit/issues/2459)) ([b782c70](https://github.com/bookorbit/bookorbit/commit/b782c700eef592cac3204bd441d652fbdc277c03)) by @Topolynx
* **library:** add a volume token to file naming ([47b69a9](https://github.com/bookorbit/bookorbit/commit/47b69a99f1a46709d665941c5ed0fe8b18a6aa48)) by @neonsolstice, closes [#1063](https://github.com/bookorbit/bookorbit/issues/1063)
* **library:** count linked editions as one book in totals ([2a9e736](https://github.com/bookorbit/bookorbit/commit/2a9e736b3b0208bb852564e6c03f033dceee33a6)) by @neonsolstice, closes [#2436](https://github.com/bookorbit/bookorbit/issues/2436)
* **server:** retry throttled 4xx AI replies and show provider errors ([d76495c](https://github.com/bookorbit/bookorbit/commit/d76495c9054321edd8ecf1deaed6e5d8e3e67e21)) by @neonsolstice, closes [#2418](https://github.com/bookorbit/bookorbit/issues/2418)


### Bug Fixes

* **books:** calm the grid cover card and drop redundant tooltips ([7f9fda5](https://github.com/bookorbit/bookorbit/commit/7f9fda54f34ae3bacad5670dad10c0774730b49f)) by @neonsolstice
* **books:** keep chapter editor notifications above save controls ([e3e65bc](https://github.com/bookorbit/bookorbit/commit/e3e65bc5d526690f5b24648816aa90694d2dcb44)) by @neonsolstice, closes [#2419](https://github.com/bookorbit/bookorbit/issues/2419)
* **books:** preserve half-star ratings in hardcover sync ([a2326b8](https://github.com/bookorbit/bookorbit/commit/a2326b8440719f6f4cf31b1c734948790f7adb5a)) by @neonsolstice, closes [#2451](https://github.com/bookorbit/bookorbit/issues/2451)
* **books:** preserve navigation IDs when upgrading EPUB 2 ([807cf40](https://github.com/bookorbit/bookorbit/commit/807cf407e841357af60a58897fa6dba0be8bfa33)) by @neonsolstice
* **books:** prevent chapter editor panels from overlapping ([b2f8492](https://github.com/bookorbit/bookorbit/commit/b2f8492eb2395dc4c5bb0a34e507abebf89c6ccc)) by @neonsolstice, closes [#2441](https://github.com/bookorbit/bookorbit/issues/2441)
* **books:** smooth book card hovers ([f44e009](https://github.com/bookorbit/bookorbit/commit/f44e009b5a3ce36df920edb9e812b482eb557582)) by @neonsolstice, closes [#2425](https://github.com/bookorbit/bookorbit/issues/2425)
* **books:** stop library covers flashing on load and while scrolling ([69ed75a](https://github.com/bookorbit/bookorbit/commit/69ed75aa7fd8eef6f43a44b9805277f02d07337c)) by @neonsolstice
* **books:** stop the Files header flickering at its breakpoint ([aa50523](https://github.com/bookorbit/bookorbit/commit/aa505232572c6ab2ce10e4ec1641f0144fbcf349)) by @neonsolstice, closes [#2400](https://github.com/bookorbit/bookorbit/issues/2400)
* **koreader:** bump plugin version for new translations ([4814865](https://github.com/bookorbit/bookorbit/commit/48148657b81194c82f5368d5b78a68339d5014cb)) by @neonsolstice
* **library:** name requested ebooks by pattern and skip release junk ([1d5ada3](https://github.com/bookorbit/bookorbit/commit/1d5ada3b65d6ce8fe74a8bdb1da788a9b2015f1f)) by @neonsolstice, closes [#2437](https://github.com/bookorbit/bookorbit/issues/2437)
* **library:** wait for book dock copies to finish before filing them ([44370f5](https://github.com/bookorbit/bookorbit/commit/44370f5c90663407397ba4834ab5687e0712ee30)) by @neonsolstice, closes [#2391](https://github.com/bookorbit/bookorbit/issues/2391)
* **metadata:** import Calibre-Web ratings as five stars ([6b3bacf](https://github.com/bookorbit/bookorbit/commit/6b3bacf47be782270c4c9d6cd31c0f60f6520c4d)) by @neonsolstice
* **metadata:** keep file tags that write-back never stored ([078bf6a](https://github.com/bookorbit/bookorbit/commit/078bf6a2f3a22d5f5d3cade8296d1c6fcd308dd2)) by @neonsolstice
* **metadata:** recover accented id3v1 tags in mp3 files ([8b12cab](https://github.com/bookorbit/bookorbit/commit/8b12cab9c917d1ea84656a0bedfdbee318af04bd)) by @neonsolstice, closes [#2399](https://github.com/bookorbit/bookorbit/issues/2399)
* **metadata:** write comic ratings at their full value ([2c73495](https://github.com/bookorbit/bookorbit/commit/2c7349507345c801bccb31c65b9f64f5935ee123)) by @neonsolstice
* **reader:** keep the epub selection menu in view ([21310f5](https://github.com/bookorbit/bookorbit/commit/21310f54485c809d018d1c88cf57f8537ad51a02)) by @neonsolstice, closes [#2443](https://github.com/bookorbit/bookorbit/issues/2443)
* **series:** place specials after the numbered books ([90edc80](https://github.com/bookorbit/bookorbit/commit/90edc80cd01e6897e269af3327f08b252b3771fc)) by @neonsolstice, closes [#1](https://github.com/bookorbit/bookorbit/issues/1) [#1063](https://github.com/bookorbit/bookorbit/issues/1063)
* **server:** report a lost read-aloud mount instead of a missing file ([2dbb597](https://github.com/bookorbit/bookorbit/commit/2dbb5979d1c4a87db3d6f347ef0fb63ca3751e0d)) by @neonsolstice
* **settings:** make the appearance popover scroll ([9ea549e](https://github.com/bookorbit/bookorbit/commit/9ea549e7fdb9f648322a66ab4f0c0c508044c73e)) by @neonsolstice, closes [#2431](https://github.com/bookorbit/bookorbit/issues/2431)
* **smart-scope:** keep sidebar counts current as books change ([1666c87](https://github.com/bookorbit/bookorbit/commit/1666c87edc72f5a9cf8c182d4ce6ecdc078c820e)) by @neonsolstice


### Internationalization

* **client:** sync translations from Crowdin ([#2403](https://github.com/bookorbit/bookorbit/issues/2403)) ([dc73b86](https://github.com/bookorbit/bookorbit/commit/dc73b86a845de0ae843dd986061aabffc921f0d8)) by @neonsolstice
* **client:** sync translations from Crowdin ([#2439](https://github.com/bookorbit/bookorbit/issues/2439)) ([7aefcaf](https://github.com/bookorbit/bookorbit/commit/7aefcaf8573fa9bf18d34f7200dcbfc283ce5830)) by @neonsolstice
* **client:** sync translations from Crowdin ([#2456](https://github.com/bookorbit/bookorbit/issues/2456)) ([4b5c250](https://github.com/bookorbit/bookorbit/commit/4b5c250e13299a2ebf1edb70beebef18caabc1e4)) by @neonsolstice


### Security

* **books:** require editor access for deletion ([e3c35d6](https://github.com/bookorbit/bookorbit/commit/e3c35d6ffa761d716daaa2e4b3d51171a509da33)) by @neonsolstice, closes [#2401](https://github.com/bookorbit/bookorbit/issues/2401)
* **deps:** update tar to 8 in the read-aloud worker ([75b8183](https://github.com/bookorbit/bookorbit/commit/75b818367b18553105ea9e034a8c4a38d5a0b1dc)) by @neonsolstice


### Performance

* **books:** reuse workers and keep prints when exporting guides ([9f59146](https://github.com/bookorbit/bookorbit/commit/9f59146e3820805910547dfb75456184e2ccbdfe)) by @neonsolstice

---

**Docker**

```bash
docker pull ghcr.io/bookorbit/bookorbit:3.12.0
```

Multi-arch: `linux/amd64` and `linux/arm64`.


<!-- release-metadata -->

[Full diff](https://github.com/bookorbit/bookorbit/compare/v3.11.0...v3.12.0)

