# Environment, security headers and launch

How the site is configured outside the code. Nothing here is required to run
the site locally: `pnpm install`, then `pnpm dev`.

## Variables

Copy `.env.example` to `.env.local`. Never commit `.env.local`. Both files list every
key in the same order.

| Variable                                                    | Needed         | What it does                                                                   |
| ----------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL`                                      | Custom domains | The public address, used for canonical links, share images, sitemap and robots |
| `VERCEL_ENV`, `VERCEL_URL`, `VERCEL_PROJECT_PRODUCTION_URL` | Set by Vercel  | Used when `NEXT_PUBLIC_SITE_URL` is empty                                      |

The address is chosen in `getSiteUrl` (`lib/metadata.ts`): the variable first,
then Vercel's address, then the fallback in `content/site.ts`.

The enquiry form (`integrations/email.md`):

| Variable                                                   | For                                                              | When empty                                                                                   |
| ---------------------------------------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`   | Spam check                                                       | Cloudflare's test keys, which always pass. The live site refuses.                            |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`       | Rate limit and safe retries                                      | Kept in memory. The live site refuses.                                                       |
| `EMAIL_MODE`                                               | [Local email testing](integrations/email.md#checking-it-locally) | Defaults to `test`. Local options are `simulated`, `test` and `live`. Leave unset on Vercel. |
| `RESEND_API_KEY`, `ENQUIRY_TO_EMAIL`, `ENQUIRY_FROM_EMAIL` | Enquiry email                                                    | Live delivery requires all three. Test delivery needs the first two or it simulates sending. |

"Refuses" means the form says it couldn't send and offers the firm's email address.
Set each pair together: test and real Turnstile keys don't work with each other.
The live site treats Cloudflare's test keys as empty, even if they are set.

Anything starting with `NEXT_PUBLIC_` is visible to visitors. Keys and tokens
never get that prefix.

### Sanity settings

The local Studio is connected to the firm's private `review` dataset. The
remaining settings are added in the
[Sanity plan](integrations/sanity.md#phases) phase shown, not before.

| Setting                         | Lives in                                 | Visible to visitors | Added in |
| ------------------------------- | ---------------------------------------- | ------------------- | -------- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | `.env.local` and the hosting environment | Yes                 | Phase 3  |
| `NEXT_PUBLIC_SANITY_DATASET`    | `.env.local` and the hosting environment | Yes                 | Phase 3  |
| Allowed Studio origin           | Sanity project settings (API › CORS)     | No                  | Phase 3  |
| `SANITY_API_READ_TOKEN`         | `.env.local` and the hosting environment | No, server only     | Phase 5  |
| `SANITY_CONTENT_MODE`           | `.env.local` and the review branch       | No, server only     | Phase 5  |
| `SANITY_API_PREVIEW_TOKEN`      | `.env.local` and the hosting environment | No, server only     | Phase 6  |
| `SANITY_REVALIDATE_SECRET`      | Hosting environment and the webhook      | No, server only     | Phase 7  |
| Webhook to the review address   | Sanity project settings (API › Webhooks) | No                  | Phase 7  |

The review dataset comes first; production values are added in phase 9.
The website reads the review dataset only with `SANITY_CONTENT_MODE=review`, and
never on the live site. The published-only Viewer token is separate
from the draft-capable Viewer token, which is used only after successful
Draft Mode authentication. The six Sanity settings are restricted to the
`feat/sanity-cms` Preview environment.
The Studio at `/admin` reads the two `NEXT_PUBLIC_SANITY_*` values in
`sanity/env.ts`. It shows a setup screen instead if there is no project ID, or if
the dataset isn't the one that deployment may use: `production` on the live site,
`review` everywhere else (`lib/editor/deployment.ts`, shared with the website). Both values are read as plain
`process.env.NEXT_PUBLIC_*` expressions so Next copies them into the Studio's
browser bundle. The security policy in `next.config.ts` allows Sanity's
addresses under `/admin` only.
The old `/studio` address redirects to `/admin`. The allowed local origin is
still `http://localhost:3000` because CORS uses the origin rather than the path.
Values are handed over through a secure channel, never written in this repo.

The [review site](https://dikko-mahmoud-git-feat-sanity-cms-vextra1.vercel.app)
redirects signed-out visitors to Vercel authentication. Use it to edit or test publishing.

### Review refresh webhook

The Vercel Preview deployment requires authentication. For Sanity's automated
POST to reach it, Hassan approved a dedicated Vercel automation bypass on
23 December 2026. It is generated and stored privately in the local environment
and the Sanity webhook's `x-vercel-protection-bypass` header. The signed webhook uses its own
`SANITY_REVALIDATE_SECRET`, which the server verifies with the dataset and
project identifiers before refreshing content.

In Sanity's API › Webhooks, use the protected branch origin followed by
`/api/sanity/revalidate`. Select `review` and document create, update and delete
events. Leave draft and release-version events disabled. The filter is:

```groq
_type in ["insight", "person", "practice", "office", "homePage", "siteSettings",
  "firmPage", "smePage", "faq", "legalDocument", "matter", "client",
  "practiceExample", "sanity.imageAsset", "sanity.fileAsset"]
```

The projection is:

```groq
{_id, _type, "projectId": sanity::projectId(), "dataset": sanity::dataset()}
```

The enabled document webhook is named **Protected review website refresh**.
Real publish, revision and unpublish events delivered HTTP 200 on 23 December 2026. Listing, detail and sitemap changes were verified on the hosted
review site. See
[Vercel automation bypass](https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/protection-bypass-automation)
and [Sanity webhook projections](https://www.sanity.io/docs/developer-guides/projections-in-groq-powered-webhooks).

Before it clears the cached pages, the refresh checks that Sanity can be read. If
it can't, it answers 503, the site keeps its last good pages and Sanity sends the
event again. A read gives up after eight seconds. If it can, the old copy is
marked stale rather than deleted, so it still serves if Sanity fails before the
new one has loaded. The first visit to a listing or the sitemap after a change may
show the old version; the next one is current.

Matters, practice page examples and clients are the exception, because the change
may be a client withdrawing. They have their own saved copy, which the refresh
clears even when Sanity can't be read. All of them stay hidden until Sanity
answers; the rest of the site keeps its last good copy. This needs Sanity to
deliver the event. If it can't, the site can't know about the withdrawal. If Sanity
fails just after answering the refresh, the hidden sections return within about a
minute of it coming back.

### What each name means

| Name          | What it is                                                                      | Notice                                          |
| ------------- | ------------------------------------------------------------------------------- | ----------------------------------------------- |
| Review site   | The protected site shared with the firm before launch, with its own CMS content | Review site · Awaiting firm approval            |
| Live site     | The public website after launch, with its own CMS content                       | None                                            |
| Draft preview | A signed-in editor's view of unpublished changes, on either site                | Draft preview · You may see unpublished changes |

The older presentation site is the design demo, with its content in the code. It stays
until the CMS version has been checked against it.

### Production settings (prepared and switched off)

Nothing uses these until launch is approved. The website accepts a `production`
dataset only when all of these are set in the hosting provider's **Production**
environment. The Studio
follows the same rule:

| Setting                                                                         | Value                                            |
| ------------------------------------------------------------------------------- | ------------------------------------------------ |
| `SANITY_CONTENT_MODE`                                                           | `production`                                     |
| `NEXT_PUBLIC_SANITY_DATASET`                                                    | `production`                                     |
| `NEXT_PUBLIC_SANITY_PROJECT_ID`                                                 | The firm's project                               |
| `SANITY_API_READ_TOKEN`, `SANITY_API_PREVIEW_TOKEN`, `SANITY_REVALIDATE_SECRET` | New values for production, never the review ones |

At launch, once the firm confirms its domain:

1. Add the domain to the Turnstile widget and verify the sending domain in Resend.
2. Add the domain and its `www` version to the Vercel project, then change the DNS.
   Keep the firm's email records.
3. Add the exact live address to Sanity's CORS origins, with credentials.
4. Create a second webhook for the `production` dataset, with the filter and projection
   above, the live address and its own secret. Keep the review one.

The live address isn't needed in Sanity before then. The live site refuses the review
dataset, and every other deployment refuses production.

With `SANITY_CONTENT_MODE` empty the site uses `content/`. A misspelled mode stops
the build on any deployment. Once launch is approved, an empty mode stops
the live site's build too, so a missing setting can't replace the firm's published
content. Vercel keeps the previous version live when a build fails.

## Security headers

Set for every page in `next.config.ts`.

| Header                                | Effect                                                         |
| ------------------------------------- | -------------------------------------------------------------- |
| `Strict-Transport-Security`           | Returning browsers only use HTTPS                              |
| `X-Content-Type-Options`              | Files are never guessed to be a different type                 |
| `X-Frame-Options`                     | Only same-origin frames are allowed (for Studio preview)       |
| `Referrer-Policy`                     | Other sites learn the domain a visitor came from, not the page |
| `Permissions-Policy`                  | Camera, microphone and location are switched off               |
| `Content-Security-Policy-Report-Only` | Lists what the site may load; reports, does not block yet      |

### Turning the content policy on

The policy is in report-only mode so it cannot break the site while it is
checked. The public site has a tight list. `/admin` also allows the addresses
[Sanity requires](https://www.sanity.io/docs/studio/system-requirements).
`pnpm test:browser` fails if a tested page asks for anything outside the list. It uses
Cloudflare's test keys, so it needs an internet connection.

1. Open the deployed site with the browser console open.
2. Visit every page, open the menu, play a video, open Contact and its maps,
   send a test enquiry.
3. Sign in to the Studio at `/admin`. Upload an image, publish a sample and open
   Website preview, with the console open.
4. Only when neither the site nor the Studio shows a "Content Security Policy"
   report, change `policyHeader` in `next.config.ts` to
   `Content-Security-Policy`.
5. Any new outside service (a video host) is added to
   the policy in the same change that adds the service.

## Search engines

- `launchApproved` in `content/site.ts` is the one switch. It is `false` until the
  firm approves launch in writing. Turning it on affects only the live site
  (`VERCEL_ENV` is `production`).
- Every other deployment, including local, stays a preview after launch:
  `robots.txt` blocks crawling, every page says "noindex", the "Review site" notice shows
  and the firm's structured data is not emitted. The live site does the same until
  launch is approved. Code reads the result as `siteConfig.indexable`.
- `next.config.ts` copies `VERCEL_ENV` into the browser code when the site is built,
  so menus and the banner follow the same rule there.
- `/admin` says "noindex" on every deployment.
- `app/sitemap.ts` lists launched pages (`launchedRoutes` in `lib/routes.ts`)
  and publishable Insights articles.
- `lib/structured-data.ts` describes the firm for search engines using only
  facts from `content/`. Articles add their own (`lib/insights/metadata.ts`).

## Analytics

Vercel Analytics loads only after a visitor accepts it.
`components/layout/cookie-notice.tsx` mounts it and
`hooks/use-analytics-choice.ts` remembers the answer
([how it works](routes/legal.md#cookie-policy-proposal)). The Privacy Policy
must mention it before the site is public.

## Backups and recovery

**Planned, not configured or tested.** Settle these responsibilities before launch:

- Keep the source repository and release history under the agreed ownership;
  record how to restore the last working deployment. A deployment rollback does
  not restore CMS content.
- Agree an owner, frequency and retention for Sanity dataset and asset backups.
  Preserve original photographs and the approved content supplied for migration.
- Test restoring a content backup into an isolated dataset, including referenced
  images and files, without overwriting production. Record the steps and result.
- Record who holds domain/DNS access, provider recovery access and billing
  responsibility. Hand over secrets through a secure channel, never in this repo.
- Agree who checks enquiry-delivery failures, service limits and availability,
  and how incidents reach that person. Do not log enquiry bodies unnecessarily.
- Give the firm the recovery instructions and ongoing responsibilities at
  handover. These planning notes do not commission a maintenance service.

## Launch checklist

The full cross-site checklist is [handover-checklist.md](handover-checklist.md).
This shorter list covers the environment and publication switch.

Before `launchApproved` in `content/site.ts` becomes `true`:

- [ ] The firm has approved the content, people, matters and legal text.
- [ ] Temporary images are replaced (`media-review.md`) and photos converted
      to WebP.
- [ ] `NEXT_PUBLIC_SITE_URL` is set to the final domain.
- [ ] Enquiry email is live and tested (`integrations/email.md`).
- [ ] The content policy is enforced, not report-only.
- [ ] The Privacy Policy mentions analytics and the enquiry form.
- [ ] Map pins are confirmed for each office (`content/contact.ts`).
- [ ] Share previews are checked (`social-sharing.md`).
- [ ] Backup/restore and deployment rollback have been tested, with owners named.
- [ ] `pnpm format:check`, `lint`, `typecheck`, `test` and `build` pass.
