# Roadmap

**Current status, updated 27 December 2026.** This is the one page that says where the
project stands. Other documents link here instead of repeating it.

## Where we are

The website and CMS are built for review on `feat/sanity-cms`. Launch now depends mostly on
the firm's approval, content and access.

| Part                          | Status             | What's left                                                                      |
| ----------------------------- | ------------------ | -------------------------------------------------------------------------------- |
| Foundation, design and motion | Built for review   | The firm's own photographs. Home is on visual hold.                              |
| Website pages                 | Built for review   | Final text, profiles, permissions, SME/legal wording, office details             |
| Review CMS                    | Working            | The firm checks the drafts and supplies what is missing                          |
| Enquiry form and emails       | Built, not live    | Sender, inbox, domain access, real keys and a real email test                    |
| Live site                     | Not started        | Approved content, domain, live dataset, final checks and written launch approval |
| Handover                      | Editing guide done | Tutorial, training, recovery and ownership                                       |

- **In the review CMS:** the site's existing content. Offices, people, practice areas, Home,
  The Firm and Site settings were published for review on 27 December. FAQs, SME, Privacy,
  Terms, matters and practice examples are still drafts. The three disposable
  samples (a person, a practice and an article) are unpublished, so Insights has no articles.
  They still show in draft preview, which has 5 people and 10 practices instead of 4 and 9.
- **Live dataset:** empty and switched off.
- **Emails:** hosted sites never send any.
- **Approval:** the design is approved (confirmed by Hassan, 27 December). The final text
  and the launch itself still need the firm's approval.
- **On hold at the firm's request:** Careers and Awards.
- **Consent:** each matter and client needs its own agreement; a place on Home isn't
  consent. Nine practices, SME and Terms await written acknowledgement.

## Next

1. The firm sends what is listed in the [delivery checklist](handover-checklist.md)
   section 3, and confirms whether it is keeping `dikkoandmahmoud.com`.
2. Hassan prepares the [Vercel move](vercel-transfer.md).
3. Follow the [launch plan](delivery-plan.md).

## Don't, without Hassan's approval

- Merge to `main`. It deploys to `dikko-mahmoud.vercel.app`, which shows the older
  presentation.
- Publish real records in the review CMS, or touch the live dataset.
- Send real enquiry emails, or change accounts, keys or domain settings.
- Change how Home looks.

## Review sites

| Site                                                                                                     | Shows                                                                 |
| -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| [Full presentation](https://dikko-mahmoud-git-review-pr-86dca8-hassan-umar-hassans-projects.vercel.app)  | The original design with example content                              |
| [Connected review](https://dikko-mahmoud-git-feat-sanity-cms-hassan-umar-hassans-projects.vercel.app)    | What is published in the review CMS; unpublished sections stay hidden |
| [CMS at /admin](https://dikko-mahmoud-git-feat-sanity-cms-hassan-umar-hassans-projects.vercel.app/admin) | Edit and preview the drafts                                           |

Every address needs a Vercel login (checked 27 December). Settings are in [environment.md](environment.md), and the
CMS plan is in [integrations/sanity.md](integrations/sanity.md).

## Reminders

- **22 January 2027:** the review CMS tokens expire. Renew them before then.
- **Sanity trial end, date not confirmed:** this is separate from the tokens. The trial
  started around 22 December 2026; look up its end date in Sanity's project settings. From
  that day anyone can read the published review records, even though the site needs a login.
  Before then, the firm agrees to this or Hassan decides what to unpublish.
- **Photos:** convert each final photo to WebP when it replaces a temporary one
  ([media-review.md](media-review.md)).
- **Motion:** signed off on 15 November; follow the [design system](design-system.md).
- **Training:** record the CMS tutorial and guide staff through editing, previewing,
  publishing and withdrawing. Everyone who edits is an Administrator on Sanity's Free plan.
