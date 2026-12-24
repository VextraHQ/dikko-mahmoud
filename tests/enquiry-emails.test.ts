import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { EnquiryNotification } from "@/components/email/enquiry-notification";
import { EnquiryReceipt } from "@/components/email/enquiry-receipt";
import { enquiryReasons } from "@/content/contact-page";
import { contact } from "@/content/contact";
import {
  emailBrand,
  notificationEmail,
  receiptEmail,
} from "@/content/enquiry-emails";
import {
  enquiryOverview,
  enquirySubject,
  replyLink,
} from "@/lib/email/enquiry-details";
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

const overview = (enquiry: Enquiry) =>
  enquiryOverview(enquiry, sampleReceivedAt);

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

describe("reply link", () => {
  it("opens a reply to the sender under the same subject", () => {
    const link = new URL(replyLink(fullEnquiry));
    expect(link.protocol).toBe("mailto:");
    expect(link.pathname).toBe("sender@example.com");
    expect([...link.searchParams]).toEqual([
      ["subject", `Re: ${enquirySubject(fullEnquiry)}`],
    ]);
  });

  it("keeps whatever the sender typed inside the subject", () => {
    const link = new URL(
      replyLink({ ...topicEnquiry, topic: "A & B?&bcc=other@example.com" }),
    );
    expect([...link.searchParams.keys()]).toEqual(["subject"]);
  });
});

describe("enquiry overview", () => {
  it("says what it is about, then who sent it, then how to reach them", () => {
    expect(overview(fullEnquiry)).toEqual({
      about: "A legal matter",
      detail: "Area of law: Energy, Oil & Gas",
      name: "Test Sender",
      organisation: "Sample Organisation",
      contact: [
        {
          label: "Email",
          value: "sender@example.com",
          href: "mailto:sender@example.com",
        },
        { label: "Phone", value: "+234 000 000 0000" },
      ],
      received: "20 Dec 2026, 10:30",
    });
  });

  it("leaves out blank fields but says when no area of law was chosen", () => {
    const short = overview(shortEnquiry);
    expect(short.detail).toBe("Area of law: Left to the team");
    expect(short.organisation).toBe("");
    expect(short.contact.map((item) => item.label)).toEqual(["Email"]);
  });

  it("shows a topic instead of an area of law for other questions", () => {
    expect(overview(topicEnquiry).detail).toBe("Topic: A document request");
    expect(overview({ ...topicEnquiry, reason: "media" }).detail).toBe("");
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

  it("has a fixed heading and puts the message before contact details", async () => {
    const { text } = await notification(fullEnquiry);
    expect(text).toContain(notificationEmail.heading.toUpperCase());
    const order = ["A legal matter", "Test Sender", "It has a second", "+234"];
    const positions = order.map((value) => text.indexOf(value));
    expect(positions.every((position) => position >= 0)).toBe(true);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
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

  it("needs no images and names the firm in text", async () => {
    const { html, text } = await notification(fullEnquiry);
    expect(html).not.toContain("<img");
    expect(text).toContain(emailBrand.name);
  });

  it("ends with the internal-use note and when it arrived", async () => {
    const { text } = await notification(fullEnquiry);
    expect(text).toContain(notificationEmail.internal);
    expect(text).toContain("on 20 Dec 2026, 10:30");
  });

  it("shows the reply button in HTML and leaves its link out of plain text", async () => {
    const { html, text } = await notification(fullEnquiry);
    expect(html).toContain(notificationEmail.reply);
    expect(text).not.toContain("subject=");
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

  it("names the firm in text, so it is clear with images off", async () => {
    const { html, text } = await renderEmail(createElement(EnquiryReceipt));
    expect(html).toContain('alt="Dikko &amp; Mahmoud"');
    expect(text).toContain("Dikko & Mahmoud\n\nSolicitors and Advocates");
  });

  it("lists every office at the foot, and says which is a liaison office", async () => {
    const { text: rendered } = await renderEmail(createElement(EnquiryReceipt));
    const text = rendered.replaceAll("\u00a0", " ");
    for (const { city, address, note } of contact.offices) {
      expect(text).toContain(city);
      expect(text).toContain(address);
      if (note) expect(text).toContain(note);
    }
  });

  it("uses the contact details it is given", async () => {
    const [office] = contact.offices;
    const { text } = await renderEmail(
      createElement(EnquiryReceipt, {
        contact: {
          email: "sample@example.com",
          offices: [{ ...office, city: "Sample city" }],
        },
      }),
    );
    expect(text).toContain("sample@example.com");
    expect(text).toContain("Sample city");
    expect(text).not.toContain(contact.email);
  });
});
