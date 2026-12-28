# Enquiry email

**Status: built. The live site starts sending once its keys are added. The firm and
visitors have not been emailed yet.**

## Who gets the email

| Site                                        | Firm's notification | Visitor's receipt | Confirmation says            |
| ------------------------------------------- | ------------------- | ----------------- | ---------------------------- |
| Live site                                   | The firm            | The visitor       | Thank you, with no test note |
| Local with `EMAIL_MODE=live`                | Configured inbox    | The visitor       | Thank you, with no test note |
| Local or review with a test inbox (default) | The test inbox      | The test inbox    | Emails go to the test inbox  |
| Simulated                                   | Nobody              | Nobody            | No email was sent            |

- `ENQUIRY_TO_EMAIL` receives notifications and replies to receipts. Use the firm's
  confirmed public inbox in production and an authorised test inbox elsewhere.
  Reply on a notification addresses the person named on the form, even during a test.
- Sanity only controls the contact details shown on the site and the receipt.
- If a setting is missing on the live site, the form says it couldn't send and offers the
  firm's email. It never pretends.

The rule is `deliveryMode` in `lib/email/resend.ts`.

## Settings

| Setting                                                  | Local and review sites                | Live site                                   |
| -------------------------------------------------------- | ------------------------------------- | ------------------------------------------- |
| `RESEND_API_KEY`                                         | Optional; empty simulates sending     | Required                                    |
| `ENQUIRY_TO_EMAIL`                                       | A test inbox; empty simulates sending | The inbox the firm confirmed                |
| `ENQUIRY_FROM_EMAIL`                                     | Required for local live sending only  | An address on the domain verified in Resend |
| `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Empty uses Cloudflare's test keys     | Real keys required                          |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`     | Empty keeps the limit in memory       | Required                                    |

Until a domain is verified, Resend only delivers to the address that owns the Resend
account, and refuses others with 403. `delivered@resend.dev` also works, but its emails
can only be read in Resend. Never put the firm's inbox on a review site.

## What happens after Send

1. The fields and the hidden bot trap are checked.
2. Turnstile checks for bots, then the limit allows 5 enquiries per address in 10 minutes.
   If a check breaks, nothing is sent.
3. The firm is emailed. This decides what the visitor sees.
4. The visitor gets a receipt. If only this fails, they still see the confirmation, and the
   failure is logged.

| What happened                | Visitor sees                          | Firm gets |
| ---------------------------- | ------------------------------------- | --------- |
| Normal enquiry               | Confirmation                          | One email |
| Spam, flood or broken check  | Couldn't send, entries kept           | Nothing   |
| Resend refuses               | Couldn't send, entries kept           | Nothing   |
| Resend is slow, then a retry | "Couldn't confirm", then confirmation | One email |
| Double click                 | Confirmation                          | One email |

Turnstile loads when the visitor first enters the form. Most see nothing; if Cloudflare is
unsure, a tick box appears above the button. Logs hold the start of the enquiry ID and never
the visitor's details, except that `pnpm dev` prints form values in the terminal.

### Retries and duplicates

- Each submission has an ID, and each email a key made from that ID and the details. Resend
  sends one email per key for 24 hours.
- The first attempt's time, inbox, practice name and receipt details are kept for 24 hours
  (`firstAttempt`), so a retry is exactly the same email. Nothing the visitor typed is stored.
- If Resend doesn't answer in 8 seconds, or answers 409 or a server error, the email may have
  gone. The form then says it couldn't confirm, and keeps saying so until a try succeeds.
- "Send another enquiry" is a new submission, so the firm gets it even with the same words.
  Details changed after an unconfirmed try are a new email, so the firm may get both.

### When Sanity is down

The enquiry still goes through with the contact details in `content/contact.ts`. The practice
is named from its address: `tax-disputes` arrives as "Tax disputes".

## The two emails

| Email        | Subject                                     | Design                                                                                                        |
| ------------ | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Notification | Reason, area of law or topic, sender's name | A work item for staff: reason and sender, message, contact details, "Reply by email". No images.              |
| Receipt      | "We received your enquiry"                  | A letter from the firm: logo, acknowledgement, confidentiality and relationship notices, then office details. |

- The receipt repeats nothing the visitor typed, so a mistyped address never receives
  someone's enquiry and nobody can use the form to send their words to a stranger.
- It promises no reply or next step. Its wording is a draft for the firm to approve.
- Both use Georgia and Arial, because many mail apps block web fonts, and have no trackers.
  Dark mode was checked in a simulation, not in real mail apps.

## Where the code lives

| Piece                       | Location                                           |
| --------------------------- | -------------------------------------------------- |
| Wording                     | `content/enquiry-emails.ts`                        |
| Templates and previews      | `components/email/`                                |
| Order, retries and timeouts | `lib/email/send-enquiry.ts`                        |
| Who gets the email          | `lib/email/resend.ts`                              |
| Which services are used     | `lib/email/services.ts`                            |
| Spam check and limit        | `lib/email/guard.ts`, `turnstile.ts`, `upstash.ts` |
| Simulated services          | `lib/email/simulated-services.ts`                  |

## Checking it locally

Change only `EMAIL_MODE` in `.env.local` and restart `pnpm dev`. Leave Vercel's
environment variables unset locally. Hosted review and production ignore this override.

| Local choice    | What happens after Send                                                                                                          |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `simulated`     | No email leaves your computer, even with a Resend key.                                                                           |
| `test` or blank | Both messages go to `ENQUIRY_TO_EMAIL` via `onboarding@resend.dev`. Missing key or inbox means simulation.                       |
| `live`          | Notification goes to `ENQUIRY_TO_EMAIL` and receipt goes to the address on the form. Missing key, inbox or sender means failure. |

Use `test` before domain verification. After verification, use `live` only on a private
local server with a verified `ENQUIRY_FROM_EMAIL` and two addresses you control.
Click Reply on each message to check the other address. Switch back to `test` afterwards.
An unrecognised mode simulates sending. This setting changes email only.

- `pnpm email:dev` shows both emails at `http://localhost:3030`. Don't use its "Send" button or
  Resend tab; they contact an outside service.
- In simulation, these senders cause problems on purpose: `rejected@example.com`
  (refused), `slow@example.com` (no answer, then a retry works) and `no-receipt@example.com`
  (only the receipt fails).
- The sixth enquiry in 10 minutes shows the limit.
- To force Turnstile's results, use
  [Cloudflare's test keys](https://developers.cloudflare.com/turnstile/troubleshooting/testing/).

## Going live

No code is left to write. Once launch is approved:

1. The firm confirms its inbox, the sending domain and the receipt wording.
2. Add a sending subdomain in Resend, such as `mail.` on the firm's domain, and have its DNS
   records added. Leave the firm's Microsoft 365 records alone.
3. In Vercel, set the seven settings above for **Production** only, with a new Resend key
   limited to sending. Add the domain to the Turnstile widget. Deploy.
4. Send one real enquiry. Check that the firm gets it once, the visitor gets the receipt, and
   Reply works from both.

To stop sending, remove `ENQUIRY_FROM_EMAIL` and deploy again. Upstash deletes a free database
after about 30 days without a request
([FAQ](https://upstash.com/docs/redis/help/faq)), so choose who gets its warnings. Revoke the
temporary Resend key after launch. The firm should own the Resend account and decide who
watches for failures.
