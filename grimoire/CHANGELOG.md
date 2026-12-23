## Security

- The bookmarklet no longer carries an integration token, because a page saved with an older bookmarklet could read it. **After upgrading, delete old bookmarklets, revoke their tokens, and copy the new one from Settings → Browser Integration.** The capture window now waits for you to click **Save**.
- Web pages can no longer trigger calls to your embedding provider through semantic or hybrid search.

## Changed

- A browser request for `GET /search` in semantic or hybrid mode now needs the `X-LittleImp-Frontend` header, which the app sends. Scripts and other non-browser clients are unaffected.

## Dependencies

- Updated `hono` and `postcss-selector-parser` for two published advisories.

See [CHANGELOG.md](https://github.com/goniszewski/grimoire/blob/v1.6.2/CHANGELOG.md) for details.

Archives are signed with key `DB04AD8F2F2CB7753F0DFA3FED72EFB58D928945`.
