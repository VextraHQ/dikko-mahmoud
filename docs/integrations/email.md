# Enquiry email

**Status: built locally with simulated services. Nothing is sent.** The
templates, guards, retries and failure handling run for real when someone
submits the Contact form; the email provider, spam check and rate-limit store
are in-memory stand-ins. Live delivery still needs the decisions and accounts
below, and its own approval.

## What happens to an enquiry

`submitEnquiry` (`app/(site)/contact/actions.ts`) wires the templates and
services into `sendEnquiry` (`lib/email/send-enquiry.ts`), which:

1. Checks the fields and the hidden honeypot with the form's own schema.
2. Runs the spam check, then the rate limit (5 enquiries per address in 10
   minutes). A check that breaks or takes over 5 seconds counts as a refusal.
3. Sends the firm its notification, with reply-to set to the sender. This
   decides the outcome. A refusal is a failure; no answer within 8 seconds is
   "uncertain", because the email may still have gone.
4. Sends the visitor a receipt. If that fails, the visitor still sees success,
   because the firm has the enquiry; the failure is logged.

| What happened                     | Visitor sees                          | Firm gets         |
| --------------------------------- | ------------------------------------- | ----------------- |
| Normal enquiry                    | Confirmation                          | One notification  |
| Invalid fields or honeypot        | Field errors or the failure message   | Nothing           |
| Spam, flood or a broken check     | Failure message, entries kept         | Nothing           |
| Provider rejects the notification | Failure message, entries kept         | Nothing           |
| Provider too slow, then a retry   | "Couldn't confirm", then confirmation | One notification  |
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

The first arrival time is kept per key, so a retry is the same email.

### Uncertain delivery

A refusal from the provider means nothing was sent: the form says "We
couldn't send your enquiry." Silence for 8 seconds, or a lost connection, means
it may have been sent: the form says "We couldn't confirm your enquiry was
sent", explains that trying again will not send a second copy, and offers the
firm's email. Both keep every entry.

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
- Both share one letterhead (`email-shell.tsx`): a navy masthead with the
  white logo, a Georgia serif heading with a short navy rule, hairline
  dividers and a signature naming the firm in text. Body text is Arial. The
  site's Newsreader and Manrope are web fonts, which many mail apps block.
- The notification's heading is always "New enquiry", with the arrival time
  (Nigerian time) and the reply note beneath it. Then come what it is about
  (with the area of law or topic), who sent it (with their organisation), the
  message, and last the email and phone rows.
- The receipt follows the Contact page's confirmation: a green "Enquiry
  received" line with a tick, a serif heading, then the existing
  acknowledgement, confidentiality and relationship wording, unchanged.
- Emails load no web fonts or trackers, only the logo. With images off, the
  logo's alt text, the signature (and, in the receipt, the first sentence)
  still name the firm.
- Dark mode: the emails declare themselves light, so Apple Mail and iOS Mail
  show them as designed. Apps that darken every email (Gmail's apps, Outlook)
  leave the masthead alone because its colour is also a background image, so
  the white logo stays readable. This was checked with a simulation, not in
  those apps.

## Where the code lives

| Piece                   | Location                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------- |
| Wording                 | `content/enquiry-emails.ts`                                                           |
| Shell and templates     | `components/email/email-shell.tsx`, `enquiry-notification.tsx`, `enquiry-receipt.tsx` |
| Previews                | `components/email/previews/` (samples from `tests/fixtures/enquiries.ts`)             |
| Subject and field list  | `lib/email/enquiry-details.ts`                                                        |
| HTML and plain text     | `lib/email/render.ts`                                                                 |
| Guards                  | `lib/email/guard.ts`                                                                  |
| Order, retries, timeout | `lib/email/send-enquiry.ts`                                                           |
| Simulated providers     | `lib/email/simulated-services.ts`                                                     |

This follows iProduce's split, with templates in `components/` because `lib/`
holds only `.ts`. iProduce's `@react-email/components` package is no longer
supported, so the components come from `react-email` 6.

## Reviewing locally

`pnpm email:dev` opens both emails at `http://localhost:3030`, with phone,
dark-mode and plain-text views. Samples cover a full enquiry, required fields
only, "Something else", the longest allowed text and images off. **Don't press
"Send" or use the Resend tab there**: they contact an outside service.

On the Contact form, these sender addresses trigger a problem in the simulation:

| Address                  | What it simulates                                                                              |
| ------------------------ | ---------------------------------------------------------------------------------------------- |
| `rejected@example.com`   | The provider refuses the firm's notification                                                   |
| `slow@example.com`       | No answer for 8 seconds ("couldn't confirm"); "Try again" then succeeds without a second email |
| `no-receipt@example.com` | The firm is notified but the receipt fails                                                     |
| `spam@example.com`       | The spam check refuses the sender                                                              |

The sixth enquiry within 10 minutes shows the rate limit. Restarting the server
clears it.

## Going live

Replace `simulatedServices()` with real services of the same shape
(`EnquiryServices`). Each has something to check with the provider:

- **Resend:** pass the key as its idempotency key and confirm how long keys
  last (Resend documents 24 hours) and what a second request returns while the
  first is running. That answer must count as "uncertain", never as a
  refusal, or the form would say nothing was sent when it was.
- **Turnstile:** the form needs its widget, and the token joins the spam check.
  A token works once, so a retry needs a new one.
- **Upstash:** holds the rate limit and the first arrival time, shared by every
  server. Confirm the limit suits visitors who share a mobile-network address.

## Decisions to make before live delivery

1. Which address receives enquiries, and whether each reason goes to a
   different address.
2. The sending domain. Resend needs DNS records on it, so someone with access
   to the firm's domain must add them.
3. Whether enquiries are also stored anywhere. Today's plan stores nothing:
   the email is the record.
4. The receipt wording, approved by the firm.

## Variables it will need

`RESEND_API_KEY`, `ENQUIRY_TO_EMAIL`, `TURNSTILE_SECRET_KEY`,
`NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `UPSTASH_REDIS_REST_URL`,
`UPSTASH_REDIS_REST_TOKEN`. See `docs/environment.md`.

When Turnstile is added, its script and frame hosts must be added to the
content policy in `next.config.ts`.

## Done means

- A real enquiry reaches the firm's inbox and the sender gets a receipt.
- A failed send shows the form's failure message with entries kept.
- A bot filling the hidden field, or a flood from one address, sends nothing.
- Tests cover the action's three results: received, invalid, failed.
- The "Preview only" badge and toast wording are removed.

## Account ownership

Use the firm's Resend account and sending domain, with delegated Vextra access.
Confirm who can change DNS and who monitors failures. Paid service activation
and recurring costs require the firm's approval.
