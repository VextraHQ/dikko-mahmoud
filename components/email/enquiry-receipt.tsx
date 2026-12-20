import { Section, Text } from "react-email";
import { EmailShell, emailStyles } from "@/components/email/email-shell";
import { receiptEmail as copy } from "@/content/enquiry-emails";

/**
 * What the visitor receives, styled like the Contact page's confirmation: a
 * green status line, a serif heading and hairline-ruled notes. It repeats
 * nothing they typed: a mistyped address never receives someone's enquiry,
 * and the form cannot be used to send a stranger's words to someone else.
 */
export function EnquiryReceipt({ logoSrc }: { logoSrc?: string }) {
  return (
    <EmailShell
      preview={copy.text}
      status={
        <Text
          style={{ ...emailStyles.label, margin: "0 0 14px", color: "#15803d" }}
        >
          &#10003;&nbsp;&nbsp;{copy.status}
        </Text>
      }
      heading={copy.heading}
      footer={copy.footer}
      logoSrc={logoSrc}
    >
      <Text
        style={{ ...emailStyles.text, fontSize: "16px", lineHeight: "26px" }}
      >
        {copy.text}
      </Text>
      <Section
        style={{
          margin: "8px 0 20px",
          borderTop: emailStyles.border,
          borderBottom: emailStyles.border,
        }}
      >
        <Text style={{ ...emailStyles.text, margin: "16px 0" }}>
          {copy.confidentiality}
        </Text>
      </Section>
      <Text style={emailStyles.quiet}>{copy.relationship}</Text>
    </EmailShell>
  );
}
