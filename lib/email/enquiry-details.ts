import { reasonCopy } from "@/content/contact-page";
import { notificationEmail as copy } from "@/content/enquiry-emails";
import {
  practiceEnquiryOptions,
  practiceTitle,
} from "@/content/practice-index";
import { isEditorSlug } from "@/lib/editor/records";
import type { Enquiry } from "@/lib/enquiry";

type EnquiryDetail = { label: string; value: string; href?: string };

/** Subject lines are a single line, so line breaks and repeated spaces go. */
function oneLine(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

/** For example `tax-disputes` becomes "Tax disputes". */
function nameFromAddress(slug: string) {
  const words = slug.replaceAll("-", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/**
 * The practices to accept while Sanity is down: the site's own list, plus the
 * one the visitor chose, which may exist only in Sanity.
 */
export function outagePracticeOptions(input: unknown) {
  const practice = (input as { practice?: unknown } | null)?.practice;
  if (
    typeof practice !== "string" ||
    !isEditorSlug(practice) ||
    practiceTitle(practice)
  )
    return practiceEnquiryOptions;
  return [
    ...practiceEnquiryOptions,
    { value: practice, label: nameFromAddress(practice) },
  ];
}

/** Reason, then the area of law or topic, then the name. */
export function enquirySubject(
  enquiry: Enquiry,
  practiceLabel = practiceTitle(enquiry.practice),
) {
  const about = practiceLabel ?? enquiry.topic;
  return [reasonCopy(enquiry.reason).label, about, enquiry.name]
    .filter(Boolean)
    .map(oneLine)
    .join(" · ");
}

/** Opens a reply to the sender, under the same subject. */
export function replyLink(enquiry: Enquiry, practiceLabel?: string) {
  const subject = encodeURIComponent(
    `Re: ${enquirySubject(enquiry, practiceLabel)}`,
  );
  return `mailto:${enquiry.email}?subject=${subject}`;
}

/** Always Lagos time, whatever the server's own time zone is. */
function formatReceivedAt(receivedAt: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(receivedAt);
}

/**
 * The notification in reading order: what the enquiry is about, who sent it,
 * then how to reach them. Blank optional fields are left out.
 */
export function enquiryOverview(
  enquiry: Enquiry,
  receivedAt: Date,
  practiceLabel = practiceTitle(enquiry.practice),
) {
  const { reason, topic, name, email, phone, organisation } = enquiry;
  const detail =
    reason === "legal"
      ? `${copy.practice}: ${practiceLabel ?? copy.practiceNone}`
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
