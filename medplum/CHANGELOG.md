## What's Changed
* fix(core): match request headers case-insensitively in plain-object form by @codyebberson in https://github.com/medplum/medplum/pull/11514
* fix(ccda): read negationInd on allergy observations by @narasim-teja in https://github.com/medplum/medplum/pull/11466
* test(server): run user-heavy test files serially to avoid 40001 flakes by @The-Alchemist in https://github.com/medplum/medplum/pull/11493
* fix(server): require AsyncJob write access to cancel, and log cancels by non-requesters by @ThatOneBro in https://github.com/medplum/medplum/pull/11504
* Default Access Policy: make Binary create-only for Practitioner, Bot, and ClientApplication by @codyebberson in https://github.com/medplum/medplum/pull/11520
* Send invite emails for server-scoped users through the server mailer by @codyebberson in https://github.com/medplum/medplum/pull/11516
* fix(server): tighten client matching for project-scoped external bearer tokens by @mattlong in https://github.com/medplum/medplum/pull/11438
* feat(server): Include Questionnaire $assemble operation by @techdavidy in https://github.com/medplum/medplum/pull/11494
* fix(server): additional checks on SMART launch membership by @codyebberson in https://github.com/medplum/medplum/pull/11523
* fix(server): only resolve SMART Health Links under baseUrl from the database by @codyebberson in https://github.com/medplum/medplum/pull/11525
* test(server): run clearallwssubs.test.ts in parallel by @The-Alchemist in https://github.com/medplum/medplum/pull/11526
* [Lab Order UI] Show the Medicare ABN on the order by @finnbergquist in https://github.com/medplum/medplum/pull/11169
* fix(ccda): map Encounter.class from ActCode and CPT per the C-CDA on FHIR IG by @narasim-teja in https://github.com/medplum/medplum/pull/11519
* fix(server): start background workers after their dependencies are initialized by @codyebberson in https://github.com/medplum/medplum/pull/11522
* test(server): fix flaky agenttestutils.ts‎ by @The-Alchemist in https://github.com/medplum/medplum/pull/11531
* fix(server): send only LINE blocks from Textract to Comprehend Medical by @sanjana-medplum in https://github.com/medplum/medplum/pull/11535
* fix(core): FHIRPath extension(url) returns matches from every input item by @codyebberson in https://github.com/medplum/medplum/pull/11536
* chore(server): deprecate pre-commit subscriptions by @codyebberson in https://github.com/medplum/medplum/pull/11537
* test(server): stub TZ env var with vitest in DST test by @The-Alchemist in https://github.com/medplum/medplum/pull/11533
* fix(ccda): map procedure status from statusCode and use in-progress for active by @MaiAditya in https://github.com/medplum/medplum/pull/11539
* fix(provider): non-interactive section icons and intro spacing on Get Started page by @kevinwadeshaw in https://github.com/medplum/medplum/pull/10888
* fix(server): verify IdentityProvider audience on token exchange by @codyebberson in https://github.com/medplum/medplum/pull/11540
* fix(core): keep resource type and id to single URL path segments by @codyebberson in https://github.com/medplum/medplum/pull/11542
* chore(server): log whether client_id was presented on pkceOptional code redemptions by @codyebberson in https://github.com/medplum/medplum/pull/11541
* fix(react): distinguish false from missing booleans in tables and forms by @maddyli in https://github.com/medplum/medplum/pull/11490
* Dependency upgrades 2026-11-23 by @medplumbot in https://github.com/medplum/medplum/pull/11552
* fix(core): do not auto-batch requests with an header by @techdavidy in https://github.com/medplum/medplum/pull/11532
* Dependency upgrades 2026-11-23 - Step2 - 4 by @techdavidy in https://github.com/medplum/medplum/pull/11554
* fix(docs): use `bots` feature name in Running Bots Locally guide (fixes #11367) by @theabhishekarmagi in https://github.com/medplum/medplum/pull/11499
* [Scheduling] Move the timezone display helpers into timezones by @noahsilas in https://github.com/medplum/medplum/pull/11528
* [SchedulingWorkspace] Show Slots and Appointments that began before the calendar range by @noahsilas in https://github.com/medplum/medplum/pull/11439
* fix(server): only apply a password change if the password is unchanged since it was verified by @ThatOneBro in https://github.com/medplum/medplum/pull/11555
* [Scheduling] Fix `act` warnings in tests by @noahsilas in https://github.com/medplum/medplum/pull/11562
* fix(server): validate resourceType and id after applying PATCH by @codyebberson in https://github.com/medplum/medplum/pull/11566
* feat(react): AppShell custom header support by @techdavidy in https://github.com/medplum/medplum/pull/11524
* fix(server): require mTLS client certificates to exactly match the trust store by @codyebberson in https://github.com/medplum/medplum/pull/11565
* Apply domain-level identity providers to server-side password flows by @codyebberson in https://github.com/medplum/medplum/pull/11527
* fix(server): require ProjectMembership.user to be readable by the author by @codyebberson in https://github.com/medplum/medplum/pull/11569
* fix(server): use readMembershipReference for remaining membership references by @codyebberson in https://github.com/medplum/medplum/pull/11567
* feat(server): add MCP tool descriptions and server metadata by @codyebberson in https://github.com/medplum/medplum/pull/11570
* fix(server): ignore the Project/new placeholder when setting Login meta.project by @codyebberson in https://github.com/medplum/medplum/pull/11572
* fix(server): reject non-UUID meta.project on write by @codyebberson in https://github.com/medplum/medplum/pull/11573
* Add security warnings to on-behalf-of documentation by @codyebberson in https://github.com/medplum/medplum/pull/11574
* feat(server): log On-Behalf-Of requests to authenticated OAuth routes by @codyebberson in https://github.com/medplum/medplum/pull/11575
* feat(server): document upsert, idempotency, restore, rate limits, and examples in OpenAPI by @codyebberson in https://github.com/medplum/medplum/pull/11576
* fix(server): do not exit on undici paused-parser assertion by @codyebberson in https://github.com/medplum/medplum/pull/11581
* fix(server): reject non-string values in string request fields by @codyebberson in https://github.com/medplum/medplum/pull/11590
* feat(server): honor newProjectRegistrationEnabled when creating server-scoped users by @codyebberson in https://github.com/medplum/medplum/pull/11588
* feat(server): add RFC 9728 resource_metadata to Bearer WWW-Authenticate challenges by @codyebberson in https://github.com/medplum/medplum/pull/11578
* feat(server): publish MCP Server Card and AI Catalog for MCP discovery by @codyebberson in https://github.com/medplum/medplum/pull/11579
* fix(server): look up client membership in the client's own Project by @codyebberson in https://github.com/medplum/medplum/pull/11595
* fix(server): manage a User's account only from its own login and Project by @codyebberson in https://github.com/medplum/medplum/pull/11596
* test(server): add end-to-end safeFetch contract tests by @codyebberson in https://github.com/medplum/medplum/pull/11582
* Dependency upgrades 2026-11-30 by @medplumbot in https://github.com/medplum/medplum/pull/11598
* feat(examples): add access policy explorer by @ianplunkett in https://github.com/medplum/medplum/pull/11487
* Configure BullMQ rate limiter by @mattwiller in https://github.com/medplum/medplum/pull/11602
* fix(react-scheduling): keep the blocked-time icon on the title's line by @Filupnot in https://github.com/medplum/medplum/pull/11601
* (Docs) Refresh Bot Deployment, Testing, and Operations Guidance by @everett-williams in https://github.com/medplum/medplum/pull/11351
* [SchedulingWorkspace] Require a service facility in the filters and the booking form by @Filupnot in https://github.com/medplum/medplum/pull/11603
* Website: Add Compare Page by @everett-williams in https://github.com/medplum/medplum/pull/11558
* Adding November update draft by @reshmakh in https://github.com/medplum/medplum/pull/11589
* (Docs) Add Running Server Side Code Guide + Fix Download Buttons by @everett-williams in https://github.com/medplum/medplum/pull/11357
* Minor tweaks to compare page by @everett-williams in https://github.com/medplum/medplum/pull/11613
* fix(server): make RFC 9728 resource_metadata match the requested resource by @codyebberson in https://github.com/medplum/medplum/pull/11616
* feat(provider): add optional practice location to lab order form by @finnbergquist in https://github.com/medplum/medplum/pull/11326
* docs: add server-to-server communication security best practices by @finnbergquist in https://github.com/medplum/medplum/pull/11412
* docs: model multiple DEA registrations as Practitioner qualifications by @maddyli in https://github.com/medplum/medplum/pull/11620
* ci: show the PR's head commit in the preview links comment by @Filupnot in https://github.com/medplum/medplum/pull/11622
* feat(app): Add Security Health Check to project admin by @techdavidy in https://github.com/medplum/medplum/pull/11553
* fix(server): keep a user's FHIRcast topic per project by @ThatOneBro in https://github.com/medplum/medplum/pull/11621
* docs(dco): allow remediation commits and simplify sign-off fix instructions by @codyebberson in https://github.com/medplum/medplum/pull/11571
* feat(core): decode `replaced` on medication checkout items by @oleg-mp in https://github.com/medplum/medplum/pull/11563
* [Scheduling] Filter the workspace calendars by several service facilities and visit types by @Filupnot in https://github.com/medplum/medplum/pull/11612
* chore(test): fix Vite ESM warnings by @The-Alchemist in https://github.com/medplum/medplum/pull/11634
* docs(scriptsure): patient sync discontinues pushed medications once they end by @oleg-mp in https://github.com/medplum/medplum/pull/11635
* ci: run app and provider previews against production by @ThatOneBro in https://github.com/medplum/medplum/pull/11321
* ci: don't persist checkout credentials where unused by @ThatOneBro in https://github.com/medplum/medplum/pull/11639
* [Scheduling] Explain a refused time without raw JSON, and offer to refresh times by @Filupnot in https://github.com/medplum/medplum/pull/11325
* feat(app): add search to admin users table by @alexanderxlin in https://github.com/medplum/medplum/pull/11652
* fix(server): choose the MFA email relay the same way as other account emails by @ThatOneBro in https://github.com/medplum/medplum/pull/11633
* feat(subscriptions): support subscription-max-attempts retries for Bot endpoints by @deam65 in https://github.com/medplum/medplum/pull/11307
* [Scheduling] Keep the booking form's time search open by @Filupnot in https://github.com/medplum/medplum/pull/11615
* [Scheduling] Availability shading - Work out when a visit type is offered by @Filupnot in https://github.com/medplum/medplum/pull/11617
* [Scheduling] Report the hovered time from the booking form, and mark the highlighted and picked times by @Filupnot in https://github.com/medplum/medplum/pull/11641
* [Scheduling] Refactor: Move the booking form's state into a `useBookingDraft` hook by @Filupnot in https://github.com/medplum/medplum/pull/11649
* nppes-lookup bot: return a FHIR Bundle of Practitioner + PractitionerRole by @sanjana-medplum in https://github.com/medplum/medplum/pull/11492
* [Scheduling] Availability shading - Draw shading on the calendar, and report the time hovered by @Filupnot in https://github.com/medplum/medplum/pull/11667
* fix(server): do not look up Bots by name for super admins by @ThatOneBro in https://github.com/medplum/medplum/pull/11676
* fix(server,app): require an existing MFA factor to add another by @ThatOneBro in https://github.com/medplum/medplum/pull/11503
* docs(batch): set completion time expectations for async bundles by @deam65 in https://github.com/medplum/medplum/pull/11670
* feat(server): add searchOnReaderResourceTypes project setting by @codyebberson in https://github.com/medplum/medplum/pull/11659
* Run bulk export on reader DB by @mattwiller in https://github.com/medplum/medplum/pull/11679
* Use v7 UUID for AuditEvent id and versionId by @mattlong in https://github.com/medplum/medplum/pull/11680
* [Scheduling] Pass the booking draft to the forms as a prop by @Filupnot in https://github.com/medplum/medplum/pull/11671
* fix(provider): Show an empty questionnaire form when switching to another task of the same questionnaire by @techdavidy in https://github.com/medplum/medplum/pull/11673
* fix(provider): Set the patient as subject on QuestionnaireResponses saved from tasks by @techdavidy in https://github.com/medplum/medplum/pull/11677
* Additional checks in $rotate-secret by @mattwiller in https://github.com/medplum/medplum/pull/11683
* (feat) Link $aws-textract outputs to their source document by @sanjana-medplum in https://github.com/medplum/medplum/pull/11610
* Update GitHub Actions by @medplumbot in https://github.com/medplum/medplum/pull/11692
* fix(react): Guard all primitive types against extension-only values in ResourcePropertyDisplay by @codyebberson in https://github.com/medplum/medplum/pull/11696
* Update GraphQL cost logs by @mattwiller in https://github.com/medplum/medplum/pull/11699
* Reduce payload size in DB traces by @mattwiller in https://github.com/medplum/medplum/pull/11705
* [Scheduling] Pick the booking draft's times from outside, and start it over by @Filupnot in https://github.com/medplum/medplum/pull/11668
* [Scheduling] Dock the booking pane beside the calendar by @Filupnot in https://github.com/medplum/medplum/pull/11698
* feat(server): server-issued state for external auth by @codyebberson in https://github.com/medplum/medplum/pull/11450
* fix(server): read a DicomInstance's raw file with its author's access by @ThatOneBro in https://github.com/medplum/medplum/pull/11674
* [Scheduling] Let the booking form decide which calendars are shown by @Filupnot in https://github.com/medplum/medplum/pull/11704
* [Scheduling] Shade where a booking could go, preview the time under the pointer, and pick it to the minute by @Filupnot in https://github.com/medplum/medplum/pull/11712
* Dependency upgrades 2026-12-07 by @medplumbot in https://github.com/medplum/medplum/pull/11693
* fix(server): limit Agent operations to Agents in the caller's own Project by @ThatOneBro in https://github.com/medplum/medplum/pull/11611
* Fix terminology resource loading over many resources by @mattwiller in https://github.com/medplum/medplum/pull/11682
* Add s3GatewayEndpointEnabled CDK setting by @mattlong in https://github.com/medplum/medplum/pull/11637
* [Server] Accept a comment when cancelling an appointment by @noahsilas in https://github.com/medplum/medplum/pull/11710
* docs: explain IP access rules usage by @finnbergquist in https://github.com/medplum/medplum/pull/11404
* fix(server): refine profile matching in invite flow by @techdavidy in https://github.com/medplum/medplum/pull/11433
* chore(deps): remove redundant formidable pin by @The-Alchemist in https://github.com/medplum/medplum/pull/11664
* [Scheduling] Let the Block Time pane control the calendar by @Filupnot in https://github.com/medplum/medplum/pull/11743
* [Scheduling] Let the booking pane control the calendar's shading and drafts by @Filupnot in https://github.com/medplum/medplum/pull/11744
* feat(server): add local IP intelligence (ASN and country) from bundled DB-IP Lite databases by @codyebberson in https://github.com/medplum/medplum/pull/11597
* test: remove unused sessionStorage mocks from test setups by @The-Alchemist in https://github.com/medplum/medplum/pull/11727
* docs(blog): Preparing for a post-quantum world by @codyebberson in https://github.com/medplum/medplum/pull/11691
* test(server): use vi.stubEnv for instrumentation tests by @The-Alchemist in https://github.com/medplum/medplum/pull/11730
* Unify handling of resource elements and primitive extensions by @mattwiller in https://github.com/medplum/medplum/pull/11559
* [Scheduling] Let the booking pane set the calendar's filters from its form by @Filupnot in https://github.com/medplum/medplum/pull/11749
* feat(cdk): add vpcInterfaceEndpoints setting by @mattlong in https://github.com/medplum/medplum/pull/11756
* fix(server): treat email domain case-insensitively in external auth by @ianplunkett in https://github.com/medplum/medplum/pull/11732
* chore(deps): remove unused cross-env by @The-Alchemist in https://github.com/medplum/medplum/pull/11663
* [Scheduling] Hold what the workspace's side pane shows in one mode by @Filupnot in https://github.com/medplum/medplum/pull/11754
* feat(provider): Include Settings menu by @techdavidy in https://github.com/medplum/medplum/pull/11614
* [Scheduling] Reschedule an appointment in the booking pane's place by @Filupnot in https://github.com/medplum/medplum/pull/11755
* fix(react): Keep navbar link active on nested routes by @Filupnot in https://github.com/medplum/medplum/pull/11560
* fix(server): validate ActivityDefinition dynamicValue references in PlanDefinition $apply by @techdavidy in https://github.com/medplum/medplum/pull/11713
* [Scheduling] Open the reschedule draft in its pane, searching the calendar's days by @Filupnot in https://github.com/medplum/medplum/pull/11761
* [Scheduling] Put the reschedule form on the calendar by @Filupnot in https://github.com/medplum/medplum/pull/11762
* fix(server): SHL project issuer by @techdavidy in https://github.com/medplum/medplum/pull/11711

## New Contributors
* @narasim-teja made their first contribution in https://github.com/medplum/medplum/pull/11466
* @MaiAditya made their first contribution in https://github.com/medplum/medplum/pull/11539
* @theabhishekarmagi made their first contribution in https://github.com/medplum/medplum/pull/11499

**Full Changelog**: https://github.com/medplum/medplum/compare/v5.2.18...v5.2.19