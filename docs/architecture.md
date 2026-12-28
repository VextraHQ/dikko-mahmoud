# Architecture

## Selected matters route checkpoint · 3 November

`content/matter-manifest.ts` owns body-free canonical IDs and publication status
for route registration. Home matter metadata derives its status from this manifest
and remains approved-only. `content/experience.ts` holds the sourced detail
bodies and copy; `lib/experience.ts` (`resolveExperience`) resolves them
on the server under the explicit no-index preview rule, shared by listing, detail
and metadata. Hidden/unknown/incomplete records return 404. No pending bodies are
imported into shared navigation. See `routes/selected-matters.md`.

## Client alignment override

[client-alignment.md](client-alignment.md) is the active checkpoint. Home uses the
public nine-practice index; testimonials are no longer mounted. Stored clients and
matters require approved publication status and have no sample fallback. Existing
checkpoint descriptions below remain historical where superseded here.

`content/practice-index.ts` owns public metadata, copy and future enquiry choices.
The detail catalogue adds consent-sensitive records on the server; menus, routes,
Home projections and footer consume the public index. A separate matter-copy module
keeps pending matter bodies out of the interactive selector's imports. Filtering
happens before interactive props are constructed. `lib/publication.ts` owns fail-
closed approval and initial-selection rules. `useMatterSelection` keeps a selection
only while its approved record remains in the current list.

`content/legal.ts` owns separate policy records, approval status, approved update
dates and ordered sections. One server legal layout uses right-hand document links
and mobile link navigation, with no tab state or Motion. Pending bodies/dates are
suppressed. SME uses its own content and server section, linked alongside practices.
Print-only legal rules stay scoped in surfaces.css.

`components/layout/cookie-notice.tsx` holds the first-visit notice and the footer's
Cookie settings. `hooks/use-analytics-choice.ts` remembers the answer in this
browser. Vercel Analytics is mounted only after a yes.
Header tone includes SME/legal.

Header tone: `headerTone` (`lib/navigation.ts`) gives each page its starting
tone, used without JavaScript. Once mounted, `hooks/use-header-over-dark.ts`
watches sections marked `data-header-dark` and `StickyHeader` follows what
sits under the header.

Detail heroes: `components/shared/detail-hero.tsx` serves articles, practice
pages and standalone profiles (`components/people/profile-hero.tsx`). The
profile popup keeps `components/people/profile-intro.tsx`; both use
`components/people/milestone-list.tsx`. Insights phone filters live in
`components/insights/filter-sheet.tsx`.

Person profiles: `content/` holds the People records and copy
(`people.ts`), the public ID/status list (`profile-manifest.ts`) and the
server-only biography bodies (`profiles.ts`). The rules live in `lib/people/`:
`roster.ts` decides who may be listed and linked (client-safe; used by
`launchedRoutes`), `profiles.ts` is the server-only `resolveProfile(slug,
previewOptions)` selection shared by the intercepted `@profile` popup and the
standalone `/people/[slug]` page, `directory-data.ts` builds the slim `/people`
records and filter options on the server (practice and office IDs resolve to
labels there; unknown IDs drop), `directory.ts` owns the client-safe
search/group/URL rules, `editor-data.ts` the server-only projection of People
editor documents into roster and profile records,
`profile-links.ts` the validated per-person `links[]` model and
`profile-metadata.ts` the metadata shared by popup and page. Office records and
their stable IDs stay in `content/contact.ts`.
`hooks/use-people-filters.ts` owns the URL syncing and `lib/preview.ts` the
`allowPreview` switch (no-index only). `components/shared/enquiry-button.tsx` owns the one
enquiry destination (`/contact#enquiry` now that Contact is launched; a
`practice` prop adds `?practice=slug` from practice pages): `EnquiryLink` for
text links and `EnquiryButton` for the arrow button. people-review.ts keeps internal
source notes, never rendered. Insights author IDs resolve through canonical people;
the reusable byline handles missing authors without substituting someone else.
The directory's editorial feature is selected by `peopleDirectoryLeadership`
on the server using the same eligible roster and `resolveProfile` approval rule.
`DirectoryLeadershipSection` passes through the client directory as a React node;
profile bodies never join the slim card-data collection. `directoryPresentation`
features a person once at rest, then searches the full eligible roster for active
filters. Directory chrome is navy; standalone profile chrome remains light.
Insights routes are implemented below; live CMS normalization remains a separate checkpoint.

