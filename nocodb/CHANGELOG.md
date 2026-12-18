<img width="1865" height="1147" alt="2026.12.0 : Introducing NocoDB iOS App" src="https://github.com/user-attachments/assets/5d6c1a6b-0b7f-4c48-90c0-34d09efb82cb" />



## Security Incident

This release fixes [major security incident that happened in NocoDB Cloud](https://nocodb.com/blog/security-disclosure-december-16-2026). We highly recommend upgrading as soon as possible. 

## NocoDB on iPhone and iPad

Keep your work moving when you are away from your desk. Update a record, answer a comment, fill in a form or check a dashboard from your iPhone or iPad. An Android app is coming soon.

https://github.com/user-attachments/assets/67333d73-9cd6-4562-8b8d-3a01e1801559

[Learn more about the mobile app →](https://nocodb.com/docs/product/getting-started/mobile-app)

[Get NocoDB on the App Store →](https://apps.apple.com/app/nocodb/id6845404260)

## Workflows That Call Workflows

Build shared steps once and reuse them from any workflow. When the steps change, you fix them in one place, not in every workflow that uses them. Add a *Run workflow* step to call one workflow from another.

<img width="960" height="600" alt="A Run workflow step picks the Price a campaign workflow, passes it inputs, and gets its result back" src="https://github.com/user-attachments/assets/cd89d86f-6aad-434b-8d81-f72ecadf5e5d" />

[Learn more about the Run workflow step →](https://nocodb.com/docs/workflows/nodes/action-nodes/run-workflow)

## Reply to a Webhook

Turn a workflow into an endpoint that other tools can call and get an answer from, such as a confirmation or the data they asked for. Add a *Respond* step to send the reply.

<img width="960" height="600" alt="A signup form posts to a workflow, the workflow creates a record, and the Respond step sends 201 Created back to the form" src="https://github.com/user-attachments/assets/ce33eba2-bf41-4865-9fa7-bf64f78354ab" />

[Learn more about the Respond step →](https://nocodb.com/docs/workflows/nodes/flow-nodes/respond-to-webhook)

## Comment on a Cell

Point your team at the exact value that needs a second look, so nobody has to guess which field you mean. Cells with open comments show a marker, so you can see at a glance where the questions are.

<img width="960" height="600" alt="Comment on cell opens a thread on one Salary ask value, and the cell keeps a corner marker" src="https://github.com/user-attachments/assets/22c602ac-8834-4de4-bdb2-e862fa416c07" />

[Learn more about cell comments →](https://nocodb.com/docs/product/tables/records/expand-record#comment-on-a-cell)

## Funnel Chart

See where leads, deals or applicants drop off. The funnel chart turns the stages in a Single Select field into a funnel and shows the conversion between them.

<img width="960" height="600" alt="A deal funnel from Lead to Won fills in stage by stage, with the conversion between stages" src="https://github.com/user-attachments/assets/1872b38c-97dd-4590-8867-5428562d1c1b" />

[Learn more about the funnel chart →](https://nocodb.com/docs/product/dashboards/widgets/funnel-chart)

## Progress Bar Colors

Spot what is behind without reading the numbers. Color progress bars by value, such as red below 30% and green above 80%.

<img width="960" height="600" alt="Color rules turn Completion progress bars red below 30%, green from 80% and orange otherwise" src="https://github.com/user-attachments/assets/ab30ce1c-cc8b-4b4d-b115-02b6277af1d9" />

[Learn more about progress bar colors →](https://nocodb.com/docs/product/tables/fields/field-types/numerical/percent#progress-bar-color)

## Improvements

### Views and records

- **Filters by the hour** - Date-time filters can compare by hours and minutes, such as *within the past 30 minutes*. [Learn more](https://nocodb.com/docs/apis/filtering#comparison-sub-operators)
- **Case-insensitive filters** - *is equal (ignore case)* and *is not equal (ignore case)* match text in any case. [Learn more](https://nocodb.com/docs/apis/filtering#comparison-operators)
- **Print a record** - *Print record* in the expanded record menu prints one record. [Learn more](https://nocodb.com/docs/product/tables/records/expand-record#print-record)
- **Page numbers in prints** - Printed views can show the view name and page numbers on each page. [Learn more](https://nocodb.com/docs/product/tables/views/actions-on-view#print-view-)
- **Reorder gallery cards** - Drag gallery cards to change their order. [Learn more](https://nocodb.com/docs/product/tables/views/view-types/gallery#gallery-view-record-operations)
- **Cover images from a URL** - Gallery and Kanban cards can use a URL field as the cover image. [Learn more](https://nocodb.com/docs/product/tables/table-operations/field-operations#change-cover-field)
- **Open links from cards** - Clicking a URL, email or phone value on a Kanban or Gallery card opens the link instead of the record. [Learn more](https://nocodb.com/docs/product/tables/views/view-types/kanban#edit-an-existing-record-on-the-kanban)
- **Search grouped views** - Search all fields works in grouped Grid and Gallery views. [Learn more](https://nocodb.com/docs/product/tables/table-operations/search#search-all-fields)
- **Search abbreviated numbers** - Searching `1.2M` finds the records that show that value. [Learn more](https://nocodb.com/docs/product/tables/fields/field-types/numerical/number#large-number-abbreviation)

### Fields and formatting

- **Colorblind-friendly colors** - A preference shows select options, charts, calendar ranges and Gantt dependencies in colors that are easier to tell apart. It applies only to you. [Learn more](https://nocodb.com/docs/product/account-settings/preferences#colourblind-friendly-colours)
- **Default currency** - Set the currency and number format that new Currency fields start with. [Learn more](https://nocodb.com/docs/product/account-settings/preferences#default-currency)
- **Lookup formatting** - A Lookup of a link field takes its date and number format from the field the link shows. [Learn more](https://nocodb.com/docs/product/tables/fields/field-types/links-based/lookup#formatting)
- **Self-links** - The reverse field of a link to the same table is now a normal field, hidden in every view, that you can show or rename. [Learn more](https://nocodb.com/docs/product/tables/fields/field-types/links-based/links#good-to-know)

### Collaboration

- **Invite from a User cell** - Invite someone new from a User cell and add them to the record in one step. [Learn more](https://nocodb.com/docs/product/tables/fields/field-types/user-based/user#invite-someone-from-the-cell)
- **Visitors on shared views** - The top bar counts signed-out visitors on the project's shared views. [Learn more](https://nocodb.com/docs/product/tables/table-operations/realtime-presence#visitors-on-a-shared-view)
- **Discussion mode** - Comments show as threads, with replies, next to the record history. [Learn more](https://nocodb.com/docs/product/tables/records/expand-record#discussion-mode--)
- **Document comments** - Search and filter document comments, and see the text each comment quotes. [Learn more](https://nocodb.com/docs/product/docs/comments#searching-comments)

### Navigation and administration

- **Your own project order** - Drag projects in the sidebar to set your own order. [Learn more](https://nocodb.com/docs/product/projects/actions-on-project#reorder-projects)
- **Find tables by description** - The command palette finds tables and views by words in their description. [Learn more](https://nocodb.com/docs/product/getting-started/command-palette#what-the-palette-lists)
- **Active sessions** - *Account Settings > Security* lists your signed-in devices. Sign out one of them or all others. Signing out ends only the current device's session. [Learn more](https://nocodb.com/docs/product/account-settings/authentication/sign-out-other-devices#active-sessions)
- **Classic apps** - Gallery elements can group cards. Single fields can allow inline editing. Buttons can run scripts. Pasting into a grid is undone in one step. [Learn more](https://nocodb.com/docs/classic-apps/layouts/table#gallery)
- **SSO** - SAML providers set up with a metadata URL refresh it every day. *Invited users only* stops SSO from creating accounts on first sign-in. [Learn more](https://nocodb.com/docs/product/account-settings/authentication#invited-users-only)

### Automations and API

- **Webhook retries** - A URL webhook can retry a failed delivery up to 10 times. Set the retries, the time between them and the timeout in the webhook form. [Learn more](https://nocodb.com/docs/product/tables/table-operations/webhook/actions-on-webhook#webhook-retries)
- **Conditional writes** - v3 API updates and deletes can include the values a record must still hold, and fail with 409 if someone changed it. `Idempotency-Key` makes retries safe. [Learn more](https://nocodb.com/docs/apis/conditional-writes)
- **Project variables in workflows** - Workflow steps can read project variables as `{{ $vars.KEY }}`. Secret values are masked in run logs. [Learn more](https://nocodb.com/docs/workflows/create-workflow#use-base-variables)
- **API time zone** - The `xc-timezone` header sets the time zone for date filters and date formulas in an API request. [Learn more](https://nocodb.com/docs/apis/filtering#time-zone-for-date-conditions)
- **External databases** - PostgreSQL materialized views show as read-only views. Meta sync names links after their foreign key column and updates field types after a column type change. [Learn more](https://nocodb.com/docs/product/integrations/data-sources/sync-with-data-source#names-of-the-link-fields)
- **MCP** - New tools cover webhook logs, run control, document revisions, teams, invite links and snapshots. NocoDB asks you to confirm before a delete, and serves its guides as MCP skills. Workflows and scripts are now created in NocoDB, not over MCP. [Learn more](https://nocodb.com/docs/mcp/connections#opt-in-tools)

## Self-Hosting Notes

> [!NOTE]
> This release converts existing API tokens to hashed form, so while the upgrade is happening as a rolling update (multi-instance updates) - your API invocation may not work until the upgrade is finished (few seconds).

## What's Fixed

- **Record triggers** - Workflows triggered by records start on unlicensed self-hosted NocoDB. Before, only manual runs worked. [Learn more](https://nocodb.com/docs/workflows#availability)
- **Run as** - A workflow set to run as someone who lost access to the project fails and asks you to change *Run as*. [Learn more](https://nocodb.com/docs/workflows/handling-failures#when-the-run-as-user-loses-access)
- **Copies with rollups** - Duplicating a project, copying a template and taking a snapshot work when the project has a rollup such as a count or a sum. [Learn more](https://nocodb.com/docs/product/projects/actions-on-project#duplicate-project)
- **Date formulas** - Formulas that compare a date with `TODAY()`, `DATEADD()` or another date give correct results on PostgreSQL, SQL Server and Oracle. [Learn more](https://nocodb.com/docs/product/tables/fields/field-types/formula/date-functions#today)
- **Imports** - CSV and Excel imports read dates in the field's own format and time zone. A row the database rejects fails on its own, not with its batch. [Learn more](https://nocodb.com/docs/product/tables/table-operations/import-data-into-existing-table#importing-file-data)
- **Exports** - Lookup and link cells that hold commas export in quotes. Shared view downloads apply the filter in the link. [Learn more](https://nocodb.com/docs/product/tables/table-operations/download#download-data)
- **API writes** - Updates with a User value work on every database. A v3 write that sends a number to a has-many or many-to-many link returns 422 instead of replacing every link.
- **Links on external databases** - Has-many links work when the tables name their primary keys differently. Many-to-many links work with composite primary keys. [Learn more](https://nocodb.com/docs/product/integrations/data-sources/connect-to-data-source#junction-tables)
- **MySQL and MariaDB** - `BIGINT` values above 2^53 show exactly. Dragged rows keep their order. `REGEX_*` formulas with `?` work.
- **Cells and fields** - Tab then Esc keeps the saved value. Multi selects show every option in the expanded record. Recoloring a select option keeps the other colors. [Learn more](https://nocodb.com/docs/product/getting-started/keyboard-shortcuts#grid-view-shortcuts)
- **Lookups** - Expanding a Lookup shows every linked record, and clicking a record in its dropdown opens it. [Learn more](https://nocodb.com/docs/product/tables/fields/field-types/links-based/lookup#open-a-linked-record)
- **Views** - Calendars without a display field, Kanban stack drags and date filters in Safari work. A row color rule with all filters off colors nothing.
- **Duplicates and snapshots** - Duplicated projects keep their document images. Restored snapshots keep each record's created and modified times. [Learn more](https://nocodb.com/docs/product/projects/snapshots#restore-a-snapshot)
- **Invites** - When an invite email fails to send, NocoDB says so and offers the invite link. [Learn more](https://nocodb.com/docs/product/workspaces/workspace-collaboration#invite-members-to-workspace)
- **Old links** - Old `/nc/` project links open in the default workspace on self-hosted NocoDB.

- **Outbound connection rules** - `NC_SSRF_ALLOWED_CIDRS` opens private IP ranges that NocoDB may connect to, and `NC_SSRF_BLOCKED_CIDRS` adds ranges it must never reach. Integrations on a private host, such as a local model server, need `NC_SSRF_ALLOWED_CIDRS`. Webhooks, attachments and Airtable imports no longer go through `HTTP(S)_PROXY`. [Learn more](https://nocodb.com/docs/self-hosting/environment-variables)
- **iOS app on a private network** - The iOS app connects to servers on plain `http://` on a private network.
- **Subpath** - NocoDB can run under a path such as `https://example.com/nocodb`, taken from `NC_SITE_URL`. [Learn more](https://nocodb.com/docs/self-hosting/environment-variables#running-under-a-subpath)
- **Workers and migrations** - Worker containers wait for the app to run migrations, so a worker that starts first no longer restarts in a loop. [Learn more](https://nocodb.com/docs/self-hosting/installation/kubernetes/install#7-background-workers)
- **License check-in** - The License page shows the last and next check-in, and *Check now*. The sidebar warns a day before a failed check-in pauses licensed features. [Learn more](https://nocodb.com/docs/self-hosting/license-activation#how-it-stays-active)
- **Rotating the encryption key** - `nc-secret-mgr` re-encrypts every secret, including 2FA secrets and vaults, and adds `--dry-run`. [Learn more](https://nocodb.com/docs/product/integrations/data-sources/updating-secret#updating-secrets)
- **Webhook size limit** - Webhooks with a body over `NC_WEBHOOK_MAX_BODY_SIZE` (10 MB) are not sent. Logs keep the first 1 MB of each body. [Learn more](https://nocodb.com/docs/self-hosting/environment-variables#product-configuration)
- **Defaults** - `NC_DEFAULT_CURRENCY_CODE` and `NC_DEFAULT_CURRENCY_LOCALE` set the default currency. `NC_INVITE_ONLY_SIGNUP=true` makes invite-only sign-up the default. [Learn more](https://nocodb.com/docs/self-hosting/environment-variables#product-configuration)
- **MCP feedback** - `NC_MCP_DISABLE_FEEDBACK=true` stops AI apps from sending feedback to NocoDB. [Learn more](https://nocodb.com/docs/self-hosting/environment-variables#product-configuration)
- **SMTP test** - The SMTP test gives clear errors for Office 365 and Outlook and fails fast. [Learn more](https://nocodb.com/docs/self-hosting/environment-variables#email-notifications)
- **Storage** - Uploads to Wasabi and other S3-compatible storage that send non-standard date headers work. [Learn more](https://nocodb.com/docs/self-hosting/environment-variables#storage)
- **MySQL metadata** - Upgrades work on MySQL with invisible primary keys turned on, the default on Azure Database for MySQL.
- **Classic apps without cache** - Classic app edits work with `NC_DISABLE_CACHE=true`. [Learn more](https://nocodb.com/docs/self-hosting/environment-variables#debugging-only)

---

For the previous release, see the [2026.11.0 changelog](https://nocodb.com/docs/changelog/2026.11.0).

## Availability

| Feature | Community Edition | Cloud Free Plan | Paid Plans In Cloud/On-Prem |
| --- | :---: | :---: | :---: |
| NocoDB on iPhone and iPad | ✅ | ✅ | ✅ |
| Workflows That Call Workflows | – | – | ✅ |
| Reply to a Webhook | – | – | ✅ |
| Comment on a Cell | ✅ | ✅ | ✅ |
| Funnel Chart | – | ✅ | ✅ |
| Progress Bar Colors | – | – | ✅ |

Project variables need a paid plan.



