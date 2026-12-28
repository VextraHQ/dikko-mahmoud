# Implementation log

Append-only factual history for the current month. Older entries are in
`docs/archive/` (for example `archive/implementation-log-2026-10.md`).

## 2026-12-14 — Development resumes while content is prepared

- Recorded the user's update that the firm asked Vextra to continue development
  while it prepares outstanding content. Updated the checklist, roadmap, client
  alignment and delivery plan to make local CMS and enquiry work the next batch.
- Checked the working tree: Sanity is still a placeholder, Contact still returns a
  preview result, and the Awards hold remains in uncommitted work. The earlier
  checks remain historical evidence. Written design approval, live account and
  domain inputs, approved content and final release approval remain open.
- Archived November's entries and updated checklist links to the moved evidence.
- Documentation checks: formatting and whitespace review.

## 2026-12-14 — Checkout audit and first batch proposal

- Rechecked the current route and integration baseline against the checkout.
  The build lists nine practice details, four standalone People profiles, four
  Selected matters details and 27 demo Insights details. Sanity has only a
  placeholder README. The Contact action validates, enforces the honeypot and
  returns a preview confirmation. People office filtering and article downloads
  remain open.
- Updated the delivery checklist with local acceptance checks for an Insights
  schema, editor workflow and shared repository, plus a separate enquiry batch
  using template previews and fake delivery responses. Added old-site handover,
  final-domain search and cutover checks. Approval, migration and live checks
  remain open. Retained the whole-site audit date and existing worktree changes.
- Recommended Insights first because Home, the listing, article detail, practice
  articles, share cards and sitemap already read through its repository. Its
  authors, practices and feature order currently come from local modules.
  Rechecked iProduce's task-oriented Studio navigation, singleton entries and
  image field with required alt text and hotspot controls as design references.
- Verification passed: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`,
  `pnpm test` (198 tests) and `pnpm build`. Generated files showed no-index
  metadata on 52 inspected prerendered pages and a crawl-blocking robots file.
  The Awards prerender has status 404, The Firm has no Awards section or link,
  and the preview sitemap omits Awards and Careers while retaining the four
  Selected matters details and demo Insights. Four Home article links matched
  generated article and sitemap entries. The edited documentation passed
  formatting, local link and whitespace checks.
- The sandbox denied the local server bind. This audit used build artifacts,
  source and tests for fresh verification. Browser interactions and deployed
  provider checks remain open. The changes for this audit are documentation only.

## 2026-12-14 — Local Insights editor and download

- Added the Insights article and Home selection schema in
  `sanity/insights-schema.ts`. The existing corporate-decisions preview goes
  through `lib/insights/editor-data.ts` with fixture author and practice
  references. Home, the archive and the article detail keep the same
  presentation and URL. The repository serves the same article to its other
  consumers and keeps demo records out of public reads.
- Added an optional attachment to the detail view. The protected local
  download route checks article eligibility, then returns the sample TXT file.
  An absent or invalid attachment leaves the article readable without a link.
- Formatting, lint, typecheck, all 206 tests and the production build passed.
  The schema compiled offline with Sanity's schema engine and stub reference
  types. The slug validator rejected changes to the published address.
  A local production server and headless Chrome verified the Home card,
  filtered archive, mobile article, keyboard-activated download and the
  missing-file case. Local HTTP checks verified the share card, sitemap,
  Awards 404 and Selected matters preview access.
- Updated the checklist, route spec, architecture notes and local walkthrough.
  Studio access, the firm-owned dataset, approved documents and assets,
  authenticated draft preview, cache revalidation and real asset delivery
  remain open.

## 2026-12-15 — People directory implementation handoff

- Prepared the [Claude handoff](archive/handoffs/people-office-practice-local.md) for
  local Person, Office and Practice references and an office filter. Hassan
  owns scope and acceptance, Claude implements and verifies, and Codex
  independently reviews the resulting diff. The brief keeps unconfirmed
  assignments in test fixtures and records the iProduce-style editor guidance.
- This is a planning handoff. The People directory, checklist completion
  states, live setup and release gates are unchanged.

## 2026-12-15 — Local People office and practice references

- Implemented the [People, Offices and Practices batch](archive/handoffs/people-office-practice-local.md)
  on `main` from `20f6058`, alongside the uncommitted Insights batch and Awards
  hold (both preserved). Offices in `content/contact.ts` gained permanent IDs;
  `Person.officeIds` holds confirmed office IDs (none for the four partners).
  `lib/people/directory-data.ts` resolves practice and office IDs to labels,
  drops unknown ones and offers only offices an eligible listed person holds.
  `lib/people/directory.ts` adds `?office=`; the toolbar renders Practice and
  Office through the shared `FilterSelect`, and the practice-only wrapper
  `components/people/practice-filter.tsx` was removed.
- Added `sanity/people-schema.ts` (`person`, `office`, `practice`, with
  grouped fields, readable reference labels and editor descriptions) and
  `lib/people/editor-data.ts`, which projects person documents and their
  references into roster records under the existing approval rule. Synthetic
  people are only in `tests/fixtures/people-editor.ts`.
- Checks: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`
  (215 tests, up from 206 at the start), `pnpm build` (`/people` static) and
  `git diff --check` passed. The baseline passed the same checks before
  editing. No fixture or editor reference IDs appear in `.next/static`.
  `pnpm knip` reports `officeDocument`, `practiceDocument` and
  `peopleSchemaTypes` as unused exports, like the existing
  `insightsSchemaTypes`; awaiting a keep or remove decision. The schema was not
  compiled with Sanity's schema engine (the package is not installed).
- Browser (in-app, existing local dev server): the live route with the four
  partners shows no Office or Practice control, and
  `?office=abuja&role=partner` keeps the role and drops the office. A profile
  popup over that list closes back to it. With a temporary harness (the four
  partners plus the fixture wired into the page, then reverted; the page file
  matches `HEAD`): keyboard selection of Abuja at 1440px, the Office sheet at
  375px with focus return, the 768px two-select row without overflow, office
  combined with role, practice and search, a pasted
  `?office=lagos&role=counsel` (Lagos held only by a withheld person, dropped),
  Clear filters (focus to search, feature restored) and Back/Forward through
  Insights. Fixture cards link to profiles that do not exist; that was not
  checked.
- Updated the People route spec, Sanity plan (offices and settings),
  architecture notes, local walkthrough and both checklist items. Open: the
  firm's confirmed office and practice assignments, position taxonomy, Studio
  registration and editor roles, and moving profiles, portraits and office
  contact details into the CMS.

## 2026-12-15 — People editor review fixes

