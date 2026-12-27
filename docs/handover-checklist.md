# Website delivery and handover checklist

**Status: 25 December 2026.** Website development is complete for the agreed review
scope, and the site's existing content is in the review CMS as drafts. The firm has yet
to approve the final content, identity and release. Both hosted reviews are protected;
the older `main` address is still public. Live enquiry delivery and production
activation remain pending.

Checked items record completed work within its verified scope. The
[roadmap](roadmap.md) links both reviews; the [implementation log](implementation-log.md),
[client alignment](client-alignment.md) and [route specs](routes/) retain the
detailed decisions and evidence.

## 1. Page layouts and shared features already built

- [x] Home, The Firm, nine practice pages and hub, People and profiles,
      Insights and downloads, selected matters, Contact, SME, Privacy and Terms.
- [x] Responsive navigation and footer, directory and article filters,
      sharing, office maps, enquiry form, accessibility and SEO foundations.
- [x] Presentation and connected CMS review environments are protected and
      no-index. Original draft presentation content is preserved separately.

## 2. Client corrections and repository work already completed

- [x] Recorded client design and content corrections, including practice
      catalogue, managing partner title, consent gates and enquiry presentation.
- [x] Motion polish, local enquiry workflow and branded email designs.
- [x] Careers and Awards held at the firm's request on 24 November.
      Selected matters and client logos retain item-level consent and
      existing navigation controls.

## 3. Approvals and content to obtain from the firm

- [ ] Confirm one authorised contact and obtain consolidated written design
      approval, including nine practices (originally eight), SME, Terms and
      the Contact header/preferred-office-field change.
- [ ] Confirm firm information, figures, story, logo/brand, Home and Firm copy,
      FAQs, SME descriptions and approved Privacy/Terms text and dates.
- [ ] Confirm the complete office list (Abuja, Kano and Lagos liaison office
      in the draft), address, phone, email, hours, map pin and social links.
- [ ] Provide or confirm up to 30 website profiles: names, positions,
      biographies, qualifications, office and practice assignments, professional
      links and named headshots. Confirm directory position groups.
- [ ] Approve practice descriptions, services, FAQs and Capital Markets
      placement; confirm up to five authored Insights with dates, references,
      images and optional downloads.
- [ ] Approve up to six selected matters and any client names/logos individually,
      including publication permission. Confirm rights to all supplied imagery
      and final photography, including Kano.
- [ ] Confirm final website domain, old-site and DNS access, existing email
      dependencies, official enquiry inbox, approved notification/receipt
      wording and handling/retention arrangements. Agree revised delivery dates.

## 4. Remaining visual and functional work

- [x] People office, position-group and practice filters implemented with test
      data; optional Insight downloads implemented.
- [ ] Check filters against the actual roster and confirmed position taxonomy.
      Replace temporary imagery with approved assets; check crops, alt text,
      loading and responsive layouts using final content. Use
      [media-review.md](media-review.md) for asset preparation.
- [ ] Verify selected matters, client logos and related links follow the firm's
      consent decisions; restore eligible sections only when approved.

## 5. Sanity integration and migration

- [x] Phases 0–8 review implementation and hosted technical walkthrough:
      Studio at /admin, all connected models,
      authenticated draft preview and signed publish/refresh webhook.
      See the [Sanity review handoff](archive/handoffs/sanity-review-2026-12-23.md)
      and [integration plan](integrations/sanity.md).
- [x] Simpler publishing: Sanity's own Publish, a required client agreement box on
      matters, examples and clients, a shorter menu and editing guide, and production
      settings prepared but switched off. Checked signed in, locally and on the review
      site (24 December).
- [x] Sanity plan: Free is enough, unless the firm chooses to pay (Hassan,
      25 December). When the trial ends the datasets become public: anyone can read
      published records, but not drafts. Matters and clients can't be published
      before the client agrees. If the firm upgrades later, set each dataset back to
      private by hand.
- [x] The site's existing content is in the review CMS as 53 drafts (25 December, at
      Hassan's request): 3 offices, 4 people, 9 practices, 2 practice examples, 4 matters,
      25 FAQs, and the Home, The Firm, SME, Privacy, Terms and Site settings records.
      The 27 demo articles and temporary images were left out. A.B. Mahmoud's profile
      and The Firm were published for review on 27 December; the rest are still drafts.
- [ ] **Before publishing real content or adding confidential material,** get the firm's
      agreement to what Free means. Everyone who edits is an Administrator, which suits
      one trusted person managing the website. Anyone can read every field of a published
      record in a public dataset, even ones the website doesn't show. Production is
      already public and empty; review is private until the trial ends (checked
      25 December). Keep confidential material and internal notes out of Sanity, drafts
      included: anyone with a file's link can open it, on every plan.
- [ ] Confirm account ownership, who is an Administrator and the asset access
      strategy. Review read and preview tokens expire on
      22 January 2027. Direct file access requires attention before sensitive
      material is uploaded.
- [x] Unpublishing a matter, client or practice example clears it from the website
      even while Sanity cannot be read; ordinary updates keep the last good copy
      (24 December, outage tested locally; normal publishing checked on the review site).
- [ ] The firm checks and completes the drafts: 8 FAQ answers, 8 practice pages, photos,
      SME descriptions, Privacy and Terms, and whether A.B. Mahmoud's email is public (it
      was left out of the draft).
