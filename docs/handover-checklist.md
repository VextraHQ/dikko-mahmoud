# Full site delivery and handover checklist

**Status checked: 12 November 2026.** The site is a no-index presentation
preview. Most page layouts exist; final content, integrations, production launch
and handover are not complete.

Checked items mean the implementation or document exists. They do not mean the
client has signed it off or that it has been verified in production. Unchecked
items are outstanding, awaiting an input, or need final verification. This is a
status record, not permission to start deferred work or activate paid services.

**Development update: 14 December 2026.** The firm has asked Vextra to continue
development while it prepares the remaining content. The first local Insights
batch now has an editor model, shared site reads and a sample download.
Local enquiry template work can proceed independently. Final content and edited
photographs can be added as approved. Written design sign-off remains open.
Firm-owned access, sender authentication and the final domain still affect
live setup and launch. See the [December log](implementation-log.md#2026-12-14--development-resumes-while-content-is-prepared).

**Meeting update: 24 November 2026.** Mustapha is happy with the finalised design;
the partners' written approval is pending. Careers and Awards are on hold and are
not current launch dependencies. Awards is built but now hidden from The Firm,
direct archive access, route availability and the sitemap, including in preview.
Selected matters retains its existing, separate navigation and consent gates.
A possible new domain is unconfirmed. See [delivery-plan.md](delivery-plan.md)
for the proposed remaining stages and [client alignment](client-alignment.md)
for the meeting decisions. The whole-site audit date above is unchanged.

Sources: the agreed project scope, [client alignment](client-alignment.md),
current route specs and the working checkout. Commercial terms (fees, payments,
support and maintenance arrangements) are kept outside this repository. Provider
ownership and final client acceptance are not verified by this checklist.

## 1. Page layouts and shared features already built

- [x] **Home `/`:** hero photo carousel, firm introduction/story, figures,
      nine-practice selector, people, Insights, FAQ, enquiry band and footer.
      Client/logo and matter sections hide unapproved records without empty space.
- [x] **The Firm `/the-firm`:** editorial sections, story, interactive Journey,
      approach, leadership, offices and FAQ presentation.
- [x] **Practice hub `/practice-areas`:** canonical nine-practice catalogue,
      category filtering, service previews and shared desktop/mobile navigation.
- [x] **Nine practice detail routes:** shared hero, breadcrumb, sticky contents,
      services/people/Insights/FAQ sections where data exists. Corporate &
      Commercial has the supplied fuller detail; the other pages still need copy.
- [x] **People `/people`:** managing-partner feature, directory, URL-backed
      search, role/practice filtering logic, counts, clear/reset and empty states.
      The preview roster contains the four existing partners. Office filtering
      remains open.
- [x] **Four profile routes `/people/[slug]`:** popup on internal card navigation,
      shareable standalone page on direct visits, shared biography body,
      qualifications/focus/contact sections and copy-link feedback.
- [x] **Selected matters `/experience` and four details `/experience/[id]`:**
      sourced instruction summaries and related links. Pending records appear
      only under the deliberate no-index preview exception. Navigation stays hidden.
- [x] **Insights `/insights`:** featured article, server search/type/practice
      filters, sorting, nine-item numbered pagination and empty states.
- [x] **Article routes `/insights/[id]`:** 27 demo articles exercise rich text,
      author references, references, contents navigation, related content,
      sharing/copy toasts, reading progress, back-to-top and printing. Home and
      practice pages use the same repository. The records are preview-only and
      excluded with preview disabled. Optional document downloads remain open.
- [x] **Contact `/contact`:** photo hero, contact panel, reason-first form,
      conditional practice/topic fields, validation, office cards, tap-to-load
      maps and FAQ. Practice-page links preselect the matching practice.
- [x] **Contact preview action:** validates on the server, uses a honeypot and
      explicitly confirms that nothing was sent. It has no delivery integration.
- [x] **SME `/sme-retainer`:** separate Advisory/Secretarial presentation linked
      from the practice hub/footer. It is not a tenth practice.
- [x] **Privacy `/privacy-policy` and Terms `/terms-of-use`:** shared reading
      layout, document links and print styles. Approved text and dates are absent.
- [x] **Shared system:** responsive header/mobile menu/footer, reusable controls,
      breadcrumbs, image fallbacks, 404/error views and no-index preview behaviour.
- [x] **SEO/share foundation:** metadata helpers, canonical URL handling,
      sitemap/robots, social artwork, generated article/practice share cards and
      structured-data helpers. Final-domain and published-content checks remain.

## 2. Client corrections and repository work already completed

- [x] Nine practice names/order are shared across the site; gas practice reads
      **Energy, Oil & Gas**.
- [x] A.B. Mahmoud, SAN uses **Co-founder & Managing Partner** consistently.
- [x] Repeated 1993 / 30+ / presence figures were removed from the story card;
      they remain in The firm at a glance.
- [x] Testimonials and placeholder FAQ avatars were removed, including the
      unused Avatar component/package.
- [x] Selected matters and Careers links are hidden from header, mobile menu
      and footer. The practice experience carousel is also currently hidden.
- [x] Client/matter publication statuses and filtering exist. Appearing in a
      review preview does not change consent to approved.
- [x] Our People, Legal Insights Series/contributors, office wording and neutral
      contact/enquiry copy have been aligned with the recorded feedback.
- [x] Footer exists, including the X icon. Social icons remain visible for
      design review; real destination URLs are still outstanding.
- [x] Repository licence and third-party notices exist. The licence defers
      ownership and use to the services agreement, which stays outside the repo.
- [x] Security headers, report-only content policy, code organisation and initial
      image/build improvements are implemented. This is not final security or speed QA.
- [x] Sanity, enquiry-email and environment/recovery plans are documented.
      `sanity/` holds the local editor models and their walkthrough, with no
      project connected. Contact runs a simulated delivery workflow.
- [x] Agent instructions require checking relevant delivery items before work
      and updating verified progress afterwards. Evidence and limits are in the
      [13 November log entry](archive/implementation-log-2026-11.md#2026-11-13--agent-checklist-workflow);
      [workflow rules](workflow.md#delivery-checklist) govern updates.

## 3. Approvals and content to obtain from the firm

- [ ] Obtain written sign-off on the developed desktop/mobile page layouts,
      including the complete homepage/footer and Contact/enquiry form. Record
      Mustapha's design feedback and the instruction to continue development
      separately from the partners' written sign-off.
- [ ] Confirm the Contact-specific **Back to homepage** header and removal of
      the proposal's preferred-office field with the client. Both are internally
      agreed changes recorded on 12 November, not verified client acceptance.
- [ ] Obtain the firm's written acknowledgement that nine practices, the SME
      page and Terms of Use are in scope.
- [ ] Receive final practice copy, services, FAQ answers and confirmed Capital
      Markets placement within the agreed nine practices.
- [ ] Receive the final roster, biographies, qualifications, positions, offices,
      practice assignments, headshots and personal links. Do not infer assignments.
- [ ] Receive approved Home and Firm copy, confirmed firm facts and permission
      for the identity and imagery used in the release.
- [ ] Receive final authored Insights with confirmed contributors, dates,
      references, document files where applicable and approved images.
- [ ] Receive item-by-item client/logo/matter publication decisions. Keep pending
      or withheld material off the public launch site and its sitemap. Keep the
      existing Selected matters no-index preview and hidden navigation.
- [ ] Receive SME track descriptions/services and approve any related enquiry
      wording. Do not invent prices, retainer terms or response promises.
- [ ] Receive Privacy and Terms text with approved update dates. The Privacy
      Policy must address the actual enquiry processing and Vercel Analytics.
- [ ] Approve Contact notices, confirmations and FAQs; confirm intake ownership,
      recipient inboxes, reply expectations and handling/retention of submissions.
- [ ] Confirm addresses, map pins, phone numbers and social URLs, including
      LinkedIn. Do not invent a Lagos phone number.
- [x] Record the firm's hold on Careers and Awards (24 November); keep both
      hidden and retain their work. Selected matters controls are unchanged.
      Verification: [24 November log entry](archive/implementation-log-2026-11.md#2026-11-24--meeting-decisions-deferred-awards-and-remaining-delivery-plan).
- [ ] **Deferred, not a launch blocker:** if Careers resumes, obtain recruitment
      copy, application details and confirmation of any current vacancies.
- [ ] **Deferred, not a launch blocker:** if Awards resumes, receive approved
      titles, years, awarding bodies, recipients and images with usage rights.
- [ ] Confirm photo dates, scope and edited delivery, including Kano coverage.
      Give both photographers the same lighting/colour and crop brief based on
      the actual website image slots, with room around subjects for responsive crops.
      Agree whether the firm-story slot uses the office photograph or a suitable
      firm introduction video; retain the branded cover until settled.
- [ ] Agree the revised schedule around actual content, photo and approval
      dates. Do not carry forward an assumed launch date.
      The [24 November programme](delivery-plan.md) is a three-working-week
      planning estimate. Reassess it after the Insights slice and confirm
      working dates around access, content, photography and review availability.

## 4. Remaining visual and functional work

- [x] **Awards layout built and retained:** Firm section and archive implemented
      on 19–20 November, then disabled at the firm's request on 24 November.
      No section/gap, archive access or sitemap entry while held. Re-enabling
      requires an explicit instruction plus approved records and image rights;
      receiving awards alone does not lift the hold.
- [ ] **Careers deferred by the firm:** supplied design retained; no build is
      required for the current launch. Resume only on instruction, then build
      the introduction, CMS-managed vacancies and email/external application
      links. No ATS or CV-upload workflow is agreed.
- [ ] Add **People office filtering** with confirmed office references; the
      proposal includes office and position filters. Only offer offices with
      eligible listed people. Verify combined search/role/practice/office
      filters, shareable URLs, clear/reset and stale office parameters.
      Implemented locally and verified with test fixtures (unit tests and a
      temporary browser harness, then reverted); the live roster shows no
      Office control. Open: the firm's confirmed office assignments, a check
      with that roster, and the position filter once a taxonomy is agreed. See
      the [15 December implementation](implementation-log.md#2026-12-15--local-people-office-and-practice-references).
- [x] Add the **local optional Insight download** with the file name, format
      and size when known. Verified keyboard download in Chrome, the absence of
      the link without a file, and rejection of missing or invalid attachments.
      Live asset verification stays in the CMS checklist below.
- [ ] Replace temporary photos and initials with approved assets; check each
      desktop/mobile crop, focal point, alt text and loading behaviour. Resolve
      The Firm/Selected matters image reuse deliberately.
- [ ] **Replace sources first, then generate WebP derivatives.** Preserve
      originals and source/rights records; follow [media-review.md](media-review.md).
- [ ] Review the six unused stock photos (`public/images/stock/team-01`–`03`
      and `testimonial-01`–`03`) during the authorised media cleanup; do not
      mistake the Avatar package removal for an image cleanup.
- [x] Complete the separately approved motion/polish pass with reduced-motion
      behaviour, preserving existing header, hero autoplay and Journey interactions.
      Built natively with no animation library; reviewed in the "Motion Before
      and After" artifact and [signed off by the user on 15 November 2026](archive/implementation-log-2026-11.md#2026-11-15--motion-signed-off-speed-and-layout-stress-check).
- [ ] After consent, deliberately reconnect any approved practice experience
      carousel and restore eligible links. Its current commented-out presentation
      will not reappear just because a record becomes approved.
- [ ] Review all layouts again with real short/long content, missing images and
      empty/single/multiple records. No orphan headings, gaps or dead controls.
      Stress-tested on 15 November with lengthened and missing content (see the
      implementation log); repeat once the firm's real content arrives.

## 5. Sanity integration and migration

The [Sanity plan](integrations/sanity.md#phases) sets out the phases; these
items record the proof. Schemas, adapters and editor workflows can be built
with preview fixtures while the firm prepares final content.

- [x] Approve the plan and the review-only exception (phase 0). On 17
      December 2026 Hassan approved review-only Studio and `review` dataset
      work, originally with the Studio at `/studio`. Hassan chose `/admin`
      as the editor-facing address on 22 December; the old address redirects.
      See the [admin address entry](implementation-log.md#2026-12-22--website-admin-address).
      `AGENTS.md` and the workflow rules
      say the same. See the
      [phase 0 entry](implementation-log.md#2026-12-17--phase-0-review-only-sanity-work-approved).
- [x] Approve the Studio design and editing rules (phase 1). On 17 December
      2026 Hassan approved the eight-board Studio mockup, revision
      `1797518975-6f49`. Live approval controls, roles and page refresh are
      still tested in phases 4–7. See the
      [17 December entry](implementation-log.md#2026-12-17--phase-1-studio-design-approved).
- [ ] Studio on the review dataset (phase 4). The Studio code is built at
      `/admin` and checked locally: approval lists, the fixed Home page, the
      approval-gated Publish button, the reset to Pending and pickers limited
      to existing records. See the
      [Studio pass entry](implementation-log.md#2026-12-17--studio-pass-at-studio-for-review).
      Codex's review findings are fixed: approval evidence, duplicates, the
      setup guard and withdrawing featured articles (the
      [19 December entry](implementation-log.md#2026-12-19--studio-review-findings-fixed)).
      The re-review's two findings are fixed too: Publish names the exact draft
      revision, and every restored record needs a fresh approval (the
      [revision-checked publish entry](implementation-log.md#2026-12-19--revision-checked-publish-and-restore)).
      So are the two edge cases found after that: a decision needs a saved
      draft, and Withheld is tied to one revision like Approved (the
      [saved draft entry](implementation-log.md#2026-12-19--decisions-need-a-saved-draft)).
      Codex accepted the local Studio pass on 19 December 2026 (the
      [acceptance entry](implementation-log.md#2026-12-19--local-studio-pass-accepted)).
      The firm's local Studio opened signed in on 22 December; see the
      [review setup entry](implementation-log.md#2026-12-22--firm-accounts-and-local-review-studio).
      The first [live walkthrough](implementation-log.md#2026-12-22--first-review-dataset-walkthrough)
      verified sample author and practice references, approval and publishing,
      the reset to Pending after an edit, the published article remaining intact,
      the address lock, image alt text and credit, crop preview, and the optional
      download and label in the firm's administrator session. The approved
      revision published at the same address, a Withheld decision needed a saved
      draft and an edit reset it to Pending. The featured article could not be
      withdrawn until its Home reference was removed and Home published.
      Open: separate editor and approver sign-in and role checks, saving crop
      adjustments, actual unpublish and republish, and the remaining removal
      actions.
      Hassan reports that his named Vextra account now has temporary
      administrator access and the firm's administrator has an individual
      display name. Both memberships verified on 23 December; test a restricted editor role.
      Check Studio text contrast, field help and action labels in both light
      and dark mode before completing the walkthrough.
      Include an edit made while another person approves or publishes, and
      restoring an earlier Approved version, an earlier Withheld version and a
      deleted record.
- [ ] Agree designated editors/approvers, Studio location, datasets, account
      ownership, service tier and any recurring cost before activation
      (phases 2–3).
      The firm-owned project and private `review` dataset are created, with the
      localhost origin allowed. The project is on a temporary Growth trial;
      the unauthenticated review query returned no articles, while the direct
      sample download URL returned the original file without authentication
      (see the [live walkthrough](implementation-log.md#2026-12-22--first-review-dataset-walkthrough)).
      Confirm the ongoing plan and pilot accounts before completing these items.
- [x] Define the **local Insights editor model** for one article and an ordered
      Home selection. Check the field groups, editor help, slug validation,
      Portable Text and media contracts with fixture author and practice
      references. Verify file-present and no-file cases and preserve crop and
      hotspot metadata through the site reads.
- [x] Connect **shared site reads** for Home, Insights listing and detail,
      related/practice articles, share cards and sitemap. The corporate-decisions
      fixture uses the same title, author, practice and media across views.
      Tests verify that feature changes preserve archive membership, draft edits
      leave the approved published version intact, and public reads omit
      ineligible records. Local browser checks exercise the existing Home card,
      filtered archive, mobile article and download. See the
      [14 December verification](implementation-log.md#2026-12-14--local-insights-editor-and-download).
- [ ] (Phase 8) Extend schemas/adapters to people/profiles and office/position
      references, practices, matters/clients, FAQs, legal documents,
      offices/contact, site settings and approved Firm/SME copy. Add ordered
      Home people/practice selections. Review named groups and singleton
      controls for fixed pages. Awards and Careers editor work stays on hold.
      Local `person`, `office` and `practice` directory fields and references
      are done, with a server projection and fixture tests (the [15 December
      implementation](implementation-log.md#2026-12-15--local-people-office-and-practice-references)).
      Batch 8.1 adds the profile text, portraits, list order, contact links and
      practice page fields, with firm approval for practices and offices (the
      [20 December entry](implementation-log.md#2026-12-20--cms-batch-81-people-offices-and-practices)).
      Batch 8.2 adds office contact details, Site settings, featured people and
      practices on Home, FAQs by page, and The Firm, SME, Privacy and Terms (the
      [batch 8.2 entry](implementation-log.md#2026-12-20--cms-batch-82-home-settings-and-pages)).
      Batch 8.3 adds matters, practice page examples and clients, each with its own
      consent (the
      [batch 8.3 entry](implementation-log.md#2026-12-20--cms-batch-83-matters-and-clients)).
      Codex's corrections (21 December) make blank, null and malformed
      references safe, list practices and offices by one rule everywhere and add
      optional practice-page FAQs (the
      [21 December entry](implementation-log.md#2026-12-21--cms-reference-safety-listing-rules-and-practice-faqs)).
      Insights now follows the same version rules, so an unfinished draft or an
      attempted address change keeps the published article in the preview (the
      [Insights entry](implementation-log.md#2026-12-21--insights-drafts-follow-the-shared-version-rules)).
      Public reads never open a draft, and half-filled text or downloads are
      handled safely (the
      [safety entry](implementation-log.md#2026-12-21--safe-insights-text-and-downloads-protected-addresses)).
      Codex accepted this local work on 21 December (the
      [acceptance entry](implementation-log.md#2026-12-21--combined-cms-and-enquiry-branch-accepted)).
      The review-mode site now reads these models through the same verified
      snapshot as Insights. Both builds and 384 tests pass; the connected
      local build displayed the sample person, practice and article. The
      hosted model walkthrough on 23 December temporarily published approved
      sample person/profile, practice, office, settings, both legal documents,
      Firm/SME copy, FAQs, practice example, matter and client records with
      Home selections. All affected pages and the sitemap returned the
      expected sample content. Restored Home and removed the temporary
      records; confirmed cleanup on the hosted site. Firm confirmation of
      fields and real content, and the separate editor-role walkthrough,
      remain open. The empty Firm page retains its heading and header clearance.
- [ ] (Phases 4–7) In the authorised CMS environment, verify designated editors
      can create, preview, approve through the agreed workflow, publish, feature
      and unpublish an article. Verify authenticated draft preview, server-only
      tokens and authenticated revalidation using `SANITY_REVALIDATE_SECRET`.
      Confirm affected pages and sitemap refresh, and unauthorised reads expose
      neither draft records nor restricted attachments.
      Published Insights, the article download, share image, sitemap, draft
      preview, unsigned preview rejection and signed webhook guards were
      exercised locally on 23 December. The hosted review endpoint, authenticated
      draft preview and the real create, revise and unpublish webhook cycle
      also passed on 23 December. Sanity delivered HTTP 200 for each event.
      The new article appeared in the listing and sitemap, a pending
      revision left the previous version visible, and unpublish returned
      404 and removed the listing and sitemap links. A stale approval/publish
      request was rejected by Sanity with HTTP 409. The hosted branch
      redirects signed-out requests to Vercel authentication. The separate
      restricted Editor account and remaining signed-in Studio UI verification
      are deferred to the firm’s training session with Hassan’s approval.
      The approved asset-access strategy remains open. The separate
      protected presentation at `review/presentation` displays the prior
      fixture content. See the [review handoff](archive/handoffs/sanity-review-2026-12-23.md).
      See the [live connection entry](implementation-log.md#2026-12-23--protected-review-integration)
      and [review content entry](implementation-log.md#2026-12-23--review-content-batches).
- [ ] (Phase 9) Migrate agreed final content: nine practices (pending
      acknowledgement), up to 30 profiles, up to five final Insights and up to
      six approved matters, plus core firm and office/contact content. These are
      allowances, not counts already received or migrated. The 27 demo articles
      do not count as firm content.
- [ ] (Phase 9) Retire the demo catalogue from service-backed reads. Verify
      missing/deleted references, empty and larger collections, invalid slugs
      and provider failures against the connected CMS.
- [ ] (Phases 5 and 9) Verify real image hotspot/crop/file delivery and
      pagination/query limits with the CMS data, including when editors archive
      a record. Use an authorised asset strategy for restricted uploads and
      verify the direct file URL follows the intended access rules.

## 6. Enquiry delivery and email

Follow [integrations/email.md](integrations/email.md). The form currently sends
nothing: its workflow runs with simulated services. No genuine email-delivery
test has passed yet.

- [ ] Agree recipient routing, firm-owned sending domain, DNS operator,
      receipt wording and whether any persistent enquiry storage is needed.
      The firm's Resend account is open; the Domains page has no verified
      domain yet.
- [x] Prepare a temporary Resend sending-access key for a domain-free,
      local test using the account's own email address. Keep the key in the
      ignored local environment. Created and saved on 23 December, with
      Sending access permission. No test message sent.
- [ ] Replace or revoke the temporary key when the firm sender is verified,
      and keep the enquiry form in simulation until live delivery is approved.
- [x] Render the firm notification and visitor receipt locally in
      HTML and plain text from one branded React Email shell. Review both previews
      with all enquiry reasons, long messages, absent optional fields, narrow
      widths and images disabled. Keep the sample receipt minimal. Built and
      checked locally at 320, 390 and 620px (the
      [20 December entry](implementation-log.md#2026-12-20--enquiry-emails-and-simulated-delivery)),
      then given an editorial letterhead and rechecked at desktop, 390 and
      320px, with long text, images off, simulated dark mode and plain text
      ([21 December](implementation-log.md#2026-12-21--enquiry-email-design-and-submission-ids)),
      then redesigned to match the site's page headers and footer
      ([second pass](implementation-log.md#2026-12-21--enquiry-emails-second-design-pass)),
      then split into two designs: a letter for visitors, a work item for the firm
      ([third pass](implementation-log.md#2026-12-21--two-email-designs-and-lasting-uncertainty)).
      Hassan settled the final designs and Codex accepted them on 21 December
      ([acceptance](implementation-log.md#2026-12-21--combined-cms-and-enquiry-branch-accepted)).
      Real mail apps and the firm's approval of the wording are covered by the
      items around this one.
- [x] Test submission outcomes locally with fake delivery and guard responses for
      invalid/honeypot/blocked submissions, provider rejection and timeout,
      duplicate retries and receipt failure after firm notification acceptance.
      Blocked submissions send nothing. Failed submissions keep the form
      entries. A visitor retry cannot send a second accepted firm notification.
      Verified with simulated services only; see the same log entry. Since 21
      December the key is a per-submission ID: retries and simultaneous
      attempts share it, a deliberate new submission gets a new one, and an
      unanswered provider or lost connection is reported as uncertain. It stays
      uncertain through refused retries until the enquiry is confirmed.
- [ ] Configure the approved live Resend sender and verify its DNS
      authentication. Wire production Turnstile and rate limits into the Server
      Action, and pass the submission keys to Resend as idempotency keys. Verify real guard failures
      and repeated submissions, including the deployed content policy. Check the
      approved templates in mobile email clients, dark mode and with images disabled.
- [ ] Verify the firm gets an actual inbox notification, reply-to reaches the
      submitter, and the visitor receives the approved receipt. Exercise rejection,
      timeout and bounce reporting to the responsible operator. Use approved live
      success copy after the delivery checks, then recheck it in the release.

## 7. Production setup, SEO, recovery and final QA

- [ ] Set up firm-owned hosting/CMS/email/supporting accounts with delegated
      access, recovery details and an owner/purpose/billing register. Approve
      costs before committing paid services; use least-privilege access.
- [ ] Confirm whether to keep the current website domain or use a new one.
      The new-domain option is unconfirmed; keep the existing fallback unchanged.
      Verify firm ownership, registrar/DNS access and old-domain email/redirect
      dependencies before any switch; a new website domain does not move email.
- [ ] Obtain the old-site handover, including a site/content backup, public URL
      inventory, current hosting and DNS control, email setup and connected accounts.
      Record owners and verify existing mail continuity before and after cutover.
- [ ] Configure production/preview environments, secrets and final-domain URLs;
      verify DNS/HTTPS and keep review environments no-index.
- [ ] Agree backup ownership/frequency/retention; preserve original media and
      approved migration inputs. Test a CMS content/asset restore into an isolated
      dataset and a deployment rollback. Record both results and recovery steps.
- [ ] Agree who monitors enquiries, bounces, service limits and availability,
      with a practical escalation route. Do not imply an ongoing monitoring
      service is already running.
- [ ] Prepare the agreed migration sheet and implement redirects for up to
      **25 existing public URLs**. On the old and final domains as applicable,
      verify each old URL reaches its approved destination via one permanent
      redirect, the destination loads, and updated internal links point directly to it.
- [ ] Audit final titles, descriptions, headings, canonical URLs, sitemap,
      robots and structured data against approved content. Verify no demos,
      pending records or draft-only routes leak into the public build or sitemap.
- [ ] Verify search ownership and crawl/indexing settings for the final domain.
      After authorised launch, submit the final sitemap and inspect representative
      public URLs for the expected canonical and indexability.
- [ ] Check social previews on the final domain, including article/practice
      cards, brand crops and favicon. Local metadata does not prove external unfurling.
- [ ] Test the deployed content policy with all final services, then enforce it
      and repeat the interactions. Current report-only headers do not block loads.
- [ ] Complete responsive/cross-browser review across 320–1440px, with real
      content, keyboard/focus checks, form errors and representative screen-reader
      checks. Review reduced motion, no-JS reading and article/legal printing.
      The [19 November accessibility correction](archive/implementation-log-2026-11.md#2026-11-19--accessibility-pr-review-correction)
      preserves contents-link styling alongside the PR's focus improvements;
      local checks passed, but this does not close the final browser review.
- [ ] Measure the deployed release after final media and motion. Record mobile
      LCP, layout stability and interaction responsiveness on representative Home,
      listing, detail and Contact pages. Fix and remeasure material regressions.
- [ ] Run formatting, lint, typecheck, tests, unused-code review and production
      build on the final integrated release. Recheck links, 404/error paths,
      filtered URLs, browser Back/Forward and invalid/empty/single-item states.
- [ ] Obtain written approval for the specific release after staged checks and
      record authorisation for deployment and indexing.
- [ ] Deploy the approved release; remove review notices/demos, enable indexing
      only for the approved public site and smoke-test the live site and email.
      Verify preview/staging remain no-index independently.

## 8. Handover and post-launch

- [ ] Review and commit the intended changes, create a traceable release and
      hand over repository access and project-specific source under the agreement.
      Review the working tree before selecting release changes; preserve unrelated work.
- [ ] Supply Figma sources, exported assets, style guide and original/final media,
      with relevant third-party font/photo/component licence notices.
- [ ] Transfer/verify the firm's account ownership, editor access and secure
      access details. Remove temporary permissions that are no longer needed.
- [ ] Prepare a short recorded CMS tutorial and deliver the written editing
      guide and **one CMS training session** for
      designated staff. Cover images, references, approvals, featured Home
      content and recovery from a mistaken edit. Have an editor walk through an
      article edit, preview and publication using their own access. Cover
      vacancies only if Careers is explicitly resumed and included in the release.
      Include the real restricted Editor/approver walkthrough during training,
      as Hassan approved on 23 December.

- [ ] Provide the basic operating guide: configuration, deployment, redirects,
      backup/restore, rollback, form failures, service billing and support contacts.
- [ ] Record final acceptance, unresolved exclusions and the actual production
      launch date. Post-launch support follows the services agreement.

## Recommended order from here

1. Done locally: the CMS models, enquiry templates and submission outcomes,
   accepted on 21 December.
2. Collect account access, sender details, approved content, photography, the
   website-domain decision and old-site handover from the firm.
3. Verify the approved services when access and DNS are available. Migrate
   approved records and media as they arrive, then verify redirects and run
   the staged checks with real content.
4. Obtain written release approval, launch, train the editors and complete the
   handover. Careers and Awards remain deferred unless the firm resumes them.

## Verification evidence

- [x] On 14 December, formatting, lint, typecheck, 198 tests and the production
      build passed. Build output and generated files confirmed the route counts,
      preview indexing controls and Awards/Selected matters visibility.
      See the [checkout audit](implementation-log.md#2026-12-14--checkout-audit-and-first-batch-proposal)
      for evidence and verification limits.
- [x] On 24 November, for the meeting follow-up and Awards hold: formatting,
      lint, typecheck, 198 tests, unused-code check, production build and local
      HTTP checks passed. Awards is absent from The Firm and the sitemap and its
      archive returns 404; Selected matters preview access is preserved. See the
      [dated log](archive/implementation-log-2026-11.md#2026-11-24--meeting-decisions-deferred-awards-and-remaining-delivery-plan).
- [x] On 12 November: formatting, lint, typecheck, 180 tests, unused-code check
      and production build passed. See the
      [12 November audit](archive/implementation-log-2026-11.md#2026-11-12--full-site-handover-checklist-and-remaining-scope-audit).
- [ ] Repeat release checks after CMS, delivery and final media/content changes;
      complete the deployed/browser checks listed above.

See the implementation log for detail. Local checks do not establish production
readiness or client approval.

Ongoing content entry, archive migration beyond the allowances, an ATS, CV
screening/uploads, a client portal and automated LinkedIn publishing are not
silently added by this checklist. Scope any such request separately.
