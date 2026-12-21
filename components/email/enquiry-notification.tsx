import { Fragment } from "react";
import { Button, Column, Link, Row, Section, Text } from "react-email";
import { EmailShell, emailStyles } from "@/components/email/email-shell";
import { notificationEmail as copy } from "@/content/enquiry-emails";
import { enquiryOverview, replyLink } from "@/lib/email/enquiry-details";
import type { Enquiry } from "@/lib/enquiry";

function Fact({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <>
      <Text style={emailStyles.label}>{label}</Text>
      <Text style={emailStyles.lead}>{value}</Text>
      {detail && (
        <Text style={{ ...emailStyles.quiet, marginTop: "4px" }}>{detail}</Text>
      )}
    </>
  );
}

const half = { width: "50%", verticalAlign: "top" } as const;

/**
 * What the firm receives: what it is about and who sent it side by side, their
 * message, then how to answer. Replying answers the sender, not the website;
 * the button does the same from a forwarded copy.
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
      eyebrow={copy.label}
      heading={copy.heading}
      dateline={copy.received(overview.received)}
      footer={copy.footer}
      logoSrc={logoSrc}
    >
      <Row>
        <Column
          className="email-stack"
          style={{ ...half, paddingRight: "16px" }}
        >
          <Fact
            label={copy.about}
            value={overview.about}
            detail={overview.detail}
          />
        </Column>
        <Column
          className="email-stack"
          style={{ ...half, paddingLeft: "16px" }}
        >
          <Fact
            label={copy.from}
            value={overview.name}
            detail={overview.organisation}
          />
        </Column>
      </Row>

      <Section
        style={{
          margin: "32px 0 40px",
          borderTop: emailStyles.divider,
          paddingTop: "32px",
        }}
      >
        <Text style={{ ...emailStyles.label, margin: "0 0 12px" }}>
          {copy.message}
        </Text>
        <Text
          style={{ ...emailStyles.text, fontSize: "17px", lineHeight: "28px" }}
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

      <Section style={emailStyles.panel}>
        <Text style={{ ...emailStyles.label, margin: "0 0 12px" }}>
          {copy.contact}
        </Text>
        {overview.contact.map(({ label, value, href }) => (
          <Text key={label} style={{ ...emailStyles.text, margin: "0 0 4px" }}>
            <span style={{ color: "#475569" }}>{label}:</span>{" "}
            {href ? (
              <Link href={href} style={emailStyles.link}>
                {value}
              </Link>
            ) : (
              value
            )}
          </Text>
        ))}
        <Button
          href={replyLink(enquiry)}
          data-skip-in-text={true}
          style={{ ...emailStyles.button, margin: "20px 0 14px" }}
        >
          {copy.reply}
        </Button>
        <Text style={emailStyles.quiet}>{copy.replyNote}</Text>
      </Section>
    </EmailShell>
  );
}
