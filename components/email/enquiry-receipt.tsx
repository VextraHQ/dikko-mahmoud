import { Text } from "react-email";
import { EmailShell, emailStyles } from "@/components/email/email-shell";
import { receiptEmail as copy } from "@/content/enquiry-emails";

/**
 * What the visitor receives. It repeats nothing they typed: a mistyped address
 * never receives someone's enquiry, and the form cannot be used to send a
 * stranger's words to someone else.
 */
export function EnquiryReceipt({ logoSrc }: { logoSrc?: string }) {
  return (
    <EmailShell
      preview={copy.text}
      eyebrow={copy.eyebrow}
      heading={copy.heading}
      footer={copy.footer}
      logoSrc={logoSrc}
    >
      <Text style={emailStyles.text}>{copy.text}</Text>
      <Text style={emailStyles.text}>{copy.confidentiality}</Text>
      <Text style={emailStyles.quiet}>{copy.relationship}</Text>
    </EmailShell>
  );
}
