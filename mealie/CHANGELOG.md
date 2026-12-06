# 🍴🍴🍴🍴🍴🍴

## 🎉 Highlights

- The homepage filters have been redesigned. You can now select more filters than before, as well as more advanced filters using the query filter builder:
<img width="991" height="210" alt="image" src="https://github.com/user-attachments/assets/1c498941-f9f6-4fad-aa83-040ca306bffb" />

- The favorites page has been replaced by a favorites filter on the homepage; your old links still work, but they will redirect you to the homepage
- You can now enable enriching non-AI-imported recipes with AI
- When importing with AI, you can now import from a variety of different document formats (PDF, Word, and more!)
- You can now copy/paste an image onto a recipe to replace the primary image, or as a source while importing a recipe via AI
- Meal plan entries now remember their order when re-arranged
- When you open or close the sidebar, your device will remember its previous state between sessions

## ✨ New features

- feat: enable logging out of Mealie to log out of OIDC provider @jimcullenaus (#8907)
- feat: Enrich non-AI imports with AI @michael-genson (#9168)
- feat: persist drag-and-drop meal ordering @LauraKotalczyk (#8749)
- feat: associated recipes in organizer edit dialogs @bferd (#8652)
- feat: import recipes from PDF, Word, ODT, and text documents @bferd (#8536)
- feat: keep recipe filters after the browser closes @fabian1512 (#9189)
- feat: add deciliter unit to seed data @janlupseg-ctrl (#8835)
- feat: redesign recipe explorer filters @michael-genson (#9290)
- feat: implement new filtering on recipe finder and on meal plan editor @michael-genson (#9327)
- feat: migrate favorites page to favorites filter @michael-genson (#9329)
- feat: remove auto search @michael-genson (#9331)
- feat: paste images from the clipboard @MrKevHunter (#9215)
- feat: remember sidebar state and support URL overrides @torbenvanassche (#8886)

## 🐛 Bug fixes

- fix: use the correct i18n key for an empty group name @savor160 (#9163)
- fix: count extra amount confidence in the NLP note confidence @Yi-111-a (#9208)
- fix: set warn loglevel for fontTools @p0lycarpio (#9232)
- fix: clarify the server side base URL success text @Yi-111-a (#9231)
- fix: send the openai parser value from the admin debug parser page @Yi-111-a (#9238)
- fix: keep search filter menu open when the iOS keyboard opens @arthurfourteaupro (#9230)
- fix: ignore stale recipe search results @ZanLexisz (#8999)
- fix: remove dependency on translation value for test @michael-genson (#9264)
- fix: await signup link before sending invitation email @Yi-111-a (#8852)
- fix: edit cookbooks in a dialog like when creating them @Syogo-Suganoya (#8950)
- fix: keep aspect ratio of HelloFresh images imported from URL @Syogo-Suganoya (#8949)
- fix: give the recipes of a deleted user to another user in their group @Juice-de-Orange (#9249)
- fix: retain tools from JSON-LD recipe imports @pcbeingused33 (#9158)
- fix: start reverse proxy sign-in when login is reached from a public page @bferd (#8800)
- fix: find the URL in shared text that also holds a title @Eliot5566 (#9244)
- fix: allow changing recipe owner from recipe update payloads @apollo1220 (#9054)
- fix: add accessible names to ingredient and shopping list checkboxes @Deepanjal-s (#9164)
- fix: name reverse proxy authentication in the site settings check @Eliot5566 (#9223)
- fix: load foods and tools in the recipe finder on direct page load @michael-genson (#9291)

## 🧰 Maintenance

<details>
<summary>16 changes</summary>

- chore(l10n): New Crowdin updates @hay-kot (#9148)
- chore(l10n): Crowdin locale sync @[mealie-actions[bot]](https://github.com/apps/mealie-actions) (#9154)
- chore(l10n): New Crowdin updates @hay-kot (#9156)
- chore(l10n): New Crowdin updates @hay-kot (#9165)
- chore(l10n): New Crowdin updates @hay-kot (#9174)
- chore(l10n): Crowdin locale sync @[mealie-actions[bot]](https://github.com/apps/mealie-actions) (#9236)
- chore(l10n): New Crowdin updates @hay-kot (#9182)
- chore(l10n): New Crowdin updates @hay-kot (#9277)
- chore(l10n): New Crowdin updates @hay-kot (#9280)
- chore(l10n): New Crowdin updates @hay-kot (#9283)
- chore(l10n): New Crowdin updates @hay-kot (#9286)
- chore(l10n): Crowdin locale sync @[mealie-actions[bot]](https://github.com/apps/mealie-actions) (#9297)
- chore(l10n): New Crowdin updates @hay-kot (#9298)
- chore(l10n): New Crowdin updates @hay-kot (#9316)
- chore(l10n): New Crowdin updates @hay-kot (#9332)
- chore(l10n): New Crowdin updates @hay-kot (#9336)
</details>

## 📚 Documentation

- docs: document recipe media access as intended behavior @hay-kot (#9146)
- docs: remove the "Disable Ingredient Amounts" step from the FAQ @Ololadestephen (#9212)
- docs: clarify hover/tooltip usage in contribution guidelines @michael-genson (#9328)

## ⬆️ Dependency updates

<details>
<summary>91 changes</summary>

- fix(deps): pin curl-cffi as a direct dependency @hay-kot (#9145)
- fix(deps): update dependency apprise to v2.2.0 @[renovate[bot]](https://github.com/apps/renovate) (#9147)
- chore(deps): update mise to v2026.11.5 @[renovate[bot]](https://github.com/apps/renovate) (#9149)
- fix(deps): update dependency openai to v3.48.0 @[renovate[bot]](https://github.com/apps/renovate) (#9152)
- fix(deps): update dependency ingredient-parser-nlp to v2.10.0 @[renovate[bot]](https://github.com/apps/renovate) (#9151)
- chore(deps): update dependency pnpm to v12.19.0 @[renovate[bot]](https://github.com/apps/renovate) (#9155)
- fix(deps): update dependency openai to v3.49.0 @[renovate[bot]](https://github.com/apps/renovate) (#9157)
- chore(deps): update peter-evans/create-pull-request digest to 3ffccac @[renovate[bot]](https://github.com/apps/renovate) (#9160)
- chore(deps): update mise to v2026.11.6 @[renovate[bot]](https://github.com/apps/renovate) (#9161)
- chore(deps): update jdxcode/mise docker tag to v2026.11.6 @[renovate[bot]](https://github.com/apps/renovate) (#9166)
- fix(deps): update dependency fastapi to v0.162.3 @[renovate[bot]](https://github.com/apps/renovate) (#9167)
- fix(deps): update dependency fastapi to v0.162.4 @[renovate[bot]](https://github.com/apps/renovate) (#9170)
- chore(deps): update dependency zensical to v0.1.1 @[renovate[bot]](https://github.com/apps/renovate) (#9169)
- chore(deps): lock file maintenance @[renovate[bot]](https://github.com/apps/renovate) (#9172)
- chore(deps): update dependency pipx:semgrep to v1.185.0 @[renovate[bot]](https://github.com/apps/renovate) (#9171)
- chore(deps): update dependency types-pyyaml to v6.0.12.20261111 @[renovate[bot]](https://github.com/apps/renovate) (#9180)
- chore(deps): update mise to v2026.11.7 @[renovate[bot]](https://github.com/apps/renovate) (#9186)
- chore(deps): update node.js to e18c3cc @[renovate[bot]](https://github.com/apps/renovate) (#9185)
- chore(deps): update dependency pnpm to v12.20.0 @[renovate[bot]](https://github.com/apps/renovate) (#9188)
- fix(deps): update dependency fastapi to v0.162.5 @[renovate[bot]](https://github.com/apps/renovate) (#9187)
- chore(deps): update dependency ruff to v0.17.5 @[renovate[bot]](https://github.com/apps/renovate) (#9193)
- chore(deps): update dependency coverage to v7.17.3 @[renovate[bot]](https://github.com/apps/renovate) (#9192)
- chore(deps): update dependency uv to v0.13.8 @[renovate[bot]](https://github.com/apps/renovate) (#9194)
- chore(deps): update dependency pytest-asyncio to v1.5.0 @[renovate[bot]](https://github.com/apps/renovate) (#9195)
- fix(deps): update dependency openai to v3.50.0 @[renovate[bot]](https://github.com/apps/renovate) (#9197)
- chore(deps): update mise to v2026.11.8 @[renovate[bot]](https://github.com/apps/renovate) (#9199)
- fix(deps): update dependency pydantic-settings to v2.16.3 @[renovate[bot]](https://github.com/apps/renovate) (#9202)
- fix(deps): update dependency openai to v3.51.0 @[renovate[bot]](https://github.com/apps/renovate) (#9204)
- chore(deps): update release-drafter/release-drafter digest to d1a19e6 @[renovate[bot]](https://github.com/apps/renovate) (#9209)
- fix(deps): update dependency fastapi to v0.163.0 @[renovate[bot]](https://github.com/apps/renovate) (#9201)
- chore(deps): update dependency pylint to v4.1.4 @[renovate[bot]](https://github.com/apps/renovate) (#9210)
- fix(deps): update dependency authlib to v1.9.6 @[renovate[bot]](https://github.com/apps/renovate) (#9211)
- fix(deps): update dependency fastapi to v0.163.1 @[renovate[bot]](https://github.com/apps/renovate) (#9214)
- chore(deps): update dependency pnpm to v12.21.0 @[renovate[bot]](https://github.com/apps/renovate) (#9203)
- fix(deps): update dependency recipe-scrapers to v15.14.0 @[renovate[bot]](https://github.com/apps/renovate) (#9216)
- chore(deps): update dependency types-python-dateutil to v2.9.0.20261116 @[renovate[bot]](https://github.com/apps/renovate) (#9220)
- chore(deps): update dependency httpx2 to v2.16.1 @[renovate[bot]](https://github.com/apps/renovate) (#9219)
- chore(deps): update dependency types-pyyaml to v6.0.12.20261113 @[renovate[bot]](https://github.com/apps/renovate) (#9198)
- chore(deps): update mise to v2026.11.9 @[renovate[bot]](https://github.com/apps/renovate) (#9227)
- chore(deps): update dependency httpx2 to v2.16.2 @[renovate[bot]](https://github.com/apps/renovate) (#9226)
- fix(deps): update dependency authlib to v1.9.8 @[renovate[bot]](https://github.com/apps/renovate) (#9228)
- fix(deps): update dependency python-multipart to v0.0.34 @[renovate[bot]](https://github.com/apps/renovate) (#9229)
- fix(deps): update dependency sqlalchemy to v2.1.9 @[renovate[bot]](https://github.com/apps/renovate) (#9234)
- fix(deps): update dependency python-slugify to v9.2.0 @[renovate[bot]](https://github.com/apps/renovate) (#9235)
- fix(deps): update dependency openai to v3.52.0 @[renovate[bot]](https://github.com/apps/renovate) (#9237)
- chore(deps): update dependency uv to v0.13.9 @[renovate[bot]](https://github.com/apps/renovate) (#9239)
- chore(deps): update dependency zensical to v0.1.2 @[renovate[bot]](https://github.com/apps/renovate) (#9242)
- fix(deps): update dependency fastapi to v0.163.2 @[renovate[bot]](https://github.com/apps/renovate) (#9243)
- chore(deps): update dependency pipx:semgrep to v1.186.0 @[renovate[bot]](https://github.com/apps/renovate) (#9246)
- fix(deps): update dependency authlib to v1.9.9 @[renovate[bot]](https://github.com/apps/renovate) (#9245)
- fix(deps): update dependency openai to v3.54.0 @[renovate[bot]](https://github.com/apps/renovate) (#9247)
- fix(deps): update dependency openai to v3.55.0 @[renovate[bot]](https://github.com/apps/renovate) (#9248)
- chore(deps): update mise to v2026.11.10 @[renovate[bot]](https://github.com/apps/renovate) (#9251)
- chore(deps): update actions/create-github-app-token digest to f418cff @[renovate[bot]](https://github.com/apps/renovate) (#9250)
- chore(deps): update dependency pnpm to v12.22.0 @[renovate[bot]](https://github.com/apps/renovate) (#9253)
- fix(deps): update dependency openai to v3.55.1 @[renovate[bot]](https://github.com/apps/renovate) (#9252)
- fix(deps): update dependency fastapi to v0.165.0 @[renovate[bot]](https://github.com/apps/renovate) (#9255)
- chore(deps): update dependency ruff to v0.17.6 @[renovate[bot]](https://github.com/apps/renovate) (#9256)
- fix(deps): update dependency pydantic to v2.14.4 @[renovate[bot]](https://github.com/apps/renovate) (#9257)
- fix(deps): update dependency openai to v3.57.0 @[renovate[bot]](https://github.com/apps/renovate) (#9258)
- chore(deps): update mise to v2026.11.11 @[renovate[bot]](https://github.com/apps/renovate) (#9262)
- fix(deps): update dependency apprise to v2.3.0 @[renovate[bot]](https://github.com/apps/renovate) (#9263)
- fix(deps): update dependency authlib to v1.9.10 @[renovate[bot]](https://github.com/apps/renovate) (#9261)
- chore(deps): update dependency coverage to v7.17.4 @[renovate[bot]](https://github.com/apps/renovate) (#9265)
- chore(deps): update dependency zensical to v0.1.3 @[renovate[bot]](https://github.com/apps/renovate) (#9260)
- fix(deps): update dependency pyyaml to v6.0.4 @[renovate[bot]](https://github.com/apps/renovate) (#9267)
- chore(deps): update jdx/mise-action digest to 924e7c5 @[renovate[bot]](https://github.com/apps/renovate) (#9275)
- chore(deps): update mise to v2026.11.12 @[renovate[bot]](https://github.com/apps/renovate) (#9276)
- chore(deps): update dependency types-python-dateutil to v2.9.0.20261122 @[renovate[bot]](https://github.com/apps/renovate) (#9278)
- chore(deps): update dependency pnpm to v12.23.0 @[renovate[bot]](https://github.com/apps/renovate) (#9281)
- chore(deps): update dependency coverage to v7.17.5 @[renovate[bot]](https://github.com/apps/renovate) (#9285)
- fix(deps): update dependency striprtf to v0.0.35 @[renovate[bot]](https://github.com/apps/renovate) (#9287)
- fix(deps): update dependency pypdf to v6.21.4 [security] @[renovate[bot]](https://github.com/apps/renovate) (#9288)
- fix(deps): update dependency pypdf to v7 @[renovate[bot]](https://github.com/apps/renovate) (#9289)
- fix(deps): update dependency openai to v3.58.0 @[renovate[bot]](https://github.com/apps/renovate) (#9292)
- chore(deps): update dependency types-pyyaml to v6.0.12.20261122 @[renovate[bot]](https://github.com/apps/renovate) (#9279)
- chore(deps): update mise to v2026.11.13 @[renovate[bot]](https://github.com/apps/renovate) (#9295)
- fix(deps): update dependency yt-dlp to v2026.11.23 @[renovate[bot]](https://github.com/apps/renovate) (#9296)
- chore(deps): update mise to v2026.11.14 @[renovate[bot]](https://github.com/apps/renovate) (#9303)
- chore(deps): update github-actions @[renovate[bot]](https://github.com/apps/renovate) (#9305)
- chore(deps): update node.js to f8e5d4b @[renovate[bot]](https://github.com/apps/renovate) (#9307)
- fix(deps): update dependency openai to v3.59.0 @[renovate[bot]](https://github.com/apps/renovate) (#9308)
- chore(deps): update dependency uv to v0.13.10 @[renovate[bot]](https://github.com/apps/renovate) (#9309)
- chore(deps): update dependency pipx:semgrep to v1.187.0 @[renovate[bot]](https://github.com/apps/renovate) (#9310)
- fix(deps): update dependency pillow-heif to v1.9.0 @[renovate[bot]](https://github.com/apps/renovate) (#9311)
- fix(deps): update dependency openai to v3.60.0 @[renovate[bot]](https://github.com/apps/renovate) (#9320)
- chore(deps): update dependency pnpm to v12.24.0 @[renovate[bot]](https://github.com/apps/renovate) (#9323)
- fix(deps): update dependency httpx to v0.29.0 @[renovate[bot]](https://github.com/apps/renovate) (#9325)
- fix(deps): update dependency pypdf to v7.2.0 @[renovate[bot]](https://github.com/apps/renovate) (#9326)
- fix(deps): update dependency httpx-curl-cffi to v0.1.6 @michael-genson (#9330)
- fix(deps): update dependency lxml to v6.2.0 @[renovate[bot]](https://github.com/apps/renovate) (#9337)
</details>

## 🙏 New Contributors

!!! Need to source this from GitHub's auto generated release notes !!!

# 🍴🍴🍴🍴🍴🍴
