import { EnquiryNotification } from "@/components/email/enquiry-notification";
import { fullEnquiry, sampleReceivedAt } from "@/tests/fixtures/enquiries";

export default function NotificationPreview() {
  return (
    <EnquiryNotification
      enquiry={fullEnquiry}
      receivedAt={sampleReceivedAt}
      logoSrc="/static/logo-white.png"
    />
  );
}
