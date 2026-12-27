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
helpers (required text, locked addresses, images with alt text, client agreement)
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

An unpublished practice or office drops from a person's card and filters, and an
unpublished person drops from practice pages. The person, practice or page itself
stays.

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
| Home page         | The top slides, and the order of featured articles, people (up to four) and practices | Firm story, all headings and the slide layout: Home is on visual hold             |
| The Firm          | Top of page, figures, story, journey, values, working with us, our presence           | Small labels, the people section and advisory groups, which await the firm's list |
| SME retainer      | Headings, introduction, and a description and services for the two tracks             | The track names, the "awaiting confirmation" notes and the enquiry button         |
| Privacy and Terms | Short description, date and sections                                                  | Title and address; the page shows no text until it is published                   |
| FAQ               | Page (or one practice area page), question, answer, order and an optional image       | Each page's FAQ heading; practice pages reuse the shared FAQ heading              |

- An office exists once. Site settings picks and orders offices; people point to
  the same records. Home's own sections list no offices, so it has no office field.
- Apart from its top slides, Home holds only choices and an order. A chosen record shows once it is
  published.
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
  is published. A practice with no published questions has no FAQ section.

## References and listing rules

Any reference may be blank, deleted, malformed or point at something unlisted:
an editor can add a row and never pick a record, and imported documents can
hold anything. `resolveReferences` and `referenceId` in `lib/editor/records.ts`
drop those quietly, so the page renders without them instead of failing.

Practices and offices are listed by one rule each, used by every page that
shows or links to them:

- **Practice** (`listedPractices`, `listedPracticeKeys`): published (or a
  draft in the preview), a unique permanent address, a name, a summary and a
  category. Used by the practice pages, Home, people and matters.
- **Office** (`listedOffices`, `listedOfficeKeys`): published (or a draft in the
  preview), a unique link key, a name and an address. Used by Contact, the
  footer and people's office filters.

So a person never points at a practice page that doesn't exist, and the
People Office filter never offers an office missing from Contact.

Insights chooses versions by the same rule (`addressedRecords`): in the
preview a draft replaces the published article only if it keeps the published
address, and that address counts even when the published article is itself
incomplete. An article also needs a title, type, dates in order, an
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
“The client has agreed to be named on the website” box, so one client's agreement
never covers another's.

| Record                | Where it shows                                   | Editors own                                                                                   |
| --------------------- | ------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| Selected matter       | Home, the Selected matters page and its own page | Organisation, address, order, related practices, Home card, matter page, optional claim value |
| Practice page example | The "experience" cards on one practice page      | Practice, organisation, category, matter, role, services, order                               |
| Selected client       | The client row on Home                           | Name, optional logo, order                                                                    |

- A matter appears on Home, on its page and in links, or nowhere. If any required
  text is missing, all three leave it out, so no link leads to a missing page.
- Without the client's agreement a record never shows to visitors. In the
  preview, a draft matter without it opens on its own page but stays off Home.
- A claim amount needs its label and its "not an award" note, or it is hidden.
- Publishing a practice doesn't publish its examples.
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
setup screen and loads nothing from Sanity. It uses the `review` dataset, or
on the live site only `production` ([`env.ts`](env.ts)); any other dataset setting
shows the setup screen.
The previous `/studio` address redirects to `/admin`, including its nested
editing links.

- **Menu** ([`structure.ts`](structure.ts)): Home, Insights, People, Practice areas
  and Matters and clients come first. Firm information holds The Firm, SME
  retainer, FAQs and legal text. Offices, Site settings and the Editing guide are
  last.
- **Publishing** is Sanity's own: draft and published states, badges, Publish,
  Discard changes, Unpublish and version history. On Sanity's Free plan
  everyone who edits is an Administrator.
- **Client agreement** (`clientConsent` in [`fields.ts`](fields.ts)) is the one
  extra rule, on matters, practice page examples and clients. Publish stays off
  until it is ticked. The website checks it again (`recordStatus` in
  [`sanity-review.ts`](../lib/editor/sanity-review.ts)).
- **Document actions** ([`document-actions.ts`](document-actions.ts)): fixed pages
  have no Duplicate, Unpublish or Delete, and a duplicated client record starts
  with the agreement unticked. Every other action is Sanity's own.
- **Unpublishing** something other records use: Sanity lists those records. The
  Editing guide says to remove the links there first, publish, then unpublish.
- Releases, scheduled drafts and scheduled publishing are off to keep one way to
  publish.
- **Pickers:** Insight authors and practices, like People's practices and
  offices, choose existing records only.

Run `pnpm exec vitest run tests/studio` for these rules.
