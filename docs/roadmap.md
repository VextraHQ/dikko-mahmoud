# Roadmap

**Current status, updated 28 December 2026.** This is the one page that says where the
project stands. Other documents link here instead of repeating it.

## Where we are

Development is closed: Codex accepted the code on 28 December with no findings left. Only
genuine faults are fixed from here. The firm wants to launch
with what is ready and add the rest through the CMS. Unfinished sections stay visible with
their notices, at the firm's request, so the firm can see what it still has to supply. The
website and CMS are on `feat/sanity-cms`.

| Part                          | Status                        | What's left                                                                                              |
| ----------------------------- | ----------------------------- | -------------------------------------------------------------------------------------------------------- |
| Foundation, design and motion | Built for review              | The firm's own photographs. Home is on visual hold.                                                      |
| Website pages                 | Built for review              | Final text, profiles, permissions, SME/legal wording, office details                                     |
| Review CMS                    | Working                       | The firm checks the drafts and supplies what is missing                                                  |
| Enquiry form and emails       | Built, waiting for the domain | Hosted test with the real spam check, sending domain, the firm's confirmed inbox and one real email test |
| Live site                     | Not started                   | Approved content, domain, live dataset, final checks and written launch approval                         |
| Handover                      | Editing guide done            | Tutorial, training, recovery and ownership                                                               |

- **In the review CMS:** the site's existing content. Offices, people, practice areas, Home,
  The Firm and Site settings were published for review on 27 December, and all 25 FAQs on
  28 December. SME, the legal pages, matters and practice examples are still drafts. The three disposable
  samples (a person, a practice and an article) are unpublished, so Insights has no articles.
  They still show in draft preview, which has 5 people and 10 practices instead of 4 and 9.
- **Live dataset:** empty and switched off.
- **Hosting:** Vextra owns the Vercel project, and a push to the branch deploys there. The
  review address changed with the move; use the links below. GitHub's checks pass.
- **Cookie Policy:** the [page, notice and visitor choices](routes/legal.md#cookie-policy-proposal)
  are built. The wording is with the firm to review.
- **Emails:** production needs its keys. Review uses one test inbox or simulation.
  Local testing defaults to the same behaviour and can [opt into real recipients](integrations/email.md#checking-it-locally).
- **Approval:** the design is approved (confirmed by Hassan, 27 December). The final text
  and the launch itself still need the firm's approval.
- **On hold at the firm's request:** Careers and Awards.
- **Consent:** each matter and client needs its own agreement; a place on Home isn't
  consent. Nine practices, SME and Terms await written acknowledgement.

## Next

1. The firm answers the five launch questions in the [launch plan](delivery-plan.md#what-the-firm-gives-us-first).
   The rest of the [delivery checklist](handover-checklist.md) section 3 can follow through the CMS.
2. Vextra finishes the [checks after the Vercel move](vercel-transfer.md#after): one
   contact form test with the real spam check, and test emails from the review site.
3. The Vercel trial ends on 11 January; the project stays on Vextra's hosting (Hassan,
   28 December). GitHub stays public.
4. Follow the [launch plan](delivery-plan.md), then merge to `main`.

## Don't, without Hassan's approval

- Merge to `main`. It deploys to `dikko-mahmoud.vercel.app`, which shows the older
  presentation.
- Publish real records in the review CMS, or touch the live dataset.
- Send real enquiry emails, or change accounts, keys or domain settings.
- Change how Home looks.

## Review sites

| Site                                                                                | Shows                                                                 |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| [Connected review](https://dikko-mahmoud-git-feat-sanity-cms-vextra1.vercel.app)    | What is published in the review CMS; unpublished sections stay hidden |
| [CMS at /admin](https://dikko-mahmoud-git-feat-sanity-cms-vextra1.vercel.app/admin) | Edit and preview the drafts                                           |

Both links and the older site on `main` required a Vercel login on 28 December. Settings are in [environment.md](environment.md), and the
CMS plan is in [integrations/sanity.md](integrations/sanity.md).

## Reminders

- **By 21 January 2027:** renew the review CMS tokens, which expire on 22 January, and
  get the firm's answer about the Free plan, below.
- **Around 22 January 2027:** the Sanity trial ends (the Studio showed 26 days left on
  27 December). From then anyone can read the published review records, even though the
  site needs a login. Hassan is fine with this; the firm has not been asked yet. If it
  disagrees, unpublish those records first.
- **Photos:** convert each final photo to WebP when it replaces a temporary one
  ([media-review.md](media-review.md)).
- **Motion:** signed off on 15 November; follow the [design system](design-system.md).
- **Training:** record the CMS tutorial and guide staff through editing, previewing,
  publishing and withdrawing. Everyone who edits is an Administrator on Sanity's Free plan.