- [ ] Add what the firm supplies, up to 30 profiles, five Insights and six approved
      matters. After production approval, copy the approved records to the live dataset.
      Only firm-approved content is published, and each client agreement is confirmed
      first. Publish the founder's profile with the address `ab-mahmoud`, which Home and
      The Firm look for. Preserve existing addresses and exclude the 27 demo articles.
- [ ] Verify final references, media, downloads, filtering, preview and
      publication on the migrated catalogue. Exercise missing/empty records
      and provider failures. The signed-in walkthrough by the
      firm's own editor is deferred to training by Hassan.

## 6. Enquiry delivery and email

See [email integration](integrations/email.md) and [environment settings](environment.md).

- [x] Contact form, simulated delivery, abuse and duplicate handling, branded
      notification and visitor receipt templates accepted locally. Temporary
      Resend sending-access key saved locally; no actual email sent.
- [ ] Confirm firm-owned Resend account, sender domain, DNS operator, official
      recipient and approved wording. Verify sender authentication and install
      the live sending-access key. Revoke the temporary key after successful
      replacement.
- [x] Turnstile and Upstash connected to the form (25 December). Turnstile uses
      Cloudflare's test keys; Upstash was checked against a local Redis.
- [ ] Create the Upstash database and, once the domain is confirmed, the Turnstile
      widget. Set their real keys, never the test ones, on the live site.
- [x] Enquiries about a practice added in Sanity are accepted when Sanity goes
      down before the visitor submits, and addressed to the site's own inbox
      (24 December, delivery still simulated). The inbox in `content/contact.ts`
      still needs the firm's confirmation, below.
- [x] A retry repeats the first try's inbox, subject and text (25 December).
- [x] Resend connected for test emails from the local development server only
      (25 December). Hosted sites still simulate delivery.
- [ ] **When turning on live email:** remove the "Test complete." notes from the
      form's confirmation, in the same change that turns real sending on.
- [ ] Verify actual firm notification, visitor receipt, reply-to, failure/timeout
      and bounce handling. A retried enquiry must reach the firm once; the visitor's
      receipt can still change if office details change between tries. Test the templates in real
      mail clients and confirm the firm's intake owner. Enable live delivery
      only with approval.

## 7. Production setup, SEO, recovery and final QA

- [ ] Confirm firm-owned domain, hosting, Sanity and email/supporting services,
      delegated access, approved plans and billing/recovery ownership.
      Preserve existing email service during any DNS changes.
- [ ] Move the Vercel project to Vextra ([transfer checklist](vercel-transfer.md)). Turn on
      login protection for the public `main` address first; it needn't wait for the move.
- [ ] Obtain old-site backup, public URL inventory and access; prepare up to
      25 agreed permanent redirects. Verify each destination and updated links.
- [x] `/admin` opens only the dataset its deployment may use, and a misspelled or
      missing CMS setting stops the live site's build (24 December, local builds).
- [x] Only the live site can be indexed, and only once `launchApproved` is on
      (`content/site.ts`). Review sites still build after launch, with their banner
      and no-index (24 December, simulated launch in local builds).
- [ ] Configure authorised production dataset, secrets, URLs, HTTPS and service
      integrations ([settings](environment.md#production-settings-prepared-and-switched-off)). Agree backup ownership, restore a sample into an isolated
      dataset and verify deployment rollback.
- [ ] Complete final release checks with approved content: responsive and
      cross-browser layouts, accessibility, performance, links, form delivery,
      security/content policy, metadata, canonical URLs, sitemap, social
      previews and publication/indexing controls. Follow the
      [workflow](workflow.md) and [environment guide](environment.md).
- [ ] Obtain written approval for the specific release and launch date.
      Deploy, verify live site/email/redirects, enable indexing for the
      approved public site and confirm review remains protected.

## 8. Handover and post-launch

- [ ] Deliver source and repository access under the agreement, Figma files,
      exported assets, style guide, media and basic operating documentation.
- [ ] Confirm firm ownership and delegated access, remove temporary permissions
      and agree the contact for enquiries, service alerts and recovery.
- [ ] Record a short CMS tutorial and provide the written editing guide and
      one staff training session. Include editing, media, preview, client
      agreement, publishing and unpublishing, what must never go into Sanity, and
      the deferred walkthrough by the firm's own editor, as an Administrator on
      Free.
- [ ] Record final acceptance and actual launch date. Verify search ownership,
      submit the sitemap and inspect representative public URLs after launch.

Careers and Awards stay deferred unless the firm resumes them. Additional
content entry beyond the agreed initial migration or new functionality requires
separate agreement.

## Recommended order from here

1. The firm's reviewer opens the drafts through `/admin` and Website preview: signing in
   to the review site alone doesn't show drafts. If they prefer a plain link, use the
   presentation site for sign-off. Start with one lawyer profile.
2. Collect the firm's consolidated content, approvals, domain and inbox details.
3. Configure and verify enquiry services once authorised.
4. Don't merge to `main` yet. It deploys to the public address
   `dikko-mahmoud.vercel.app` (checked 25 December, signed out), which shows the older
   presentation. Protect that address first, or wait for written launch approval.
   Blocking search engines doesn't restrict access.
5. Copy the approved content to the live dataset, verify the final release, configure the
   domain and redirects, then request written launch approval.
6. Launch, hand over access and documentation, record the tutorial and train
   the designated staff.
