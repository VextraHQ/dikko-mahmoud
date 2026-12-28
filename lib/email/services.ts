import { deliverWithResend, deliveryMode } from "@/lib/email/resend";
import type { EnquiryServices } from "@/lib/email/send-enquiry";
import { simulatedServices } from "@/lib/email/simulated-services";
import { passesTurnstile } from "@/lib/email/turnstile";
import { hasUpstash, upstashServices } from "@/lib/email/upstash";
import { isLiveSite } from "@/lib/publication";

/**
 * Turnstile is real. Upstash is used when it is set up, and always on the live
 * site; elsewhere the limits live in memory. Resend sends from the live site and,
 * as tests, from the local development server; elsewhere delivery is simulated.
 */
export function enquiryServices(): EnquiryServices {
  return {
    ...simulatedServices(),
    passesSpamCheck: ({ spamToken }) => passesTurnstile(spamToken),
    ...((hasUpstash() || isLiveSite()) && upstashServices),
    ...(deliveryMode() !== "simulated" && { deliver: deliverWithResend }),
  };
}
