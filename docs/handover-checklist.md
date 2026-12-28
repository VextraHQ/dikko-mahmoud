# Website delivery and handover checklist

**Updated 28 December 2026.** This lists what is done and what is left. The current status
is in the [roadmap](roadmap.md), and the steps to launch are in the
[launch plan](delivery-plan.md).

Checked items record completed work within its verified scope. The [implementation log](implementation-log.md),
[client alignment](client-alignment.md) and [route specs](routes/) retain the
detailed decisions and evidence.

## 1. Page layouts and shared features already built

- [x] Home, The Firm, nine practice pages and hub, People and profiles,
      Insights and downloads, selected matters, Contact, SME, Privacy, Terms and
      Cookie Policy.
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

- [x] Design approved (confirmed by Hassan, 27 December).
- [ ] Confirm one authorised contact, and the firm's written acknowledgement of nine
      practices (originally eight), SME, Terms and the Contact
      header/preferred-office-field change.
- [ ] Confirm firm information, figures, story, logo/brand, Home and Firm copy,
      FAQs, SME descriptions and approved Privacy/Terms text and dates.
- [ ] Review the [proposed Cookie Policy and visitor choices](routes/legal.md#cookie-policy-proposal)
      with the firm. Confirm the notice, which tools need permission, how long
      preferences last, the privacy contact and the effective date. Keep the
      draft unpublished until the firm approves it.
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
- [ ] Confirm whether the firm is keeping `dikkoandmahmoud.com` or using a new domain
      ([what we know](delivery-plan.md#domain)), old-site and DNS access, existing email
      dependencies, official enquiry inbox, approved notification/receipt
      wording and handling/retention arrangements. Agree revised delivery dates.

## 4. Remaining visual and functional work

- [x] People office, position-group and practice filters implemented with test
      data; optional Insight downloads implemented.
- [ ] Check filters against the actual roster and confirmed position taxonomy.
      Replace temporary imagery, including the stock photographs added on
      27 December, with approved assets; check crops, alt text,
      loading and responsive layouts using final content. Use
      [media-review.md](media-review.md) for asset preparation.
- [x] Unfinished sections stay visible at launch with their notices, at the firm's
      request (Hassan, 28 December). Drafts, and matters without the client's agreement,
      stay private.
- [ ] Verify selected matters, client logos and related links follow the firm's
      consent decisions; restore eligible sections only when approved.
- [x] Keep malformed imported Insights out of listings and the sitemap if
      their article page cannot render. Cover the incomplete image case in
      `tests/content-scale.test.ts`.
- [x] Remove the unconfirmed partner email from source and review notes.
- [ ] The same address is still on `main` and in Git history; decide with
      repository visibility. Codex confirmed it is not in the CMS profiles
      (28 December).
- [x] Add the Cookie Policy to the existing legal pages, footer and CMS, with
      the notice and Cookie settings. Accepting, declining and withdrawing are
      tested on desktop and phone ([`tests/browser/`](../tests/browser/cookies.spec.ts)),
      including when the browser cannot save the answer.
- [x] Keep the browser tests away from real Upstash, Turnstile, Resend and Sanity
      settings.
- [ ] On the hosted site, check storage and requests with the live Turnstile
      keys and Vercel Analytics before the policy names any cookie.
- [ ] Test the security policy with a Studio image upload and publish, then
      [enforce it](environment.md#turning-the-content-policy-on).
- [x] The GitHub checks pass on a push (28 December).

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
      The 27 demo articles and temporary images were left out. Offices, people,
      practices, Home, The Firm and Site settings were published for review on
      27 December, and all 25 FAQs on 28 December. The rest are still drafts.
- [x] Home's top slides and the firm's figures can be edited in the CMS, and are
      published there for review (27 December).
- [ ] **Before publishing real content or adding confidential material,** get the firm's
      agreement to what Free means. Everyone who edits is an Administrator, which suits
      one trusted person managing the website. Anyone can read every field of a published
      record in a public dataset, even ones the website doesn't show. Production is
      already public and empty; review is private until the trial ends (checked
      25 December). Keep confidential material and internal notes out of Sanity, drafts
      included: anyone with a file's link can open it, on every plan.
- [x] The Sanity trial ends around 22 January 2027 (the Studio showed 26 days left on
      27 December), when the tokens also expire. Hassan is fine with the Free plan and
      with published review records becoming readable then.
- [ ] By 21 January, get the firm's agreement above or unpublish anything it hasn't
      approved.
- [ ] Before removing a read token, verify public reads return the intended
      records and private reads still require credentials. Check signed-in
      draft preview separately. [Review check on 28 December](implementation-log.md#2026-12-28--vercel-transfer-check-and-cookie-policy-proposal).
- [ ] Delete the three REVIEW SAMPLE drafts before client training, once Hassan says yes.
      Visitors can't see them, but draft preview still shows them.
- [ ] Confirm account ownership, who is an Administrator and the asset access
      strategy. Review read and preview tokens expire on
      22 January 2027. Direct file access requires attention before sensitive
      material is uploaded.
- [x] Unpublishing a matter, client or practice example clears it from the website
      even while Sanity cannot be read; ordinary updates keep the last good copy
      (24 December, outage tested locally; normal publishing checked on the review site).
- [ ] The firm checks and completes the drafts: the published FAQ
      answers, 8 practice pages, photos,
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
- [x] Turnstile and Upstash connected to the form (25 December).
- [x] Upstash database `dikko-mahmoud-website` created on the Free plan in N. Virginia,
      next to the website's server (27 December).
- [x] Real Upstash and Turnstile keys work locally (27 December): the limit, a retry and
      the secret key were checked, and the form shows Cloudflare's box.
- [x] The four Upstash and Turnstile keys are in Vercel for Preview on `feat/sanity-cms`, and
      the review site shows the real spam check (28 December).
- [ ] Send a test enquiry on the review site with that check. Add the keys for Production,
      and the firm's domain to the Turnstile widget, once the domain is confirmed.
- [ ] Before launch, choose who gets Upstash's warning emails, or a paid plan. It deletes a
      free database after about 30 days without a request, and without it the live form
      refuses enquiries.
- [x] Enquiries about a practice added in Sanity are accepted when Sanity goes
      down before the visitor submits, and addressed to the site's own inbox
      (24 December, delivery still simulated). The inbox in `content/contact.ts`
      still needs the firm's confirmation, below.
- [x] Changing the public email in the CMS no longer changes where enquiries would go
      (27 December), or replies to the receipt (28 December). Set `ENQUIRY_TO_EMAIL` to the firm's confirmed inbox at launch.
- [x] A retry repeats the first try's inbox, subject and text (25 December), and the
      whole receipt (28 December).
- [x] Resend connected for test emails (25 December). Review and local default to one
      test inbox or simulation. Local [email modes](integrations/email.md#checking-it-locally)
      include opt-in real recipients, checked with stand-ins only (28 December).
- [x] A real Contact submission on a local server sent both test emails through Resend, and
      Mustapha confirmed they reached the test inbox (28 December). The hosted test and
      delivery to the firm and a visitor are separate items below.
- [ ] Add `RESEND_API_KEY` and a test `ENQUIRY_TO_EMAIL` in Vercel for Preview on
      `feat/sanity-cms`, redeploy, and check both test emails arrive.
- [x] Live sending built (28 December): the firm's notification, the visitor's receipt and
      a reply address on both. The live confirmation has no test note, and a missing
      setting shows a failure, never a false success. Tested with stand-in services only.
- [ ] Set `RESEND_API_KEY`, `ENQUIRY_TO_EMAIL` and `ENQUIRY_FROM_EMAIL` in Vercel for
      Production only ([steps](integrations/email.md#going-live)).
- [ ] Verify actual firm notification, visitor receipt, reply-to, failure/timeout
      and bounce handling. A retried enquiry must reach the firm once. Test the templates in real
      mail clients and confirm the firm's intake owner. Enable live delivery
      only with approval.

## 7. Production setup, SEO, recovery and final QA

- [ ] At launch, add the domain to Vercel, Sanity, Turnstile and Resend, and create the live
      webhook ([order](environment.md#production-settings-prepared-and-switched-off)).
- [ ] Confirm firm-owned domain, hosting, Sanity and email/supporting services,
      delegated access, approved plans and billing/recovery ownership.
      Preserve existing email service during any DNS changes.
- [x] Login protection covers every address, including the older site on `main`
      (27 December, checked signed out).
- [x] Move the Vercel project to Vextra. [Verified on 28 December](implementation-log.md#2026-12-28--vercel-transfer-check-and-cookie-policy-proposal).
- [ ] Finish the [post-transfer checks](vercel-transfer.md#after): repository privacy and
      reviewer access. The branch deployment, automatic refresh, signed-in editing and draft
      preview passed on 28 December.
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

Follow the [launch plan](delivery-plan.md). For the firm's review, use the
[connected review site](roadmap.md#review-sites) for published records. Open
drafts through `/admin` and Website preview. Start with one lawyer profile.
