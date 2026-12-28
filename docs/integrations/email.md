# Enquiry email

**Status: built, and off until the live site has its keys. The firm and visitors have not
been emailed yet.** Where an enquiry goes depends on where the site runs
(`deliveryMode` in `lib/email/resend.ts`):

| Site                                      | What Send does                                                                             |
| ----------------------------------------- | ------------------------------------------------------------------------------------------ |
| Live site, all settings present           | Emails the firm, then the visitor. No test note.                                           |
| Live site, any setting missing            | Says it couldn't send and offers the firm's email. It never pretends.                      |
| Review sites and `pnpm start`             | Simulated. Nothing is sent, and the confirmation says so.                                  |
| `pnpm dev` with a Resend key and an inbox | [Test emails](#test-emails-on-your-computer), all to that inbox. The confirmation says so. |

The spam check is Cloudflare Turnstile. The rate limit uses Upstash once its settings
exist, and memory until then.

## What happens to an enquiry

`submitEnquiry` (`app/(site)/contact/actions.ts`) wires the templates and
services into `sendEnquiry` (`lib/email/send-enquiry.ts`), which:

1. Checks the fields and the hidden honeypot with the form's own schema.
2. Runs the spam check, then the rate limit (5 enquiries per address in 10
   minutes). A check that breaks or takes over 5 seconds counts as a refusal.
3. Sends the firm its notification, with reply-to set to the sender. This
   decides the outcome. A refusal is a failure; no answer within 8 seconds is
   "uncertain", because the email may still have gone.
4. Sends the visitor a receipt, with reply-to set to the same inbox that receives the
   enquiry (`ENQUIRY_TO_EMAIL`). If that fails, the visitor still sees success,
   because the firm has the enquiry; the failure is logged.

| What happened                     | Visitor sees                          | Firm gets         |
| --------------------------------- | ------------------------------------- | ----------------- |
| Normal enquiry                    | Confirmation                          | One notification  |
| Invalid fields or honeypot        | Field errors or the failure message   | Nothing           |
| Spam, flood or a broken check     | Failure message, entries kept         | Nothing           |
| Provider rejects the notification | Failure message, entries kept         | Nothing           |
| Provider too slow, then a retry   | "Couldn't confirm", then confirmation | One notification  |
| Provider too slow, retry refused  | "Couldn't confirm" both times         | One notification  |
| Same submission sent twice        | Confirmation each time                | One notification  |
| A new submission, same words      | Confirmation each time                | Two notifications |
| Only the receipt fails            | Confirmation                          | One notification  |

The server logs the outcome with the start of the enquiry ID and never the
visitor's details. In development only, Next also prints the submitted values
in the terminal.

### Retries and duplicates

Each submission has its own ID. The form makes one with `crypto.randomUUID()`
when the visitor first presses Send, keeps it for every retry and second click,
and makes a new one after a confirmation or "Send another enquiry". The Server
Action refuses a missing or malformed ID.

Each email carries a key made from that ID and a short fingerprint of the
details (`enquiryKey` in `lib/email/send-enquiry.ts`), and the provider sends
at most one email per key, including when two attempts arrive at once. So:

- a retry, a double click or a slow first attempt reaches the firm once;
- a deliberate new submission is sent, even with identical words;
- details changed after a failed attempt are a different email. If the first
  attempt was only uncertain, the firm may then get both versions.

The first try's arrival time, inbox, practice name and the contact details shown on
the receipt are kept per key for 24 hours (`firstAttempt`), so a retry repeats both
emails exactly, even if Sanity or the inbox setting changed in between. Nothing the visitor typed is stored.

### Spam check

Turnstile starts when the visitor first enters the form (`hooks/use-turnstile.ts`),
so it is usually finished before Send. Nothing loads from Cloudflare before then,
and every try gets a fresh token. Most visitors see nothing. If Cloudflare is
unsure, its tick box appears above the button; pressing Send without ticking it
shows a short reminder. If the check fails, is blocked or takes over 15 seconds
after Send, the form keeps every entry and offers the firm's email.

### Uncertain delivery

Only the provider's own refusal (`DeliveryRejected`), or a problem before the
email was handed over, means nothing was sent: the form says "We couldn't send
your enquiry." Silence for 8 seconds, a lost connection or any other error
means it may have been sent: the form says "We couldn't confirm your enquiry
was sent", explains that trying again will not send a second copy, and offers
the firm's email. Both keep every entry.

Once one attempt is uncertain, the submission stays uncertain until it is
confirmed (`failureAfter` in `lib/enquiry.ts`). A later rate limit, spam refusal
or rejection says nothing about the attempt that may already have arrived.

## The two emails

| Email        | To         | Subject                                              | Contains                                                                          |
| ------------ | ---------- | ---------------------------------------------------- | --------------------------------------------------------------------------------- |
| Notification | The firm   | Reason, then the area of law or topic, then the name | "New enquiry", then the reason, the sender, the message and their contact details |
| Receipt      | The sender | "We received your enquiry"                           | Acknowledgement, the confidentiality reminder and the relationship notice         |

- The receipt repeats nothing the visitor typed, not even their name. A
  mistyped address never receives someone's enquiry, and nobody can use the
  form to send their own words to a stranger.
- The receipt promises no reply, review or next step. All of its wording is a
  draft for the firm to approve.
- The two look different on purpose. The receipt is a letter from the firm; the
  notification is a work item for its staff. They share only the page they sit
  on and the text styles (`email-shell.tsx`). Each has one footer, and nothing
  follows it.
- **Receipt:** centred like letterhead. The white logo, "Enquiry received" and
  a large white serif title share one navy opening; the acknowledgement,
  confidentiality and relationship wording follow, unchanged. The foot lists
  the firm's name, one line per office, then the email address and Privacy
  Policy, on white: law firms' own footers are office directories with quiet
  legal links.
  Office details come from the published Site settings when Sanity is connected,
  otherwise from `content/contact.ts`. They await the same confirmation as the
  site's footer. Phone numbers are left out.
- **Notification:** laid out like the cover of a case file, with no logo or
  images, so nothing is blocked. A navy title block holds "New enquiry". A
  pale-blue band shows the reason (with the area of law or topic) and the
  sender (with their organisation) side by side. The message is set in serif
  like a letter, with their email and phone beneath, then the "Reply by email"
  button: staff read first, then reply. The button opens a reply to the sender
  under the same subject, so it also works from a forwarded copy. The
  plain-text version leaves it out, because the address is already there. One
  pale footer closes the email: the firm's name, "Internal use only. Please do
  not forward outside the firm." (a draft for the firm to approve), then the
  website and arrival time, always Lagos time.
- Titles and the sender's message are Georgia; other text is Arial.
  The site's Newsreader and Manrope are web fonts, which many mail apps block.
  There is no photograph: Outlook handles background images badly and many
  readers have images off.
- Emails load no web fonts or trackers; only the receipt loads an image, the
  logo. With images off, both still name the firm in text.
- Dark mode: the emails declare themselves light, so Apple Mail and iOS Mail
  should show them as designed. For apps that swap light and dark themselves,
  only the receipt's logo band is protected (its colour is also a background
  image), so the white logo stays readable. The title's band is left to swap
  background and text together: it turns pale with dark text, which is plainer
  but readable. This was checked with a simulation, not in real apps.

