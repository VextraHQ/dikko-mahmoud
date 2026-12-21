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
