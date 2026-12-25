import {
  DeliveryRejected,
  type EnquiryServices,
} from "@/lib/email/send-enquiry";

/** Resend's shared sender, for use until the firm's domain is verified. */
const testSender = "Dikko & Mahmoud <onboarding@resend.dev>";

/** Real test emails go out from the local development server only. */
export const sendsTestEmails = () =>
  process.env.NODE_ENV === "development" &&
  Boolean(process.env.RESEND_API_KEY && process.env.ENQUIRY_TO_EMAIL);

/** Sends every email to the test inbox, whoever it is written to. */
export const deliverTestEmail: EnquiryServices["deliver"] = async (
  { subject, html, text, replyTo },
  key,
) => {
  if (!sendsTestEmails()) throw new DeliveryRejected("Test emails are off.");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": key,
    },
    body: JSON.stringify({
      from: testSender,
      to: process.env.ENQUIRY_TO_EMAIL,
      reply_to: replyTo,
      subject,
      html,
      text,
    }),
    cache: "no-store",
  });
  if (response.ok) return;
  // 409 means another try used this key, so the email may have gone.
  const isRefused = response.status < 500 && response.status !== 409;
  const message = `Resend answered ${response.status}.`;
  throw isRefused ? new DeliveryRejected(message) : new Error(message);
};