## Where the code lives

| Piece                   | Location                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------- |
| Wording                 | `content/enquiry-emails.ts`                                                           |
| Shell and templates     | `components/email/email-shell.tsx`, `enquiry-notification.tsx`, `enquiry-receipt.tsx` |
| Previews                | `components/email/previews/` (samples from `tests/fixtures/enquiries.ts`)             |
| Subject, reply, fields  | `lib/email/enquiry-details.ts`                                                        |
| HTML and plain text     | `lib/email/render.ts`                                                                 |
| Guards                  | `lib/email/guard.ts`                                                                  |
| Order, retries, timeout | `lib/email/send-enquiry.ts`                                                           |
| Which services are used | `lib/email/services.ts`                                                               |
| Turnstile               | `lib/email/turnstile.ts`, `hooks/use-turnstile.ts`                                    |
| Upstash                 | `lib/email/upstash.ts`                                                                |
| Simulated providers     | `lib/email/simulated-services.ts`                                                     |

This follows iProduce's split, with templates in `components/` because `lib/`
holds only `.ts`. iProduce's `@react-email/components` package is no longer
supported, so the components come from `react-email` 6.

## Where enquiries go

`ENQUIRY_TO_EMAIL`, a server setting, is the only thing that routes email: it receives enquiries,
and visitors' replies to the receipt. Visitors who reply see this address. When it is empty, the live site refuses, and other sites address the simulation to `content/contact.ts`. Sanity
only controls the contact details shown on the site and in the receipt; changing them never
redirects an enquiry or a reply.

## When Sanity is down

The enquiry still goes through, and the receipt uses the contact details in
`content/contact.ts`. The
visitor's area of law may exist only in Sanity, so the server keeps it and names
it from its address: `tax-disputes` arrives as "Tax disputes". Anything that
isn't a valid address is refused. While Sanity answers, only a published practice
is accepted.

## Reviewing locally

`pnpm email:dev` opens both emails at `http://localhost:3030`, with phone,
dark-mode and plain-text views. Samples cover a full enquiry, required fields
only, "Something else", the longest allowed text and the receipt with images
off. **Don't press "Send" or use the Resend tab there**: they contact an outside service.

On the Contact form, these sender addresses trigger a problem in the simulation:

