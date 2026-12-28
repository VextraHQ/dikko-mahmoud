"use server";

import { createElement } from "react";
import { headers } from "next/headers";
import { EnquiryNotification } from "@/components/email/enquiry-notification";
import { EnquiryReceipt } from "@/components/email/enquiry-receipt";
import { contact } from "@/content/contact";
import { outagePracticeOptions } from "@/lib/email/enquiry-details";
import { visitorAddress } from "@/lib/email/guard";
import { renderEmail } from "@/lib/email/render";
import { deliveryMode } from "@/lib/email/resend";
import { sendEnquiry, type EnquiryTemplates } from "@/lib/email/send-enquiry";
import { enquiryServices } from "@/lib/email/services";
import { readSiteContent } from "@/lib/editor/site-content";
import type { EnquiryFailure, EnquiryResult } from "@/lib/enquiry";

const services = enquiryServices();

/** Set on the server, so a CMS edit can't redirect enquiries or replies. */
const enquiryInbox = () => process.env.ENQUIRY_TO_EMAIL || contact.email;

const refusals = {
  spam: "unchecked",
  "rate-limited": "limited",
  "guard-failed": "failed",
} satisfies Record<string, EnquiryFailure>;

const templates: EnquiryTemplates = {
  notification: (enquiry, receivedAt, practiceLabel) =>
    renderEmail(
      createElement(EnquiryNotification, {
        enquiry,
        receivedAt,
        practiceLabel,
      }),
    ),
  receipt: (receiptContact) =>
    renderEmail(createElement(EnquiryReceipt, { contact: receiptContact })),
};

/** An enquiry still goes through on the site's own details if Sanity is down. */
async function enquiryDetails(input: unknown) {
  try {
    const published = await readSiteContent(true);
    return {
      firmContact: published?.settings?.contact ?? contact,
      practiceOptions: published?.practices.map((practice) => ({
        value: practice.slug,
        label: practice.title,
      })),
    };
  } catch {
    console.error("Enquiry used the site's own contact details");
    return {
      firmContact: contact,
      practiceOptions: outagePracticeOptions(input),
    };
  }
}

/**
 * Receives a Contact enquiry. Only the live site emails the firm and the
 * visitor. Details: docs/integrations/email.md.
 */
export async function submitEnquiry(
  input: unknown,
  submissionId: unknown,
  spamToken: unknown,
): Promise<EnquiryResult> {
  const { firmContact, practiceOptions } = await enquiryDetails(input);
  const outcome = await sendEnquiry({
    input,
    submissionId,
    spamToken,
    address: visitorAddress(await headers()),
    firmEmail: enquiryInbox(),
    receiptContact: {
      email: firmContact.email,
      offices: firmContact.offices,
    },
    practiceOptions,
    services,
    templates,
  });

  if (outcome.status === "invalid") return { status: "invalid" };
  if (outcome.status === "refused") {
    console.warn(`Enquiry refused: ${outcome.reason}`);
    return { status: refusals[outcome.reason] };
  }
  if (outcome.status === "not-delivered") {
    console.error(`Enquiry ${outcome.id.slice(0, 12)} not delivered`);
    return { status: "failed" };
  }
  if (outcome.status === "uncertain") {
    console.error(
      `Enquiry ${outcome.id.slice(0, 12)}: no answer from provider`,
    );
    return { status: "uncertain" };
  }
  const receiptFailed = outcome.receipt === "failed";
  if (receiptFailed) {
    console.warn(`Enquiry ${outcome.id.slice(0, 12)}: receipt not sent`);
  }
  const mode = deliveryMode();
  if (mode !== "test") return { status: "received", delivery: mode };
  return {
    status: "received",
    delivery: receiptFailed ? "test-without-receipt" : "test",
  };
}
