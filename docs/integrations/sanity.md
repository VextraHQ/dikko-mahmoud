# Sanity content plan

**Status:** The review-only scope and Studio design are approved. Hosted
published-content reads, authenticated draft preview, signed refresh and the
Phase 8 content models passed on 23 December 2026; the
[evidence and handoff](../archive/handoffs/sanity-review-2026-12-23.md) record
them. On 24 December Hassan replaced the custom approval system with Sanity's
own Publish button and one client agreement box. Where a dated handoff or log
entry describes approvals, this file is the current rule.

This file is the one Sanity plan: decisions, phases, Studio design and content
scope. Other documents link here and keep only their own job:

| Document                                                | Holds                                              |
| ------------------------------------------------------- | -------------------------------------------------- |
| [`environment.md`](../environment.md)                   | Every setting and key, where it lives, and backups |
| [`delivery-plan.md`](../delivery-plan.md)               | Steps to launch, and the domain                    |
| [`handover-checklist.md`](../handover-checklist.md) §5  | Evidence that each phase is done                   |
| [`sanity/README.md`](../../sanity/README.md)            | Developer walkthrough of the local models          |
| Route specs (`routes/insights.md`, `routes/people.md`…) | What each page shows and how it behaves            |

Hassan approved phase 0 on 17 December 2026: review-only Studio and `review`
dataset work, originally with the Studio at `/studio`. Hassan chose `/admin`
on 22 December; `/studio` redirects there. He approved the protected
hosted review setup and progression through the Sanity integration plan on
23 December, using disposable sample content. On 25 December he asked for the site's
existing content to go into the review dataset as drafts ([log](../implementation-log.md)). Production data and public
release still require separate firm approval.

## The one rule

Website presentation components never talk directly to Sanity. The Studio
and its schemas use Sanity APIs. Each kind of content has one server-side file
that returns the same shapes the site uses today. Swapping local files for
Sanity changes that file and nothing above it.

The Insights repository reads local records and returns the types in
`types/insights.ts`. The fixture goes through `lib/insights/editor-data.ts`
to resolve references, keep media details and decide which version may
render, by the same version and address rules as every other record. People follow the same pattern through `lib/people/editor-data.ts`.
Every other kind has one file in `lib/editor/`, which shares the version,
address, reference and image rules in `lib/editor/records.ts`. Blank, deleted
and malformed references drop rather than fail, and practices and offices are
listed by one rule each (`listedPractices`, `listedOffices`) wherever they
appear. See `sanity/README.md` → References and listing rules.

## What makes a record public

1. Someone with editing access presses **Publish**. Drafts show only in the
   signed-in preview.
2. A selected matter, practice page example or selected client also needs
   **The client has agreed to be named on the website** ticked. Publish stays off
   until it is, and the website leaves the record out without it.

There is no second reviewer, approval status or approval history. The rule is
`recordStatus` in `lib/editor/sanity-review.ts`. The local presentation keeps the
`publicationStatus` values in `content/`; Sanity records have none.

To take a record off the website, use **Unpublish**. Unticking the box only stops
the next publish; the live version stays until it is unpublished. Sanity warns
when other records still use the one being unpublished.

## Decisions and owners

| Decision                   | Starting point                                                                                                                                                                                                 | Owner                                                                        |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Scope of the exception     | Allow review-only Studio and dataset work first. Widen it explicitly when a phase needs protected hosting or production access.                                                                                | Hassan                                                                       |
| Project and Studio         | The firm owns the Sanity project. Run Studio locally against a `review` dataset first. The editor-facing address is `/admin` within the site.                                                                  | Hassan approves the setup. The firm approves ownership, access and the plan. |
| Roles                      | On the Free plan, everyone who edits is an Administrator; it has no Editor role. Keep that to people the firm trusts with the whole project. A paid plan adds an Editor role. The website gets read-only keys. | The firm names people and approves permissions.                              |
| Review and production data | A private review dataset with disposable samples and the site's existing content. Production is set up in phase 9. Agree which data may go into each dataset before importing client material.                 | Hassan approves the design. The firm approves visibility and any paid plan.  |
| Files and photos           | A harmless sample PDF or TXT and image for the pilot. Agree who clears uploads and how restricted files are stored before any sensitive upload.                                                                | The firm approves rights and access. Hassan approves delivery.               |
| Demo Insights articles     | Delete them, or replace them one for one with approved articles. They never count as firm content.                                                                                                             | Hassan and the firm                                                          |

