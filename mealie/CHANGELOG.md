# 🍴🍴🍴🍴🍴🍴

⚠️⚠️⚠️ IMPORTANT SECURITY UPDATE ⚠️⚠️⚠️

Recently [several critical vulnerabilities have been published in `orjson`](https://blog.trailofbits.com/2026/12/10/unpatched-critical-vulnerabilities-in-orjson). This PR replaces `orjson` with `meteorjson`, which is a fork of `orjson` with the vulnerabilities patched (thanks @giampierobono for the PR).

We recommend you update to this version of Mealie as soon as you can to resolve these security vulnerabilities.

In addition to the security update, this version comes with a few new features and a ton of other bug fixes, so grab it while it's hot!

## ✨ New features

- feat: use On Hand foods in the Recipe Finder when you select no food or tool @savor160 (#8952)
- feat: add slice, stalk, sheet, and drop to seeded units @111chap (#8991)
- feat: manually edit or clear last made date @michael-genson (#9403)

## 🐛 Bug fixes

- fix: skip TikTok post audio track in video transcription @Tanmai1808 (#9121)
- fix: apply newly-added aliases to later ingredients in the parser dialog @wrobelda (#9024)
- fix: ignore outdated responses in the recipe finder @Syogo-Suganoya (#9350)
- fix: keep recipe images when importing a migration twice @Syogo-Suganoya (#9349)
- fix: ignore outdated responses in the recipe list @michael-genson (#9352)
- fix: keep a stable order for tied rows across pages @Syogo-Suganoya (#9368)
- fix: convert recipe quantities when shopping list items merge units @SahilArate (#9371)
- fix: keep recipe references when an item update omits them @SahilArate (#9370)
- fix: sort cookbooks by position on the editor @frecklehead (#9398)
- fix: don't create "I made this" from meal plan if a manual entry exists @michael-genson (#9402)
- fix: invalid iCal file (empty line at end of file) @subNiels (#9125)
- fix(deps): replace orjson with meteorjson to fix orjson 3.13.0 advisories @giampierobono (#9439)

## 🧰 Maintenance

<details>
<summary>10 changes</summary>

- chore(l10n): New Crowdin updates @hay-kot (#9341)
- chore(l10n): New Crowdin updates @hay-kot (#9347)
- chore(l10n): New Crowdin updates @hay-kot (#9357)
- chore(l10n): New Crowdin updates @hay-kot (#9364)
- chore(l10n): New Crowdin updates @hay-kot (#9375)
- chore(l10n): Crowdin locale sync @[mealie-actions[bot]](https://github.com/apps/mealie-actions) (#9377)
- chore(l10n): New Crowdin updates @hay-kot (#9384)
- chore(l10n): New Crowdin updates @hay-kot (#9417)
- chore(l10n): New Crowdin updates @hay-kot (#9419)
- chore(l10n): New Crowdin updates @hay-kot (#9445)
</details>

## 📚 Documentation

- docs: update ingredient parser guide for the NLP parser @Teaz7 (#9272)

## ⬆️ Dependency updates

<details>
<summary>48 changes</summary>

- chore(deps): update dependency zensical to v0.1.4 @[renovate[bot]](https://github.com/apps/renovate) (#9338)
- fix(deps): update dependency httpx-curl-cffi to v0.1.7 @[renovate[bot]](https://github.com/apps/renovate) (#9340)
- chore(deps): update dependency lxml-html-clean to v0.4.7 [security] @[renovate[bot]](https://github.com/apps/renovate) (#9342)
- fix(deps): update dependency uvicorn to v0.55.0 @[renovate[bot]](https://github.com/apps/renovate) (#9346)
- chore(deps): update mise to v2026.11.15 @[renovate[bot]](https://github.com/apps/renovate) (#9354)
- fix(deps): update dependency lxml to v6.2.1 @[renovate[bot]](https://github.com/apps/renovate) (#9355)
- chore(deps): update dependency dompurify to v3.5.0 [security] @[renovate[bot]](https://github.com/apps/renovate) (#9358)
- chore(deps): update dependency pylint to v4.1.5 @[renovate[bot]](https://github.com/apps/renovate) (#9359)
- chore(deps): update dependency filelock to v4.3.0 [security] @[renovate[bot]](https://github.com/apps/renovate) (#9360)
- chore(deps): update dependency vue-i18n to v11.4.22 [security] @[renovate[bot]](https://github.com/apps/renovate) (#9361)
- chore(deps): update dependency coverage to v7.18.0 @[renovate[bot]](https://github.com/apps/renovate) (#9362)
- chore(deps): update dependency pnpm to v12.25.1 @[renovate[bot]](https://github.com/apps/renovate) (#9363)
- chore(deps): update mise to v2026.11.16 @[renovate[bot]](https://github.com/apps/renovate) (#9369)
- chore(deps): update dependency httpx2 to v2.17.0 @[renovate[bot]](https://github.com/apps/renovate) (#9372)
- fix(deps): update dependency openai to v3.61.0 @[renovate[bot]](https://github.com/apps/renovate) (#9376)
- chore(deps): update mise to v2026.12.0 @[renovate[bot]](https://github.com/apps/renovate) (#9378)
- chore(deps): update dependency uv to v0.13.11 @[renovate[bot]](https://github.com/apps/renovate) (#9383)
- chore(deps): update jdx/mise-action digest to 7e2b3c3 @[renovate[bot]](https://github.com/apps/renovate) (#9382)
- chore(deps): update dependency uv to v0.13.12 @[renovate[bot]](https://github.com/apps/renovate) (#9385)
- fix(deps): update dependency rapidfuzz to v3.14.7 @[renovate[bot]](https://github.com/apps/renovate) (#9386)
- chore(deps): update dependency pnpm to v12.26.0 @[renovate[bot]](https://github.com/apps/renovate) (#9388)
- fix(deps): update dependency bcrypt to v5.1.0 @[renovate[bot]](https://github.com/apps/renovate) (#9389)
- fix(deps): update dependency openai to v3.62.2 @[renovate[bot]](https://github.com/apps/renovate) (#9391)
- chore(deps): update mise to v2026.12.1 @[renovate[bot]](https://github.com/apps/renovate) (#9394)
- fix(deps): update dependency authlib to v1.9.11 @[renovate[bot]](https://github.com/apps/renovate) (#9396)
- chore(deps): update dependency zensical to v0.1.5 @[renovate[bot]](https://github.com/apps/renovate) (#9401)
- chore(deps): update dependency pipx:semgrep to v1.188.0 @[renovate[bot]](https://github.com/apps/renovate) (#9406)
- fix(deps): update dependency pydantic-settings to v2.16.4 @[renovate[bot]](https://github.com/apps/renovate) (#9408)
- chore(deps): update mise to v2026.12.2 @[renovate[bot]](https://github.com/apps/renovate) (#9407)
- fix(deps): update dependency openai to v3.63.0 @[renovate[bot]](https://github.com/apps/renovate) (#9409)
- chore(deps): update dependency httpx2 to v2.17.1 @[renovate[bot]](https://github.com/apps/renovate) (#9412)
- fix(deps): update dependency fastapi to v0.165.1 @[renovate[bot]](https://github.com/apps/renovate) (#9413)
- chore(deps): update dependency httpx2 to v2.18.0 @[renovate[bot]](https://github.com/apps/renovate) (#9421)
- chore(deps): update mise to v2026.12.3 @[renovate[bot]](https://github.com/apps/renovate) (#9420)
- chore(deps): update dependency pnpm to v12.27.0 @[renovate[bot]](https://github.com/apps/renovate) (#9422)
- chore(deps): update dependency uv to v0.13.13 @[renovate[bot]](https://github.com/apps/renovate) (#9423)
- chore(deps): update dependency uv to v0.13.13 @[renovate[bot]](https://github.com/apps/renovate) (#9424)
- fix(deps): update dependency sqlalchemy to v2.1.10 @[renovate[bot]](https://github.com/apps/renovate) (#9430)
- fix(deps): update dependency openai to v3.65.0 @[renovate[bot]](https://github.com/apps/renovate) (#9433)
- fix(deps): update dependency fastapi to v0.165.2 @[renovate[bot]](https://github.com/apps/renovate) (#9437)
- fix(deps): update dependency yt-dlp to v2026.12.6 @[renovate[bot]](https://github.com/apps/renovate) (#9438)
- chore(deps): update dependency types-pyyaml to v6.0.12.20261206 @[renovate[bot]](https://github.com/apps/renovate) (#9440)
- chore(deps): update mise to v2026.12.4 @[renovate[bot]](https://github.com/apps/renovate) (#9441)
- fix(deps): update dependency pypdf to v7.3.0 @[renovate[bot]](https://github.com/apps/renovate) (#9447)
- chore(deps): update mise to v2026.12.5 @[renovate[bot]](https://github.com/apps/renovate) (#9452)
- chore(deps): update dependency httpx2 to v2.18.1 @[renovate[bot]](https://github.com/apps/renovate) (#9451)
- fix(deps): update dependency uvicorn to v0.56.0 @[renovate[bot]](https://github.com/apps/renovate) (#9455)
- fix(deps): update dependency python-slugify to v9.2.1 @[renovate[bot]](https://github.com/apps/renovate) (#9454)
</details>

## 🙏 New Contributors

!!! Need to source this from GitHub's auto generated release notes !!!

# 🍴🍴🍴🍴🍴🍴
