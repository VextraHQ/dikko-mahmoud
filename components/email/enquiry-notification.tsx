import { Fragment } from "react";
import { Column, Link, Row, Section, Text } from "react-email";
import { EmailShell, emailStyles } from "@/components/email/email-shell";
import { notificationEmail as copy } from "@/content/enquiry-emails";
import { enquiryDetails } from "@/lib/email/enquiry-details";
import type { Enquiry } from "@/lib/enquiry";

const cell = {
  ...emailStyles.text,
  margin: 0,
  borderBottom: emailStyles.border,
  padding: "10px 0",
  verticalAlign: "top",
  overflowWrap: "anywhere",
} as const;

/** What the firm receives. Replying answers the sender, not the website. */
export function EnquiryNotification({
  enquiry,
  receivedAt,
  logoSrc,
}: {
  enquiry: Enquiry;
  receivedAt: Date;
  logoSrc?: string;
}) {
  return (
    <EmailShell
      preview={copy.heading(enquiry.name)}
      eyebrow={copy.eyebrow}
      heading={copy.heading(enquiry.name)}
      footer={copy.footer}
      logoSrc={logoSrc}
    >
      <Text style={emailStyles.text}>{copy.replyNote}</Text>
      <Section style={{ borderTop: emailStyles.border }}>
        {enquiryDetails(enquiry, receivedAt).map(({ label, value, href }) => (
          <Row key={label}>
            <Column
              className="email-label"
              style={{ ...cell, width: "130px", color: "#475569" }}
            >
              {label}
            </Column>
            <Column className="email-value" style={cell}>
              {href ? (
                <Link href={href} style={emailStyles.link}>
                  {value}
                </Link>
              ) : (
                value
              )}
            </Column>
          </Row>
        ))}
      </Section>
      <Text
        style={{ ...emailStyles.text, margin: "24px 0 8px", color: "#475569" }}
      >
        {copy.message}
      </Text>
      <Section style={{ background: "#f8fafc", border: emailStyles.border }}>
        <Text
          style={{
            ...emailStyles.text,
            margin: 0,
            padding: "16px 20px",
            overflowWrap: "anywhere",
          }}
        >
          {/* Outlook ignores CSS line breaks, so the sender's are real ones. */}
          {enquiry.message.split(/\r?\n/).map((messageLine, index) => (
            // eslint-disable-next-line react/no-array-index-key -- lines repeat and never reorder
            <Fragment key={index}>
              {index > 0 && <br />}
              {messageLine}
            </Fragment>
          ))}
        </Text>
      </Section>
    </EmailShell>
  );
}
