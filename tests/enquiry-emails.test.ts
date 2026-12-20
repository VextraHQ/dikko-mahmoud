import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { EnquiryNotification } from "@/components/email/enquiry-notification";
import { EnquiryReceipt } from "@/components/email/enquiry-receipt";
import { enquiryReasons } from "@/content/contact-page";
import { receiptEmail } from "@/content/enquiry-emails";
import { enquiryDetails, enquirySubject } from "@/lib/email/enquiry-details";
import { renderEmail } from "@/lib/email/render";
import { enquirySchema, type Enquiry } from "@/lib/enquiry";
import {
  fullEnquiry,
  longEnquiry,
  sampleReceivedAt,
  shortEnquiry,
  topicEnquiry,
} from "./fixtures/enquiries";

const notification = (enquiry: Enquiry) =>
  renderEmail(
    createElement(EnquiryNotification, {
      enquiry,
      receivedAt: sampleReceivedAt,
    }),
  );

const labels = (enquiry: Enquiry) =>
  enquiryDetails(enquiry, sampleReceivedAt).map((detail) => detail.label);

describe("enquiry subject", () => {
  it("gives the reason, then the area of law or topic, then the name", () => {
    expect(enquirySubject(fullEnquiry)).toBe(
      "A legal matter · Energy, Oil & Gas · Test Sender",
    );
    expect(enquirySubject(topicEnquiry)).toBe(
      "Something else · A document request · Test Sender",
    );
    expect(enquirySubject(shortEnquiry)).toBe("A legal matter · Test Sender");
  });

  it("stays on one line whatever the sender typed", () => {
    const subject = enquirySubject({
      ...topicEnquiry,
      topic: "Invoice\r\nBcc: other@example.com",
    });
    expect(subject).not.toMatch(/[\r\n]/);
  });
});

describe("enquiry details", () => {
  it("lists every field the sender filled in", () => {
    expect(labels(fullEnquiry)).toEqual([
      "About",
      "Area of law",
      "Name",
      "Email",
      "Phone",
      "Organisation",
      "Received",
    ]);
  });

  it("leaves out blank fields but says when no area of law was chosen", () => {
    expect(labels(shortEnquiry)).toEqual([
      "About",
      "Area of law",
      "Name",
      "Email",
      "Received",
    ]);
    expect(enquiryDetails(shortEnquiry, sampleReceivedAt)[1].value).toBe(
      "Left to the team",
    );
  });

  it("shows a topic instead of an area of law for other questions", () => {
    expect(labels(topicEnquiry)).toContain("Topic");
    expect(labels(topicEnquiry)).not.toContain("Area of law");
  });

  it("gives the arrival time in Nigeria", () => {
    expect(enquiryDetails(shortEnquiry, sampleReceivedAt).at(-1)?.value).toBe(
      "20 December 2026 at 10:30 (Nigerian time)",
    );
  });
});

describe("firm notification", () => {
  it("accepts every sample enquiry the previews use", () => {
    for (const enquiry of [
      shortEnquiry,
      fullEnquiry,
      topicEnquiry,
      longEnquiry,
    ]) {
      expect(enquirySchema.safeParse(enquiry).success).toBe(true);
    }
  });

  it("carries the same details in HTML and plain text", async () => {
    const { html, text } = await notification(fullEnquiry);
    for (const value of [
      "Test Sender",
      "sender@example.com",
      "+234 000 000 0000",
      "Sample Organisation",
      "It has a second paragraph",
    ]) {
      expect(html).toContain(value);
      expect(text).toContain(value);
    }
    expect(text).not.toContain("<");
  });

  it("names every enquiry reason", async () => {
    for (const reason of enquiryReasons) {
      const { text } = await notification({
        ...topicEnquiry,
        reason: reason.id,
      });
      expect(text).toContain(reason.label);
    }
  });

  it("keeps the whole of a long message", async () => {
    const { text } = await notification(longEnquiry);
    expect(text.replace(/\s+/g, " ")).toContain(
      longEnquiry.message.replace(/\s+/g, " ").trim(),
    );
  });

  it("shows typed markup as text", async () => {
    const { html } = await notification({
      ...fullEnquiry,
      name: "<img src=x>",
      message: "<script>alert(1)</script> and more text",
    });
    expect(html).not.toContain("<script>alert");
    expect(html).not.toContain("<img src=x>");
  });
});

describe("visitor receipt", () => {
  it("confirms arrival and repeats the relationship notice", async () => {
    const { html, text } = await renderEmail(createElement(EnquiryReceipt));
    for (const version of [html.replaceAll("&amp;", "&"), text]) {
      expect(version).toContain(receiptEmail.text);
      expect(version).toContain(receiptEmail.relationship);
    }
  });

  it("names the firm when images are off", async () => {
    const { html } = await renderEmail(createElement(EnquiryReceipt));
    expect(html).toContain('alt="Dikko &amp; Mahmoud"');
  });
});
