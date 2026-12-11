# 1.7.23-ha6

- Generate and persist a unique boot key and session secret for each installation.
- Add an optional boot-key override for unattended setup.
- Add first-run documentation and configuration translations.

## What's Changed

### New features

* **Math in Markdown cells**. Markdown cells show LaTeX as typeset math, inline as `$...$` or on its own line as `$$...$$`. Chemical formulas such as `$\ce{H2O}$` work too, and screen readers can read the result ([commit](https://github.com/gristlabs/grist-core/commit/bd39c5ea))

### Improvements

* UI/UX
  * Column lists in the right panel get a filter box when there are more than 10 columns. Contributed by @manuhabitela (#2572)
  * Conditional style formulas can be edited in the expanded formula editor. Contributed by @manuhabitela (#2577)
* Custom widgets
  * Widgets made with the Widget Creator can now print themselves and show `alert()` and `confirm()` dialogs ([commit](https://github.com/gristlabs/grist-core/commit/6d69271a))
  * Small custom widgets no longer scroll sideways. Contributed by @guillett (#2769)
* Suggestions
  * Accepting a suggestion applies all of its changes or none, and references to rows it adds point to the right rows (#2492)
* Accessibility
  * Keyboard focus stays in a side panel after changing something there, such as a widget's title. Contributed by @manuhabitela (#2435)
* Sharing
  * Users are sorted alphabetically in "Manage users" and in "View as" on the Access Rules page. Contributed by @Gwabix (#2607)
* Access rules
  * Leaving the Access Rules page with unsaved changes asks for confirmation. Contributed by @manuhabitela (#2557)
* Attachments
  * Duplicating a document with externally stored attachments warns that the copy won't include them, and links to how to [restore them](https://support.getgrist.com/exports/#restoring-external-attachments) ([commit](https://github.com/gristlabs/grist-core/commit/f6400061))

### Fixes

* A formula such as `SUM(Expenses.lookupRecords(Project=$id).Cost)` could report a false circular reference when the lookup found no rows ([commit](https://github.com/gristlabs/grist-core/commit/9a13dde7))
* Links in cells that end in a dash, such as `https://example.com/a?b=c-`, keep the dash. Contributed by @gretavedberg (#2619)
* Clicking the comment marker on a Reference List or Choice List cell now opens the comment (#2744)
* A link in a comment to the same document opens in place instead of in a new tab (#2754)
* A click into a dialog's field could be undone by the dialog taking focus back a moment after opening (#2748)
* The member dialogs for team sites and workspaces counted members as guests, as in "1 of 2 guests", since 1.7.19 (#2746)
* Widgets made with the Widget Creator now shrink to fit when the page layout changes ([commit](https://github.com/gristlabs/grist-core/commit/5be9b8b1))
* While viewing a suggestion, custom widgets now get the data as it would be once accepted, instead of comparison values and removed rows ([commit](https://github.com/gristlabs/grist-core/commit/83f8452f))
* Rows matched by webhook triggers were sent to everyone with the document open, including values hidden from them by access rules. They now go only to owners ([commit](https://github.com/gristlabs/grist-core/commit/7e38d4b2))
* Merging an import into an existing table now requires read access to both tables in full, so it can't reveal data hidden by access rules ([commit](https://github.com/gristlabs/grist-core/commit/228c6d92))
* Structure and access rule changes from users not allowed to make them are refused before they take effect, rather than applied and then undone. The error now reads "Blocked by full structure access rules" ([commit](https://github.com/gristlabs/grist-core/commit/492b602e))

### Full Grist edition extensions

* Table syncing
  * A table can now be a read-only copy of a table in another document, updated within about 30 seconds of changes there. "Allow syncing" in a table's menu on the Raw Data page offers it to anyone who can view the document, and each sync runs with the permissions of whoever set it up ([commit](https://github.com/gristlabs/grist-core/commit/ccf74cc3), [commit](https://github.com/gristlabs/grist-core/commit/10269bf6), [commit](https://github.com/gristlabs/grist-core/commit/944dc83d), [commit](https://github.com/gristlabs/grist-core/commit/034d0a4d), [commit](https://github.com/gristlabs/grist-core/commit/b928f90d))
* Assistant
  * The assistant panel shows each step as it happens, including the tools used and what they return ([commit](https://github.com/gristlabs/grist-core/commit/8d2cd0bf), [commit](https://github.com/gristlabs/grist-core/commit/efc52ada))
  * Replies appear word by word. This is on by default for reasoning models and gpt-5/gpt-6 chat models, and `ASSISTANT_STREAMING` turns it on or off ([commit](https://github.com/gristlabs/grist-core/commit/0efb734a))
  * The assistant asks before removing anything from a document, such as a table, column, page, or records. Each turn now costs one credit, however many requests it takes ([commit](https://github.com/gristlabs/grist-core/commit/ce40d1bf))
  * The assistant could make a reference column show a column that doesn't exist, filling it with errors. It is now told which columns exist, and tries again ([commit](https://github.com/gristlabs/grist-core/commit/f3bffacd))
* Comments
  * The VIEW link in comment notification emails opens the right page and cell again ([commit](https://github.com/gristlabs/grist-core/commit/9ac580ce))
* Grist Fleet
  * If a server stops without handing off its documents, an admin can release them from the Servers list in the Admin Panel, so they open elsewhere. Also available as `DELETE /api/admin/servers/{id}`, and recorded in the audit log ([commit](https://github.com/gristlabs/grist-core/commit/311f0c77))

## Contributions

* Grist Labs: @berhalak, @dsagal, @georgegevoian, @paulfitz, @Spoffy
* @manuhabitela: unsaved-changes warning on the Access Rules page (#2557), keyboard focus in side panels (#2435), filters for the right panel's column lists (#2572), expandable conditional style formulas (#2577)
* @guillett: no sideways scroll in small custom widgets (#2769)
* @Gwabix: alphabetical user lists (#2607)
* @gretavedberg: links ending in a dash (#2619)
* @hexaltation: translatable filter menu buttons (#2736)
* @fflorent: `importFromGrist` docs (#2755)
* @sofianebeloucif: a test fix for grid scrolling (#2757)

### Translations

* Barna Kovács
* Daniel Nylander
* Grégoire Cutzach
* Martin Harari Thuresson
* Martin Meyerhoff
* Orwa Diraneyya
* RaywanS

**Full Changelog**: https://github.com/gristlabs/grist-core/compare/v1.7.22...v1.7.23

[Join our Discord Community](https://discord.gg/MYKpYQ3fbP) if you'd like to get into development of Grist.
