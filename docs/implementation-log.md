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
