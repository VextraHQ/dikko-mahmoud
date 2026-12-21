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

- Prepared the [Claude handoff](handoffs/people-office-practice-local.md) for
  local Person, Office and Practice references and an office filter. Hassan
  owns scope and acceptance, Claude implements and verifies, and Codex
  independently reviews the resulting diff. The brief keeps unconfirmed
  assignments in test fixtures and records the iProduce-style editor guidance.
- This is a planning handoff. The People directory, checklist completion
  states, live setup and release gates are unchanged.

## 2026-12-15 — Local People office and practice references

- Implemented the [People, Offices and Practices batch](handoffs/people-office-practice-local.md)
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
