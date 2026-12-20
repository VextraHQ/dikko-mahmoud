import { contact } from "@/content/contact";
import { relationshipNotice } from "@/content/contact-page";
import { firmBrand } from "@/content/firm";

// Enquiry email copy. Every line the visitor sees is a draft until the firm
// approves it. Spec: docs/integrations/email.md.

export const emailBrand = {
  logoAlt: firmBrand.name,
  descriptor: firmBrand.descriptor,
  address: contact.email,
};

export const notificationEmail = {
  eyebrow: "Website enquiry",
  heading: (name: string) => `New enquiry from ${name}`,
  replyNote: "Reply to this email to answer the sender directly.",
  about: "About",
  practice: "Area of law",
  practiceNone: "Left to the team",
  topic: "Topic",
  name: "Name",
  email: "Email",
  phone: "Phone",
  organisation: "Organisation",
  received: "Received",
  message: "Message",
  footer: "Sent by the contact form on the firm’s website.",
};

export const receiptEmail = {
  subject: "We received your enquiry",
  eyebrow: "Enquiry received",
  heading: "Thank you for contacting us.",
  text: `This is an automatic message to confirm that ${firmBrand.name} received your enquiry.`,
  confidentiality:
    "Please keep confidential information, documents and detailed evidence for a later conversation with our team.",
  relationship: relationshipNotice,
  footer: "If you did not send an enquiry, you can ignore this message.",
};