Privacy depends on the plan and dataset. A private dataset restricts document
queries, but ordinary image and file links can be opened by anyone who has the
link. Sanity documents that a private dataset can become public when a trial
ends or a project moves to the Free plan. Check both on the chosen plan with
harmless samples (phase 3) before any restricted material goes in.
[Dataset visibility](https://www.sanity.io/docs/content-lake/datasets) ·
[Asset access](https://www.sanity.io/docs/content-lake/manage-assets) ·
[Roles](https://www.sanity.io/docs/content-lake/roles-concepts)

## Phases

Each phase lists what must be true before starting, what is built, and the
proof that it works. The checklist (§5) records the proof.

### 0. Approve the plan and the exception

- **Before:** Hassan approves this plan.
- **Build:** in the first authorised Sanity change, update `AGENTS.md` and
  `.claude/rules/workflow.md` together to allow the agreed review-only scope.
  Enquiry services and public release keep their own approvals.
- **Proof:** the rules, `environment.md` and the checklist describe the same
  scope. The log records the approval.

### 1. Approve the Studio design

No service is connected. Review the [Studio mockup](#studio-design) and record
the exact revision that is approved.

- **Publishing.** Sanity's own draft and published states, badges and Publish
  button. The published version stays live while a draft is edited.
- **Editing rules.**
  - The editor confirms the public publication date; it is not filled in for
    them.
  - Summary length is a warning only. Alt text is required whenever an image
    is added.
  - Pickers choose existing records only. The People pickers already do this;
    add `disableNew` to the Insight author and practice pickers.
  - Addresses and office keys lock after the first publish. The validator
    checks the published record, so test that the original key survives an
    unpublish-and-republish cycle before calling the lock permanent.
- **Removal actions.**
  - Home and Site settings use fixed document IDs. Remove create, duplicate,
    unpublish and delete for them.
  - A featured article can't be withdrawn or deleted while Home strongly
    references it. The Studio and the editing guide say which reference to
    remove first.
  - Confirm before Unpublish, in plain words.
- **Help.** The Editing guide at the end of the menu covers the publication and
  withdrawal steps in a concise handover reference.
- **Proof:** Hassan approves the mockup revision and these rules. Permission
  checks with real editor and approver accounts happen in phase 4.

[Conditional fields](https://www.sanity.io/docs/studio/conditional-fields) ·
[Singleton documents](https://www.sanity.io/guides/singleton-document) ·
[Unpublishing referenced documents](https://www.sanity.io/docs/studio/archive-documents)

### 2. Accounts and access

- **Before:** the decisions table above is settled for the pilot.
- **Build:** the firm's administrator creates the project and the `review`
  dataset only, then invites the editors and Vextra. Production
  waits for phase 9.
- **Proof:** each person can sign in with the role agreed. The log names the
  project owner and dataset, never credentials.

### 3. Settings and keys

- **Before:** phase 2 is done.
- **Build:** record each setting in [`environment.md`](../environment.md):
  its name, where it lives (`.env.local`, the hosting environment or Sanity's
  project settings) and the phase that adds it. Allow the Studio's address as
  an origin where needed. Keys stay server-side. Add the read key in phase 5
  and the refresh secret in phase 7, not before.
- **Proof:** dataset visibility and direct file access behave as expected on
  the chosen plan, checked with harmless samples.

[Studio settings](https://www.sanity.io/docs/studio/environment-variables) ·
[Allowed origins](https://www.sanity.io/docs/content-lake/cors)

### 4. Studio on the review dataset

- **Before:** phases 1–3 are done.
- **Build:** register the Insights and People schema lists together, with the
  approved navigation, fixed Home selection and field help. Seed one
  disposable article, author and practice, named so they are easy to remove.
  Real office assignments wait for the confirmed roster.
- **Proof:** with the firm's editing account (an Administrator on Free), check sign-in, permissions, validation,
  reference labels, address locks, draft/publish, crop and alt text, the
  optional download, the client agreement box and the removal actions from
  phase 1.

### 5. Published Insights reads

- **Before:** Hassan accepts the Studio pass and authorises the protected
  review site and its read key.
- **Build:** connect only Insights through the existing repository. Read the
  published perspective only. Layouts,
  URLs and routes stay the same. A failed query shows the error state, never
  demo records; an empty result shows the empty state. Local mode keeps the
  sample catalogue.
- **Proof:** the test article appears on Home, the archive, the article page,
  practice and related cards, the share card, the sitemap and the download. A
  withdrawn article and its file stop being offered. An article published
  after the site was built opens at its new address. Local mode still builds
  without Sanity settings. Keys and drafts stay out of browser output.
  [Perspectives](https://www.sanity.io/docs/content-lake/presenting-and-previewing-content)

### 6. Editor preview

- **Before:** Hassan approves the protected preview environment.
- **Build:** authenticated Draft Mode for Insights. Draft reads and keys stay
  on the server and out of shared caches. The review site stays protected and
  no-index. Entering and leaving preview use known internal addresses only.
- **Proof:** a test editor changes the title and cover image; their preview
  shows the edit while the public view keeps the published version. Preview
  compares each draft's address and key with the published version: an
  unfinished draft or an attempted rename keeps the existing address, as the
  local tests already require. Check a signed-out browser, leaving preview,
  client records without agreement, missing files and direct file access.

### 7. Refresh after publish

- **Before:** Hassan approves the refresh scope. A firm-authorised owner
  turns on the webhook for the review address.
- **Build:** check the webhook's signature with `SANITY_REVALIDATE_SECRET` and
  that the event comes from the expected dataset. Refresh the article, Home,
  listing, practice, share-card and sitemap reads on publish, update,
  withdrawal and deletion, including Home selection, author and practice
  changes. The review webhook setup is documented in [environment.md](../environment.md#review-refresh-webhook).
- **Proof:** a request with a bad signature, or for the wrong environment, is
  rejected and changes nothing. If Sanity can't be read, the refresh answers 503
  and the cached pages stay; Sanity sends the event again. A changed matter,
  example or client hides all three until Sanity can be read. A new article and a changed image reach the
  site without a redeploy; a withdrawn article and its file disappear.
  [Signed webhooks](https://www.sanity.io/docs/nextjs/validating-sanity-webhooks-nextjs)

### 8. Content batches

- **Before each batch:** Hassan approves the brief and the firm confirms the
  fields and any real data. Fixture-only modelling can go ahead meanwhile.

1. **People, Offices and Practices.** Connect the existing directory model,
   then add profile text, portraits, positions and practice detail fields in
   small steps. Office assignments stay empty until confirmed. _Local models
   built on 20 December 2026; review-mode server reads are wired on 23 December. Live editor verification remains open._
2. **Settings and page content.** Site settings, office contact details,
   featured People and Practices on Home, Firm and SME copy, FAQs and approved
   legal text. One office record, referenced in order from Settings and Home.
   _Local models built on 20 December 2026; review-mode server reads are wired on 23 December. Live editor verification remains open._
3. **Consent-gated records.** Matters and clients keep their visibility rules
   and item-by-item consent. Careers and Awards stay on hold. _Local models built
   on 20 December 2026; review-mode server reads are wired on 23 December. Live editor verification remains open._

- **Proof per batch:** one editor walkthrough, one record traced to every page
  that shows it, and tests for empty, draft and published cases. Note
  which fields editors own and which stay in code.

### 9. Production, migration and handover

- **Before:** Hassan approves the migration and rollback steps. The firm
  confirms production ownership, editor access, data and file permissions, and
  the approved content list. Going public needs separate written approval.
- **Build:** set up the production dataset and settings. Import approved
  material only. The code is ready and switched off: the live site reads the
  `production` dataset only once `SANITY_CONTENT_MODE=production` and the other
  [production settings](../environment.md#production-settings-prepared-and-switched-off)
  are added. Publish the founder with the address `ab-mahmoud`, which Home and The
  Firm look for.
- **Proof:** references, address stability, direct file access and
  approved-only output are checked. A backup is restored into an isolated
  dataset (see [`environment.md`](../environment.md#backups-and-recovery)).
  Deployment rollback is rehearsed and documented apart from content recovery.
  Editors are trained on draft, preview, publish and unpublish, and the firm has
  the editing guide and named owners for access, billing and recovery.

## Studio design

The [Studio mockup](https://claude.ai/artifact/6hN8WBP5WmR3mEk5268QAi) is a
wireframe for phase 1. It follows Sanity's layout (Structure and Presentation
tools, panes, field groups, the publish bar) but not its exact look. Its seven
screens (the approval lists were later dropped): the Insight editor, the live preview, the person
editor, the fixed Home page, Site settings with roles, and an office.

The Home schema covers featured Insights, people and practices. Office contact
details and Site settings have their own forms (batch 8.2).

Rules for every screen:

- Menu by task. Home, Insights, People, Practice areas and Matters and clients
  come first; Insights, People and Practice areas open straight to their
  records. Then Firm information (The Firm, SME retainer, FAQs, Privacy and
  Terms), Offices, Site settings and the Editing guide. Careers and
  Awards are held.
- Group fields by what the editor sees on the page. Titles, help text and
  previews use plain words, not schema names. Help says where a value appears,
  how to fill it and what happens when it's blank.
- References, not copied text, for authors, practices, offices and Home
  features. Pickers show useful details (role, city).
- Show crop guidance beside the image field and preview the main desktop and
  mobile crops. Keep originals, alt text, credits and focal points.
- Layout and interaction stay in code. Editors fill the agreed content slots;
  there is no free-form page builder.
- Errors block publishing (missing alt text, author or address). Warnings only
  advise (summary length).
- FAQs are grouped by page, with new FAQs starting on that page. A practice
  area page can have its own optional questions, which use the practice
  page's existing FAQ section.

The pattern comes from the iProduce Studio (`sanity/structure.ts`,
`sanity.config.ts`, `sanity/templates.ts`, `home-page.ts`, `image-with-alt.ts`
in `/Users/nabeelhassan/Desktop/iproduce-africa`).

## What moves and what stays

| Content             | Today                                                | In Sanity                                   | Read through                                 |
| ------------------- | ---------------------------------------------------- | ------------------------------------------- | -------------------------------------------- |
| Insights articles   | `content/insight-articles.ts`, `insight-bodies.ts`   | `insight` document                          | `lib/insights/repository.ts`                 |
| People              | `content/people.ts`                                  | `person` document                           | `lib/people/roster.ts`                       |
| Profiles            | `content/profiles.ts`                                | Fields on `person`                          | `lib/people/profiles.ts`                     |
| Selected matters    | `content/matters.ts`, `matter-manifest.ts`           | `matter` document                           | `lib/editor/matters.ts`, `lib/experience.ts` |
| Selected clients    | `content/clients.ts`                                 | `client` document                           | `lib/editor/matters.ts`                      |
| Practice areas      | `content/practice-index.ts`, `practice-catalogue.ts` | `practice` document                         | `lib/editor/practices.ts`                    |
| FAQs                | `content/faqs.ts`, `practice-faqs.ts`                | `faq` document, grouped by page or practice | `lib/editor/faqs.ts`                         |
| Legal pages         | `content/legal.ts`                                   | `legalDocument` document                    | `lib/editor/pages.ts`                        |
| Offices and contact | `content/contact.ts`                                 | `office` documents + settings               | `lib/editor/settings.ts`                     |

Also in scope:

- A Home fixed document with ordered references for featured Insights, people
  and practices, plus approved page media and sections in named groups after
  the field inventory.
- Site settings for contact details, footer content and social links,
  referring to `office` documents rather than copying them.
- Optional PDF or TXT downloads on Insights. The article page hides the link
  when a file is absent or invalid.
- Careers vacancies once the firm answers the recruitment questions (a design
  exists). SME retainer content and Terms, approved Firm page copy and media,
  and Awards records once their fields are agreed.

Stays in code, on purpose:

- Layout, control behaviour and fixed interface labels. Editorial headings and
  body copy are listed separately; final legal and form notices need firm
  approval and controlled editing.
- Routes, the launch list and navigation (`lib/routes.ts`).
- Every rule: who may be listed, what may publish, search and filters (`lib/`).

### Offices and Settings

An office is a small document with a name and a permanent link key that matches
`contact.offices[].id` (`abuja`, `kano`, `lagos`). People reference offices by
document ID (`office-<key>`); the directory turns the key into the city label.
Since batch 8.2 the `office` document also holds the address, phone, note and map
position, and Site settings holds the hours, the general email and an ordered
list of office references. An office exists once, and renaming it never breaks
people's references or `?office=` links. Home's own sections list no offices, so
only Site settings orders them. Local mode reads `content/contact.ts`; connected review mode reads the published Site settings and office documents.

### Fields

Start from the TypeScript types; they are the contract.

| Document          | Fields (from today's types)                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------------ |
| `insight`         | `InsightSource` in `types/insights.ts`, plus the body blocks and references                            |
| `person`          | `Person` (`content/people.ts`) and `PersonProfile` (`content/profiles.ts`), including `links[]`        |
| `matter`          | `SelectedMatter` (`content/matters.ts`) and `ExperienceRecord` (`content/experience.ts`)               |
| `practiceExample` | `PracticeDetail["experience"]` (`content/practice-catalogue.ts`)                                       |
| `client`          | `selectedClients.slots` (`content/clients.ts`)                                                         |
| `practice`        | `PracticeSummary` (`content/practice-index.ts`) and `PracticeDetail` (`content/practice-catalogue.ts`) |
| `faq`             | `Faq` (`content/faqs.ts`) plus the page it belongs to                                                  |
| `legalDocument`   | `LegalDocument` (`content/legal.ts`)                                                                   |

- Images carry alt text, credit, crop and focal point. `InsightImage` already
  has these fields.
- A public address never changes without an agreed redirect.
- Each batch: list the fields, review the editing workflow, write the schema
  and adapter, then check the existing pages with fixtures and approved
  content. Check references, address stability and draft filtering before
  retiring local records. Demo articles are never migration content.

## How a batch is reviewed

`feat/sanity-cms` is the integration branch; a smaller branch from it is fine
when work needs isolation. Claude builds one approved phase or batch per
reviewable change, updates the docs, checklist and log, and hands back the
diff, the exact checks run and any open decisions. Codex reviews the change and
repeats the proof. Hassan decides when it merges and when the branch is ready
for a pull request to `main`.

Record format, lint, typecheck, tests, build, Knip and whitespace results, plus
the Studio or review-site behaviour tested. Keep local checks, live service
checks, firm approvals and launch approval separate in the checklist.

## Done means

- Presentation components use the content adapters. Sanity imports stay in the
  server integration and Studio.
- Existing tests pass against the Sanity adapters with fixture data.
- Drafts, and clients who haven't agreed to be named, cannot render on an
  indexable site.
- An editor can add an article, preview it and publish it without a developer.

## How content is read

Next can't save a copy of more than 2 MB, and without a saved copy the site is slower
and goes down with Sanity. So `lib/editor/sanity-review.ts` reads in parts:

| Read                                     | When                | Size with 500 articles of 1,500 words |
| ---------------------------------------- | ------------------- | ------------------------------------- |
| People, practices, pages and settings    | Every page          | 0.2 MB with 150 people                |
| Article list: word count and text images | Every page          | 0.2 MB                                |
| Matters, examples and clients            | Every page          | 0.3 MB with 200 matters               |
| One article with its text and sources    | That article's page | 14 KB                                 |
| Article words, 25 articles at a time     | An Insights search  | 0.2 MB each                           |

- Drafts keep their text in the list, because preview checks whether each is finished.
- The Studio refuses to publish an article whose text the site couldn't show, such as
  a citation without its source.
- The article list also reads the images inside each text. An article with an unfinished
  one, such as a missing file, stays out of lists, search, the sitemap and its own page.
  Import articles through the Studio: a text problem added around it is only seen on the page.
- While Sanity is down, saved pages and lists keep working and search covers titles,
  summaries and keywords. An article nobody has opened yet shows an error until Sanity is back.
- Image addresses and sizes come from Sanity's image ID, so unused uploads are never read.

## Accounts and handover

Hosting, Sanity and other production accounts belong to the firm, with Vextra
added as a technical collaborator. Confirm plan costs with the firm before
activating a paid service. Handover covers account ownership, purpose and
billing responsibility, editor training and the written editing guide. Backup
ownership, retention and the restore test are in
[`environment.md`](../environment.md#backups-and-recovery).
