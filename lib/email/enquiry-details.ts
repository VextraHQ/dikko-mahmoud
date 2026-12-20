import { reasonCopy } from "@/content/contact-page";
import { notificationEmail as copy } from "@/content/enquiry-emails";
import { practiceTitle } from "@/content/practice-index";
import type { Enquiry } from "@/lib/enquiry";

export type EnquiryDetail = { label: string; value: string; href?: string };

/** Subject lines are a single line, so line breaks and repeated spaces go. */
function oneLine(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

/** Reason, then the area of law or topic, then the name. */
export function enquirySubject(enquiry: Enquiry) {
  const about = practiceTitle(enquiry.practice) ?? enquiry.topic;
  return [reasonCopy(enquiry.reason).label, about, enquiry.name]
    .filter(Boolean)
    .map(oneLine)
    .join(" · ");
}

/** Nigerian time, whatever the server's own time zone is. */
function formatReceivedAt(receivedAt: Date) {
  const text = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(receivedAt);
  return `${text} (Nigerian time)`;
}

/** Every field the sender filled in, in form order. Blank ones are left out. */
export function enquiryDetails(
  enquiry: Enquiry,
  receivedAt: Date,
): EnquiryDetail[] {
  const { reason, practice, topic, name, email, phone, organisation } = enquiry;
  const details: EnquiryDetail[] = [
    { label: copy.about, value: reasonCopy(reason).label },
    {
      label: copy.practice,
      value:
        reason === "legal"
          ? (practiceTitle(practice) ?? copy.practiceNone)
          : "",
    },
    { label: copy.topic, value: topic },
    { label: copy.name, value: name },
    { label: copy.email, value: email, href: `mailto:${email}` },
    { label: copy.phone, value: phone },
    { label: copy.organisation, value: organisation },
    { label: copy.received, value: formatReceivedAt(receivedAt) },
  ];
  return details.filter((detail) => detail.value);
}
