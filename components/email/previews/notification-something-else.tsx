import { EnquiryNotification } from "@/components/email/enquiry-notification";
import { topicEnquiry, sampleReceivedAt } from "@/tests/fixtures/enquiries";

export default function NotificationSomethingElsePreview() {
  return (
    <EnquiryNotification
      enquiry={topicEnquiry}
      receivedAt={sampleReceivedAt}
      logoSrc="/static/logo-white.png"
    />
  );
}
