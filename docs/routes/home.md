# Home

**Status:** built, and on visual review hold until the firm approves the design in
writing. Shared changes are fine only if Home looks the same; anything visible needs
Hassan's approval. Project status is in the [roadmap](../roadmap.md).

The dated history, Figma measurements and earlier decisions are in the
[archived spec](../archive/home-spec-2026-12-27.md). Where it differs, this page is right.

## Design reference

- [Desktop](https://www.figma.com/design/cTCfNuHT1z0kcSlUcT9CCM/Dikko---Mahmoud-Dev?node-id=1-10662)
- [Mobile](https://www.figma.com/design/cTCfNuHT1z0kcSlUcT9CCM/Dikko---Mahmoud-Dev?node-id=1-11588)

Text and pictures in Figma are not approved content. Client corrections made since are in
[client-alignment.md](../client-alignment.md).

## Sections

In page order. `app/(site)/page.tsx` only puts them together. Each reads the CMS on the
connected site and the files in `content/` otherwise.

| Section          | Component (`components/home/`)                             | Edited in the CMS                                                 |
| ---------------- | ---------------------------------------------------------- | ----------------------------------------------------------------- |
| Top slides       | `hero-section.tsx`                                         | Home → Top slides (two to six)                                    |
| Firm at a glance | `firm-at-a-glance-section.tsx`                             | The Firm → Figures; the offices line is in Site settings          |
| Firm story       | `firm-story-section.tsx`                                   | Office photo in The Firm; portrait, name and title in the profile |
| Selected clients | `selected-clients-section.tsx`                             | Client records                                                    |
| Practice areas   | `practice-areas-section.tsx`, `practice-area-explorer.tsx` | Home picks and orders them; the text is in each practice          |
| Selected matters | `selected-matters-section.tsx`, `matter-explorer.tsx`      | Matter records                                                    |
| People           | `people-section.tsx`                                       | Home picks up to four; the details are in each profile            |
| Insights         | `insights-section.tsx`                                     | Home picks up to four; the first is featured                      |
| FAQ              | `faq-section.tsx`                                          | FAQ records                                                       |
| Enquiry card     | `components/shared/enquiry-cta.tsx`                        | Stays in code                                                     |

Headings, the firm story text and the layout stay in code. Field ownership is in
[`sanity/README.md`](../../sanity/README.md#local-home-site-settings-and-page-models).

## Behaviour to keep

- **Top slides:** each stays 7 seconds. The pause rules are in the
  [design system](../design-system.md). If only one slide is complete, it shows as a still
  photograph without controls. Without published slides, the site shows those in
  `content/home.ts`. The transactions slide says "Our expertise" until the firm confirms
  where Capital Markets belongs.
- **Firm story:** doesn't repeat the firm's figures.
- **Clients:** one moving row with a pause button. With reduced motion or no JavaScript, it
  is a still grid.
- **Practice areas:** desktop always keeps one open. Phones and tablets start closed and
  can close the open one.
- **Selected matters:** change on click, tap or keyboard, never on hover. On phones the
  chosen matter scrolls into view.
- **FAQ:** the first answer starts open, one at a time, and works without JavaScript. There
  is no "Still have questions?" box, because the enquiry card follows.
- **Enquiry card:** overlaps the footer at every width
  ([layout system](../layout-system.md)).
- **Missing pictures:** show initials or a plain brand cover, never someone else's photo.
- **Empty sections:** disappear. Testimonials were removed.

## Consent

Client names, logos and matters appear only once approved, one by one. In the CMS that
means publishing the record with the client agreement box ticked. A place on Home is never
consent.

## Still needed from the firm

- Written design approval.
- Approval of the slides, figures and story text.
- Its own photographs to replace the stock ones ([media-review.md](../media-review.md)).
- Approved portraits, clients, logos and matters.
