import { EnquiryNotification } from "@/components/email/enquiry-notification";
import { fullEnquiry, sampleReceivedAt } from "@/tests/fixtures/enquiries";

export default function NotificationImagesOffPreview() {
  return (
    <EnquiryNotification
      enquiry={fullEnquiry}
      receivedAt={sampleReceivedAt}
      logoSrc="/static/images-off.png"
    />
  );
}
