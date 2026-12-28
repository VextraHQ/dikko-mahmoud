import { firmBrand } from "@/content/firm";
import {
  DeliveryRejected,
  type EnquiryServices,
} from "@/lib/email/send-enquiry";
import { isLiveSite } from "@/lib/publication";

/** Resend's shared sender, for use until the firm's domain is verified. */
const testSender = "onboarding@resend.dev";

const hasInbox = () =>
  Boolean(process.env.RESEND_API_KEY && process.env.ENQUIRY_TO_EMAIL);

/** Only a local server can override the default. Vercel controls hosted routing. */
export function deliveryMode() {
  if (isLiveSite()) return "live";
  if (!process.env.VERCEL_ENV && !process.env.VERCEL) {
    const mode = process.env.EMAIL_MODE?.trim();
    if (mode === "live") return "live";
    if (mode && mode !== "test") return "simulated";
  }
  return hasInbox() ? "test" : "simulated";
}

/** Sends one email, or refuses when a setting is missing. */
export const deliverWithResend: EnquiryServices["deliver"] = async (
  { to, subject, html, text, replyTo },
  key,
) => {
  const mode = deliveryMode();
  const sender = mode === "live" ? process.env.ENQUIRY_FROM_EMAIL : testSender;
  if (mode === "simulated" || !hasInbox() || !sender) {
    console.error("Enquiry email settings are missing.");
    throw new DeliveryRejected("The Resend settings are missing.");
  }
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": key,
    },
    body: JSON.stringify({
      from: `${firmBrand.name} <${sender}>`,
      to: mode === "live" ? to : process.env.ENQUIRY_TO_EMAIL,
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
  console.error(message);
  throw isRefused ? new DeliveryRejected(message) : new Error(message);
};
