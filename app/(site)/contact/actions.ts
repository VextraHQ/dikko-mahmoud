"use server";

import { createElement } from "react";
import { headers } from "next/headers";
import { EnquiryNotification } from "@/components/email/enquiry-notification";
import { EnquiryReceipt } from "@/components/email/enquiry-receipt";
import { contact } from "@/content/contact";
import { visitorAddress } from "@/lib/email/guard";
import { renderEmail } from "@/lib/email/render";
import { sendEnquiry, type EnquiryTemplates } from "@/lib/email/send-enquiry";
import { simulatedServices } from "@/lib/email/simulated-services";
import { readSiteContent } from "@/lib/editor/site-content";
import type { EnquiryResult } from "@/lib/enquiry";

const services = simulatedServices();

const templatesFor = (firmContact: typeof contact): EnquiryTemplates => ({
  notification: (enquiry, receivedAt, practiceLabel) =>
    renderEmail(
      createElement(EnquiryNotification, {
        enquiry,
        receivedAt,
        practiceLabel,
      }),
    ),
  receipt: () =>
    renderEmail(createElement(EnquiryReceipt, { contact: firmContact })),
});

/** An enquiry still goes through on the site's own details if Sanity is down. */
async function publishedContent() {
  try {
    return await readSiteContent(true);
  } catch {
    console.error("Enquiry used the site's own contact details");
    return null;
  }
}

/**
 * Receives a Contact enquiry. The whole workflow runs, but the services are
 * simulated, so nothing is sent. Real providers replace `simulatedServices`.
 * Plan: docs/integrations/email.md.
 */
export async function submitEnquiry(
  input: unknown,
  submissionId: unknown,
): Promise<EnquiryResult> {
  const published = await publishedContent();
  const firmContact = published?.settings?.contact ?? contact;
  const outcome = await sendEnquiry({
    input,
    submissionId,
    address: visitorAddress(await headers()),
    firmEmail: firmContact.email,
    practiceOptions: published?.practices.map((practice) => ({
      value: practice.slug,
      label: practice.title,
    })),
    services,
    templates: templatesFor(firmContact),
  });

  if (outcome.status === "invalid") return { status: "invalid" };
  if (outcome.status === "refused") {
    console.warn(`Enquiry refused: ${outcome.reason}`);
    return { status: "failed" };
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
  if (outcome.receipt === "failed") {
    console.warn(`Enquiry ${outcome.id.slice(0, 12)}: receipt not sent`);
  }
  return { status: "received", preview: true };
}
