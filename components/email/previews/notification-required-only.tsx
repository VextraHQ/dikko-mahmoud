import { EnquiryNotification } from "@/components/email/enquiry-notification";
import { shortEnquiry, sampleReceivedAt } from "@/tests/fixtures/enquiries";

export default function NotificationRequiredOnlyPreview() {
  return (
    <EnquiryNotification
      enquiry={shortEnquiry}
      receivedAt={sampleReceivedAt}
      logoSrc="/static/logo-white.png"
    />
  );
}
