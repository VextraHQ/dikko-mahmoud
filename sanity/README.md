# Local Insights editor model

[`insights-schema.ts`](insights-schema.ts) defines the article fields, image
and download fields, and the ordered Home Insights selection for Studio.
People and practices use local reference fixtures during this pass.

## Walk through the fixture

1. Start the site with `pnpm dev` and open the featured Insights card on Home.
2. Find the same corporate-decisions article in the Insights archive. Open it
   and use the sample TXT download below the article content.
3. To try an edit, change the title in
   [the fixture](../content/insight-editor-fixture.ts). Home, the archive and the
   detail page read the same title. Removing the optional `attachment` field
   hides the link. Restore the fixture after the exercise.
4. Run `pnpm exec vitest run tests/insights-editor.test.ts` to check both
   attachment states, reference resolution and the separation between draft and
   approved public reads.

The fixture is available in the disconnected no-index presentation. The
connected review Studio uses the private dataset. See the current
[integration plan](../docs/integrations/sanity.md) and
[review handoff](../docs/archive/handoffs/sanity-review-2026-12-23.md).

# Local People, Offices and Practices editor models

[`people-schema.ts`](people-schema.ts) defines `person` and `office`;
[`practices-schema.ts`](practices-schema.ts) defines `practice`. Shared field
helpers (required text, locked addresses, images with alt text, firm approval)
are in [`fields.ts`](fields.ts). [`schema.ts`](schema.ts) lists every type.

- **Person:** directory card (name, address, position title, directory group,
  list order, portrait, initials), practices and offices, profile page (full and
  short name, postnominals, summary, biography, milestones, focus,
  qualifications, leadership introduction) and contact links.
- **Practice:** name and card (name, address, category, summary, list order,
  image), practice page (introduction, "Your needs" heading, text and cards,
  services) and people (contact, people shown).
- **Office:** see the next section.

Addresses and keys can't change once published. Each field's help says where it
appears, what to enter and what happens when it is blank. A test fails if a new
field has no label or help.

All three need firm approval. A pending or withheld practice or office drops
from an approved person's card and filters, and an unapproved person drops from
practice pages. The person, practice or page itself stays.

