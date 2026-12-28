# Contact and enquiry form

Status: layout approved by the user on 12 November 2026 from the interactive
wireframe (designer's look, Codex's behaviour, reason-first topic picker). The
page and form are built for the no-index preview. Nothing is sent: the delivery
workflow runs with simulated services (see "Delivery").

Approved wireframe: https://claude.ai/artifact/7pDBPikTonXoHnRH4uBF3B

## Sources

- Designer's Contact frames: hero, contact panel, form with topic pills and
  underlined fields, "Find us" map cards, FAQ with image.
- Codex's v2 wireframe: six fields, preferred office, picker dialogs, preview
  submission states and failure retry.
- Client corrections: "Energy, Oil & Gas"; no Careers or Selected matters in
  the menu; no FAQ avatars.

## Page, top to bottom

1. **Header.** On `/contact` the header button reads "Back to homepage" and
   links Home, on desktop and in the phone menu. "Make an enquiry" would link
   to the page the visitor is on. This supersedes the earlier client
   correction in `client-alignment.md`; confirm with the client. The menu
   keeps today's items.
2. **Hero.** Dark, short, with a stock photo of two armchairs until the photoshoot.
   Eyebrow "Contact Dikko & Mahmoud", title "Let's make law work. / Start with
   a conversation." (`type-title`), one lead line. No buttons: the form
   starts directly below.
3. **Contact panel and form.** Desktop: panel left (sticky), form right.
   Phones: the form comes first, then the full panel.
   - Panel: "Contact our team" (`type-subsection`); general enquiries email
     with a Copy button; Abuja and Kano phone numbers as tap-to-call links;
     office hours; our presence; social icons (link-coming-soon notice until
     confirmed; hidden on the live site without an address); "Before you send" note. Presence, socials and the note are
     desktop only.
   - Form heading "Need legal expertise? Let's talk." (`type-section`).
4. **Find us. Let's talk.** (`type-section`) Three office cards: a "Show
   map" button that loads the embedded Google map when pressed (the map is
   heavy and most visitors only need the address; it searches by address
   until pins are confirmed), eyebrow Office or Liaison office, city
   (`type-card`),
   address, phone link where one exists (Lagos has none yet) and "Get
   directions" through `directionsUrl`.
5. **FAQ.** The shared FAQ section with Contact questions ("Before you get in
   touch."). Answers are drafts for the firm.
6. **No closing enquiry band** (it would link back to this page), then the
   shared footer.

## The form

Order and rules:

| Field                  | Required | Notes                                                                                              |
| ---------------------- | -------- | -------------------------------------------------------------------------------------------------- |
| What brings you to us? | Yes      | A legal matter · A partnership or referral · Media or speaking · Something else. One tap.          |
| Which area of law?     | No       | Only after "A legal matter". The nine canonical practices. Blank means "let the team decide".      |
| What is it about?      | Yes*     | *Only after "Something else". 2–120 characters; becomes the email subject at delivery.             |
| Full name              | Yes      | 2–120 characters, `autocomplete="name"`.                                                           |
| Email address          | Yes      | Valid email, `autocomplete="email"`.                                                               |
| Phone number           | No       | At least 7 digits, written any way, up to 60 characters. Hint: include your country code.          |
| Organisation           | No       | "Recommended" for partnerships and media. Kept because firms run conflict checks on organisations. |
| Message                | Yes      | 20–2000 characters with a counter. Label and placeholder follow the reason.                        |

- Both pickers use the site's numbered editorial style (serif "01" like the
  practice catalogue) and stay quiet: grey hairline rules, and the chosen
  option gets a light tint, a navy number and a filled check (no navy fill,
  no side bar). Reasons are a ruled band of four cells (2 × 2 on tablet);
  practices are a two-column contents-style list in catalogue order, with a
  "Clear choice" link.
  Phones use a numbered dropdown for both (the site's Radix Select, as in the
  Insights filters). Same field either way.
- Removed on purpose: "General enquiry" and "Not sure yet" (covered by the
  reason and a blank practice), Careers and "existing client" reasons.
- Preferred office was in the proposal and was removed by agreement on
  2026-11-12 (scope adjustment, recorded in `client-alignment.md`) to keep
  the form short. A visitor can name an office in the message; that is a
  preference, separate from the firm deciding who handles the enquiry.
- Labels sit above underlined fields, 16px text, at least 44px targets, red
  line and message for errors. Focus is a 2px navy rule under the field, not
  the site-wide outline box; choices keep the light-blue ring inside the
  cell or row. The message is the one boxed field (14 November, user's
  choice): a soft rounded slate box about six lines tall that turns white
  with a navy edge when active, because a bare line undersold the space to
  write.
- Privacy and relationship notice above the send button: "By sending, you
  acknowledge our privacy policy. Sending an enquiry does not create a
  lawyer–client relationship." Wording to be approved by the firm.

