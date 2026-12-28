import { createHash } from "node:crypto";
import { z } from "zod";
import type { contact } from "@/content/contact";
import { receiptEmail } from "@/content/enquiry-emails";
import { enquirySubject } from "@/lib/email/enquiry-details";
import { guardEnquiry, type GuardServices } from "@/lib/email/guard";
import { createEnquirySchema, type Enquiry } from "@/lib/enquiry";
import { withTimeout } from "@/lib/with-timeout";

type EmailBody = { html: string; text: string };

export type OutgoingEmail = EmailBody & {
  to: string;
  replyTo?: string;
  subject: string;
};

/** The firm's details printed on the receipt. They never route an email. */
export type ReceiptContact = Pick<typeof contact, "email" | "offices">;

/** What a retry must repeat, so the provider sees the same email again. */
export type FirstAttempt = {
  receivedAt: string;
  firmEmail: string;
  practiceLabel?: string;
  receiptContact: ReceiptContact;
};

export type EnquiryServices = GuardServices & {
  /**
   * Resolves once the provider accepts the email. Throws `DeliveryRejected`
   * only when the provider answered that it will not send it; any other error
   * leaves the outcome unknown. The provider sends at most one email per key,
   * including when two attempts with the same key arrive at once.
   */
  deliver: (email: OutgoingEmail, key: string) => Promise<void>;
  /** This submission's first attempt: the one given, or the one already kept. */
  firstAttempt: (id: string, attempt: FirstAttempt) => Promise<FirstAttempt>;
};

export type EnquiryTemplates = {
  notification: (
    enquiry: Enquiry,
    receivedAt: Date,
    practiceLabel?: string,
  ) => Promise<EmailBody>;
  receipt: (contact: ReceiptContact) => Promise<EmailBody>;
};

export type EnquiryOutcome =
  | { status: "received"; id: string; receipt: "sent" | "failed" }
  | { status: "invalid" }
  | { status: "refused"; reason: "spam" | "rate-limited" | "guard-failed" }
  | { status: "not-delivered"; id: string }
  | { status: "uncertain"; id: string };

export const deliveryTimeoutMs = 8_000;

/** The form makes one with `crypto.randomUUID()` for each submission. */
const submissionIdSchema = z.uuid();

/**
 * The key for one submission's emails. The form keeps its submission ID for
 * every retry, so a retry or a second click shares the key and the firm gets
 * one email. "Send another enquiry" starts a new ID, so a deliberate repeat is
 * sent even when the words are the same. Details changed after a failed
 * attempt are a different email, so they get their own key.
 */
export function enquiryKey(submissionId: string, enquiry: Enquiry) {
  const version = createHash("sha256")
    .update(JSON.stringify(enquiry))
    .digest("hex")
    .slice(0, 16);
  return `${submissionId}-${version}`;
}

/** The provider answered, and it will not send this email. */
export class DeliveryRejected extends Error {}

/**
 * Prepares one email, then hands it to the provider. A problem while
 * preparing is certain: nothing was sent. After that only the provider's own
 * refusal is certain; silence or a lost connection is not, as the email may
 * still go.
 */
async function attempt(
  prepare: () => Promise<OutgoingEmail>,
  deliver: (email: OutgoingEmail) => Promise<void>,
) {
  let email: OutgoingEmail;
  try {
    email = await withTimeout(prepare(), deliveryTimeoutMs);
  } catch {
    return "rejected";
  }
  try {
    await withTimeout(deliver(email), deliveryTimeoutMs);
    return "sent";
  } catch (error) {
    return error instanceof DeliveryRejected ? "rejected" : "uncertain";
  }
}

/**
 * Checks an enquiry, sends it to the firm, then sends the visitor a receipt.
 * The firm's email decides the outcome. A failed receipt is reported but never
 * asks the visitor to send again.
 */
export async function sendEnquiry({
  input,
  submissionId,
  spamToken,
  address,
  firmEmail,
  receiptContact,
  services,
  templates,
  practiceOptions,
}: {
  input: unknown;
  submissionId: unknown;
  spamToken: unknown;
  address: string;
  /** Receives the enquiry, and the visitor's reply to the receipt. */
  firmEmail: string;
  receiptContact: ReceiptContact;
  services: EnquiryServices;
  templates: EnquiryTemplates;
  practiceOptions?: { value: string; label: string }[];
}): Promise<EnquiryOutcome> {
  const parsed = createEnquirySchema(
    practiceOptions?.map((option) => option.value),
  ).safeParse(input);
  const submission = submissionIdSchema.safeParse(submissionId);
  if (!parsed.success || !submission.success) return { status: "invalid" };
  const enquiry = parsed.data;
  const practiceLabel = practiceOptions?.find(
    (option) => option.value === enquiry.practice,
  )?.label;

  const guard = await guardEnquiry({ enquiry, address, spamToken }, services);
  if (guard !== "allowed") return { status: "refused", reason: guard };

  const id = enquiryKey(submission.data, enquiry);

  let first: FirstAttempt = {
    receivedAt: new Date().toISOString(),
    firmEmail,
    practiceLabel,
    receiptContact,
  };

  async function notification() {
    first = await services.firstAttempt(id, first);
    return {
      to: first.firmEmail,
      replyTo: enquiry.email,
      subject: enquirySubject(enquiry, first.practiceLabel),
      ...(await templates.notification(
        enquiry,
        new Date(first.receivedAt),
        first.practiceLabel,
      )),
    };
  }

  async function receiptMessage() {
    return {
      to: enquiry.email,
      replyTo: first.firmEmail,
      subject: receiptEmail.subject,
      ...(await templates.receipt(first.receiptContact)),
    };
  }

  const notified = await attempt(notification, (email) =>
    services.deliver(email, `notification-${id}`),
  );
  if (notified === "rejected") return { status: "not-delivered", id };
  if (notified === "uncertain") return { status: "uncertain", id };

  const receipt = await attempt(receiptMessage, (email) =>
    services.deliver(email, `receipt-${id}`),
  );
  return {
    status: "received",
    id,
    receipt: receipt === "sent" ? "sent" : "failed",
  };
}
