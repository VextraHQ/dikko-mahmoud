import { emptyEnquiry, type Enquiry } from "@/lib/enquiry";

// Disposable enquiries for tests and the email previews only. example.com
// addresses can never belong to a real person.

export const sampleReceivedAt = new Date("2026-12-20T09:30:00Z");

/** The required fields and nothing else. */
export const shortEnquiry: Enquiry = {
  ...emptyEnquiry(),
  reason: "legal",
  name: "Test Sender",
  email: "sender@example.com",
  message: "A short overview of the matter with enough detail.",
};

export const fullEnquiry: Enquiry = {
  ...shortEnquiry,
  practice: "energy-oil-gas",
  phone: "+234 000 000 0000",
  organisation: "Sample Organisation",
  message:
    "This is a sample message.\n\nIt has a second paragraph, as many enquiries will.",
};

export const topicEnquiry: Enquiry = {
  ...shortEnquiry,
  reason: "other",
  topic: "A document request",
};

/** Every field at its longest, with text that has nowhere to wrap. */
export const longEnquiry: Enquiry = {
  ...fullEnquiry,
  practice: "corporate-governance-compliance-secretarial",
  name: "Sample Sender With A Very Long Name ".repeat(4).slice(0, 119).trim(),
  email: `${"long.address.".repeat(4)}sender@mail.subdomain.example.com`,
  organisation: "Sample Organisation And Partners "
    .repeat(5)
    .slice(0, 159)
    .trim(),
  message: [
    `https://example.com/${"a-long-link-".repeat(12)}`,
    ...Array.from(
      { length: 12 },
      () =>
        "This sample paragraph repeats to show how the email handles a message close to the limit the form allows.",
    ),
  ]
    .join("\n\n")
    .slice(0, 2000),
};
