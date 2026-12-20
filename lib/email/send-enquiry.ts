import { createHash } from "node:crypto";
import { receiptEmail } from "@/content/enquiry-emails";
import { enquirySubject } from "@/lib/email/enquiry-details";
import { guardEnquiry, type GuardServices } from "@/lib/email/guard";
import { enquirySchema, type Enquiry } from "@/lib/enquiry";
import { withTimeout } from "@/lib/with-timeout";

type EmailBody = { html: string; text: string };

export type OutgoingEmail = EmailBody & {
  to: string;
  replyTo?: string;
  subject: string;
};

export type EnquiryServices = GuardServices & {
  /**
   * Resolves once the provider accepts the email and rejects if it does not.
   * The provider sends at most one email per key.
   */
  deliver: (email: OutgoingEmail, key: string) => Promise<void>;
  /** When this enquiry first arrived: `now`, or the time kept from a retry. */
  firstReceivedAt: (id: string, now: Date) => Promise<Date>;
};

export type EnquiryTemplates = {
  notification: (enquiry: Enquiry, receivedAt: Date) => Promise<EmailBody>;
  receipt: () => Promise<EmailBody>;
};

export type EnquiryOutcome =
  | { status: "received"; id: string; receipt: "sent" | "failed" }
  | { status: "invalid" }
  | { status: "refused"; reason: "spam" | "rate-limited" | "guard-failed" }
  | { status: "not-delivered"; id: string };

export const deliveryTimeoutMs = 8_000;

/** The same enquiry always gets the same ID, so a retry is recognised. */
export function enquiryId(enquiry: Enquiry) {
  const { reason, practice, topic, name, email, phone, organisation, message } =
    enquiry;
  return createHash("sha256")
    .update(
      JSON.stringify([
        reason,
        practice,
        topic,
        name,
        email.toLowerCase(),
        phone,
        organisation,
        message,
      ]),
    )
    .digest("hex");
}

/**
 * Checks an enquiry, sends it to the firm, then sends the visitor a receipt.
 * The firm's email decides the outcome. A failed receipt is reported but never
 * asks the visitor to send again.
 */
export async function sendEnquiry({
  input,
  address,
  firmEmail,
  services,
  templates,
}: {
  input: unknown;
  address: string;
  firmEmail: string;
  services: EnquiryServices;
  templates: EnquiryTemplates;
}): Promise<EnquiryOutcome> {
  const parsed = enquirySchema.safeParse(input);
  if (!parsed.success) return { status: "invalid" };
  const enquiry = parsed.data;

  const guard = await guardEnquiry({ enquiry, address }, services);
  if (guard !== "allowed") return { status: "refused", reason: guard };

  const id = enquiryId(enquiry);

  async function notifyFirm() {
    const receivedAt = await services.firstReceivedAt(id, new Date());
    const body = await templates.notification(enquiry, receivedAt);
    await services.deliver(
      {
        to: firmEmail,
        replyTo: enquiry.email,
        subject: enquirySubject(enquiry),
        ...body,
      },
      `notification-${id}`,
    );
  }

  async function sendReceipt() {
    const body = await templates.receipt();
    await services.deliver(
      { to: enquiry.email, subject: receiptEmail.subject, ...body },
      `receipt-${id}`,
    );
  }

  try {
    await withTimeout(notifyFirm(), deliveryTimeoutMs);
  } catch {
    return { status: "not-delivered", id };
  }

  try {
    await withTimeout(sendReceipt(), deliveryTimeoutMs);
    return { status: "received", id, receipt: "sent" };
  } catch {
    return { status: "received", id, receipt: "failed" };
  }
}