| Address                  | What it simulates                                                                              |
| ------------------------ | ---------------------------------------------------------------------------------------------- |
| `rejected@example.com`   | The provider refuses the firm's notification                                                   |
| `slow@example.com`       | No answer for 8 seconds ("couldn't confirm"); "Try again" then succeeds without a second email |
| `no-receipt@example.com` | The firm is notified but the receipt fails                                                     |

The sixth enquiry within 10 minutes shows the rate limit. Restarting the server
clears it unless Upstash is set up. To see the spam check, put one of
[Cloudflare's test keys](https://developers.cloudflare.com/turnstile/troubleshooting/testing/)
in `.env.local`: secret `2x0000000000000000000000000000000AA` always refuses, and
site key `3x00000000000000000000FF` always shows the tick box.

## Test emails on your computer

`pnpm dev` sends real emails through Resend when `RESEND_API_KEY` and
`ENQUIRY_TO_EMAIL` are both set (`lib/email/resend.ts`). The notification and the
receipt both go to `ENQUIRY_TO_EMAIL`, whatever the visitor typed. The confirmation
then says "The emails went to the test inbox, not to the firm."

- `delivered@resend.dev` is Resend's own test address. It reaches nobody; open the
  emails in Resend under Emails.
- To get them in an inbox, use the address that owns the Resend account. Resend refuses
  any other until a domain is verified. The account was set up for the firm, so check
  whose inbox that is first.
- Leave `ENQUIRY_TO_EMAIL` empty to go back to simulated delivery. The `@example.com`
  addresses that simulate problems work only then.

Review sites and `pnpm start` never send, even with the settings.

## Going live

No code is left to write. Once launch is approved:

1. Add a sending subdomain in Resend, such as `mail.` on the firm's domain, and have its
   DNS records added. Leave the firm's Microsoft 365 email records alone.
2. In Vercel, for **Production** only, set `RESEND_API_KEY` (a new key limited to
   sending), `ENQUIRY_TO_EMAIL` (the inbox the firm confirmed) and `ENQUIRY_FROM_EMAIL`
   (an address on that subdomain, without a name).
3. Set the Turnstile and Upstash keys for Production, then deploy.
4. Send one real enquiry. Check that the firm gets it once, the visitor gets the receipt,
   and Reply works from both.

To stop sending, remove `ENQUIRY_FROM_EMAIL` and deploy again. The form then offers the
firm's email instead. Each service has something to check:

- **Resend:** the retry key goes with every email and lasts 24 hours. A 409 or a
  server error counts as "uncertain", because the email may have gone; any other
  refusal is certain. Resend also rejects a key reused with a changed
  email; `firstAttempt` prevents that for both emails. Test that the
  firm receives the enquiry once.
- **Turnstile:** add the final domain to the widget and set both real keys.
  The live site refuses Cloudflare's test keys, which let everyone through.
- **Upstash:** the free database exists; set both settings on the live site. It is deleted after about 30
  days without a request ([Upstash FAQ](https://upstash.com/docs/redis/help/faq)). Confirm
  the limit suits visitors who share a mobile-network address.

## Decisions to make before live delivery

1. Which address receives enquiries, and whether each reason goes to a
   different address.
2. The sending domain. Resend needs DNS records on it, so someone with access
   to the firm's domain must add them.
3. Whether enquiries are also stored anywhere. Today's plan stores nothing:
   the email is the record.
4. The receipt wording, approved by the firm.

## Variables it needs

`RESEND_API_KEY`, `ENQUIRY_TO_EMAIL`, `ENQUIRY_FROM_EMAIL`, `TURNSTILE_SECRET_KEY`,
`NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `UPSTASH_REDIS_REST_URL`,
`UPSTASH_REDIS_REST_TOKEN`. See `docs/environment.md`.

For a temporary domain-free test, use a sending-access key stored only on the
server in the ignored local environment. Resend's `onboarding@resend.dev`
sender can deliver only to the account's own address. This can verify a test
message and its rendering before DNS access is available. Normal visitor
receipts and the real firm notification require the verified sending domain,
approved recipients and live delivery approval. Keep hosted sites simulated
until that connection is approved, and replace or revoke the temporary key
after the pilot.
[Resend sending-key permissions](https://resend.com/docs/dashboard/api-keys/permissions)

## Done means

- A real enquiry reaches the firm's inbox and the sender gets a receipt.
- A failed send shows the form's failure message with entries kept.
- A bot filling the hidden field, or a flood from one address, sends nothing.
- Tests cover the action's results: received, invalid, failed, uncertain.
- The live confirmation has no "Test complete." note (done, 28 December).

## Account ownership

Use the firm's Resend account and sending domain, with delegated Vextra access.
Confirm who can change DNS and who monitors failures. Paid service activation
and recurring costs require the firm's approval.
