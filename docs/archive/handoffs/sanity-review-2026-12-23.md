# Sanity review integration handoff · 23 December 2026

## Starting point

Claude and Codex accepted the combined local CMS and enquiry work at
`2da3407` on `feat/sanity-cms`. Main was at `46de268`, with the website
presentation and local fixtures. The firm subsequently created Sanity and
Resend accounts, and Hassan authorised the protected hosted review setup.

Read the current [roadmap](../../roadmap.md), [Sanity plan](../../integrations/sanity.md),
[environment guide](../../environment.md), [delivery checklist](../../handover-checklist.md)
and [implementation log](../../implementation-log.md) before taking over.

## Branches and review URLs

| Branch                | Purpose                                                                              |
| --------------------- | ------------------------------------------------------------------------------------ |
| `main`                | Earlier reviewed checkpoint at `46de268`.                                            |
| `feat/sanity-cms`     | Connected review website and Studio, private Sanity `review` dataset.                |
| `review/presentation` | Full original fixture-backed layout and content preview using the same website code. |

Both Vercel review links require access through Vercel Authentication. The CMS
opens at `/admin`; the old `/studio` redirects to it on the connected site.

- [Connected CMS review site](https://dikko-mahmoud-git-feat-sanity-cms-hassan-umar-hassans-projects.vercel.app)
- [Connected CMS Studio](https://dikko-mahmoud-git-feat-sanity-cms-hassan-umar-hassans-projects.vercel.app/admin)
- [Full presentation](https://dikko-mahmoud-git-review-pr-86dca8-hassan-umar-hassans-projects.vercel.app)

The Ready presentation deployment returned 200 for all main routes, an
existing person profile, practice detail, article and sitemap with the
original content markers. It exists so the firm can inspect the complete
prior presentation while the CMS review shows approved and published samples. The firm's consent and content holds remain applicable.

## Changes since Claude's handoff

- `851ba5f` — connected Sanity Studio at `/admin`; fixed Studio dark-mode
  contrast; wired approved Insights, download, share-card and sitemap reads;
  implemented authenticated draft preview and the signature-checked refresh
  endpoint.
- `8335abf` — connected the remaining CMS models through a shared server
  snapshot: People/profile, Offices, Practices, Home selections, settings,
  Firm/SME, FAQ, legal pages, selected matters and clients. The enquiry form
  and server validation use the published practice catalogue. Email delivery
  remains simulated.
- `a27b73b` — retained a compact Firm page heading and header clearance when
  approved hero copy is unavailable.
- `2452f3a` — extended authenticated preview to all CMS-owned page routes,
  added Studio document location links, and explicitly invalidated the
  rendered sitemap on signed events.
- `cabb28a` — made the connected sitemap render per request after observing
  Vercel return stale XML despite tag and path invalidation. Its data still
  uses the shared tagged cache; local presentation mode remains static.
- `c600415` on `review/presentation` — triggered a separate protected
  deployment of the same code in fixture mode.

## Provider setup

Sanity is firm-owned with private `review` data, the exact protected Preview
origin allowed for Studio credentials, and separate server Viewer tokens for
published reads and authenticated draft preview. The existing production
dataset is reserved for phase 9. The review tokens expire on 22 January 2027;
renew them and confirm the ongoing plan before expiry.

Six Sanity settings are scoped to the Vercel `feat/sanity-cms` Preview
environment. A dedicated Vercel automation bypass credential was approved
and generated for Sanity on 23 December. It is kept privately and sent in the
webhook's header; the server independently validates the signing secret,
dataset and project. The enabled document webhook is **Protected review
website refresh**, triggered on published create, update and delete events.
Provider secrets are in the local ignored environment or the appropriate
provider settings.

Resend's temporary sending-access key is saved locally. Sending-domain
verification, the actual receiving address, live delivery, abuse protection
and provider integration remain open. No email delivery has been claimed.

## Evidence

- Formatting, lint, typecheck, Knip and all 393 tests passed; the connected
  and disconnected production builds passed. Sanity schema validation
  reported zero errors and warnings.
- Anonymous hosted review requests redirect to Vercel Authentication.
  Signed-in Studio authentication was exercised with the named administrator.
- A genuine signed webhook returned 200; a bad signature 401, and wrong
  dataset and project 403.
- Real disposable Insight lifecycle: pending 404; stale publish after an
  edit rejected by hosted Sanity with 409; approved first publish delivered
  webhook 200 and appeared at a fresh URL, in the listing and sitemap.
  Editing a published record kept the old version visible. Fresh approval
  plus publish delivered 200 and the revised title appeared at the same
  address. Unpublish delivered 200, the page returned 404, and listing and
  sitemap links disappeared. The temporary record was removed.
- Hosted authenticated draft preview showed pending Article C while ordinary
  reads showed approved Article B. People, Firm, SME, Contact, Privacy and
  Terms opened in preview. External destinations were refused and leaving
  preview cleared the draft cookie. The temporary verification secret was
  removed.
- Disposable sample records across the remaining models were approved and
  published in review, including a complete profile, practice, office,
  Home selections, FAQs, practice examples, site settings, Firm/SME,
  Privacy/Terms, matters and clients. All affected routes rendered the
  expected markers and the sitemap included their new addresses. Restored
  the original Home selection and removed the temporary documents. The
  hosted website was checked again for their absence.
- The sample article, direct download, share card, and practice routes
  were tested in the connected review. Direct Sanity file URLs are accessible
  without website authentication, so only authorised test assets may be
  used until an appropriate restricted-file strategy is agreed.

## CMS handover cleanup

Hassan approved the simplified menu and guide after the hosted proof. The
four frequently used areas sit at the top level. Firm information contains
the less frequent material, and Management holds offices, settings and the
editing guide. All-record views are listed first, with Pending and Withheld
shortcuts. Approval decisions and fields are unchanged. The guide summarizes
the navigation, publishing, withdrawal and help. Formatting, lint, typecheck,
Knip, 394 tests, schema validation and both builds passed. See the
[cleanup entry](../../implementation-log.md#2026-12-23--cms-handover-cleanup).

## Remaining work

The technical review integration is functional. The separate restricted
Editor account and remaining signed-in Studio UI walkthrough are deferred
to the firm’s training session with Hassan’s approval.
Live role checks must demonstrate appropriate editor/approver access; the
custom Studio publish restriction and fingerprint are application safeguards,
and API permissions still need the firm's agreed plan and operational roles.
Additional Studio UI checks include saving the crop/hotspot, restore/delete
flows, and review of light/dark mode and editor-friendly labels.

Before production activation, confirm the final content, field ownership,
image and client consent, user roles, ongoing Sanity plan, and asset visibility.
The shared snapshot is appropriate for this small review dataset; exercise
larger collections and query limits before launch. Production setup,
migration, domain, permission and backup decisions, and written go-live
approval remain phase 9. The recorded CMS tutorial, written editor guide and
one training session stay on the delivery checklist.

## Suggested Claude review prompt

Please review `feat/sanity-cms` from Claude's accepted checkpoint `2da3407`
through the latest remote commit. Start with the log and checklist entries
dated 22–23 December, then inspect `lib/editor/sanity-review.ts`,
`lib/editor/site-content.ts`, the Insights repository, Sanity preview/action
configuration and the signed refresh endpoint. Check for approval leaks,
incomplete draft compatibility, reference/URL stability, dynamic route
availability, caching and credential exposure. Verify the protected
presentation branch preserves the earlier layouts and content rules. Report
findings with severity and file references; distinguish the live evidence
above from any independently repeated checks. Keep the remaining role,
content, production and live email gates open until verified.
