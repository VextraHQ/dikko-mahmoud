import { EnquiryNotification } from "@/components/email/enquiry-notification";
import { longEnquiry, sampleReceivedAt } from "@/tests/fixtures/enquiries";

export default function NotificationLongPreview() {
  return (
    <EnquiryNotification
      enquiry={longEnquiry}
      receivedAt={sampleReceivedAt}
      logoSrc="/static/logo-white.png"
    />
  );
}
