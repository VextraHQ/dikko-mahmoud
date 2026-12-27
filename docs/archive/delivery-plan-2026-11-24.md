# Remaining delivery plan (archived 27 December 2026)

The three-week programme proposed in November. The current steps are in
[delivery-plan.md](../delivery-plan.md).

**Proposed on 24 November 2026, not an agreed launch date.** Based on the current
checkout and [delivery checklist](../handover-checklist.md). The design is finalised
with Mustapha; the partners' written approval is still outstanding. No CMS,
delivery provider or deployment service is activated by this plan.

## Current release boundary

- Deliver the existing Home, Firm, practice, People, Insights, Contact and
  supporting-page layouts with approved content and the agreed integrations.
- Careers is on hold and unbuilt. Awards is built but disabled, including its
  archive and preview placeholders. Neither blocks this release unless the firm
  explicitly asks to resume it. Retain both work/scope records.
- Selected matters keeps its current hidden navigation and item-by-item consent
  rules; do not restore named content without approval. CMS readiness does not
  constitute publication consent.
- The firm may choose a new domain. The address is not confirmed. Keep the current
  fallback and email arrangements unchanged until the firm decides.

## 14 December update

The firm has asked Vextra to continue development while it prepares the remaining
content. Start the local CMS and enquiry work with preview fixtures. Confirm
account access, domain and DNS before the relevant live integrations, and add
approved content and photos as they arrive. The original programme below is a
planning estimate. Agree calendar dates around the inputs and review turnaround.

## Before confirming calendar dates

1. Receive the firm's written design approval and consolidate any conditions.
2. Confirm the final website address, firm ownership and registrar/DNS access.
   Obtain the existing-site handover too: backups, old URLs, email setup and
   connected accounts. A new website address does not remove these dependencies.
3. Agree the CMS editing and email-template implementation plan, designated
   editors/approvers, enquiry inboxes and firm-owned account access. Obtain
   approval before activating any services.
4. Agree delivery dates for final practice/firm/SME/legal text, roster/office
   assignments, up to five authored Insights, and edited photographs with usage
   permission. Missing content must remain explicit, not replaced by invented copy.

The proposed programme allows approximately **15 working days** of implementation,
content preparation and release work once the start requirements are met. Dates
remain provisional until inputs and review availability are confirmed. Content
and edited photographs should be ready for the second week's migration; if they
are late, continue independent work and revise the affected dates. Do not treat
all waiting time as development effort or guarantee launch within three weeks.

## Week 1: content management and account preparation (days 1–5)

- Work through [Sanity plan](../integrations/sanity.md#phases) phases 1–7: Studio
  design sign-off, firm accounts and settings, Studio on the review dataset,
  published reads, editor preview and refresh after publish. Phase 2 depends on
  the firm's administrator; phases 5–7 depend on the protected review site.
- Start the content batches (phase 8) as the firm's fields and records are
  confirmed. Deferred areas stay disabled.
- Prepare branded notification/receipt templates and agree their wording.
  Check the confirmed sending domain and DNS access early, alongside the CMS work.

Checkpoint: the firm can review the editing workflow; a sample approved record
updates the relevant pages, with draft/public separation verified.

## Week 2: enquiry delivery and approved content (days 6–10)

- Connect the enquiry provider, sender authentication, spam checks, rate limits
  and retry protection. Check notification delivery and visitor receipts
  separately, including failure paths and actual inbox receipt.
- Migrate supplied approved text and records within the agreed allowances.
  Replace demo content deliberately; a provider failure must never restore demos.
- Add edited photographs with recorded rights, alt text and focal points; check
  real crops before creating final derivatives. Keep originals.
- Complete the old-to-new URL mapping and proposed redirects. Check metadata,
  enquiry sender setup and image/share URLs against the confirmed final domain.

Checkpoint: a populated staging preview, working tested enquiries, approved
content coverage and a reviewed redirect list. Careers and Awards remain held.

## Week 3: release checks, review and handover (days 11–15)

- Run integrated tests, production build, responsive/browser and accessibility
  checks with final content. Check performance, security policy, structured data,
  canonical URLs, sitemap, social previews, empty states and error paths.
- Test content/asset recovery and deployment rollback; document ownership and
  operation of the delivered accounts, redirects and enquiry delivery.
- Send one consolidated release preview, resolve agreed corrections and obtain
  written release approval. Allow for the firm's review turnaround.
- Agree and carry out the launch with verified DNS/email continuity and rollback
  access. Check the live site, redirects and form; indexing stays off until release
  approval. Train the designated editors and supply the editing/operating guides
  at the agreed handover session.

Checkpoint: signed-off release, verified live checks and editor handover. If
approval, DNS access or final materials are outstanding, move the release date
rather than skipping checks. Deployment itself still needs explicit authorisation.

## If the firm chooses a new domain

Confirm the exact address and ownership before registering or configuring it.
The final domain affects hosting, canonical/share URLs, enquiry sender
authentication, provider allowlists, search ownership and live checks. Keep the
old domain and email service active while their dependencies are verified. Agree
which old URLs redirect and who controls them; do not assume a new domain transfers
existing email accounts or makes old-site access unnecessary. No mailbox migration
or new email address is inferred from the website-domain discussion.