## Original presentation boundary

A single-package Next.js 16 App Router application, React 19, TypeScript strict
mode and Tailwind CSS 4. There is no `src/` directory or monorepo. The `@/*`
alias resolves from the repository root. The current homepage contains shared
navigation, hero, firm facts/story, clients, practice areas, selected matters,
People, client perspectives, insights, FAQ and an enquiry CTA, followed by the
shared footer.
See `roadmap.md` for the current status and `routes/home.md` for Home's rules.

## Firm review boundary

The homepage remains on client visual review hold. `/the-firm` is implemented
as a thin Server Component using `components/firm/*-section.tsx`; the route brief
owns content gaps and review status. Home's facts/FAQ wrappers delegate to shared
presentation, its people grid uses PersonCard, and its story CTA is a real Firm
link. Practice areas is now authorized as the next screenshot-based preview;
its ownership and missing-content boundaries are documented below. Services
remain outside this presentation checkpoint.

## Ownership

| Location                       | Responsibility                                                                                                              |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `app/layout.tsx`               | Local fonts, global stylesheet, root metadata                                                                               |
| `app/(site)/layout.tsx`        | Renders `SiteShell` (header, skip link, main landmark, footer)                                                              |
| `app/(site)/the-firm/page.tsx` | Thin Firm route composition and metadata; inherited no-index                                                                |
| `app/(site)/practice-areas/`   | Hub query handling, static detail parameters and practice metadata                                                          |
| `app/(site)/page.tsx`          | Thin Server Component composing homepage sections                                                                           |
| `app/globals.css`              | Tailwind import, semantic theme/animation bridges, global defaults                                                          |
| `app/styles/motion.css`        | Custom entrance keyframes, reveal and marquee progressive fallbacks                                                         |
| `app/styles/surfaces.css`      | Header material pseudo-elements and browser/preference fallbacks                                                            |
| `components/layout/`           | Shared chrome and unavailable-destination notice                                                                            |
| `components/home/`             | Homepage section entries and their local interactive presentation                                                           |
| `components/firm/`             | Firm section entries, responsive Journey and founder/advisory presentation                                                  |
| `components/practices/`        | Hub catalogue, shared detail presentation, service and experience sections                                                  |
| `components/shared/`           | Pieces two or more feature folders use: facts/FAQ sections, PersonCard, RevealGroup, media fallback, EmptyState, EnquiryCta |
| `components/system/`           | Pieces only route files use: 404 and error views (`status-page`), and the generated share-card image                        |
| `components/ui/`               | Shared controls, form primitives, Accordion, Carousel, Marquee and Sonner toasts                                            |
| `content/`                     | Code-owned navigation, firm editorial collections, canonical people and contacts                                            |
| `lib/routes.ts`                | Route registry (`routes.*`) and `launchedRoutes`, the list of live pages                                                    |
| `lib/metadata.ts`              | Shared site/page metadata builders and site URL resolution                                                                  |
| `content/site.ts`              | Site name, description, fallback URL, locale and the `launchApproved` switch                                                |
| `content/system-pages.ts`      | Copy for the 404 and error pages                                                                                            |
| `app/robots.ts`, `sitemap.ts`  | Robots rules from `indexable`; sitemap from `launchedRoutes`                                                                |
| `app/not-found.tsx`            | Branded 404 inside `SiteShell`, no-index                                                                                    |
| `app/**/error.tsx`, global     | Error boundaries rendering the shared `ErrorView`                                                                           |
| `hooks/`                       | Reusable client hooks: browser APIs, observers, media queries, selection state                                              |
| `lib/`                         | Pure helpers (format, content rules, video), media queries, future service boundaries                                       |
| `lib/editor/`                  | Editor documents to site records: shared version, address, reference and image rules (`records.ts`), one file per kind      |
| `tests/`                       | Vitest unit tests for `lib/` and `content/` (see `testing.md`)                                                              |
| `types/`                       | Shared contracts only when multiple domains need them                                                                       |
| `public/`, `app/fonts/`        | Local approved assets; variable fonts and their licences                                                                    |
| `sanity/`                      | Studio at `/admin`: schemas, client agreement, menu; private review dataset                                                 |
| `docs/`                        | Durable decisions, status, source references and dated implementation history                                               |

