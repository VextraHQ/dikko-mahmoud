import { deliverTestEmail, sendsTestEmails } from "@/lib/email/resend";
import type { EnquiryServices } from "@/lib/email/send-enquiry";
import { simulatedServices } from "@/lib/email/simulated-services";
import { passesTurnstile } from "@/lib/email/turnstile";
import { hasUpstash, upstashServices } from "@/lib/email/upstash";
import { isLiveSite } from "@/lib/publication";

/**
 * Turnstile is real. Upstash is used when it is set up, and always on the live
 * site; elsewhere the limits live in memory. Delivery is simulated, except for
 * test emails from the local development server.
 */
export function enquiryServices(): EnquiryServices {
  return {
    ...simulatedServices(),
    passesSpamCheck: ({ spamToken }) => passesTurnstile(spamToken),
    ...((hasUpstash() || isLiveSite()) && upstashServices),
    ...(sendsTestEmails() && { deliver: deliverTestEmail }),
  };
}
