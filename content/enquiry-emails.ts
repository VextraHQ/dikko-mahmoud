import { contact } from "@/content/contact";
import { relationshipNotice } from "@/content/contact-page";
import { firmBrand } from "@/content/firm";

// Enquiry email copy. Every line the visitor sees is a draft until the firm
// approves it. Spec: docs/integrations/email.md.

export const emailBrand = {
  name: firmBrand.name,
  descriptor: firmBrand.descriptor,
  address: contact.email,
};

// Non-breaking spaces, so a line never ends inside the firm's name.
const unbrokenName = firmBrand.name.replaceAll(" ", "\u00a0");

export const notificationEmail = {
  label: "Website enquiry",
  heading: "New enquiry",
  preview: (name: string) => `New enquiry from ${name}`,
  received: (time: string) => `Received ${time}`,
  reply: "Reply by email",
  replyNote: "Reply to this email to answer the sender directly.",
  about: "About",
  practice: "Area of law",
  practiceNone: "Left to the team",
  topic: "Topic",
  from: "From",
  message: "Message",
  contact: "Contact details",
  email: "Email",
  phone: "Phone",
  footer: "Sent by the contact form on the firm’s website.",
};

export const receiptEmail = {
  subject: "We received your enquiry",
  status: "Enquiry received",
  heading: "Thank you for contacting us.",
  text: `This is an automatic message to confirm that ${unbrokenName} received your enquiry.`,
  confidentiality:
    "Please keep confidential information, documents and detailed evidence for a later conversation with our team.",
  relationship: relationshipNotice,
  footer: "If you did not send an enquiry, you can ignore this message.",
};
