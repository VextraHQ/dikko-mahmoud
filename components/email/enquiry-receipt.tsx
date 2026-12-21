import { Section, Text } from "react-email";
import { EmailShell, emailStyles } from "@/components/email/email-shell";
import { receiptEmail as copy } from "@/content/enquiry-emails";

/**
 * What the visitor receives: the confirmation first, then the two notes that
 * matter, together in one panel. It repeats nothing they typed: a mistyped
 * address never receives someone's enquiry, and the form cannot be used to
 * send a stranger's words to someone else.
 */
export function EnquiryReceipt({ logoSrc }: { logoSrc?: string }) {
  return (
    <EmailShell
      preview={copy.text}
      eyebrow={<>&#10003;&nbsp;&nbsp;{copy.status}</>}
      heading={copy.heading}
      footer={copy.footer}
      logoSrc={logoSrc}
    >
      <Text style={emailStyles.lead}>{copy.text}</Text>
      <Section style={{ ...emailStyles.panel, marginTop: "32px" }}>
        <Text style={emailStyles.text}>{copy.confidentiality}</Text>
        <Text style={{ ...emailStyles.quiet, marginTop: "12px" }}>
          {copy.relationship}
        </Text>
      </Section>
    </EmailShell>
  );
}
