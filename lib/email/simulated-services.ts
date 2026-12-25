import {
  DeliveryRejected,
  type EnquiryServices,
  type FirstAttempt,
  type OutgoingEmail,
} from "@/lib/email/send-enquiry";

// Stand-ins for Resend, Turnstile and Upstash. Nothing leaves the server and
// nothing is written down: state lives in memory until the server restarts.

export const rateLimit = { max: 5, windowMs: 10 * 60 * 1000 };

/** Sender addresses that make the simulation misbehave, for manual checks. */
export const simulatedProblems = {
  spam: "spam@example.com",
  rejected: "rejected@example.com",
  slow: "slow@example.com",
  receiptRejected: "no-receipt@example.com",
};

export function simulatedServices({
  onAccept,
}: { onAccept?: (email: OutgoingEmail) => void } = {}): EnquiryServices {
  const accepted = new Set<string>();
  const sending = new Map<string, Promise<void>>();
  const attempts = new Map<string, FirstAttempt>();
  const visits = new Map<string, number[]>();

  async function send(email: OutgoingEmail, key: string) {
    await Promise.resolve();
    if (email.replyTo === simulatedProblems.rejected) {
      throw new DeliveryRejected("Simulated rejection");
    }
    if (email.to === simulatedProblems.receiptRejected) {
      throw new DeliveryRejected("Simulated receipt rejection");
    }
    accepted.add(key);
    onAccept?.(email);
    // The worst case: the provider takes the email but never answers.
    if (email.replyTo === simulatedProblems.slow) {
      await new Promise(() => {});
    }
  }

  return {
    async passesSpamCheck({ enquiry }) {
      return enquiry.email !== simulatedProblems.spam;
    },

    async withinRateLimit(address) {
      const now = Date.now();
      const recent = (visits.get(address) ?? []).filter(
        (time) => now - time < rateLimit.windowMs,
      );
      const allowed = recent.length < rateLimit.max;
      visits.set(address, allowed ? [...recent, now] : recent);
      return allowed;
    },

    async firstAttempt(id, attempt) {
      const first = attempts.get(id) ?? attempt;
      attempts.set(id, first);
      return first;
    },

    async deliver(email, key) {
      if (accepted.has(key)) return;
      // Attempts that arrive together share one send, like a provider's
      // idempotency key.
      const pending = sending.get(key) ?? send(email, key);
      sending.set(key, pending);
      try {
        await pending;
      } finally {
        sending.delete(key);
      }
    },
  };
}
