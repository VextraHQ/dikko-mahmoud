import { Fragment } from "react";
import { Column, Link, Row, Section, Text } from "react-email";
import { EmailShell, emailStyles } from "@/components/email/email-shell";
import { notificationEmail as copy } from "@/content/enquiry-emails";
import { enquiryOverview } from "@/lib/email/enquiry-details";
import type { Enquiry } from "@/lib/enquiry";

const block = { margin: "0 0 28px" };

const cell = {
  ...emailStyles.text,
  margin: 0,
  borderBottom: emailStyles.border,
  padding: "12px 0",
  verticalAlign: "top",
  overflowWrap: "anywhere",
} as const;

/**
 * What the firm receives: what it is about, who sent it and their message,
 * then how to reach them. Replying answers the sender, not the website.
 */
export function EnquiryNotification({
  enquiry,
  receivedAt,
  logoSrc,
}: {
  enquiry: Enquiry;
  receivedAt: Date;
  logoSrc?: string;
}) {
  const overview = enquiryOverview(enquiry, receivedAt);
  return (
    <EmailShell
      preview={copy.preview(enquiry.name)}
      label={copy.label}
      heading={copy.heading}
      dateline={
        <Text style={{ ...emailStyles.quiet, margin: 0 }}>
          {copy.received(overview.received)}
          <br />
          {copy.replyNote}
        </Text>
      }
      footer={copy.footer}
      logoSrc={logoSrc}
    >
      <Section style={block}>
        <Text style={emailStyles.label}>{copy.about}</Text>
        <Text style={emailStyles.lead}>{overview.about}</Text>
        {overview.detail && (
          <Text
            style={{ ...emailStyles.text, margin: "4px 0 0", color: "#475569" }}
          >
            {overview.detail}
          </Text>
        )}
      </Section>

      <Section style={block}>
        <Text style={emailStyles.label}>{copy.from}</Text>
        <Text style={emailStyles.lead}>{overview.name}</Text>
        {overview.organisation && (
          <Text
            style={{
              ...emailStyles.text,
              margin: "4px 0 0",
              color: "#475569",
              overflowWrap: "anywhere",
            }}
          >
            {overview.organisation}
          </Text>
        )}
      </Section>

      <Section style={block}>
        <Text style={emailStyles.label}>{copy.message}</Text>
        <Text
          style={{
            ...emailStyles.text,
            margin: "10px 0 0",
            borderLeft: `2px solid ${emailStyles.navy}`,
            padding: "2px 0 2px 20px",
            lineHeight: "26px",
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

      <Section style={{ margin: "0 0 12px" }}>
        <Text style={{ ...emailStyles.label, margin: "0 0 4px" }}>
          {copy.contact}
        </Text>
        <Section style={{ borderTop: emailStyles.border }}>
          {overview.contact.map(({ label, value, href }) => (
            <Row key={label}>
              <Column
                className="email-label"
                style={{ ...cell, width: "110px", color: "#475569" }}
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
      </Section>
    </EmailShell>
  );
}
