## Fixed

- Testing the AI connection no longer fails with "LLM returned empty content" for reasoning models, such as DeepSeek Flash and many free OpenRouter models. The test now sends a single request and explains rate limits.
- Bookmark enrichment gives reasoning models room to answer, and DeepSeek is asked not to think before categorising.
- The Add dialog accepts a list pasted from Safari's **Copy Links**, skipping the tab titles.

If bookmarks failed to categorise, use **Reprocess failed** in **Settings** after upgrading.

See [CHANGELOG.md](https://github.com/goniszewski/grimoire/blob/v1.6.1/CHANGELOG.md) for the full list.
