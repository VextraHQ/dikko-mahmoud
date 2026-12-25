# Roadmap

## Current objective

Prepare the firm-approved release while the remaining content and imagery are
supplied. The firm asked Vextra to continue development on 14 December 2026.
Development on `feat/sanity-cms` is complete for the agreed review scope. The site's
existing content went into the review CMS as drafts on 25 December, ready for the firm to
check and complete. The next integration is enquiry delivery, when the firm confirms the
sender, recipient and DNS access. Production activation follows written approval.

Use the [delivery checklist](handover-checklist.md) for acceptance and remaining
work. The [implementation log](implementation-log.md) and archived handoffs
retain the dated decisions and verification history.

## Review environments

| Environment                                                                                              | Purpose                                                                       |
| -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| [Full presentation](https://dikko-mahmoud-git-review-pr-86dca8-hassan-umar-hassans-projects.vercel.app)  | Original website design and fixture content for client review.                |
| [Connected review](https://dikko-mahmoud-git-feat-sanity-cms-hassan-umar-hassans-projects.vercel.app)    | Published samples only. The real content is in drafts, seen through `/admin`. |
| [CMS at /admin](https://dikko-mahmoud-git-feat-sanity-cms-hassan-umar-hassans-projects.vercel.app/admin) | Edit and preview the drafts. Publish only samples until the firm approves.    |

Both hosted sites are protected by Vercel Authentication. The older presentation on
`main` is public at `dikko-mahmoud.vercel.app`, so don't merge to `main` until that address
is protected or launch is approved. Moving the project to Vextra has its own
[checklist](vercel-transfer.md). The review integration
and its proof are in the [Sanity handoff](archive/handoffs/sanity-review-2026-12-23.md).
Environment settings are in [environment.md](environment.md), and production
activation follows the [Sanity plan](integrations/sanity.md).

## Status

| Milestone                     | Status               | Remaining                                                                                        |
| ----------------------------- | -------------------- | ------------------------------------------------------------------------------------------------ |
| Foundation, design and motion | Built for review     | Written firm approval, identity, content and imagery. The homepage is on visual review hold.     |
| Website pages                 | Built for review     | Final copy, practice names, biographies, permissions, SME/legal text and office details.         |
| Review CMS                    | Technically verified | The firm checks the drafts and supplies what is missing; editing walkthrough and asset strategy. |
| Enquiry emails                | Built with test keys | Actual sender/recipient, DNS, real service keys and real email verification.                     |
| Production                    | Pending              | Approved content and media, domain, migration, final QA, release approval and public deployment. |
| Handover                      | Pending              | Editing guide built; tutorial recording, training, recovery and ownership.                       |

The partners' written approval remains outstanding after the 24 November
meeting with Mustapha. Careers and Awards are held at the firm's request.
Selected matters and named clients retain item-by-item consent; the Home
selection never substitutes for that consent. Nine practices, SME and Terms
are in scope, awaiting written acknowledgement. See
[client-alignment.md](client-alignment.md) for the source decisions.

## Open reminders

- **Photos to WebP.** The hero and firm PNGs were converted on 25 December. Convert
  each final photo when it replaces a temporary one ([media-review.md](media-review.md)).
- **Motion.** Signed off on 15 November; use the existing rules in the
  [design system](design-system.md).
- **Training.** Record the CMS tutorial and guide the designated staff through
  editing, previewing, approving, publishing and withdrawal, including the
  firm's own signed-in walkthrough Hassan deferred to training. On Sanity's Free
  plan they sign in as Administrators.

The [delivery plan](delivery-plan.md) records the staging sequence. The actual
release date depends on the firm's remaining inputs and written approval.