Keep full section entry files named `*-section.tsx`; supporting components keep
descriptive names. Contracts used by one content module stay in that module.
Do not introduce a generic Section/card configuration framework or create
folders for speculative future features.

## Components, hooks and helpers

Components are for markup. A `.tsx` component should read as layout and
content: props in, JSX out, plus at most a line or two of glue (`useState` for
a simple toggle, an event handler that calls a hook). Anything a reader has to
stop and work through belongs elsewhere:

| Logic                                                              | Home             |
| ------------------------------------------------------------------ | ---------------- |
| Effects, observers, `matchMedia`, event listeners, timers, `rAF`   | `hooks/use-*.ts` |
| State with rules (direction, derived defaults, multi-step updates) | `hooks/use-*.ts` |
| Pure functions with no React (URL checks, formatting, constants)   | `lib/*.ts`       |
| Copy, collections, labels                                          | `content/*.ts`   |
| Which records are ready to show (filters, caps, fallbacks)         | `content/*.ts`   |

Hook conventions follow the iproduce-africa project: a flat root `hooks/`
folder, one hook per kebab-case `use-*.ts` file, a short doc comment saying
what it does and why, and a small returned object (`{ ref, scrolled }`) rather
than positional tuples. Mark hook files `"use client"`. Hooks own behaviour,
never markup or copy. Reuse an existing hook before writing a new one; read
media queries through `useMediaQuery(mediaQueries.*)` from
`lib/media-queries.ts`, never a hand-written `matchMedia` subscription.