- Applied Codex's review of the
  [People office and practice batch](#2026-12-15--local-people-office-and-practice-references).
  `lib/people/editor-data.ts` now applies one version rule to people, offices
  and practices: public reads use published documents only, and the preview
  prefers a draft unless it has no key or changes the published key. An
  unfinished person or office draft (no slug) is skipped instead of throwing;
  a draft-only office or practice no longer adds a filter option to public
  reads; a draft rename keeps the published profile address and office key.
- `sanity/people-schema.ts` validates that a draft keeps the published address
  or key, reusing the Insights slug approach. Following Hassan's knip
  decisions, `insightsSchemaTypes` and `peopleSchemaTypes` stay exported and
  `officeDocument` and `practiceDocument` are no longer exported. The new
  `tests/editor-schemas.test.ts` registers both lists together and checks that
  every reference target (`insight`, `office`, `person`, `practice`) is a
  defined document type.
- Checks: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`
  (221 tests), `pnpm build` (`/people` static), `pnpm knip` (no findings, no
  new ignores) and `git diff --check` passed. No browser recheck: the changes
  are in the adapter, schema and tests, which the live page does not use. The
  schemas were not compiled with Sanity here; Codex reports an offline
  Sanity 6.3 compile of both.

## 2026-12-16 — One Sanity plan for review

- Drafted a Sanity rollout on `feat/sanity-cms` from `46de268`, starting with
  one article in a firm-owned review dataset, with the authorisation, editor
  access, asset, publication and production gates for each batch.
- Merged it into the single [Sanity plan](integrations/sanity.md) after
  Codex's review, and removed the separate rollout file. The plan now has
  phases 0–9: approval and the exception, Studio design sign-off, accounts,
  settings and keys, Studio on the review dataset, published Insights reads,
  editor preview, refresh after publish, content batches, and production with
  handover. Codex's changes are in phase 1 (approved-article revisions,
  editing rules, removal actions for fixed and referenced documents) and
  phases 2–3 (review dataset only, keys added when their phase needs them,
  visibility and file access checked with harmless samples).
- `environment.md` now holds the Sanity settings table (where each lives and
  which phase adds it). The delivery plan's week 1 links to the phases, the
  checklist §5 items are tagged by phase, and its stale placeholder-README line
  is corrected. The finished People handoff moved to
  [`archive/handoffs/`](archive/handoffs/people-office-practice-local.md).
- A Studio mockup (seven wireframe screens, linked from the plan) supports
  phase 1; its visual sign-off is open.
- The plan awaits Hassan's approval. The presentation checkpoint still governs
  Studio setup and service access; no service is connected.

## 2026-12-17 — Phase 1 Studio design approved

- Hassan approved phase 1 of the [Sanity plan](integrations/sanity.md#1-approve-the-studio-design):
  the Studio design and the editing rules. The approved design is the
  eight-board [Studio mockup](https://claude.ai/artifact/6hN8WBP5WmR3mEk5268QAi)
  at revision `1797518975-6f49`, the version Codex reviewed after boards 1–3
  were updated to match board 3b.
- Revision evidence: `1797518975-6f49` is the revision ID returned when boards
  1–3 were updated, and it was still the artifact's live version when this
  entry was written. The artifact tools give no version-specific link, and the
  shared URL shows later edits, so the revision ID is the reference.
- Agreed revision workflow:
  - The approved article stays live while a revision waits for approval.
  - Editing an approved article resets the revision to Pending, and Publish
    stays off until it is approved.
  - Editing the revision again after approval resets it to Pending and needs a
    fresh approval.
  - After approval and Publish, the revised article goes live at the same
    address.
- Open: phase 0 (the plan and the review-only exception) is not approved, and
  the presentation checkpoint still governs Studio setup and service access.
  Sanity's live approval controls, roles and refresh timing are tested in
  phases 4–7. The custom Publish action and the approval reset are not
  standard Sanity behaviour and are built and tested there.
- Checks: `pnpm format:check` and `git diff --check` passed; the checklist and
  log links resolve.

## 2026-12-17 — Phase 0: review-only Sanity work approved

- Hassan approved phase 0 of the [Sanity plan](integrations/sanity.md#0-approve-the-plan-and-the-exception):
  the plan and a review-only exception to the presentation checkpoint. The
  scope is the Studio at `/studio`, its schemas and a private `review` dataset
  with disposable samples. Public reads, editor preview, the refresh webhook,
  protected hosting and production data each keep their own approval.
- Updated `AGENTS.md` and `.claude/rules/workflow.md` together. Resend,
  Upstash, databases and deployment services stay outside the checkpoint.
- The Studio pass is built next and goes to Codex for review before phases
  5–7.

## 2026-12-17 — Studio pass at /studio for review

- Added Sanity Studio at `/studio` (`app/studio/`, `sanity.config.ts`) with
  `sanity` 6.28.2, `next-sanity` 13.5.2 and `styled-components` 6.7.0. The
  route is no-index and outside the sitemap. No project is connected: without
  a project ID the Studio opens on Sanity's "Project not found" screen.
- Built the approved phase 1 behaviour as code:
  - Menu by task (`sanity/structure.ts`): Home page, Insights and People with
    Needs firm approval, Approved, Withheld and All lists, Practice areas,
    Offices and an Editing guide pane with the approval and withdrawal steps.
  - Home is a fixed document (`homeInsightsSelection`), hidden from Create,
    with Duplicate, Unpublish and Delete removed.
  - Publish on Insights and People stays off until the reviewed version is
    approved. Approving records a fingerprint of the content fields; a later
    edit sends the draft back to Pending, while the published version stays
    live (`sanity/approval.ts`, `sanity/document-actions.ts`,
    `sanity/components/approval-input.tsx`). A badge shows Pending, Firm
    approved, Changed after approval or Withheld.
  - Firm publication approval is read-only in the Studio except for the
    `administrator` and `approver` roles. The API does not enforce this.
  - Insight author and practice pickers choose existing records only. The
    summary warns above 200 characters, the length cards keep.
- The schemas now use Sanity's own `Rule` types instead of local copies. Added
  `tests/studio-approval.test.ts` (6 tests).
- Packages: `sanity` 7 needs React 19.3.1, so 6.28.2 was chosen. pnpm still
  warns that `@portabletext/editor` 8.3.0 wants React 19.3.1 while the package
  is 19.2.8. The App Router runs Next's bundled React 19.3 canary, and the
  Studio loaded in the browser without errors from that mismatch.
- Checks: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`
  (227 tests), `pnpm build` and `pnpm knip` passed. Sanity's schema validator
  reported no errors. `/studio` rendered in the dev server with a no-index
  robots tag; its only console errors were the expected failed calls to the
  unconfigured project.
- Not checked yet: sign-in, roles, the Publish gate, the Pending reset,
  Unpublish confirmation, strong-reference blocking and crop/alt text in a
  live Studio. These need the firm's project and `review` dataset (phases 2–4).
  The plan's help-menu link became the Editing guide pane, because the Studio
  help menu has no setting for custom links. Codex reviews this pass before
  phases 5–7.

## 2026-12-19 — Studio review findings fixed

- Fixed the four findings from Codex's review of the Studio pass:
  - **Approval integrity.** Opening a record no longer approves it. Choosing
    Approved stores the status and a fingerprint of the content on the
    approver's screen in one change. A record without a matching fingerprint
    can't be published, and its draft goes back to Pending. The fingerprint is
    now SHA-256 (`@noble/hashes`) instead of a short 32-bit hash.
  - **Duplicates.** A copy starts as Pending with no approval evidence.
  - **Setup.** Without a project ID, or with a dataset other than `review`,
    `/studio` shows a setup screen and loads nothing from Sanity. The
    placeholder project is gone and the dataset is fixed in code.
  - **Featured articles.** An article featured on Home can't be published as
    Withheld, unpublished or deleted until it is removed there and Home is
    published.
- Closed two related gaps found while fixing these. Releases, scheduled drafts
  and scheduled publishing are off, because they publish without the Publish
  button. Only approvers can restore an earlier version, because its approval
  comes back with it.
- Dependencies: React and React DOM are 19.3.1, which clears the
  `@portabletext/editor` peer warning. The Node range is now
  `^22.22.2 || ^24.15.0 || >=26.0.0` in `package.json` and the README. Sanity
  itself needs 22.12, but `jsdom` 31, installed with it, needs 22.22.2.
  `@types/node` moved to 22.
- Tests: rewrote `tests/studio-approval.test.ts` and added
  `tests/studio-actions.test.ts`. They cover an edit between approval and
  publishing, an edit that lands while the approver approves, missing evidence,
  duplicates, withdrawal and setup.
- Known limit: Sanity's publish call doesn't name the draft version that was
  checked, and its API doesn't enforce these Studio rules. The plan now has
  phase 5 recheck the fingerprint before the site shows a record.
- Checks: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`
  (240 tests), `pnpm build`, `pnpm knip` and `git diff --check` passed. In the
  browser the setup screen rendered at desktop and phone widths, a build with
  a placeholder project ID reached Sanity's sign-in screen, and the top of Home
  rendered with React 19.3.1.
- Not checked: the approval field, actions and roles in a signed-in Studio.
  These need the firm's project and `review` dataset. Codex re-reviews before
  phase 5.

## 2026-12-19 — Revision-checked publish and restore

- Fixed the two findings left by Codex's re-review. This replaces the known
  limit and the approver-only Restore rule in the entry above.
  - **Editing during publication.** Publish now sends `ifDraftRevisionId` and
    `ifPublishedRevisionId`, so Sanity refuses if either version changed after
    it was checked. The live version stays, and a message tells the editor to
    check the latest version and have it approved again. Sanity's permission,
    validation and save checks still apply first. Approving is checked against
    the draft's revision in the same way.
  - **Restoring an approval.** An approval also stores the revision it created.
    A restore always makes a new revision, so the restored draft needs a fresh
    approval. This covers Sanity's own Restore button on a deleted record,
    which doesn't go through our document actions. Editors can use Restore
    again.
- The fingerprint recheck stays in phase 5 as a second safeguard.
- Sanity's docs now prefer `ifVersionRevisionId`, but the installed client
  (8.18) only types `ifDraftRevisionId`. Switch when the client supports it.
- Files: added `sanity/approval-requests.ts`, `sanity/publish-action.ts`,
  `tests/studio-requests.test.ts` and `tests/fixtures/sanity-server.ts`; changed
  `sanity/approval.ts`, `sanity/document-actions.ts`, the approval input, both
  schemas (a hidden `approvedRevision` field) and the Studio tests.
- Tests: the new request tests run the real Sanity client against a local
  stand-in server: an edit during publishing, an edit during approval, and
  restoring an earlier version and a deleted article. Removing either revision
  check makes them fail.
- Checks: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (251 tests), `pnpm build`, `pnpm knip`, `git diff --check` and Sanity's schema validation passed. `/studio` still serves the setup screen.
- Not checked: the hosted Sanity API and a signed-in Studio. Phase 4's proof in
  the plan now lists both scenarios. Codex re-reviews before phase 5.

## 2026-12-19 — Decisions need a saved draft

- Fixed the two edge cases Codex reproduced after the entry above. The
  revision-checked Publish and the phase 5 fingerprint recheck are unchanged.
  - **Approving without a draft.** Approving used to copy the version on the
    approver's screen into a new draft, which could bring back older content if
    a newer version had just been published. Approved and Withheld now need a
    saved draft. Choosing either on a live record with no draft starts a Pending
    draft instead, copied by Sanity from the version that is live at that moment
    (`sanity.action.document.edit`). The approver checks it and chooses again.
  - **Restoring Withheld content.** Withheld now stores the same fingerprint and
    revision as Approved, so a restored or edited Withheld draft goes back to
    Pending and can't be published without a fresh decision. A published
    Withheld record always stays Withheld.
- The hidden fields are now `decidedFingerprint` and `decidedRevision`, because
  they cover both decisions. No dataset exists yet, so nothing needs migrating.
- Files: `sanity/approval.ts`, `sanity/approval-requests.ts`,
  `sanity/document-actions.ts`, the approval input, the editing guide, both
  schemas, the three Studio test files and the stand-in server.
- Tests: an older live version can't be approved over a newer one, a new draft
  starts from the current live version, and edited, restored or unproven
  Withheld drafts can't be published.
- Checks: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`
  (255 tests), `pnpm build`, `pnpm knip`, `git diff --check` and Sanity's schema
  validation passed. `/studio` still serves the setup screen.
- Not checked: the hosted Sanity API and a signed-in Studio (phase 4).

## 2026-12-19 — Local Studio pass accepted

- Codex accepted the local Studio pass after running the 255 tests, formatting,
  lint, typecheck, build, Knip and Sanity's schema validation independently.
  This accepts the local code only. Phase 4 stays open until the live walkthrough
  with the firm's project, the `review` dataset and real editor and approver
  accounts.
- Added the guard Codex asked for before the commit: `decideVersion` in
  `sanity/approval-requests.ts` refuses a published record before sending
  anything. The Studio already passed it drafts only. A regression test covers
  Approved and Withheld.
- Checks: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`
  (256 tests), `pnpm build`, `pnpm knip`, `git diff --check` and Sanity's schema
  validation passed.
- Next: the firm's Sanity account and pilot editor access. Phase 5 waits for the
  walkthrough and Hassan's approval.

## 2026-12-20 — CMS batch 8.1: People, Offices and Practices

- Started `feat/cms-models` from the accepted Studio commit (`9f6ae5d`).
  Fixture-only: no Sanity project, and the site still reads `content/`.
- **People** gained the portrait, list order, profile page text, milestones,
  leadership introduction and contact links. **Practices** gained the category,
  summary, image, list order, practice page text, services, contact and people.
- **Practices and offices now need firm approval**, following the plan's
  two-gate rule. An unapproved one drops from person cards and filters; the
  person stays. The local reference documents are Pending, because the firm has
  not confirmed them.
- A person's ID is now their permanent address, as in `content/people.ts`, so
  practice pages can point to them.
- Every Studio field has a label and help text, including the Insights fields
  that had none. A test fails when a new field lacks either.
- "Positions" is read as the position title plus a list order for people and
  practices. Codex or Hassan to say if it meant something else.
- Decisions to review: new adapters sit in `lib/editor/` rather than one folder
  per kind (the plan named `lib/practices/`), because a domain folder needs three
  files. Named matters on practice pages wait for batch 8.3.
- Files: added `sanity/fields.ts`, `sanity/schema.ts`,
  `sanity/practices-schema.ts`, `lib/editor/records.ts`,
  `lib/editor/practices.ts`, `tests/editor-people-practices.test.ts` and
  `tests/fixtures/local-records.ts`; changed the People and Insights schemas, the
  People adapter, `resolveProfile` (accepts a roster for tests), the Studio menu,
  approval types and editing guide.
- Checks: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`
  (273 tests), `pnpm build`, `pnpm knip`, `git diff --check` and Sanity's schema
  validation passed. Draft biographies are not in the browser bundles.
- Not checked: the forms in a signed-in Studio, real image crops and the hosted
  API (phase 4). The adapter keeps the focal point; Sanity's crop is applied
  when real image addresses are built in phase 5.

## 2026-12-20 — CMS batch 8.2: Home, settings and pages

- **Offices** hold the address, phone, note and map position. **Site settings**
  holds the general email, hours, office order, footer text and social profiles.
- **Home page** picks and orders people and practices beside the featured
  articles. Its record is renamed from `homeInsightsSelection` to `homePage`
  while no dataset exists.
- **The Firm, SME retainer, Privacy and Terms** have fixed records based on the
  existing page content. **FAQs** are listed by page.
- Fixed records now use Sanity's own singleton setting instead of our filters.
- The rule that stops a featured article being withdrawn now covers people and
  practices too.
- Decisions to review: Home has no approval of its own, because it only orders
  records that each need one; Home has no office list, because no Home section
  shows one; FAQ headings, the Home hero and story, and the Firm people section
  stay in code.
- Files: added `sanity/settings-schema.ts`, `sanity/pages-schema.ts`,
  `sanity/fixed-documents.ts`, `sanity/faq-templates.ts`,
  `lib/editor/settings.ts`, `lib/editor/pages.ts`, `lib/editor/faqs.ts`,
  `tests/editor-pages.test.ts` and `tests/studio-menu.test.ts`; changed the Studio
  menu, actions, approval types, editing guide, schemas and fixtures.
- Checks: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`
  (297 tests), `pnpm build`, `pnpm knip`, `git diff --check` and Sanity's schema
  validation passed. The menu test builds the real Studio menu offline. While
  writing it, one trial run made an anonymous lookup to Sanity's public API for a
  made-up project named "test"; no project content was sent, and the test now
  uses an address that can't leave the computer.
- Not checked: the forms in a signed-in Studio and the hosted API (phase 4).

## 2026-12-20 — CMS batch 8.3: Matters and clients

- **Selected matters:** one record holds the Home card and the matter's page. It
  appears on Home, on its page and in links, or nowhere.
- **Practice page examples** are separate records. Approving a practice never
  approves the clients named on it.
- **Selected clients:** a name, an optional logo and an order.
- Publication rules are unchanged: today's four matters, two examples and client
  slots are all still pending. No client name was approved or added.
- `resolveExperience` accepts matters from the editor model. Form and "only when
  complete" helpers from batch 8.2 moved into `sanity/fields.ts` and
  `lib/editor/records.ts`, so both batches share them.
- Careers and Awards stay on hold, with no forms.
- Files: added `sanity/matters-schema.ts`, `lib/editor/matters.ts` and
  `tests/editor-matters.test.ts`; changed `lib/experience.ts`,
  `lib/editor/practices.ts`, `lib/editor/pages.ts`, `lib/editor/records.ts`, the
  Studio menu, approval types, editing guide, fixtures and tests.
- Checks: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`
  (309 tests), `pnpm build`, `pnpm knip`, `git diff --check` and Sanity's schema
  validation passed.
- Not checked: the forms in a signed-in Studio and the hosted API (phase 4).
  Client consent and the firm's confirmation of the fields are open.

## 2026-12-20 — Enquiry emails and simulated delivery

- Built the local enquiry workflow on `feat/enquiry-local`, branched from
  `main`. One branded shell holds the firm notification and the visitor
  receipt; HTML and plain text come from the same templates.
  `pnpm email:dev` opens seven previews. iProduce's structure was followed;
  its `@react-email/components` package is no longer supported, so this uses
  `react-email` 6 with `@react-email/ui` for the preview server.
- The Contact action now runs spam check, rate limit, notification, then
  receipt, through in-memory stand-ins for Resend, Turnstile and Upstash. The
  form, its design, its three results and the "Preview only" confirmation are
  unchanged. Design notes and the live-provider checks are in
  `docs/integrations/email.md`.
- The receipt is minimal: it repeats nothing the visitor typed and promises no
  reply or next step. All email wording is a draft for the firm.
- Files: `content/enquiry-emails.ts`, `components/email/`, `lib/email/`,
  `lib/with-timeout.ts`, the Contact action, `tests/enquiry-emails.test.ts`,
  `tests/enquiry-delivery.test.ts` and `tests/fixtures/enquiries.ts`. The email
  modules that run on the server joined ESLint's server-only list.
- Checks: `pnpm format:check`, `lint`, `typecheck`, `test` (253 tests), `build`,
  `knip` and `git diff --check` passed. Knip first listed `formatReceivedAt`, a
  new function nothing else used; it is no longer exported.
- Browser, local only: previews at 320, 390 and 620px with no sideways
  overflow, long text, missing optional fields, images off and simulated dark
  mode. On the Contact form: empty fields, rejection and retry, an 8-second
  timeout then a successful retry, a failed receipt, spam refusal and the
  rate limit, with entries kept after every failure.
- Not verified: real delivery, real mail apps, live spam or rate-limit
  services, and client approval of the wording. Open: Codex's review, Hassan's
  approval of the previews, and the decisions in `docs/integrations/email.md`.

## 2026-12-21 — CMS reference safety, listing rules and practice FAQs

Codex's review of batches 8.1–8.3, pass C. Local and fixture-only; no Sanity
project, dataset or network was used.

- **References:** `referenceId` and `resolveReferences` in
  `lib/editor/records.ts` now drop blank, null, malformed (`_ref` missing,
  empty or not text) and deleted references, and treat a value that is not a
  list as empty, instead of failing. Single references (a practice's contact,
  a milestone's person, an example's or question's practice) use the same
  helpers. `lib/insights/editor-data.ts` uses `referenceId` too, keeping its
  stricter rule that an article with an unresolved author or practice is
  skipped.
- **Listing rules:** practices are listed by one rule (approved or previewed
  pending, a unique address, a name, a summary and a category) and offices by
  another (the same plus a name and an address). People, Home, matters and the
  practice pages use `listedPracticeKeys`; Contact, the footer and people's
  office filters use `listedOfficeKeys`. Before, a person could point at a
  practice or office that had no page or Contact entry. `ReferenceEditorDocument`
  moved to `records.ts`, and the local practice and office reference records
  now carry their summary, category and address, so today's output is
  unchanged.
- **Practice FAQs:** the `faq` document has a new place, "Practice area pages",
  with a practice picker that only shows (and is only required) there. Studio
  lists them under FAQs with their own starting template.
  `projectPracticeFaqs` feeds the practice page's existing `detail.faqs` slot,
  with the shared FAQ heading. Questions are optional and need their own
  approval, and they wait for the practice's detail text like the rest of the
  detail. `projectPracticeEditorData` now takes `{ examples, faqs }`.
- **Help text:** the office address and practice summary say that leaving them
  blank removes the record from every page. The new fields follow the same
  "where it appears, what to enter, what happens if blank" pattern.
- Files: `lib/editor/{records,practices,settings,faqs,matters,pages}.ts`,
  `lib/people/editor-data.ts`, `lib/insights/editor-data.ts`,
  `sanity/{pages-schema,structure,faq-templates,settings-schema,practices-schema}.ts`,
  `sanity/README.md`, new `tests/editor-references.test.ts`, updated tests and
  fixtures, `docs/integrations/sanity.md`, `docs/routes/practice-areas.md`,
  `docs/handover-checklist.md`.
- **Local verification:** `pnpm format:check`, `pnpm lint`, `pnpm typecheck`,
  `pnpm test` (325 tests), `pnpm knip`, `pnpm build`, `sanity schema validate`
  (0 errors, 0 warnings) and `git diff --check` passed. Built browser files hold
  no draft biography or pending matter text. Three older tests used office and
  practice records without an address or summary; they were completed so they
  still test what they were written for. knip flagged `listedPractices` and
  `listedOffices` as unused exports; both are now module-private.
- **Not verified:** the practice picker and the new FAQ list in a signed-in
  Studio, and the site reading Sanity (the site still reads `content/`).
- **Remaining gates:** Codex's re-review, the phase 4 Studio walkthrough with
  the firm's account, and the firm's confirmation of fields and wording.

## 2026-12-21 — Insights drafts follow the shared version rules

Codex's re-review of the CMS branch, to resolve before phase 6. Local and
fixture-only.

- **Before:** an Insights draft without an address crashed the preview, and a
  draft that tried to change its address removed the published article from it.
- **After:** `lib/insights/editor-data.ts` uses `addressedRecords`, the rule
  People and the other records use, instead of its own copy. Unfinished
  documents (no title, type, date, text or author, or a broken reference or
  image) are set aside before versions are chosen, so the published article
  stays. A finished draft marked Withheld still hides the article in the
  preview. Public reads are unchanged for finished articles.
- Studio's Insight address check now uses the shared `permanentKey` too;
  `stableInsightSlug` is gone.
- Files: `lib/insights/editor-data.ts`, `sanity/insights-schema.ts`,
  `tests/insights-editor.test.ts`, `sanity/README.md`,
  `docs/integrations/sanity.md`, `docs/handover-checklist.md`.
- **Local verification:** `pnpm format:check`, `pnpm lint`, `pnpm typecheck`,
  `pnpm test` (328 tests), `pnpm knip`, `pnpm build`, `sanity schema validate`
  and `git diff --check` passed. Built browser files hold no draft biography or
  pending matter text. New tests cover drafts with no, blank or invalid address,
  each missing field, an attempted address change, blank optional fields and a
  withheld draft.
- **Not verified:** a signed-in Studio and a real Sanity preview.
- **Remaining gates:** Codex's re-review and the phase 4 Studio walkthrough.

## 2026-12-21 — Safe Insights text and downloads, protected addresses

Codex's final CMS correction. Local and fixture-only.

- **Before:** a download without a label, or a half-filled takeaways box, in any
  document crashed every Insights read, public ones included. When the
  published article was incomplete, a draft could take a new address.
- **After:** public reads never open drafts. Versions are chosen before articles
  are checked, so the published address holds even if that article cannot
  render. Text, sources and downloads are checked field by field
  (`contentIssues`, moved from the repository into
  `lib/insights/content-rules.ts` and shared with it).
- **Also closed:** a draft with a blank link or citation, or a revision date
  before its publication date, hid the published article in the preview.
  Images inside the text were not converted from Studio's format, so an article
  with one would never have shown.
- `hasText` now accepts any value and is false for anything but text.
- Files: `lib/insights/content-rules.ts` (new), `lib/insights/editor-data.ts`,
  `lib/insights/repository.ts`, `lib/editor/records.ts`, `lib/content.ts`,
  `tests/insights-editor.test.ts`, `tests/insights.test.ts`,
  `sanity/README.md`, `docs/handover-checklist.md`.
- **Local verification:** `pnpm format:check`, `pnpm lint`, `pnpm typecheck`,
  `pnpm test` (332 tests), `pnpm knip`, `pnpm build`, `sanity schema validate`
  and `git diff --check` passed. Built browser files hold no draft biography or
  pending matter text. Codex's cases failed before the fix and pass now.
- **Not verified:** a signed-in Studio and a real Sanity preview.

## 2026-12-21 — Enquiry email design and submission IDs

Codex's review of the enquiry branch, passes A and B. Local work only; nothing
was sent and no provider is connected.

- **Email design (A):** both emails share a new letterhead
  (`components/email/email-shell.tsx`): navy masthead with the white logo and
  a "Website enquiry" label, Georgia serif heading with a short navy rule,
  hairline dividers and a signature naming the firm in text. The notification
  has a fixed "New enquiry" heading with the arrival time and reply note
  beneath, then the reason (with area of law or topic), the sender (with
  organisation), the message in a navy-ruled block, and the email and phone
  rows last (`enquiryOverview` in `lib/email/enquiry-details.ts`). The receipt
  follows the Contact confirmation: green "Enquiry received" line with a tick,
  serif heading, and the existing acknowledgement, confidentiality and
  relationship wording, unchanged. The masthead colour is also a background
  image so apps that darken emails keep the logo readable.
- **Submission IDs (B):** the form creates a `crypto.randomUUID()` per
  submission (`hooks/use-enquiry-form.ts`), keeps it for retries and double
  clicks, and replaces it after a confirmation or "Send another enquiry". The
  Server Action refuses a missing or malformed ID. Email keys are the ID plus a
  short fingerprint of the details (`enquiryKey`), replacing the permanent
  content hash. The simulated provider shares one send between simultaneous
  attempts with the same key.
- **Uncertain delivery (B):** a provider refusal still returns `failed`
  ("We couldn't send your enquiry"). No answer within 8 seconds, or a lost
  connection, now returns `uncertain` ("We couldn't confirm your enquiry was
  sent", saying that trying again will not send a second copy). Both keep the
  entries. New wording in `content/contact-page.ts` is a draft for the firm.
- Files: `components/email/*`, `content/enquiry-emails.ts`,
  `content/contact-page.ts`, `lib/email/enquiry-details.ts`,
  `lib/email/send-enquiry.ts`, `lib/email/simulated-services.ts`,
  `lib/enquiry.ts`, `hooks/use-enquiry-form.ts`,
  `components/contact/enquiry-form.tsx`, `enquiry-arrival.tsx`,
  `app/(site)/contact/actions.ts`, tests, `docs/integrations/email.md`,
  `docs/routes/contact.md`, `docs/handover-checklist.md`.
- **Local verification:** `pnpm format:check`, `pnpm lint`, `pnpm typecheck`,
  `pnpm test` (256 tests), `pnpm knip`, `pnpm build` and `git diff --check`
  passed. New tests cover a retried submission, three simultaneous attempts,
  an identical deliberate new submission, changed details after a failure,
  malformed submission IDs, uncertain timeouts and the notification's reading
  order. Both emails were rendered before and after at desktop, 390 and 320px,
  with the longest allowed text, required fields only, images off, simulated
  dark mode (full colour inversion, masthead left alone) and plain text. In the
  browser at `localhost:3002/contact`: a slow provider showed "couldn't
  confirm", the retry reused the same ID and was received, an identical new
  submission got a new ID, and a refusal showed "couldn't send" with every
  entry kept. knip flagged `submissionIdSchema` and `EnquiryDetail` as unused
  exports after the refactor; both are now module-private.
- **Not verified:** real mail apps (Gmail, Outlook, Apple Mail) and their real
  dark modes, live Resend idempotency, Turnstile, Upstash and delivery.
- **Remaining gates:** Codex's re-review, Hassan's approval of both emails and
  the new failure wording, the firm's approval of all wording, and the live
  provider stage.

## 2026-12-21 — Enquiry emails: second design pass

Hassan asked for a stronger design after reviewing the first pass. Local only;
nothing is sent.

- **Shared layout:** the logo, label and title now sit together in one navy
  opening, like the site's page headers, and the email closes on the footer's
  deep navy. The short navy rule and most hairlines are gone. Phones show the
  email edge to edge.
- **Notification:** reason and sender side by side, the message in larger text
  without the side rule, and a pale-blue panel with the contact details and a
  new "Reply by email" button (`replyLink` in `lib/email/enquiry-details.ts`).
- **Receipt:** the acknowledgement leads in serif, and the confidentiality and
  relationship notes share one panel. Wording is unchanged; the firm's name no
  longer splits across lines.
- **Dark-mode correction:** the first pass put a pale label on the protected
  masthead, where an app that swaps text colours would make it dark on navy.
  Only the logo sits on the protected band now.
- Files: `components/email/{email-shell,enquiry-notification,enquiry-receipt}.tsx`,
  `content/enquiry-emails.ts`, `lib/email/enquiry-details.ts`,
  `tests/enquiry-emails.test.ts`, `docs/integrations/email.md`.
- **Local verification:** `pnpm format:check`, `pnpm lint`, `pnpm typecheck`,
  `pnpm test` (259 tests), `pnpm knip`, `pnpm build` and `git diff --check`
  passed. Rendered at 640, 390 and 320px with the longest allowed text,
  required fields only, images off, simulated dark mode (full colour swap,
  logo band left alone) and plain text.
- **Not verified:** real mail apps and their dark modes, and how the reply
  button behaves in them.
- **Remaining gates:** Codex's re-review, Hassan's approval of both emails and
  the firm's approval of all wording.

## 2026-12-21 — Two email designs and lasting uncertainty

Codex's re-review found one enquiry correction. Hassan asked for a centred
header, a better footer and separate designs for staff and visitors. Local
only; nothing is sent.

- **Uncertain outcomes:** an enquiry that may have arrived no longer turns into
  "couldn't send" when a retry is rate-limited or refused. `failureAfter`
  (`lib/enquiry.ts`) keeps it uncertain until it is received. Only
  `DeliveryRejected` or a problem before sending counts as a certain failure;
  a lost connection, which used to count as a rejection, is now uncertain.
- **Receipt:** centred logo and title, the notes without a panel, and a white
  foot with the offices, email and Privacy Policy in place of the dark band.
  Wording above the foot is unchanged. The office list and links are new.
- **Notification:** a plain work item with no logo or images. The reply button
  moved to the top. The "images off" preview went, as there are none to block.
- Law-firm footers looked at for reference: Slaughter and May and Aluko &
  Oyebode, both office directories with legal links beneath.
- Files: `lib/enquiry.ts`, `lib/email/send-enquiry.ts`,
  `lib/email/simulated-services.ts`, `hooks/use-enquiry-form.ts`,
  `components/email/*`, `content/enquiry-emails.ts`, both enquiry tests,
  `docs/integrations/email.md`, `docs/routes/contact.md`,
  `docs/handover-checklist.md`.
- **Local verification:** `pnpm format:check`, `pnpm lint`, `pnpm typecheck`,
  `pnpm test` (265 tests), `pnpm knip`, `pnpm build` and `git diff --check`
  passed. New tests cover a lost connection, a failure before sending, and an
  accepted enquiry whose confirmation times out followed by a rate-limited
  retry, through the real Contact action. The same sequence was run in the form
  at `localhost:3002/contact`: the retry was refused as rate-limited and the
  form still said "We couldn't confirm", with the entries kept. Both emails
  were rendered at 640, 390 and 320px with long text, required fields only,
  images off (receipt), simulated dark mode and plain text.
- **Not verified:** real mail apps and their dark modes, and live providers.
- **Remaining gates:** Codex's re-review, Hassan's approval of both designs,
  and the firm's approval of the wording and office details. The combined
  integration branch waits for that review.

## 2026-12-21 — Internal enquiry email: case-file design

Hassan found the plain notification too simple. Local only; nothing is sent.

- The notification is now laid out like the cover of a case file: navy title
  block with a date panel, a pale-blue band with the reason, sender and reply
  button, and the message in serif. Still no images. Content and reading order
  are unchanged; `enquiryOverview` now returns the date and time separately.
- The visitor's receipt is unchanged. Lighter versions of its office list were
  drawn for discussion only; Hassan's choice is open.
- Files: `components/email/enquiry-notification.tsx`,
  `content/enquiry-emails.ts`, `lib/email/enquiry-details.ts`,
  `tests/enquiry-emails.test.ts`, `docs/integrations/email.md`.
- **Local verification:** `pnpm format:check`, `pnpm lint`, `pnpm typecheck`,
  `pnpm test` (265 tests), `pnpm knip`, `pnpm build` and `git diff --check`
  passed. Rendered at 640, 390 and 320px with long text, required fields only,
  "Something else", simulated dark mode and plain text.
- **Not verified:** real mail apps and their dark modes.

## 2026-12-21 — Enquiry emails: compact offices, no header date

Hassan chose one line per office for the receipt, which keeps every address and
shortens the footer on phones, and questioned the date in the internal header.

- The receipt lists each office on its own line, with Lagos marked as the
  liaison office. No address was shortened.
- The notification's date panel is gone. The arrival time moved to the small
  print, and the reply button took its place in the title block.
- Files: `components/email/enquiry-receipt.tsx`, `enquiry-notification.tsx`,
  `content/enquiry-emails.ts`, `lib/email/enquiry-details.ts`,
  `tests/enquiry-emails.test.ts`, `docs/integrations/email.md`.
- **Local verification:** `pnpm format:check`, `pnpm lint`, `pnpm typecheck`,
  `pnpm test` (266 tests), `pnpm knip`, `pnpm build` and `git diff --check`
  passed. Both emails rendered at 640, 390 and 320px, with long text, required
  fields only and simulated dark mode.
- **Not verified:** real mail apps and their dark modes.
- **Remaining gates:** Codex's re-review and the firm's approval of the wording
  and office details.

## 2026-12-21 — Internal enquiry email: reply button at the end

- Hassan did not want the reply button in the header. It now follows the
  message and contact details, and the title block holds only the title.
- Files: `components/email/enquiry-notification.tsx`,
  `docs/integrations/email.md`.
- **Local verification:** `pnpm format:check`, `pnpm lint`, `pnpm typecheck`,
  `pnpm test` (266 tests), `pnpm knip`, `pnpm build` and `git diff --check`
  passed. Rendered at 640 and 390px, with required
  fields only and simulated dark mode.

## 2026-12-21 — Internal enquiry email: footer

- Hassan asked for an internal footer, using iProduce Africa's internal emails
  as the reference. The notification now ends with a pale band: firm name,
  website and an internal-use note. The note's wording is a draft for the firm.
- The arrival time no longer says "(Nigerian time)"; it is still Lagos time.
- Files: `components/email/enquiry-notification.tsx`,
  `content/enquiry-emails.ts`, `lib/email/enquiry-details.ts`,
  `tests/enquiry-emails.test.ts`, `docs/integrations/email.md`.
- **Local verification:** `pnpm format:check`, `pnpm lint`, `pnpm typecheck`,
  `pnpm test` (266 tests), `pnpm knip`, `pnpm build` and `git diff --check`
  passed. Rendered at 640 and 390px, with required fields only and simulated
  dark mode. Real mail apps are not tested.

## 2026-12-21 — Enquiry emails: one footer each

- Hassan found the footer plus a separate line below it awkward. Each email now
  ends with a single footer. The internal one holds the firm's name, the
  internal-use note, and the website and arrival time; the visitor's one now
  includes "If you did not send an enquiry…".
- Files: `components/email/*`, `content/enquiry-emails.ts`,
  `docs/integrations/email.md`.
- **Local verification:** `pnpm format:check`, `pnpm lint`, `pnpm typecheck`,
  `pnpm test` (266 tests), `pnpm knip`, `pnpm build` and `git diff --check`
  passed. Rendered at 640 and 390px, with required fields only and simulated
  dark mode. Real mail apps are not tested.

## 2026-12-21 — Combined CMS and enquiry branch for review

`feat/cms-enquiry-integration` starts from `feat/cms-models` and merges
`feat/enquiry-local`, both after Codex's review. Local only; not pushed.

- Conflicts were in `package.json`, `pnpm-lock.yaml`, this log and the
  handover checklist; no application code conflicted. React stays at the CMS
  branch's 19.3.1, with React Email added. The combined lockfile holds no
  package version that was not already on one of the branches.
- **Local verification:** `pnpm format:check`, `pnpm lint`, `pnpm typecheck`,
  `pnpm test` (377 tests), `pnpm knip`, `pnpm build`, `sanity schema validate`
  and `git diff --check` passed on the merged code. Built browser files hold no
  draft biography, pending matter or email template text.
- The production build was run locally: the main pages, a sample article with
  its download, Contact and `/studio` load. A test enquiry reached its
  confirmation, and the Studio says no project is set.
- **Remaining gates:** Codex's review of this branch. Sanity, Resend,
  Turnstile, Upstash and deployment stay unconnected until the firm confirms
  its accounts and each connection is approved.

## 2026-12-21 — Combined CMS and enquiry branch accepted

Codex accepted `feat/cms-enquiry-integration` at `687dbd3` after an independent
review: all 377 tests, the production build, formatting, lint, typecheck and
Knip passed, Sanity schema validation reported no errors or warnings, the
earlier Insights findings are resolved, and the long-message email renders
correctly on desktop and mobile.

- The reviewed work moves into `feat/sanity-cms` as a fast-forward, keeping
  every commit. `main` stays at `46de268`.
- **Files:** this log, `docs/handover-checklist.md` and `docs/roadmap.md`.
- **Remaining gates:** the firm's accounts, then live tests of the Studio,
  preview, page refresh, email delivery, Turnstile and rate limits. Each
  connection needs its own approval. Real mail apps are not tested, and the firm
  has not yet approved the email wording.

## 2026-12-22 — Firm accounts and local review Studio

The firm provided access to its Sanity and Resend accounts. Sanity's onboarding
created the firm organisation and website project with a temporary Growth
trial. Its automatically created public `production` dataset is unused; the
separate `review` dataset is private and is reserved for disposable samples.

- Allowed the local Studio origin, `http://localhost:3000`, with credentials
  in the Sanity project. Set the project ID and `review` dataset in the
  ignored local environment file.
- **Observed checks:** started the local development server, opened `/studio`
  in Dia, signed in using the firm's existing session and confirmed that the
  Content menu and empty Insights list load. The Sanity dashboard lists
  `review` as Private and the localhost origin with credentials allowed.
- Resend's firm account opens and has no domains added. Sender and DNS
  decisions remain pending. No API read token, refresh webhook or enquiry
  service has been connected.
- **Remaining gates:** the pilot editor and approver accounts and role tests,
  sample content and asset/access walkthrough, and a decision on the Sanity
  plan before the trial ends. The trial's automatic fallback must not expose
  firm content. Phases 2–4 are still open, as are protected hosting, public
  reads, preview, refresh and production migration.

## 2026-12-22 — Website admin address

Hassan chose `/admin` as the firm's editor-facing address. Moved the existing
Studio route and layout to `app/admin/`, updated the Sanity base path and added
a temporary redirect from `/studio` to `/admin` that preserves nested editing
paths and query parameters. The same private review dataset and approval rules
apply, and the existing local origin remains valid.

- **Verification:** `pnpm format:check`, `pnpm lint`, `pnpm typecheck`,
  `pnpm knip`, `pnpm test` (378 tests), `pnpm exec sanity schema validate`
  (0 errors/warnings), `pnpm build` and `git diff --check` passed.
- The signed-in Content menu and Insights list loaded in Dia at `/admin`.
  Local HTTP checks returned 307 for `/studio` and a nested Insights URL,
  preserved the query string, and returned 200 with no-index metadata for
  `/admin` and its nested route. Neither address appeared in the sitemap.
- The pilot editor/approver walkthrough, sample content, live website reads,
  preview, refresh and email service remain separate gates.

## 2026-12-22 — First review dataset walkthrough

Used the firm's signed-in administrator account in the local Studio at
`/admin` against the hosted private `review` dataset. Created only disposable
records labelled REVIEW SAMPLE, including an author, a practice and Article A.

- Approved and published the practice and author. Before publishing the
  practice, editing its approved draft reset its status to Pending and disabled
  Publish. A fresh approval enabled publishing.
- Selected the existing sample author and practice through the article's
  reference fields. Article A had a disabled Publish button while Pending,
  became publishable on approval and published successfully.
- Changed the article title to Article B. The draft reset to Pending and
  Publish was disabled; the Published tab still showed Article A. Attempting
  to regenerate the address raised the published-address validation error.
  Restored the original address.
- Uploaded a synthetic image and a disposable text download to the draft.
  The Studio required image alt text and credit and a download label, which
  were supplied. The crop dialog displayed all four aspect-ratio previews.
  Saving a changed crop or hotspot is still to be checked.
- Reapproved and published Article B at the original address. Choosing
  Withheld with no draft started a Pending draft and displayed instructions
  to review it before deciding again. The second choice saved Withheld;
  changing the title to Article C reset the draft to Pending.
- Published the Home singleton with the sample article selected. Setting
  the draft to Withheld left Publish disabled, Delete was disabled and the
  Published tab's Unpublish button was disabled. Removed the sample reference,
  published Home again, and verified both Publish and Unpublish became
  available. The Unpublish confirmation opened and was cancelled.
- The approval badge showed the draft's decision even on the Published tab.
  Added the explicit draft label when both versions exist and the published
  version's approval in the badge tooltip. Confirmed the draft label in
  both tabs in the signed-in Studio.
- Code checks after the badge change: format, lint, typecheck and all 378
  tests passed. The test suite needed loopback permission for its mock
  Sanity server.
- An unauthenticated hosted API query for Insights in `review` returned an
  empty result. The sample download's direct CDN URL returned HTTP 200 without
  authentication and its bytes matched the uploaded file. This confirms the
  need to upload only material cleared for that audience even in review.
- Left Article B published, Article C Pending and Home without featured
  articles to continue the role walkthrough. Separate editor and approver
  accounts, the remaining approval, restore, withdrawal and concurrent-edit
  scenarios, and agreement on the
  ongoing Sanity plan are still open. Phases 2–4 remain unticked. The website
  still uses local fixtures; no live read token, preview, webhook or email
  provider was connected.

## 2026-12-22 — Hosted review and handover preparation

Hassan reported adding his named Vextra account as a temporary administrator
and updating the firm's administrator display name. The membership and
restricted editor checks are pending. He also reported low text visibility
in the Studio's dark mode; the public site's root styles and the Studio theme
share the document, so the contrast needs reproduction and verification in
both schemes before handover.

- Updated the roadmap and checklist with the protected hosted review target,
  role verification, Studio contrast check and recorded CMS tutorial.
- Documented the domain-free Resend test sender and temporary sending-access
  key workflow. The dashboard was unavailable while the Mac was locked;
  no key was created and no message sent. The enquiry form remains simulated.
- The phased integration plan and production approval gates still apply.
  Formatting and whitespace checks passed for these documentation changes.

## 2026-12-23 — Protected review integration

Hassan approved implementing the protected hosted Sanity review and preparing
the temporary Resend key. Verified the named firm administrator and Hassan's
temporary Administrator and Editor membership. A restricted-role walkthrough
remains pending.

- The Resend dashboard lists the local-test key with Sending access. Stored
  it in the ignored local environment; no test email was sent.
- Created separate Sanity Viewer tokens for published-only reads and
  authenticated draft preview, expiring on 22 January 2027. The website uses the
  private review dataset only when explicitly enabled; both tokens are server
  credentials. The six Sanity settings were stored on Vercel's
  `feat/sanity-cms` Preview environment only. The existing preview URLs redirect
  unauthenticated requests to Vercel Authentication. Allowed the precise
  branch hostname with credentials in Sanity.
- Scoped the public site's body colour, font and colour scheme away from
  Studio. The previously faded heading and input text were legible in the
  dark-mode browser walkthrough.
- The server projected untouched Sanity documents through approval
  fingerprint checks and the existing Insight adapter. The listing and detail
  displayed published sample Article B with the sample author, practice and
  image; the 129-byte download and branded share image returned HTTP 200.
  The sitemap included the sample address and the former demo address returned 404. The draft Article C did not render to a normal request.
- The Studio's Website preview rendered pending Article C inside the
  existing website layout. The enable endpoint returned 401 without a
  secret, and 400 for an external destination. The locally signed refresh
  handler returned 401 for an invalid signature, 403 for the wrong dataset
  and 200 for a valid sample event.
- The 381 tests, lint, typecheck, Knip and the local-mode production build
  passed. The preview delivery and actual Sanity webhook event still need the
  hosted checks. The live connections still use disposable review content.

## 2026-12-23 — Review content batches

- The Preview deployment of `851ba5f` is Ready on Vercel. The branch is
  protected by Vercel Authentication; an unauthenticated request redirected
  to sign-in. The branch origin is in the Sanity CORS list. The application
  webhook receives and validates signed requests locally. Vercel's dedicated
  automation bypass is awaiting Hassan's approval, and the Sanity CLI needs
  an administrator sign-in before the webhook can be registered.
- Connected the existing editor models to the review site's server reads in
  `lib/editor/site-content.ts` and `lib/editor/sanity-review.ts`. All
  adapters verify approval before adding media fields. People, profiles,
  practice catalogue and detail, Home selections, page FAQs, Site settings,
  office details, Firm and SME sections, Privacy and Terms, matters, clients
  and practice examples use the same snapshot. Local fixture mode and the
  original publication gates remain available. The practice enquiry picker
  and server validation use the published catalogue; email delivery is still
  simulated.
- The 384 tests passed, including shared approval and reference checks and
  connected practice enquiry validation. TypeScript, ESLint and both local
  fixture and review production builds passed. The connected production
  build returned HTTP 200 for Home, the sample practice and its share image,
  People, Insights, the article and its download, Contact, Firm, SME and both
  legal routes. The sitemap contained the sample practice and article.
  Neither the demo article nor the incomplete sample profile resolved.
  Selected matters returned 404 because no approved sample matters exist.
- Still to verify in the signed-in hosted review: all actual editor screens,
  role restrictions, the Home sample selection, complete profile, office
  details, FAQs, Firm/SME copy, legal pages, consent-gated matters and client
  records, and publication-triggered refresh. The Studio tutorial and editor
  handover stay on the checklist. The private review dataset contains only
  disposable sample data; production setup and launch remain gated.

## 2026-12-23 — Empty Firm page heading

Hassan's hosted screenshot showed the header overlapping the facts section
because the review dataset had no approved Firm hero. The Firm page retains
a compact navy page heading and normal header clearance when the hero is
unavailable. Complete approved hero content restores the existing layout.
The other unpublished sections continue to be omitted. Formatting, lint,
TypeScript, all 385 tests and the review-mode build passed. The generated
Firm page has one heading and the desktop header clearance; the updated
hosted appearance still needs a visual check.

## 2026-12-23 — Hosted review webhook and editor navigation

- Hassan explicitly approved the project automation credential. Created and
  stored it privately, and authenticated the Sanity CLI using his named
  administrator account. Registered the enabled document webhook for the
  private review dataset. Ordinary unsigned hosted requests still redirect
  to Vercel authentication.
- The hosted endpoint accepted a correctly signed review event (200), refused
  an invalid signature (401), and refused the wrong dataset and project (403
  each). Hosted Home, People, Practices, Insights, the sample article and
  download, sitemap and Firm page returned 200 with authorised access.
- A disposable article was created as Pending, approved, edited, and the
  stale publish request was refused with HTTP 409 by Sanity. Fresh approval
  and publish delivered HTTP 200 in Sanity's own webhook log, and its new
  address and listing appeared on the hosted website. The sitemap remained
  stale on both attempts. Both disposable records were cleaned up.
- Explicitly invalidate the rendered sitemap alongside the shared data cache.
  Expanded the safe draft-preview destinations to cover remaining CMS-owned
  pages, and added page-location links for the Studio documents. The
  corrected build and the actual create, revision and withdrawal walkthrough
  are to be verified on the new deployment.

## 2026-12-23 — Hosted Sanity publication and model proof

- The rendered sitemap continued serving a cached XML page even after path
  invalidation. Changed the connected review sitemap to request-time rendering
  while preserving the shared tagged Sanity data cache and the static
  presentation sitemap. The corrected deployment passed the real lifecycle.
- A new disposable article remained absent while Pending. Changing the saved
  draft after approval made the stale publish action fail with HTTP 409.
  Fresh approval and publish produced a real Sanity webhook HTTP 200, and the
  article appeared at its new URL in the listing and sitemap. A pending
  revision left the original live. Reapproval and publish delivered another
  200, displaying the revision at the same URL. Unpublishing delivered 200,
  returned 404 on the article page, and removed its listing and sitemap
  links. The disposable document was deleted after the test.
- Hosted authenticated preview displayed pending Article C while the ordinary
  hosted page showed approved Article B. People, Firm, SME, Contact, Privacy
  and Terms all opened in draft mode. An external destination was refused;
  leaving preview cleared the draft cookie. The temporary preview-secret
  document was removed.
- Temporarily created and approved synthetic records for People/profile,
  Practice, Office, Site settings, Home selection, FAQs, Firm, SME, both
  legal documents, matters, clients and practice examples. The hosted
  routes rendered their markers, including the Home article, person,
  practice, client, matter and FAQ selections. The sitemap added the new
  profile, practice and matter addresses. Restored Home and removed all
  temporary test records, then verified the protected site no longer showed
  them.
- Formatting, lint, typecheck, Knip and all 393 tests passed, and the local
  fixture and connected review builds passed. A separate restricted Editor
  account and UI role walkthrough remain open. Only the administrator
  session was exercised against the real provider; the Studio permission
  restriction is still to be demonstrated independently.
- The full original presentation is kept as a separate protected branch
  `review/presentation`, using the existing local fixture source. The
  six Sanity settings apply only to `feat/sanity-cms`. This preserves the
  complete prior preview for design review while the CMS review is used
  for workflow testing. The firm's final content and production setup
  remain subject to their existing approvals.

- The separate fixture-backed deployment at `c600415` is Ready. Anonymous
  access redirects to Vercel authentication. An authenticated check returned
  HTTP 200 across Home, Firm, People/profile, Practices/detail,
  Insights/article, Experience, Contact, SME, Privacy, Terms, sitemap
  and the disconnected Studio setup screen. The existing content markers
  matched, and disposable CMS markers were absent.

## 2026-12-23 — Review closeout and training decision

- The final documented CMS deployment and the full presentation both returned
  302 to unsigned visitors. The connected sample Article B and the original
  Firm presentation content opened successfully with authorised access; a
  signed refresh request returned 200 on the final CMS deployment.
- Sanity's schema validator returned zero errors and warnings. A secret scan
  of tracked changes since Claude's accepted checkpoint found no credential
  values. Verified current Sanity membership: Mustapha is Administrator and
  Hassan has Editor plus Administrator.
- Hassan chose to defer the separate real Editor-role walkthrough to the
  firm's training session. Keep the checklist open for that test and the
  remaining signed-in Studio UI checks. Technical review workflow, connected
  reads, preview and webhook are verified; final content, production setup
  and real email delivery remain separate delivery stages.

## 2026-12-23 — CMS handover cleanup

Hassan approved the simpler one-person management hierarchy. The Studio menu
now gives Home, Insights, People and Practice areas direct access, with Firm
information and Management groups for less frequent tasks. Collection menus
list All first and retain Needs firm approval and Withheld shortcuts; the
separate Approved shortcut was redundant with the all-records view and its
approval label. Document types, permissions and approval/publish rules stay
the same.

Replaced the dense Editing guide with four short, clearly headed sections on
navigation, the edit/approve/publish workflow, content and withdrawal checks,
and who to ask for help. Reviewed the component in isolated Chrome at a
desktop width in light mode and a 390px-wide simulated pane in dark mode.
The signed-in Studio UI walkthrough remains part of firm training.

Consolidated repeated and stale milestone history in the roadmap and the CMS
checklist, moving readers to the existing log and handoff evidence. Split
verified technical completion from outstanding firm confirmation, production
migration, asset access and training checks. Updated the root and Sanity
READMEs and integration plan to describe the current workflow.

Checks: format, lint, typecheck, Knip, all 394 tests, Sanity schema validation
(zero errors and warnings), connected review and disconnected fixture builds
passed. The full presentation remains a separately protected review.

## 2026-12-23 — Remaining delivery scope consolidated

Reconciled the handover checklist with the agreed proposal, current client
alignment and the hosted CMS proof. The checklist now groups the remaining
firm inputs, approved-content migration, live enquiry services, production
release and handover. Historical implementation evidence remains in this log
and the review handoff. Careers and Awards remain deferred. The initial
migration allowances and redirect allowance are preserved; nine practices
still need written acknowledgement.

Existing draft content will be confirmed with the firm before migration.
The original protected presentation remains the reference for the draft
content. No content was imported, no credentials were changed and no
production services were activated in this documentation pass.

## 2026-12-24 — Final Sanity review and unfinished draft protection

Reviewed the approval and revision safeguards, preview boundary, reference
resolution, address handling and signed refresh path. A draft that retained
its address but lost required card text could hide an existing published
person, practice, office or matter in the editor preview. The public reader
was already unaffected.

The addressed adapters now retain the published record while that draft is
unfinished. Insights uses the same selected person and practice versions as
the site catalogue, preserving author and category links. Added three
regression tests for connected directory/office/Home references, Insight
authors and categories, and matter cards.

Formatting, lint, typecheck, Knip, all 397 tests, connected review build and
fixture-mode build passed. Sanity schema validation returned zero errors and
warnings. Read-only hosted checks returned six published documents/assets
and no drafts, while anonymous queries returned no records. Both protected
Vercel review origins returned HTTP 302 to unauthenticated visitors. No
review documents or provider credentials were changed during this audit.
The restricted Editor walkthrough remains deferred to training, and approved
content migration and production activation remain open.

Hassan authorised setting up Turnstile and Upstash while the firm confirms
its domain and content. Account provisioning and review testing are the
next steps; the enquiry form remains simulated and live Resend delivery
remains gated.

## 2026-12-24 — Simpler CMS publishing

Hassan approved replacing the custom approval system with Sanity's own edit,
preview and publish. Removed the approval statuses, version fingerprints,
approver role check and custom Publish button. Publishing is now the approval,
with two built-in roles: Administrator and Editor.

- **Client agreement.** Matters, practice page examples and clients have one
  required box, "The client has agreed to be named on the website". Publish stays
  off until it is ticked, the website checks it again, and a duplicate starts
  unticked.
- **Menu and help.** Insights, People and Practice areas open straight to their
  records, Matters and clients moved to the first screen, and the Editing guide
  was rewritten around making a change and taking something off the website.
- **Preview.** A draft previews as it will publish, legal text included. "Leave
  preview" loads a fresh page, so its banner goes away.
- **Outages.** The refresh webhook checks that Sanity can be read before clearing
  cached pages. Reads give up after eight seconds. The enquiry form falls back to
  the site's own contact details.
- **Launch.** Breadcrumbs, back links and the leadership card link to CMS records
  once the site is indexable. Search engine details and the visitor receipt use
  the published contact details. Production settings are prepared and off.

Main files: `sanity/`, `lib/editor/sanity-review.ts`, `lib/editor/records.ts`,
`app/api/sanity/revalidate/route.ts`, `app/(site)/contact/actions.ts`,
`lib/structured-data.ts` and the shared link components. Rules are in
[the Sanity plan](integrations/sanity.md) and `sanity/README.md`.

Checks: format, lint, typecheck, 378 tests, Sanity schema validation (no errors
or warnings) and the fixture build passed. Hassan
approved removing `@noble/hashes`, which only the old approval code used, and Knip
is clean. Review and
launch builds were also run in an isolated copy against a fake Sanity server:
no draft or unagreed client appeared on 15 pages, pages stayed up while Sanity
was down or hanging after a publish, and an unpublished matter disappeared at
once. The fake server does not prove how the hosted Sanity API behaves.

Checked the signed-in Studio on localhost against the review dataset, on desktop
and 375px wide, light and dark, though not every screen in every combination.
With Hassan's approval, removed the old approval fields from the sample author,
practice and draft article, then used temporary records:

- An unticked client could not be published; ticked, it published and reached
  Home. An edit showed only in the preview until published, and "Leave preview"
  cleared the banner. A duplicate started unticked.
- Unpublishing took the client off Home. Sanity refused to unpublish a practice
  that an example still used, named the example and changed nothing.
- All four temporary records were deleted afterwards.
- Fixed in the Editing guide: missing step numbers, where Unpublish is (under
  **Published** at the top of a record), and the empty screen that follows it.

Open: the published sample article keeps its old fields, which the website
ignores, until its draft is published. The check used Hassan's own account, so an
Editor account is still untested.

Codex reviewed the change on 24 December and approved it for the protected review
site. It reran the checks and found three issues that belong to launch preparation,
now on the [checklist](handover-checklist.md): withdrawals during a Sanity outage,
enquiries about a practice that exists only in Sanity, and environment checks for
the Studio and the live site.

Committed as `8b561ab`, pushed and deployed to the protected review site, then
checked there in the signed-in Studio with a temporary client and practice:

- An unticked client could not be published. Ticked, it reached Home about eight
  seconds after publishing, and left Home within four seconds of unpublishing.
- An unpublished edit showed in the preview while Home kept the published name.
  "Leave preview" removed the banner.
- The practice page, its listing link and its sitemap entry appeared together
  within about six seconds of publishing, and were gone within about six seconds
  of unpublishing.
- Afterwards all 11 sitemap pages answered 200 with no-index and no temporary
  content. Signed-out visitors were sent to Vercel sign-in, and unsigned refresh
  and preview requests were refused with 401.

A Sanity outage was not tried on the hosted site. Both temporary records were
deleted afterwards with Hassan's approval.

## 2026-12-24 — Enquiries during a Sanity outage

Fixed the enquiry problem Codex found. If a visitor chose a practice that
exists only in Sanity and Sanity went down before they sent the form, the enquiry
was rejected. It is now accepted, addressed to the site's own inbox, and the area
of law is named from its address. Delivery is still simulated.

Codex's review found that a page address longer than 96 characters worked normally
but failed in an outage, because Sanity limits only the addresses it generates.
The limit now lives in `isEditorSlug` (`lib/editor/records.ts`), so the Studio, the
website and the outage fallback agree. Existing addresses were checked first: the
longest is 43 characters.

Files: `app/(site)/contact/actions.ts`, `lib/email/enquiry-details.ts`,
`lib/editor/records.ts`, `sanity/fields.ts` and the four forms with an address. The rule is in
[the email plan](integrations/email.md#when-sanity-is-down).

Checks: format, lint, typecheck, Knip and 381 tests passed. The new outage test
fails on the old code. In the browser, a sample enquiry about a Sanity-only
practice was received on localhost while Sanity was up; the outage itself was
tested only in the automated tests.

Open: identical retries when Resend is connected, withdrawals during an outage, and environment checks for the Studio and the
live site. All are on the [checklist](handover-checklist.md).

## 2026-12-24 — Withdrawals during a Sanity outage

Fixed Codex's high-priority finding. If the firm unpublished a client's record
while Sanity could not be read, the saved copy stayed on the website.

- Matters, practice page examples and clients now have their own saved copy,
  separate from the rest of the site. A change to any of them clears that copy even
  when Sanity can't be read, so all three stay hidden until it answers.
- Everything else keeps its last good copy, also when that copy is older than its
  60-second refresh. The refresh still answers 503, so Sanity sends the event again.
- Codex then found that every page answered 500 if Sanity failed between the
  refresh's check and the next visit. The refresh now marks the ordinary copy stale
  instead of deleting it. It also no longer refreshes the sitemap by path, which made
  the sitemap ignore its saved copy; the sitemap is built on each request anyway.

Files: `lib/editor/sanity-review.ts`, `app/api/sanity/revalidate/route.ts`,
`tests/cms-outage.test.ts` (runs Next's real cache) and the existing tests. The rule is in
[the environment guide](environment.md#review-refresh-webhook).

Checks: format, lint, typecheck, Knip and 389 tests passed. The new test fails on the
old refresh. A production build ran in a separate copy against a fake Sanity server:

- An ordinary change during an outage left every page as it was, including after the
  copies passed 60 seconds.
- A withdrawal during an outage removed all client names from the next request. The
  matter pages and their listing answered 404; the other pages and the sitemap
  stayed up. The first run found the sitemap failing, which was then fixed.
- When Sanity came back, the other clients returned and the withdrawn one did not.
- With Sanity hanging instead of refusing, the same happened, but the first visits
  after the withdrawal took about eight seconds. Insights and Practice areas took
  that long, and the sitemap about sixteen, until Sanity answered.
- With Sanity failing right after the refresh's check, no page answered 500 across
  twelve addresses. Client names disappeared and the rest stayed up. Without a second
  event, the remaining clients returned about a minute after Sanity did.

Committed as `1130af3`, pushed and deployed to the protected review site. There, a
temporary client reached Home and left it again within about seven seconds each way.
A temporary practice appeared on its page, the listings, the menus and the sitemap
within eight seconds, and was gone as quickly. Afterwards all 11 sitemap pages answered
200 with no-index and no temporary content. Both records were
then permanently deleted with Hassan's approval; Article B's pending revision was
left alone. Codex approved `1130af3` for protected review.

Open: an outage can't be tried on the review site, so that part is proven only
locally. Identical retries for Resend and the environment checks for the Studio and live site remain
on the [checklist](handover-checklist.md).

## 2026-12-24 — Environment checks for the Studio and live site

- `/admin` could open the production dataset on a review deployment. It now follows
  the website's rule: production on the live site, review everywhere else. Otherwise
  it shows the setup screen. The page checks this on the server, because browsers
  can't see which deployment they are on.
- A misspelled `SANITY_CONTENT_MODE` quietly switched the site to the content in the
  code. It now stops the build on any deployment. A missing mode also stops the live
  site once indexing is on; before launch it still means "use the content in the code".

Files: `lib/editor/deployment.ts` (new), `lib/editor/sanity-review.ts`,
`sanity/env.ts`, `sanity/components/studio-loader.tsx` (new), the `/admin` page and
tests. The rules are in [the environment guide](environment.md).

Checks: format, lint, typecheck, Knip and 395 tests passed. Real builds in separate
copies with made-up settings:

- A misspelled mode, and a launched live site without a mode, both failed to build.
- A preview with the production dataset showed the setup screen. So did a live build
  served as a preview.
- A launched live site with correct settings built, its main pages answered 200 and
  `/admin` started the Studio.
- The local Studio still opens on review.

Production stays off; no provider setting was changed. Open: Codex's review and the
review deployment. Review builds stop while indexing is on, so indexing must be
decided per deployment before launch ([checklist](handover-checklist.md)).

## 2026-12-24 — Only the live site can be indexed

- The launch switch applied to every deployment. After launch, the CMS review would
  have stopped building, and the full presentation would have allowed indexing and
  lost its preview banner.
- Indexing now needs both `launchApproved` in `content/site.ts` and the live
  deployment. It stays off for now, so nothing changes on today's sites.
- Menus and the banner also run in the browser, which can't see which deployment it
  is on. `next.config.ts` now gives it the value the site was built with.

Files: `content/site.ts`, `lib/publication.ts`, `lib/editor/deployment.ts`,
`lib/editor/sanity-review.ts`, `next.config.ts`, `app/robots.ts` (comment) and tests.

Checks: format, lint, typecheck, Knip and 399 tests passed. A launch was simulated
with nine real builds in separate copies, with made-up Sanity settings and empty
results:

- The CMS review and the full presentation built. Every sitemap page kept its banner
  and no-index, and `robots.txt` blocked crawling.
- The live site built with correct settings, allowed indexing and had no banner.
- The live site refused to build with the mode missing, misspelled or set to review,
  with the wrong dataset, or without a project ID or read token.
- `/admin` said "noindex" on all three. Missing pages did too.

The presentation was simulated with this branch's code. Its own branch has an older
copy with its own switch, still off, and gets this rule when it is next updated.
Codex approved the environment checks above for protected review. No provider setting
or production data was changed.

Committed as `b51f0f3`, pushed with `ddee7bc` and deployed to the protected CMS review.
There, all 11 sitemap pages answered 200 with the banner and no-index, `robots.txt`
blocked crawling, and `/admin` said "noindex" and opened the review Studio.

## 2026-12-25 — Full menu from 1280px and alignment fixes

Hassan approved starting the full header menu at 1280px (it was 1440px), on
every page including Home, and asked for the other breakpoints to be checked.

- Menu: the header, phone menu and `mediaQueries.desktopNavigation` now switch
  at `xl`. Practice areas dropdown numbers share one width so titles line up.
- Footer (all pages): two-line links have the same spacing as single lines;
  between 1024px and 1279px the email and social icons no longer wrap.
- Practice page: related articles are one list, so titles are not cut off.
- Contact: shorter phone hint, which was cut off at 1024px. Article reference
  numbers share one width.

Files: `components/layout/{site-header,mobile-navigation,practice-menu-panel,site-footer}.tsx`,
`components/practices/insights-section.tsx`, `components/insights/detail-page.tsx`,
`content/contact-page.ts`, `lib/media-queries.ts`, `docs/routes/people.md`.

Checks: 16 pages measured at 21 widths (320 to 2560px) with the full local
content; 416 tests, format, lint, types, Knip and a production build.

Open for a decision: in Home's "The firm at a glance" row, "Our presence" sits
16px lower than the other labels on desktop because its value takes two lines.

## 2026-12-25 — Turnstile, Upstash and WebP images

DNS is waiting on the firm, so Hassan asked to continue on test keys and verify DNS and
real email together later.

- **Spam check.** The Contact form now uses Cloudflare Turnstile. It runs on Send, so
  each try gets a fresh token. Without real keys it uses Cloudflare's test keys. The
  live site refuses to send without real keys, even if test keys are set by mistake.
- **Rate limit.** Upstash holds it once its settings exist, and memory until then. An
  answer without a valid count is refused, never read as zero.
- **Failure message.** With no firm email in Sanity, it no longer ends "or email .".
- **Retries.** A retry repeats the first try's inbox, practice name and time, even if
  Sanity changed in between. Nothing the visitor typed is stored.
- **Images.** Seven temporary hero and firm PNGs became WebP: about 10 MB down to 1 MB
  at the same dimensions. Logos, icons and share images stay PNG, because email apps
  and social sites handle WebP badly.
- **Sanity plan.** Hassan decided the Free plan is enough unless the firm chooses to
  pay. What the firm must agree to first is on the
  [checklist](handover-checklist.md).
- **Repeated notices.** Editors previewing a draft see only "Draft preview · You may
  see unpublished changes". Everyone else sees "Review site · Awaiting firm approval",
  which replaces "Presentation preview". The test confirmation says "Test complete. No
  email was sent." The toast after sending an enquiry is
  gone, as the confirmation already says it. Copy-link toasts stay: they are the only
  visible message when a copy fails.
- **Home slides.** The five slides stay in code for launch.
- **Studio menu.** The Management folder is gone. Offices and Site settings sit
  directly above the Editing guide. No content or publishing change.

Codex reviewed this work, asked for the test key, count and message fixes above, and
approved the push to protected review.

Files: `lib/email/` (`turnstile.ts`, `upstash.ts` and `services.ts` are new),
`hooks/use-turnstile.ts` (new), the Contact form, action and tests, `next.config.ts`
(Turnstile added to the content policy), `public/images/`, `content/`,
`sanity/structure.ts` and the editing guide.

Checks: 413 tests, format, lint, types, Knip and a production build passed. In the local browser: a
send, a refused delivery and a successful retry, a failed check, and Cloudflare's tick
box at phone width (shown, not ticked). Both failure messages were
checked with and without a firm email. The new menu is checked by the Studio menu test,
not yet in a signed-in Studio. The Upstash code ran against a real local
Redis: five enquiries allowed, the sixth refused, another visitor unaffected, and a
retry kept its first inbox. It has not run against Upstash itself.

Open: an Upstash database, the real Turnstile widget, and Resend with the firm's
domain. No provider setting was changed and nothing was sent.

## 2026-12-25 — Existing content in the review CMS, and cleanup

Hassan asked for everything the site already had to go into the CMS at once, so that what
is still missing is clearly the firm's to supply.

- **Content.** 53 drafts were added to the `review` dataset: 3 offices, 4 people,
  9 practices, 2 practice examples, 4 matters, 25 FAQs, and one record each for Home, The
  Firm, SME, Privacy, Terms and Site settings. Nothing was published and no existing
  record changed. `production` was not touched.
- **Blank for the firm.** 8 FAQ answers (4 on The Firm, 4 on Practice areas), 8 of the
  9 practice pages, SME track descriptions, Privacy and Terms, and portraits. The client
  agreement box is unticked on all matters and examples, so they can't be published.
- **Left out.** The 27 demo articles; temporary images, which the site still shows where
  the CMS field is blank; and A.B. Mahmoud's personal email, until the firm confirms it is
  public.
- **Method.** A one-time script, not kept, reused the converters in
  `tests/fixtures/local-records.ts` and Sanity's import tool. The import skips records that
  already exist.
- **Counts corrected.** There are 25 FAQs, 17 with real answers. An earlier summary said 20
  and 12 because it missed the Insights page.
- **Datasets.** `review` is private and `production` is public, read from Sanity's own
  settings. `production` is empty.
- **Branches.** Deleted the local `feat/a11y-improvements`. It was merged in pull request
  1, had no unique commits and no deployment on its address. The GitHub copy awaits
  Hassan's approval.
- **Docs.** Merged repeated checklist items, updated the roadmap and added
  [vercel-transfer.md](vercel-transfer.md).

Checks: the live CMS records match the import file exactly. Run through the site's own
code, the drafts give the same content as today's site, apart from that email and the
older samples. Sanity's validation found only the expected blanks and unticked boxes. The
draft pages were not viewed in a signed-in Studio. 413 tests, format, lint,
types, Knip and a production build passed.

Open: the older REVIEW SAMPLE records are still published on the review site.

## 2026-12-25 — Test emails, matching env files and the detail page photo

- **Test emails.** `pnpm dev` now sends the enquiry notification and receipt through
  Resend, both to `ENQUIRY_TO_EMAIL` (`lib/email/resend.ts`). Hosted and built sites still
  simulate delivery. The confirmation says which happened. Hassan approved this for his own
  computer.
- **Test inbox.** It is set to `delivered@resend.dev`, Resend's own test address, because
  the Resend account was set up for the firm and only its owner's address can receive real
  mail before a domain is verified.
- **Env files.** `.env.example` and `.env.local` list the same 14 keys in the same order,
  with a note on each.
- **Detail page photo.** On articles, practice areas and profiles the desktop photo ran past
  the header's margin and, over 1440px, stopped short of the screen edge. It now ends at the
  page margin. Phones are unchanged.

Checks: one enquiry sent through the local form and accepted by Resend. The photo was
measured on an article and a practice page at seven widths from 360 to 2200px: it ends at
the margin from 768px up, with no sideways scroll. No profile page was available to
measure; it uses the same component.
416 tests, format, lint, types, Knip and a production build passed.

Open: the firm's domain and inbox for real delivery.

## 2026-12-25 — Small layout fixes from a full site review

Fixed:

- Insights cards: a three-line summary touched the divider. There is now a 20px gap.
- Insights on phones: long practice names were cut off. They now wrap.
- Insights search: the hint text was cut mid-word on phones. It now ends in "…".
- The Firm: the timeline photo has rounded corners, like the cards beside it.
- Contact: phone numbers have a taller tap area, and "What brings you to us?" turns red
  with the other labels when it is missed.

Checks: every page of the site with its full local content was measured at eight widths from
320 to 2200px, with no sideways scroll or content past the margin, and all 49 internal links
work. 416 tests, format, lint, types, Knip and a production build passed.

Open for a decision: the full menu starts at 1440px because it once had eight items. It now has
five and fits from 1280px, but the change would show on Home, which is on visual hold.

## 2026-12-26 — Small fixes to the menu, FAQ and Home

Hassan approved these, including the parts that show on Home.

- **Phone menu.** The office panel now has tap-to-call numbers for Abuja and Kano.
- **FAQ.** The empty "D&M" picture is hidden until a real photo is supplied.
- **The firm at a glance.** "Our presence" now lines up with the other three labels. It was
  16px low on laptops and tablets.
- **Home story card.** There is now a gap above "Dikko & Mahmoud" on phones.
- **One prompt to get in touch.** The "Still have questions?" box is gone from every FAQ. The
  "Let's talk about what comes next" panel follows straight after and opens the same page.

Files: `components/layout/mobile-navigation.tsx`, `components/layout/site-header.tsx`,
`components/shared/faq-section.tsx`, `components/shared/firm-facts-section.tsx`,
`components/home/firm-story-section.tsx`, `lib/typography.ts`, `content/faqs.ts`,
`content/insight-copy.ts`, `app/(site)/contact/page.tsx`.

Checks: labels measured at seven widths from 390 to 1920px, and the menu at six screen sizes.
417 tests, format, lint, types, Knip and a production build passed.

Open: tell the firm the box is gone, since they commented on it in November.

## 2026-12-26 — Figma file brought up to date

Hassan asked for the Figma file to match the website now. The designer's two pages stay
as they were. A new "Current Website" page holds the live design as editable layers.

- **Included.** 12 pages at 1440px and 390px, plus the open phone menu: Home, The Firm,
  Practice areas, one practice page, Our People, one profile, Insights, one article, Contact,
  SME retainer, Privacy and Terms.
- **Left out.** The "Review site" notice, Selected matters and Careers.
- **Source.** Local `content/`, so the sample articles and "Selection pending" slots show.

Checks: every screen compared with the website by picture. No site code changed.

Open: repeat the update if the design changes after the firm's review.

## 2026-12-26 — Article links and table lines

Hassan approved both fixes.

- **Source links.** Links to a source inside an article now match the size of the text around
  them. All links in article text are underlined; the article styling had switched that off.
- **Tables.** The line between rows now runs across every column.

The article screens in Figma were updated to match.

File: `components/insights/article-body.tsx`.

Checks: one article compared before and after at 1440px and 390px. 417 tests, format, lint,
types, Knip and a production build passed.

## 2026-12-27 — Sharper logo and stock photographs

The firm asked for stock pictures that match each subject until it supplies its own.
Hassan approved this, including on Home.

- **Logo.** The navy logo is now the designer's sharper file. It is the same shape as the
  white one, so the two line up when the header changes colour.
- **Photographs.** 19 real photographs replace the "D&M" covers: the Practice areas banner,
  the nine practices, the Home story card, the five journey years and the first question on
  four FAQs. None is AI-made. The journey pictures say "Illustrative photograph".
- **CMS.** A picture the firm uploads replaces the stock one. Until then the stock one stays.
- **Home practice panel.** The shade behind the words is darker, so they stay readable over a
  bright picture.
- **Figma.** The "Current Website" page has the new pictures. The designer's pages are unchanged.

Files: `content/practice-index.ts`, `content/firm.ts`, `content/faqs.ts`,
`content/practice-faqs.ts`, `content/insight-copy.ts`, `lib/editor/practices.ts`,
`lib/editor/pages.ts`, `lib/editor/faqs.ts`, `components/practices/hero-section.tsx`,
`components/home/practice-area-explorer.tsx`, `components/layout/brand-logo.tsx`,
`public/brand/navy-logo.png`, `public/images/`. Credits: `docs/media-review.md`.

Checks: every new picture viewed at 1366px, and the main ones at 390px and 768px. 418 tests,
format, lint, types, Knip and a production build passed.

Open: the firm's own photographs and rights replace these before launch.

## 2026-12-27 — Real hero, story and presence photographs

- Replaced the five Home hero pictures and the presence skyline with real,
  high-resolution photographs. The presence picture shows Abuja.
- Replaced all five journey pictures: a Kano tower (1993), Lady Justice (2001),
  the Nigerian flag (2016), a Lagos meeting (2021) and an Abuja road (Today).
  Captions name a place only where the photographer recorded it.
- Removed the nine "Selection pending" people cards from The Firm. An advisory
  group appears once it has a confirmed member.
- Social icons without an address now say their link is coming soon. The live
  site hides them (`lib/social-links.ts`, with a test).
- Looked for partner headshots: dikkoandmahmoud.com shows "Account Suspended", so
  none were available. Portraits keep initials.
- Remaining: headshots, social addresses, the old website account and approval of
  the pictures from the firm.

## 2026-12-27 — Real boardroom and Contact photographs

- Replaced the generated boardroom at the top of The Firm (also behind Selected
  matters) with a real one, and gave Contact its own photograph of two armchairs
  by a city window. Credits are in `docs/media-review.md`.
- The Firm's sections are blank on localhost and the hosted review site because
  its CMS page is an unpublished draft. The draft has no pictures of its own, so
  it uses the photographs in the code once previewed or published.
- Gave every replaced photograph a new address (`images/home/`, `firm/panelled-boardroom.webp`,
  `firm/abuja.webp`). Under the old addresses, saved copies of the old pictures
  could still appear.
- Files: `public/images/`, `content/home.ts`, `content/firm.ts`, `content/contact-page.ts`,
  `components/experience/hero-section.tsx`.
- Remaining: the firm's own photographs and its approval.
- Second pass at Hassan's request: the white-chair boardroom became a wood-panelled
  one. The Home practice areas section is about 115px shorter on screens up to
  920px tall (`laptop` variant in `app/globals.css`), so it fits a laptop window.
- The Firm was not published in the CMS. Its journey links to A.B. Mahmoud's profile,
  which is still a draft, so the CMS keeps Publish off until that profile is
  published. That needs Hassan's go-ahead.
- Checks: 420 tests, format, lint, types and both production builds passed. The
  changed pages were viewed at 1440px and 390px.

## 2026-12-27 — First pages published for review, and a CMS usability pass

- At Hassan's request, published A.B. Mahmoud's profile and The Firm in the review
  dataset. Both show on localhost without draft preview. The firm still has to approve
  the wording. Production was not touched.
- Reviewed the Studio signed in: menu, lists, forms, red marks, guide and preview. A red
  row in a list means the linked record is still a draft, which also turns Publish off.
- Read every draft's links. None block each other, so all can be published in the order
  the editing guide now gives. Matters and practice examples also need the client's
  agreement.
- Studio changes (`sanity/`, `sanity.config.ts`): Website preview starts on Home and opens
  the matching form beside each page; "Client agreement needed" comes first in list rows;
  practices, matters and clients are listed in website order; Home's tabs follow the page;
  each record type has its own icon; the guide explains red marks, dots, publishing order
  and what stays in the code.
- Still in the code: Home's section headings, Contact wording, menus and page descriptions
  for search. (Home's slides and the figures followed later that day; see the next entry.)
- Home's practice card now keeps at least 500px on desktop, so its button isn't cut off
  while only a few practices are published. With all nine, the size is unchanged.
- Checks: format, lint, types, Knip (no findings) and 421 tests passed.

## 2026-12-27 — Home slides and the firm's figures editable in the CMS

- **Home → Top slides:** practice label, heading, text, photograph and order, two to six
  slides. **The Firm → Figures:** up to three, shown on Home and The Firm. The offices line
  between them still comes from Site settings.
- With nothing published there, the site keeps the slides and figures in the code, so Home
  looks the same.
- Today's slides and figures were added to the Home and The Firm drafts in the review
  dataset. Nothing was published and production was not touched. The slides wait for their
  practices to be published; The Firm's draft can be published now.
- Files: `sanity/settings-schema.ts`, `sanity/pages-schema.ts`, `sanity/fields.ts`,
  `lib/editor/settings.ts`, `lib/editor/pages.ts`, `lib/editor/site-content.ts`,
  `lib/firm-facts.ts`, `components/home/hero-section.tsx`, `hero-controls.tsx`,
  `components/shared/firm-facts-section.tsx`, the editing guide and tests.
- Tried in the signed-in Studio and on localhost with draft preview: a new slide, a new
  order, a CMS photograph with its focal point and a changed figure all showed. The trial
  was then undone, and visitors saw the usual slides throughout.
- Checks: format, lint, types, Knip (no findings), 427 tests and both production builds
  passed.
- Remaining: the firm's approval of the slides and figures, and its own photographs.

## 2026-12-27 — Docs tidied so every agent reads the same status

- `docs/roadmap.md` is now the only page that says where the project stands. AGENTS, the
  README and the delivery checklist link to it instead of repeating it.
- `docs/delivery-plan.md` is now the steps to launch, with the domain facts from public
  records. The working-day figure is an estimate; no launch date is agreed.
- `docs/routes/home.md` keeps only current rules, checked against the code. The full old
  spec and the November plan are in `docs/archive/`; nothing was dropped.
- AGENTS has short rules for sharing work between agents. The Sanity rule now matches what
  happened: real content is in the review dataset, and real records are published only when
  Hassan asks.
- Files: `AGENTS.md`, `README.md`, `.claude/rules/workflow.md` and `docs/`. No website code
  changed.
- Checks: formatting, and every link between documents.
- Remaining: The Firm, People and Insights specs still mix current rules with history. The
  firm has to say whether it is keeping its domain.

## 2026-12-27 — Offices, people, practices and Home published for review

- At Hassan's request, published in the `review` dataset only: 3 offices, 3 more people,
  9 practice areas, Site settings, The Firm with its figures, and Home with its slides.
- Still drafts: 25 FAQs, 4 matters, 2 practice examples, SME, Privacy and Terms.
- Checked on localhost as a visitor: every internal link found on nine main pages opened,
  and 14 desktop and phone views had no broken images or sideways scrolling.
- Files: this log, `docs/roadmap.md` and `docs/handover-checklist.md`. No website code
  changed.
- Then unpublished the REVIEW SAMPLE article, person and practice, at Hassan's request.
  They are kept as drafts. Sanity refused the person until the article's draft stopped
  linking to it, so that draft no longer has an author or a practice.
- Checked again: no sample text on any page, the sample addresses return 404, and all 29
  internal links open. Insights has no articles until the firm supplies them.
- Remaining: the hosted review site was not opened, because it needs a Vercel login.

## 2026-12-27 — Codex review fixes

Codex reviewed everything since `9a28ba9` and considers feature development complete after
these fixes.

- **One slide on Home.** If an editor leaves only one complete slide, it now shows as a
  still photograph without controls. Before, autoplay hit an error. Two or more slides work
  as before.
- **Test emails.** The local confirmation no longer says both emails went when the visitor's
  receipt failed.
- **Docs.** The samples still show in draft preview, and the Sanity trial's end date is now a
  separate check from the 22 January token renewal.
- Files: `components/home/hero-section.tsx`, `components/home/hero-carousel.tsx`,
  `app/(site)/contact/actions.ts`, `content/contact-page.ts`, `lib/enquiry.ts`,
  `tests/home-hero.test.ts` (new), `tests/enquiry-delivery.test.ts` and `docs/`.
- Checks: 431 tests, format, lint, types and Knip passed. A production build passed in a
  separate copy limited to one slide, viewed at 1440px and 375px. Home's usual five slides
  still rotate on localhost. No test email was sent; the message is covered by tests.
- Hassan put every Vercel address behind a login and confirmed that the design is approved.
  Five addresses, including `main`, were checked signed out.
- Remaining: take unconfirmed contact details out of the source, and look up the trial's
  end date.

## 2026-12-27 — Upstash and Turnstile keys, and one branch fewer

- **Upstash.** At Hassan's request, created the free `dikko-mahmoud-website` database in
  N. Virginia, the region the website runs in. Hassan added its keys and the Turnstile keys
  to `.env.local`. The code already used Upstash's REST address, so no package was added.
- **Checked against the real services.** Upstash allowed the limit, refused the next
  enquiry, left another visitor alone and repeated a retry's first details. Cloudflare
  recognised the secret key, and the local form showed its "Verify you are human" box.
- **Branch.** Deleted `review/presentation` from this computer and GitHub, at Hassan's
  request. Its only extra commit was empty. Its preview link is out of the docs.
- Files: `docs/` only.
- Checks: 431 tests, format, lint and types.
- Remaining: a person ticks the box and completes one test enquiry; add the four keys in
  Vercel, redeploy and repeat it on the review site.

## 2026-12-27 — The spam check comes before Send

- Hassan pointed out that the check appeared after pressing Send. It now starts when a
  visitor enters the form, and Cloudflare's box, when needed, sits above the button.
  Pressing Send without ticking it says "Tick the box above, then send your enquiry."
  Before, the form showed "Sending…" for up to a minute and then failed.
- Files: `hooks/use-turnstile.ts`, `hooks/use-enquiry-form.ts`,
  `components/contact/enquiry-form.tsx`, `content/contact-page.ts`.
- Checked in the browser: real key with the box unticked at 320, 375, 882 and 1440; with
  Cloudflare's test keys, a hidden check, five sends, the sixth refused, and Cloudflare
  blocked. Entries were kept after each failure.
- Checks: tests, format, lint, types and Knip; production build in a separate copy.
- Remaining: a person ticks the box and completes one real-key enquiry.

## 2026-12-27 — Contact form edge cases and messages

- **Fixed:** Send did nothing when a browser filled the hidden field; pressing Send before
  the page was ready put the details in the address; the privacy link lost the entries;
  long messages were cut without a word; phone numbers with dots, two numbers or an
  extension were refused; titles such as "Barr." were greeted as a first name; a lost
  connection could leave "Sending…" on screen.
- **Messages:** separate wording for a spam check that didn't finish and for too many
  enquiries. Field messages moved from `lib/enquiry.ts` to `content/contact-page.ts`.
- **Schema:** stays in `lib/enquiry.ts`, the only form schema.
- Files: `lib/enquiry.ts`, `content/contact-page.ts`, `hooks/use-enquiry-form.ts`,
  `components/contact/enquiry-form.tsx`, `components/contact/enquiry-received.tsx`,
  `components/layout/site-link.tsx`, `app/(site)/contact/actions.ts`, two test files.
- Checked in the browser with Cloudflare's test keys, except the lost connection.
- Checks: 434 tests, format, lint, types and Knip; production build in a separate copy.
- Remaining: a person completes one real-key enquiry; the firm approves the wording.

## 2026-12-27 — Small cleanup

- Shortened the messages after Send; "Your details are still here." is now written once.
- Removed one unused sentence (`shareFailed`) and six unused placeholder portraits in
  `public/images/stock/`. Nothing on the site or in the CMS code used them.
- Knip reports no unused files, exports or packages.
- Checks: 434 tests, format, lint, types and Knip; production build in a separate copy.

## 2026-12-27 — Enquiry inbox, and reconciling with Codex's review

- **Fixed:** the CMS says changing the public email doesn't move enquiries, but the code
  would have sent them to the new address. The inbox now comes from the server setting
  `ENQUIRY_TO_EMAIL`, or the address in `content/contact.ts` when it is empty. Two tests
  cover it, and both fail with the old code. Hosted sites still send nothing.
- **Codex's six fixes** (one-slide Home, test email wording, samples in preview, trial
  reminder, checks and push, branch inventory) are all done.
- **Not started, need Hassan's yes:** GitHub checks, a few browser tests, enforcing the
  security policy (it must allow the Studio to reach Sanity first) and error alerts.
- Files: `app/(site)/contact/actions.ts`, `tests/enquiry-delivery.test.ts`, docs.
- Checks: 436 tests, format, lint, types and Knip.
- **Sanity trial:** ends around 22 January 2027, when the tokens also expire.
- Remaining: the firm's agreement to the Free plan, the four keys in Vercel and one
  real-key enquiry sent by a person.

## 2026-12-27 — Site ready for much more content

- **Problem:** every page read the full text of every article and a record of every
  uploaded file. At about 110 long articles that would have passed Next's 2 MB limit for
  a saved copy: slower pages, and a site that goes down with Sanity.
- **Fixed:** lists leave article text out, an article's text is read for its own page, and
  a search reads the words 25 articles at a time. Results and reading times are the same;
  the word count matches all 27 sample articles.
- **Studio:** an article can't be published with a citation that has no source, or with
  empty text. Before, it published and never appeared on the site.
- **Long lists:** Home shows the first six matters, a profile suggests up to six
  colleagues (shared practices first), and the practice menu adds rows after 15 practices.
  The menu text no longer says "nine".
- **Tested** with 500 articles, 150 people, 200 matters and 30 practices from a local
  stand-in for Sanity, using a production build in a separate copy: every page answered in
  under 0.1 seconds, and saved pages kept working with the stand-in off.
- **Known limit:** while Sanity is down, an article nobody has opened yet shows an error.
- Files: `lib/editor/sanity-review.ts`, `lib/insights/`, `lib/people/`, `content/matters.ts`,
  `content/practice-index.ts`, the menu panel, Home matters section, the Insights and
  matters schemas, tests.
- Checks: 447 tests, format, lint, types and Knip; production build in a separate copy.
- Remaining: not checked on the hosted site.

## 2026-12-28 — Vercel transfer check and Cookie Policy proposal

- Confirmed Hassan's transfer to Vextra in Vercel. Both deployments were Ready
  under `vextra1`. The project ID matched the checkout, but its local Vercel
  team ID still pointed to the old team. A temporary link verified the six
  Sanity setting names and their review branch scope.
- Signed-out requests to both deployment URLs, the main site and partner
  profile, the review site, Contact and `/admin` reached Vercel login. The
  inherited review alias matched Sanity's origin and webhook destination.
  The last recorded successful webhook predates the transfer check.
- The review dataset returned 19 published site records with the read token
  and zero without it. Both review tokens expire on 22 January 2027. Keep
  authenticated reads while the dataset is private.
- The local branch and GitHub matched at `9b18f3a`. GitHub was public. The
  next branch deployment, signed-in preview and fresh publish/withdrawal
  test remain open. No provider settings or CMS documents were changed.
- Recorded the proposed Cookie Policy, visitor notice and choices in the
  [legal brief](routes/legal.md#cookie-policy-proposal) and delivery checklist.
  Draft wording is separate for the firm to review. No site behaviour changed.
- Updated the roadmap and [transfer checklist](vercel-transfer.md). Corrected
  the retired presentation link in the handover instructions and the legal
  brief's description of how the connected pages read the CMS. Carried the
  Insights and partner email findings into the checklist.
- Documentation checks included formatting, relative links and anchors,
  and `git diff --check`. No application code changed.

## 2026-12-28 — Cookie choices, security policy and automatic checks

- Hassan chose option A for the cookie notice and asked for the Cookie Policy to
  use the existing legal page. Added the page, footer link, CMS record type,
  first-visit notice and Cookie settings. Vercel Analytics now waits for a yes
  and stops when permission is withdrawn. The policy text awaits the firm.
- An imported Insight whose text has a broken image now stays out of lists,
  search and the sitemap, matching its page. Removed the unconfirmed partner
  email from source and review notes.
- The security policy has separate lists for the site and `/admin`, still
  report-only. Browser tests found Zod trying to run generated code on pages with
  the enquiry rules, so that is switched off in `lib/enquiry.ts`. With the policy
  temporarily enforced on a separate local build, every browser test passed. The
  signed-in local Studio menu and Website preview raised no reports. Image upload
  and publishing under the policy were not tested.
- Added `tests/browser/` (Home, People, Insights, Contact, maps and cookie
  choices, on desktop and phone) and `.github/workflows/checks.yml`. They use the
  content in the code, need no keys and send no email. The Contact test uses
  Cloudflare's published test keys. The workflow has not run on GitHub yet.
- The map button now says **Show Google map**. Relinked this computer to
  `vextra1/dikko-mahmoud`; no deployment was made.
- Checks: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`
  (448 tests), `pnpm knip` and Sanity's schema validation passed. `pnpm build`
  and `pnpm test:browser` (16 tests) passed on a clean copy with no local keys.
- Nothing was committed, pushed or published.
- Later the same day, Hassan asked for the policy wording on the page. Saved the
  review draft as an **unpublished** `legal-cookies` record in the `review`
  dataset, split under five headings, with one added sentence about remembering
  the visitor's choice. It shows only in the signed-in preview; everyone else
  still sees "Text awaiting firm approval". Hassan set its date to 28 December
  2026; the firm confirms the final one. Legal dates now read like Insights
  dates (28 Dec 2026).
- The footer's Cookie settings lost its pill. It is now an icon and text with the
  same thin underline as "Contact the firm". Checked at phone, tablet and desktop
  widths.

## 2026-12-28 — Codex review fixes and published FAQs

- Codex accepted the pass above and found two faults, both reproduced here first.
- Withdrawing analytics now works when the browser cannot save the answer. The
  latest choice beats the saved one, and the old saved yes is removed so a reload
  asks again (`hooks/use-analytics-choice.ts`). A new browser test covers the
  withdrawal, the next page and a reload; it fails on the old code.
- `pnpm test:browser` now makes its own build with every setting in
  `.env.example` emptied, so it cannot reach Upstash, Turnstile, Resend or Sanity.
  With stand-in keys present, the old setup made 4 database calls; the new one
  made none and no stand-in value was in the build. A new setting must be listed
  in `.env.example` to be covered.
- Corrected where analytics loads in `environment.md` and `architecture.md`. The
  Studio test now comes before enforcing the security policy, which is still
  report-only.
- Hassan asked for the FAQs to be published in the `review` dataset; the firm
  will review or edit them later. All 25 are published. Eight had no answer, so
  theirs reuse wording already on the site (`content/faqs.ts`,
  `practice-faqs.ts`). Each page shows its five questions locally.
- Still drafts: legal pages (no approved text), SME retainer (its services are
  missing), 4 matters and 2 examples (no client consent) and the three samples.
  The Cookie Policy draft now says how long a choice is remembered.
- Checks: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (448
  tests), `pnpm knip` and `pnpm test:browser` (18 tests, including its build)
  passed. Nothing was committed or pushed.

## 2026-12-28 — Live enquiry email and launch direction

- **Direction (Hassan):** development is closed. The firm launches with what is ready, and
  unfinished sections stay visible with their notices. GitHub stays public. Updated the
  roadmap, launch plan and checklist.
- **Live email:** on the live site, Send now emails the firm and then the visitor
  (`lib/email/resend.ts`). It needs a new setting, `ENQUIRY_FROM_EMAIL`. If any setting is
  missing, the form says it couldn't send. Review sites still simulate, and `pnpm dev`
  still sends tests to one inbox. Replies to the receipt go to `ENQUIRY_TO_EMAIL`
  (see the corrections below).
- **Phone fix:** after Send, the menu covered "Enquiry received" on phones. The
  confirmation now opens below it, with a browser test.
- **Copy:** the practice FAQ about several areas of law asks for a brief overview, in the
  code and, after the corrections below, in the review CMS.
- **Launch rehearsal:** a local production build with the launch switch on read the
  published review content and used stand-ins for Resend, Turnstile and Upstash. Every
  main page opened, and an enquiry on desktop and phone produced one email to the firm and one
  receipt each. No real email was sent.
- **Still open:** real email with the firm's domain, live Turnstile, the hosted site, and
  the legal text, which still shows its notice.
- Checks: formatting, lint, types, 456 unit tests, knip, and the build with 18 browser tests.

## 2026-12-28 — Codex email corrections and visitor-facing notices

- **Local test sender:** the firm's name was added twice. The test sender is now a bare
  address, with a test for the exact result.
- **Email routing:** `ENQUIRY_TO_EMAIL` now receives enquiries and replies to the receipt,
  as in iProduce Africa (Hassan). Sanity only controls the contact details shown. No
  setting was added.
- **Retries:** the contact details shown on the receipt are kept with the first attempt, so
  a retry repeats the same receipt and key after the inbox, email or offices change.
- **Notices:** unfinished sections stay visible, but now speak to visitors, for example
  "This information is being updated. Please contact our team for further details." This
  covers the legal pages, SME retainer, practices, The Firm's story and people, Home's
  people introduction and an article without an author. A legal page without an approved
  date shows no date. Approval and client-consent rules are unchanged.
- **Review CMS:** with Hassan's approval, published the new answer to "What if my matter
  involves more than one practice area?". No other record changed.
- **Checks:** formatting, lint, types, 457 unit tests, knip, and the build with 18 browser
  tests. The two new regression tests fail on the old code. The notices were read on the
  local site. No real email was sent.
- **Accepted:** Codex reviewed these changes and the live email work, reran every check and
  closed all findings. It also confirmed that a new enquiry uses an updated inbox while a
  retry keeps the first one. Feature development is closed.
- **Still open:** commercial hosting, then Hassan's approval to push. After the push, check
  GitHub Actions, the protected deployment, CMS editing, draft preview, automatic refresh
  and Contact. Real email, live Turnstile and Upstash on the hosted site are untested.

## 2026-12-28 — First deployment on Vextra's hosting

- **Pushed:** with Hassan's approval, `f017d69` and then `5762a2c`. Vercel deployed both and
  GitHub's `code` and `browser` checks passed. `main`, production data and DNS are unchanged.
- **New review address:** it is in the [roadmap](roadmap.md#review-sites). Signed-out visitors
  still meet the Vercel login. Every main page opens, robots blocks search engines and the
  visitor notices show.
- **Sanity:** Hassan allowed the new address. The refresh webhook still pointed to the old one, so
  only its address was changed. A sample FAQ appeared on Insights after publishing and
  went after deletion, each with a 200 response. The review content was then identical to
  before.
- **Contact:** a sample enquiry on a phone-sized screen reached "Enquiry received", with no email sent.
  That was before the real keys. With them, the form shows Cloudflare's box, and sending
  without ticking it asks the visitor to tick it.
- **FAQ warning:** Contact logged a React "unique key" warning in development. Named the two
  parts of each question row in `components/shared/faq-section.tsx`; it no longer appears
  and nothing looks different.
- **Local email test:** Resend refused one with 403. With its test sender, Resend only
  delivers to the account owner's address.
- **Checks:** formatting, lint, types, 457 unit tests, knip, and the build with 18 browser tests.
- **Still open:** CMS editing and draft preview on the new address (done in the next entry),
  an enquiry with the real spam check and Upstash, and a Studio image upload under the
  security policy.

## 2026-12-28 — One rule for enquiry email, and the CMS checked

- **Email rule:** the live site emails the firm and the visitor. Every other site sends both
  emails to one test inbox, or simulates sending when none is set. Before, only `pnpm dev`
  could send tests. Test notes went from three to two, and a failed test receipt is logged.
- **Unchanged:** the live site's behaviour, spam check, limit, duplicate protection and the
  "couldn't confirm" message.
- **Guide:** `docs/integrations/email.md` went from 278 lines to about 125.
- **CMS on the review address, signed in:** a sample FAQ was written and saved in the Studio,
  showed in draft preview and not to visitors, and went after Leave preview. Publishing
  showed it to visitors and unpublishing removed it. It was then deleted, and the review
  content is identical to before. Unpublish is under the entry's "Published" tab.
- **Files:** `lib/email/resend.ts`, `lib/email/services.ts`, `lib/enquiry.ts`,
  `content/contact-page.ts`, `app/(site)/contact/actions.ts`, both `tests/enquiry-*.test.ts`
  files for delivery and services, `.env.example` and the docs that described the old rule.
- **Checks:** formatting, lint, types, 460 unit tests, knip, and the build with 18 browser tests.
  The new tests fail on the old rule.
- **Still open:** an enquiry with the real spam check and Upstash, test emails from the review
  site (needs two settings in Vercel), and a Studio image upload under the security policy.

## 2026-12-28 — Test both enquiry recipients locally

- Hassan reopened local email testing only. On a local server, `EMAIL_MODE=live`
  uses the configured sender, sends the notification to the configured inbox and
  sends the receipt to the address on the form. Each can reply to the other.
- Blank or `test` keeps the one-inbox default when configured. `simulated` and
  unknown values send nothing. Vercel ignores the local override. No credentials,
  service settings or deployments changed.
- Updated the example settings, [email guide](integrations/email.md#checking-it-locally)
  and delivery tracker. Six checks failed before the change. All 471 unit tests,
  lint, type checking, Knip and the isolated production build with 18 browser tests
  passed afterwards. Email requests were simulated. Actual two-inbox delivery
  still requires a verified sender and an authorised test.
- Feature work is closed again.

## 2026-12-28 — Both test emails confirmed in a real inbox

- With `EMAIL_MODE=test`, one real submission of the Contact form on a local server sent the
  notification and the receipt through Resend. Each request returned 200, and Mustapha
  confirmed that both emails arrived.
- This proves the form, Resend and the test inbox work together. It doesn't prove delivery to
  two recipients, from the firm's domain or from the hosted site.
- Claude reviewed the `EMAIL_MODE` change with the earlier email work before the push: the
  live site and Vercel's review sites ignore the setting, and an unknown value sends nothing.
- **Still open:** an enquiry with the real spam check and Upstash, test emails from the review
  site, a Studio image upload, the hosted logs, and delivery to the firm and a visitor once a
  sending domain is verified.
