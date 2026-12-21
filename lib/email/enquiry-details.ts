import { reasonCopy } from "@/content/contact-page";
import { notificationEmail as copy } from "@/content/enquiry-emails";
import { practiceTitle } from "@/content/practice-index";
import type { Enquiry } from "@/lib/enquiry";

type EnquiryDetail = { label: string; value: string; href?: string };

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

/** Opens a reply to the sender, under the same subject. */
export function replyLink(enquiry: Enquiry) {
  const subject = encodeURIComponent(`Re: ${enquirySubject(enquiry)}`);
  return `mailto:${enquiry.email}?subject=${subject}`;
}

/** Nigerian time, whatever the server's own time zone is. */
function formatReceivedAt(receivedAt: Date) {
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-GB", {
      ...options,
      timeZone: "Africa/Lagos",
    }).format(receivedAt);
  return {
    day: format({ day: "numeric", month: "short" }),
    time: `${format({ year: "numeric" })} at ${format({ timeStyle: "short" })}`,
  };
}

/**
 * The notification in reading order: what the enquiry is about, who sent it,
 * then how to reach them. Blank optional fields are left out.
 */
export function enquiryOverview(enquiry: Enquiry, receivedAt: Date) {
  const { reason, practice, topic, name, email, phone, organisation } = enquiry;
  const detail =
    reason === "legal"
      ? `${copy.practice}: ${practiceTitle(practice) ?? copy.practiceNone}`
      : reason === "other"
        ? `${copy.topic}: ${topic}`
        : "";
  const contact: EnquiryDetail[] = [
    { label: copy.email, value: email, href: `mailto:${email}` },
    { label: copy.phone, value: phone },
  ];
  return {
    about: reasonCopy(reason).label,
    detail,
    name,
    organisation,
    contact: contact.filter((item) => item.value),
    received: formatReceivedAt(receivedAt),
  };
}
