# Legal pages (`/privacy-policy`, `/terms-of-use`, `/cookie-policy`)

**Status: all three pages are built for no-index review. None has approved
text.**

## What the pages are

Three pages with one layout. Each shows a legal document's title, its last
updated date, links to the other legal documents, and the document's sections.

## Behaviour

- A document's sections render only when its `publicationStatus` is
  `approved`. Until then the page shows "Text awaiting firm approval".
- The "Last updated" date renders only when the document is approved and
  `approvedUpdatedAt` is a real date written as `YYYY-MM-DD`. Otherwise the page
  says the date is awaiting approval.
- Entering draft text does not publish it. `legalPresentation`
  (`content/legal.ts`) is the one place that decides, and it is tested.
- The pages have print styles so a visitor can print or save a clean copy.

## Content and approval

- The firm supplies the final Privacy Policy and Terms of Use, reviews the
  Cookie Policy draft, and approves
  the wording and date of every legal document.
- The Privacy Policy must cover the enquiry form (what is collected and why)
  and Vercel Analytics before the site is public.
- The Contact form links to the Privacy Policy and states that sending an
  enquiry does not create a lawyer–client relationship.

## Code map

| Piece               | Location                                                              |
| ------------------- | --------------------------------------------------------------------- |
| Routes              | `privacy-policy`, `terms-of-use` and `cookie-policy` in `app/(site)/` |
| Layout              | `components/legal/legal-page-layout.tsx`                              |
| Documents, rules    | `content/legal.ts`                                                    |
| Notice and settings | `components/layout/cookie-notice.tsx`, `content/cookies.ts`           |
| Remembered choice   | `hooks/use-analytics-choice.ts`                                       |
| Tests               | `tests/alignment.test.ts`, `tests/browser/cookies.spec.ts`            |

## Before launch

- Approved text and an approved date for all three documents.
- Set each document's `publicationStatus` to `approved`.

## Editor model · 20 December 2026

`legalDocument` has three fixed records: Privacy Policy, Terms of Use and Cookie
Policy (`legal-cookies`, created when an editor first opens it). Editors
enter the approved wording, its date and a short description. Until the record is
published the page keeps its "awaiting firm approval" state. The signed-in
preview shows the draft text.

The connected pages read the CMS through `readSiteContent`. Local mode uses
`content/legal.ts`. Field ownership is in
[`sanity/README.md`](../../sanity/README.md#local-home-site-settings-and-page-models).

## Cookie Policy proposal

Hassan chose the notice design and approved building it on 28 December 2026.
The page and choices are built. The policy wording is an unpublished `legal-cookies`
draft in the review CMS, seen only in the signed-in preview. It stays out of this
repository, and unpublished, until the firm approves it.

How it works:

- A centred notice opens on the first visit. It names the firm, says what is
  used and gives **Accept analytics** and **Decline analytics** equal weight.
  Escape and clicking outside do not count as an answer. It stays closed on the
  Cookie Policy and Privacy Policy so they can be read first.
- [Vercel Web Analytics](https://vercel.com/docs/analytics) loads only after a
  yes. Declining later in **Cookie settings** (footer) stops page views at once.
- The answer is saved as `dm-analytics-choice` in this browser's local storage.
  It has no end date and lasts until the visitor changes it or clears site data.
  If the browser cannot save a new answer, the old one is removed and the new one
  counts until the page is reloaded; then the notice asks again.
- [Cloudflare Turnstile](https://www.cloudflare.com/turnstile-privacy-policy/)
  starts when a visitor focuses the enquiry form. The notice mentions this
  security check. It is needed to send, so it is not optional.
- A map loads from Google only when a visitor presses **Show Google map**. The
  address and directions are there without it.

For the firm to confirm:

- The wording, effective date and privacy contact.
- That analytics needs permission ([NDPC guidance, articles 7(l) and 19](https://ndpc.gov.ng/wp-content/uploads/2025/07/NDP-ACT-GAID-2025-MARCH-20TH.pdf#page=24)),
  and how long a choice should last.
- That the Privacy Policy covers enquiry processing, the spam check and
  [Google's data use](https://policies.google.com/technologies/partner-sites) in maps.

Before naming cookies in the final text, check the live Turnstile widget and the
hosted site in a clean browser. Tests use Cloudflare's published test keys.