| Editors own                          | Stays in code                                                                          |
| ------------------------------------ | -------------------------------------------------------------------------------------- |
| Every field above                    | Directory groups, practice categories, search and filter rules                         |
| List order and the order of pickers  | Which person is the leadership feature (`content/people.ts`)                           |
| Portraits, focal points and alt text | Section headings, labels, button text and layout                                       |
|                                      | Examples on practice pages have [their own records](#local-matters-and-clients-models) |

[`tests/editor-people-practices.test.ts`](../tests/editor-people-practices.test.ts)
writes today's four people and nine practices as editor documents and gets the
same records back. It also follows one sample person to the directory card,
profile page and practice page, and covers blank, draft, approved and withheld
records.

## Walk through the fixture

The real roster has no confirmed office assignments, so the sample people live
in [the test fixture](../tests/fixtures/people-editor.ts) and never render on
the site.

1. Read the fixture. The Abuja person has an office and a practice; the Kano
   person has a draft that moves them to Abuja; others have a blank office, a
   deleted or unknown reference, a withheld record or a pending record.
2. Run `pnpm exec vitest run tests/people-directory.test.ts`. The "office
   references from the editor model" tests check the resolved labels, the
   office options, draft versus approval and combined filters.
3. To try an edit, change an office reference in the fixture (for example
   `office-kano` to `office-lagos`) and run the tests again: the office assertions
   fail and show the changed options and results. Restore the fixture
   afterwards.
4. Open `/people` with `pnpm dev`. With the real roster there is no Office
   control, and `/people?office=abuja` drops the unknown office from the URL.

# Local Home, Site settings and page models

[`settings-schema.ts`](settings-schema.ts) defines `office`, `siteSettings` and
`homePage`; [`pages-schema.ts`](pages-schema.ts) defines `firmPage`, `smePage`,
`legalDocument` and `faq`. Their adapters are `settings.ts`, `pages.ts` and
`faqs.ts` in `lib/editor/`.

| Record            | Editors own                                                                           | Stays in code                                                                     |
| ----------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Office            | Name, link key, note, address, phone, map position                                    | The dialling number, worked out from the phone number                             |
| Site settings     | General email, hours, offices in one line, office order, footer text, social profiles | Footer links, navigation, where enquiries are delivered                           |
| Home page         | Order of featured articles, people (up to four) and practices                         | Hero, firm story, figures and all headings: Home is on visual hold                |
| The Firm          | Top of page, story, journey, values, working with us, our presence                    | Small labels, the people section and advisory groups, which await the firm's list |
| SME retainer      | Headings, introduction, and a description and services for the two tracks             | The track names, the "awaiting confirmation" notes and the enquiry button         |
| Privacy and Terms | Short description, date and sections                                                  | Title and address; the page shows no text until it is approved                    |
| FAQ               | Page (or one practice area page), question, answer, order and an optional image       | Each page's FAQ heading; practice pages reuse the shared FAQ heading              |

- An office exists once. Site settings picks and orders offices; people point to
  the same records. Home's own sections list no offices, so it has no office field.
- Home has no approval of its own. It holds only choices and an order, and each
  chosen record's approval decides whether it shows.
- A blank optional image keeps the current picture. A Firm section missing any of
  its text comes back as null rather than half filled.
- Home, Site settings, The Firm, SME retainer, Privacy Policy and Terms of Use are
  Sanity "singletons" ([`fixed-documents.ts`](fixed-documents.ts)): one fixed ID
  each, outside the Create menu, with no Duplicate, Unpublish or Delete.
- FAQs are listed by page. A FAQ started from a page's list already has that page
  filled in ([`faq-templates.ts`](faq-templates.ts)).
- Practice questions are optional. Under FAQs → Practice area pages, each
  question picks one practice. It shows in that practice page's existing FAQ
  section once the page has its introduction and "needs" text and the question
  is approved. A practice with no approved questions has no FAQ section.

## References and listing rules

Any reference may be blank, deleted, malformed or point at something unlisted:
an editor can add a row and never pick a record, and imported documents can
hold anything. `resolveReferences` and `referenceId` in `lib/editor/records.ts`
drop those quietly, so the page renders without them instead of failing.

Practices and offices are listed by one rule each, used by every page that
shows or links to them:

- **Practice** (`listedPractices`, `listedPracticeKeys`): approved (or pending
  in the preview), a unique permanent address, a name, a summary and a
  category. Used by the practice pages, Home, people and matters.
- **Office** (`listedOffices`, `listedOfficeKeys`): approved (or pending in the
  preview), a unique link key, a name and an address. Used by Contact, the
  footer and people's office filters.

So a person never points at a practice page that doesn't exist, and the
People Office filter never offers an office missing from Contact.

Insights chooses versions by the same rule (`addressedRecords`): in the
preview a draft replaces the published article only if it keeps the published
address, and that address counts even when the published article is itself
incomplete or withheld. An article also needs a title, type, dates in order, an
author, text a page can render and no broken reference or image. Half-filled
boxes, tables, links, citations and sources count as unfinished
(`contentIssues` in `lib/insights/content-rules.ts`). Until a draft has them
all, the preview keeps showing the published article; an unfinished article
that was never published stays out. A download without its label or a supported
file is left off, and the article still shows.

Public reads never open a draft, so nothing an editor saves can affect them.

[`tests/editor-pages.test.ts`](../tests/editor-pages.test.ts) writes today's
contact details, FAQs, Firm and SME copy as editor documents and gets the same
content back, then checks blank, draft, approved and withheld records.
[`tests/studio-menu.test.ts`](../tests/studio-menu.test.ts) builds the real Studio
menu with Sanity's own code and no network.

# Local Matters and Clients models

[`matters-schema.ts`](matters-schema.ts) defines three records. Each has its own
firm approval, so one client's consent never covers another's.

| Record                | Where it shows                                   | Editors own                                                                                   |
| --------------------- | ------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| Selected matter       | Home, the Selected matters page and its own page | Organisation, address, order, related practices, Home card, matter page, optional claim value |
| Practice page example | The "experience" cards on one practice page      | Practice, organisation, category, matter, role, services, order                               |
| Selected client       | The client row on Home                           | Name, optional logo, order                                                                    |

- A matter appears on Home, on its page and in links, or nowhere. If any required
  text is missing, all three leave it out, so no link leads to a missing page.
- Home still shows approved matters and clients only, even in the preview. Pending
  matters keep their review pages, as today.
- A claim amount needs its label and its "not an award" note, or it is hidden.
- Approving a practice doesn't approve its examples.
- A logo has no alt text field; the page reads out the client's name.
- Headings, labels, the review note and the menu rules stay in code. Careers and
  Awards have no forms: both are on hold.

The adapters are `lib/editor/matters.ts` and, for practice page examples,
`lib/editor/practices.ts`. [`tests/editor-matters.test.ts`](../tests/editor-matters.test.ts)
returns today's four matters and two examples unchanged, still pending, then
checks approved, withheld, draft and incomplete records with sample names.

# Studio

`/admin` runs Sanity Studio inside the site, configured in
[`sanity.config.ts`](../sanity.config.ts). Until a project ID is set it shows a
setup screen and loads nothing from Sanity. It can only use the `review`
dataset ([`env.ts`](env.ts)); any other dataset setting shows the setup screen.
The previous `/studio` address redirects to `/admin`, including its nested
editing links.

- **Menu** ([`structure.ts`](structure.ts)): Home page, Insights, People and
  Practice areas are directly accessible. Firm information contains pages,
  matters and clients, FAQs and legal text. Management contains Offices,
  Site settings and the Editing guide. Collection menus open All first and
  keep Needs firm approval and Withheld shortcuts; record approval remains visible.
- **Firm approval** applies to every record except Home. The rules are in
  [`approval.ts`](approval.ts):
  - Choosing Approved or Withheld stores the status, a SHA-256 fingerprint of
    the content on the approver's screen and the revision the decision created,
    in one request ([`approval-requests.ts`](approval-requests.ts)). Sanity
    refuses it if the draft has changed since.
  - Both need a saved draft. Choosing one on a live record with no draft starts
    a Pending draft from the version that is live at that moment, and the
    approver chooses again after checking it.
  - Publish is on only while the draft has that content and that revision. Any
    later change, including a restore or an Unpublish, sends the draft back to
    Pending; the published version stays on the site.
  - Opening a record never approves it.
  - A badge beside Publish shows the state.
- **Document actions** ([`document-actions.ts`](document-actions.ts)):
  - Publish ([`publish-action.ts`](publish-action.ts)) keeps Sanity's permission,
    validation and save checks, then names the exact draft and published
    revisions it checked. If either has changed, Sanity refuses, the published
    version stays and the editor sees why.
  - Duplicate starts the copy as Pending with no fingerprint.
  - An article, person or practice featured on Home, in the draft or the published selection, can't
    be published as Withheld, unpublished or deleted until Home stops
    featuring it.
  - Restore is open to editors, but the restored draft needs a fresh decision,
    whether it was Approved or Withheld.
    This includes Sanity's own Restore button on a deleted record.
  - Releases, scheduled drafts and scheduled publishing are off. They publish
    without the Publish button, so they would skip the approval check.
- **Who approves:** the Firm publication approval field is read-only unless the
  signed-in user has the `administrator` or `approver` role.
- **Pickers:** Insight authors and practices, like People's practices and
  offices, choose existing records only.

These are Studio controls, not permissions. Sanity's API still accepts changes
from any role that may edit. Phase 4 checks what the chosen plan enforces.
Phase 5 checks the fingerprint again before the site shows a record.

Run `pnpm exec vitest run tests/studio` for these rules. The request tests use
the real Sanity client against a local stand-in server. Hosted publication and
revision checks passed on 23 December; see the review handoff for remaining
role and UI checks.