### Arriving from a practice page

`enquiryHref(email, { practice })` links to `/contact?practice=<slug>#enquiry`.
The form checks the slug against the practice catalogue and, when it is
valid, preselects "A legal matter" and that practice, with a line saying it
was picked and can be changed. Unknown values are ignored. Names, emails and
messages never go in the URL.

The Contact page is pre-built, so the slug is read in the browser
(`components/contact/enquiry-arrival.tsx`): the plain form shows first and
the preselection follows once the page has loaded.

### States

- **Errors:** checked when a field is left, then as the visitor types. On
  send, focus moves to the first problem.
- **Sending:** the button shows "Sending…" and ignores further clicks.
- **Received (preview):** the form is replaced by a confirmation in the
  form's own style (no icon badge or tinted boxes): a navy rule, "Enquiry
  received" eyebrow in green with a small tick, "Thank you, {full name}." serif heading, a quiet
  amber-ruled line saying nothing was sent, the entered details as hairline
  rows like the fields, "What happens next" without promising a response time,
  and a "Send another enquiry" button. There is no toast: the confirmation takes focus and
  already says it.
- **Not received:** an inline alert keeps every entry and offers "Try again" and the
  firm's email. The wording is in `enquiryForm.failures`:
  - `failed`: something went wrong.
  - `unchecked`: the spam check didn't finish, often an ad blocker or the connection.
  - `limited`: more than five enquiries from one connection in 10 minutes.
  - `uncertain`: no answer came, so it may have arrived. Trying again reuses the
    submission ID, so it cannot send a second copy. This message stays through later
    failures until the enquiry is received.
- **Before the page is ready:** Send is disabled, so an early press cannot put the
  visitor's details in the address.
- **Privacy link:** opens in a new tab, so the entries are not lost.
- **Long messages:** nothing is cut. The counter turns red and Send asks for a shorter one.

### Submission

A Server Action validates the enquiry with the same Zod schema the form uses,
runs the delivery workflow and returns `{ status: "received", delivery }`. The
confirmation carries a test note everywhere except the live site, and opens just below
the menu so "Enquiry received" is always seen. A hidden honeypot field rejects simple
bots. Each call also carries the form's submission ID (see
[integrations/email.md](../integrations/email.md) → Retries and duplicates).
Anything not received returns one of the statuses above. If a browser fills the hidden
field by mistake, the form clears it and offers "Try again".

## Code map

- `content/contact-page.ts`: hero, panel, form copy, reasons, confirmation and every
  message (`enquiryErrors` per field, `enquiryForm.failures` after Send).
- `content/contact.ts`: email, hours, offices (existing).
- `content/faqs.ts`: `contactFaqIntro`, `contactFaqs`.
- `lib/enquiry.ts`: Zod schema, default values, `practiceFromQuery`.
- `lib/maps.ts`: `mapEmbedUrl` beside `directionsUrl`.
- `app/(site)/contact/page.tsx` and `actions.ts`.
- `content/enquiry-emails.ts`, `components/email/*` and `lib/email/*`: the two
  emails and the delivery workflow.
- `components/contact/*`: hero, panel, form, offices sections;
  `enquiry-arrival.tsx` (reads `?practice=`), `office-map.tsx` (map on
  request).

## Needs the firm

- The four reasons (fold "Media or speaking" into "Something else" if nobody
  handles media) and whether to keep the heading "Need legal expertise?".
- Who reads enquiries and the delivery inbox.
- Office pins, the Kano number and a Lagos number.
- Privacy notice, FAQ answers and social links.
- The hero photo.

## Delivery

The firm notification, visitor receipt, spam check, rate limit, timeouts and
duplicate protection are built. Live sending is built too and waits for its keys. Real Turnstile and Upstash keys
work locally; the review site still needs them, and it simulates email delivery. See
[integrations/email.md](../integrations/email.md).

## Verification

- 320, 390, 768 and 1440px, long practice names, keyboard use of tiles and
  pickers, focus on errors, reduced motion.
- Generic and practice arrivals, invalid arrival values, each reason's label
  changes, optional fields left blank, preview confirmation and send again.
- Format, lint, typecheck, tests and a production build.

## Editor model · 20 December 2026

Offices, the general email and opening hours come from `office` and `siteSettings`.
The email there is only the public address; it doesn't set where enquiries go.

Built locally with fixtures; the page still reads `content/`. Field ownership is in
[`sanity/README.md`](../../sanity/README.md#local-home-site-settings-and-page-models).

## Connected review

Connected review mode reads Site settings, office records and Contact FAQs from Sanity. The enquiry form uses the published practice catalogue, including server validation, while delivery there remains simulated. The temporary Resend key is kept in the local environment.