Sections read ready-made lists from content (`visiblePracticeAreas`,
`visibleMatters`, `homePeople`, `visibleTestimonials`, `visibleClients`,
`homeInsights`, `visibleFaqs()`), built with `hasText`/`uniqueById` from
`lib/content.ts`. A component may still check an optional field before
showing it (a role line, for example); deciding whether a whole record is
publishable belongs to content. In connected review mode, server components
read `lib/editor/site-content.ts` and the Insights repository. Both share
`lib/editor/sanity-review.ts`, which decides what may show (published, and the
client's agreement where a client is named) before projecting references and
media. Use `formatIndex`/`formatCount` from `lib/format.ts` for "01"-style
labels and `initialsFrom` for avatar initials.

Current hooks: `useMediaQuery`, `useMediaQueryChange`, `useScrolledPast`,
`useRevealOnScroll`, `useBringIntoView`, `useSelection` and
`usePreloadAdjacentSlides`. shadcn primitives in `components/ui/` (such as
Carousel) keep their own internal state, as generated.

## Routes, metadata and system pages

- `lib/routes.ts` is the only place paths are written. Detail pages use
  builders (`routes.person(slug)`). `launchedRoutes` lists live pages.
- `SiteLink` is server-compatible: live routes render `next/link`; others render
  a button that opens the `PreviewDestination` notice with a "(coming soon)"
  screen-reader suffix. Style it through `asChild` buttons. `available`
  overrides the registry; `scroll` passes through to real links only.
- Launching a page = build it, export `createPageMetadata`, add its path to
  `launchedRoutes`. Links and the sitemap update automatically.
- `createSiteMetadata()` (root layout) sets `metadataBase`, the title template,
  canonical, Open Graph/Twitter defaults and robots. `createPageMetadata()`
  rebuilds `openGraph` per page because Next.js replaces, not merges, a child's
  `openGraph` object. Site URL: `NEXT_PUBLIC_SITE_URL`, then Vercel URLs, then
  `siteConfig.url`.
- Root `app/opengraph-image.png` and `app/twitter-image.png` are the approved
  margin-column artwork at 2400×1260 and 2400×1200, with accompanying alt files.
  Both metadata helpers explicitly include absolute image URLs and dimensions;
  each page also gets its own Twitter title/description. A supplied page image
  replaces both defaults. See [social-sharing.md](social-sharing.md) for the
  export master, local checks and external-preview limits.
- `siteConfig.indexable` is true only on the live site after launch is approved.
  Everywhere else every page is no-index and robots.txt disallows all.
- System pages: `app/not-found.tsx` (404 status, inside `SiteShell`),
  `app/(site)/error.tsx` (keeps chrome), `app/error.tsx` (shell failure) and
  `app/global-error.tsx` (root layout failure; brings its own html, fonts and
  globals.css). All render `StatusPage`: a centred message and actions on the
  navy band with a faint serif watermark ("404", or the firm initials); errors go through the client
  `ErrorView`, which calls Next 16's `retry()` and reports via `useReportError`.
- Insights registers its strict slug route family without putting all article
  bodies/IDs in client navigation. Its server resolver owns eligibility and 404;
  the sitemap uses a narrow server article projection with authored dates.
  External social-platform recognition remains unverified.

## Styling ownership

The site's signature ease-out curve is the theme token `--ease-editorial`
(`cubic-bezier(0.22, 1, 0.36, 1)`), used as the `ease-editorial` class. Do not
paste the raw curve into class names. Multi-value transitions
(`ease-[curve,ease,ease]`) and CSS-file keyframes may keep the literal value.

Use Tailwind beside the component for layout, ordinary presentation, responsive
changes, hover/focus/press feedback and data/ARIA-driven visibility. `cn()` may
separate base, responsive and state classes; CVA belongs in primitives with real
variants. Do not replace readable CSS with excessive arbitrary selector chains.

`globals.css` is the single stylesheet entry, imported by the root layout. It
imports the two focused CSS files above. Custom CSS is reserved for keyframes,
coordinated descendant entrance rules, progressive/no-JS fallbacks and complex
surface/browser-preference rules. Scope selectors with component classes or
`data-*` attributes. Do not add CSS modules or stylesheets to component folders.
Use Tailwind v4 `@theme` bridges; no parallel token catalogue or `@apply` layer.

Motion is native, with no animation library (design-system.md → "Motion
system"). Keyframes live in `app/styles/motion.css` and key off Radix
`data-state` and `data-slot`; tokens (`animate-rise-in`,
`animate-fade-in`, `animate-message-in`) are in `app/globals.css`. Shared
pieces: `pictureZoomClass` (`components/ui/picture-zoom.tsx`, server-safe so
both kinds of component import it), `drawnUnderlineClass`
(`components/layout/site-link.tsx`), `AccordionChevron` and the accordion's
`variant="card"`. Page changes are instant (no page transition or hero
entrance), and the header has no transitions. The homepage hero alone uses
`embla-carousel-autoplay` (see design-system.md → hero). Sections keep their
layout and content when wrapped by `RevealGroup`.

## Server and client boundaries

Pages, layouts and section entries remain Server Components. Only state,
framework client hooks, browser APIs or event handlers justify a client boundary.
Server-rendered children may pass through a narrow client wrapper.

| Client owner                         | State and side effects                                                                                                                                                               |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `StickyHeader`                       | `useScrolledPast` (one IntersectionObserver, nullable state) and pathname-scoped mobile backing; fixed geometry                                                                      |
| `SiteNavigation`                     | `usePathname` and exact/slash-boundary route matching                                                                                                                                |
| `MobileNavigation`                   | Controlled Sheet; closes on available-route/logo activation and, via `useMediaQueryChange`, on desktop resize; `useQuietFocusReturn` hides the returned-focus ring after a tap close |
| `PreviewDestination`, Sheet          | Radix Dialog focus management for unavailable routes/menu                                                                                                                            |
| Carousel, HeroCarousel/Copy/Controls | Embla fade/autoplay; `usePreloadAdjacentSlides` decodes neighbours; `useCarouselAutoplay` owns pause/stop rules                                                                      |
| `RevealGroup`                        | Markup only; `useRevealOnScroll` owns the observer, focus/reduced-motion completion and cleanup                                                                                      |
| `ClientLogoMarquee`                  | Readiness and explicit pause state; CSS animation and static fallbacks                                                                                                               |
| `PracticeAreaExplorer`               | Nullable selected index plus `useMediaQuery(mediaQueries.desktop)`                                                                                                                   |
| `MatterExplorer`                     | One selected index, initially BPE; click/keyboard only; `useBringIntoView` focuses/scrolls the preview on mobile                                                                     |
| `JourneyExplorer`                    | `useSelection` (current and previous year) plus desktop `useMediaQuery`; controlled Accordion, end-bounded arrows                                                                    |
| `VideoPoster`                        | Click-to-mount iframe/native video; player focus and close-to-trigger focus return; no provider request before activation                                                            |
| `TestimonialCarousel`                | Existing Embla/Fade composition; manual controls/counter; reduced-motion duration; no autoplay or drag                                                                               |

The hero keeps its panel, CTA and controls outside changing slides. Only its
opening image is explicitly preloaded; adjacent images are warmed after the
current one is ready. Image failures retain the current slide. Embla Fade owns
photo crossfades; custom CSS owns copy entrances. Preserve the native image
resolution limits documented in the homepage brief.

Hero composition/header overlay begin at `lg` (64rem), independently of the
full navigation's `xl` (80rem) threshold. The full header shell is hidden at the
top at every width and appears only after the scroll marker leaves view. The
compact menu control has its own small contrasting background over the photo.
Hero content, image, panel and slide
controls share the `lg` switch; no additional browser state is needed.

The practice explorer uses one responsive DOM: desktop always displays a
selection; mobile/tablet start collapsed and allow the open row to close. The
64rem media query matches Tailwind `lg`. Its SSR snapshot is stable and starts
collapsed; the browser derives the desktop default. Keep state logic and its
responsive styles aligned when changing this threshold.

Selected matters use explicit activation only. Hover may highlight a control
but never changes the feature or selection. All four records have organisation,
topic, summary and qualifier fields. An organisation named in a matter is not
necessarily the advisory client. Feature cards reserve one stable grid cell;
inactive content is inert and hidden from accessibility. Stacked-layout
activation focuses the named preview and scrolls it clear of the sticky header.

People and Insights are Server Component Home sections. People caps the ordered
Home preview at four. Testimonials are removed under client alignment; publication
consent for client/matter records remains independent of article demo visibility.

`content/people.ts` owns canonical IDs, slugs, names, roles, optional portraits,
founder biography/milestones and ID-based Home/advisory selections. Neutral group
slots stay separate from real records. PersonCard links resolve through
`launchedRoutes` (profile manifest + preview rule) with `scroll={false}`. Firm uses a small
crop/role override for its founder composition.

Insights uses the preview catalogue in `content/insight-articles.ts` and
`content/insight-bodies.ts`. The corporate-decisions Home feature goes through
`content/insight-editor-fixture.ts` and `lib/insights/editor-data.ts` to exercise
reference, version, consent, media and attachment mapping. The same repository
validates records, resolves People authors and practices, and serves slim cards
and complete articles. File metadata belongs to the article detail. The local
download handler uses article eligibility before serving the fixture file.
Demo contributors appear only on explicit demo records, which are excluded
when indexing is enabled.

`types/insights.ts` defines the portable contract. Portable Text React renders
keyed standard blocks and explicit takeaway/table/image blocks; links/citations
are validated. `lib/insights/article.ts` derives plaintext, reading time, headings,
image position and safe links. Search/filter/pagination runs server-side;
`use-insight-filters` owns only URL/draft navigation. `ReadingExperience` receives
server-rendered prose as children and slim contents/practice data. One hook owns
body-scoped progress and active contents; sharing reuses Sonner and `useCopyLink`.
Home selects its four cards through this same repository. The Sanity review integration
supplies published and authenticated draft projections to this boundary.
See `routes/insights.md`.

## FAQ, enquiry CTA and footer

`FaqSection` remains a Server Component composing the shared shadcn-style Radix
Accordion. Its first item opens initially, at most one stays open, and every item
can close. Radix owns state, ARIA relationships and arrow/Home/End keyboard
navigation; there is no section-level accordion state or height measurement.
A `noscript` native disclosure list reuses the same server-rendered answers.
The office thumbnail keeps ImageWithFallback and only renders with a real photo.
There is no "Still have questions?" panel (removed 26 December 2026): the page's
enquiry card follows straight after.
Starter copy and the `Faq` record shape live
in `content/faqs.ts`. The shared section accepts explicit `intro` and ordered `items`; its narrow
heading class override matches the Firm mobile reference. Home retains a thin
wrapper with its original local defaults. An empty/blank collection omits the
section. Firm-specific questions and explicit missing-answer slots live beside
Home records in `content/faqs.ts`. On the connected site, FAQs come from the CMS.

`EnquiryCta` is a separate Server Component in `components/shared/`, placed by
the page so each future route can choose `variant="pale"` or `variant="white"`.
`SiteFooter` is a Server Component mounted once by the site layout, outside
`main`. CTA negative margins and footer top padding are a coordinated overlap
contract; see the layout system. No pathname logic chooses CTA colours.

`content/contact.ts` owns screenshot-supplied addresses, email, telephone values
and hours; `content/enquiry.ts` owns CTA copy and `content/footer.ts` owns footer
groups/social slots. Email/phone anchors use `mailto:`/`tel:` without a provider
integration. Booking, unavailable routes and social profiles without approved
URLs reuse PreviewDestination. `lib/social-links.ts` hides social icons without
an address once the site is live. Primary footer destinations follow navigation
availability; footer-only practice/legal records have explicit availability
flags so they can be enabled independently when those pages exist.

## Media and missing content

`ImageWithFallback` is the shared narrow client boundary around Next Image.
Sections supply server-rendered fallback children and continue to own their
layout/crop, content, alt text, loading priority and sizes. Missing/blank URLs
render the fallback immediately; image errors replace only the failed image.
A changed URL gets another attempt. Its only state is a failed source URL;
there are no effects, timers or retry loops. The decorative EditorialCover
shares brand typography/rules; it is not a section/card configuration engine.
BrandLogo, hero, story, practice, client logos, People and Insights reuse this
boundary. No service, new package or global stylesheet is involved.

Hero image decode rejection is allowed to complete selection into that slide's
own fallback. The existing carousel request counter still rejects stale results.
One filtered hero collection drives the copy, photographs and control counts.
Empty/untitled People, practice, matters and insight collections do not render
empty section shells. Insights can promote a valid supporting record when the
feature is absent, then excludes duplicate IDs. Named client rows and supplied
testimonial quotes replace anonymous sample rows when available; one client is
static and one testimonial hides controls. A missing quote forces anonymous
identity and ignores any attached photo, role or organisation.

Review notes for unapproved article/quote/client content remain separate from
media fallbacks. The no-JS page renders absent-media fallbacks on the server;
replacing an image after a network error requires the client error callback.

## Accessibility and progressive enhancement

- Use native controls/landmarks, visible focus and accurate ARIA relationships.
- Root smooth scrolling and every animation respect reduced motion. Reveal
  content becomes visible immediately when focused or reduced motion changes.
- Facts/story start visible without JavaScript; the client rail falls back to
  a static unique grid, the header retains a readable solid/material shell,
  and the hero/matters retain server-rendered opening content.
- Unavailable destinations open an explicit preparation notice. Enable a
  navigation record only when its real route exists; do not create dummy pages.
- Keep placeholder assets visibly labelled and publication approval separate
  from local UI completion. Never infer unpublished people or matter outcomes.

## Dependencies and deferred work

CVA/Radix Slot support the shared Button; Radix Dialog supports Sheet/notices;
Embla and its Fade plugin support the hero; Radix Accordion supports shared
disclosures. Lucide supplies ordinary UI icons; React Icons
Font Awesome 6 supplies social brands through the server-rendered SocialIcon map.
Sonner supplies toasts (user-requested, matching iproduce-africa): one themed
`Toaster` from `components/ui/sonner.tsx` is mounted in `app/layout.tsx`; client
code calls `toast.success`/`toast.error` from "sonner". Its injected CSS is
unlayered, so theming uses its CSS variables and inline styles, not utilities.
Toasts sit outside modal Radix dialogs, which hide them from assistive
technology, so dialogs keep their own `role="status"` text alongside a toast.
The user authorized preparation of Input, Textarea, Label, Field, Checkbox,
NativeSelect, Separator and the React Hook Form adapter before secondary pages.
`docs/forms.md` owns composition, ARIA wiring and validation ownership. Native
controls/Field remain server-compatible; Radix and React Hook Form own narrow
client boundaries. Zod and `@hookform/resolvers` were added for the Contact
enquiry form: `lib/enquiry.ts` owns the one schema used by the client form
(`hooks/use-enquiry-form.ts`) and the Server Action
(`app/(site)/contact/actions.ts`). The action runs the delivery workflow in
`lib/email/`: production emails the firm and visitor. Review uses one test inbox or
simulates sending. Local testing can also opt into real recipients with `EMAIL_MODE`.
Its templates are React Email components in
`components/email/`. See `docs/integrations/email.md`.
`@portabletext/react` and `@portabletext/types` own rich article rendering and
typed portable blocks; Sanity Studio at `/admin` uses the private review dataset. The connected review reads and authenticated preview use server-only tokens.
Portrait cards use Next Image.
The responsive practice explorer remains a dedicated master/detail composition,
with its approved desktop/mobile selection contract.
ESLint owns linting and Prettier owns formatting/class ordering. Biome is an
optional editor diagnostic with Tailwind parsing, not a second formatting stack.

Vercel Analytics is approved and loads from
`components/layout/cookie-notice.tsx` after a visitor accepts. New CMS, email,
database, rate-limiting, deployment and consent work require their own approved
scope; the plans are in `docs/integrations/`. No provider credentials or service clients belong in presentation
components. Secondary pages, remaining homepage sections and the later motion
and Claude collaboration passes remain separately scoped.

## Firm Journey and video

Journey retains one responsive Accordion index/content DOM and one selected
record. At `lg`, the selected media is presented separately in a persistent
right-hand grid, allowing old/new keyed media to overlap while the new picture
fades in on top. Exiting media is immediately aria-hidden/inert. Controls stay
mounted outside the changing panels. Below `lg`, a small media presentation
duplication keeps the figure inside its disclosure row; that row can close. Empty mobile
selection derives 1993 on desktop; explicit selections survive resizing. A
server-rendered native-details noscript list keeps all five stories accessible.
A hydration-safe, live reduced-motion query renders static content during SSR
and cancels the animated subtree immediately when reduction is enabled. No
hover/autoplay/scroll selection or measurement effect is used. The server
section resolves person milestones/media from canonical people before passing
prepared items to the interactive explorer.

VideoPoster accepts an optional explicit file/embed source and rejects blank or
invalid URLs. It renders ImageWithFallback alone without video. A valid video
adds one play control; iframe/native video mounts only on activation and is
removed on close, returning focus. Firm currently supplies neither approved
poster nor video, so it shows an intentional decorative cover. No provider or
video URL is invented. VideoPoster itself needs no provider dependency.

## Practice areas

`content/practice-catalogue.ts` owns nine practice records, filter normalization,
Home destination mappings and the sidebar-section selector. It has no runtime
imports from other domains, so the route registry can derive the nine built
paths without a circular import. `content/practice-faqs.ts` owns hub FAQ content;
optional `detail.faqs` owns each practice's independent FAQ collection.
`app/(site)/practice-areas/` owns hub search parameters, static slug generation
and metadata; `components/practices/` owns the reusable presentation. Needs copy,
services, experience and contact IDs belong to the practice record. Empty optional
modules do not render or receive sidebar links. Canonical people remain in the
people collection; no other practice associations are inferred.

The wide menu uses a small local shadcn-style Radix Navigation Menu wrapper;
mobile composes the existing Sheet and Accordion. `usePracticeMenu` owns its
controlled state and breakpoint reset. The breadcrumb uses native semantic
markup and Slot. Hub filters use real query links and server filtering. Services
have native details fallbacks; the manual Embla carousel has a static no-JS list.
No autoplay, provider integration or broad Motion pass was added.

The root not-found boundary adds SiteShell for unmatched URLs. The site-group
not-found boundary renders the same NotFoundView inside its existing shell, so
unknown dynamic parameters do not duplicate chrome.

`SiteLink` now passes its callback to Next Link's native `onNavigate`, preserving
independent `onClick` handlers supplied by Radix/Slot. Availability ignores query
and fragment suffixes while still checking exact built paths. Fragment/query-only
links are local navigation; unknown detail paths remain unavailable. The global
no-index switch and user-added integrations remain unchanged.

### Themed Select (2 November 2026)

`components/ui/select.tsx` is a small shadcn-style Radix Select composition using
`@radix-ui/react-select`. It owns the portal, constrained scrollable menu, wrapping
options and check indicator. Directory usage owns the underlined navy focus/open
state. The select has an explicit value callback; a hidden form field retains the
selected practice when search or role changes. The People practice and office selects use this menu
from the shared desktop breakpoint (64rem) and the existing Radix Dialog as a
bottom sheet below it. `components/shared/filter-select.tsx` composes the control;
`useFilterSelect` owns separate menu/sheet state and closes both on breakpoint
changes. A supplied `name` enables a labelled NativeSelect on the server and
before hydration. After hydration, shadcn controls replace it and the component
owns one hidden field for the named value. Insights supplies practice/type/sort
names directly; its toolbar must not duplicate these hidden fields. People
renders unnamed practice and office controls and owns their hidden form fields.
No additional drawer dependency or styling framework is needed.
