import type { Enquiry } from "@/lib/enquiry";
import { withTimeout } from "@/lib/with-timeout";

export type Visit = {
  enquiry: Enquiry;
  address: string;
  /** What the form got from Turnstile. Unchecked browser input. */
  spamToken: unknown;
};

export type GuardServices = {
  passesSpamCheck: (visit: Visit) => Promise<boolean>;
  withinRateLimit: (address: string) => Promise<boolean>;
};

const guardTimeoutMs = 5_000;

/** The visitor's IP address, as reported by the hosting platform. */
export function visitorAddress(headers: Headers) {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0].trim();
  return forwarded || headers.get("x-real-ip")?.trim() || "unknown";
}

/**
 * Whether this visitor may send an enquiry. A check that breaks or takes too
 * long counts as a refusal: the form then offers the firm's email address.
 */
export async function guardEnquiry(visit: Visit, services: GuardServices) {
  try {
    const person = await withTimeout(
      services.passesSpamCheck(visit),
      guardTimeoutMs,
    );
    if (!person) return "spam";
    const allowed = await withTimeout(
      services.withinRateLimit(visit.address),
      guardTimeoutMs,
    );
    return allowed ? "allowed" : "rate-limited";
  } catch {
    return "guard-failed";
  }
}
