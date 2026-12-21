import { Fragment, type ReactNode } from "react";
import { Button, Column, Heading, Link, Row, Section, Text } from "react-email";
import {
  EmailShell,
  emailColors,
  emailStyles,
} from "@/components/email/email-shell";
import {
  emailBrand,
  notificationEmail as copy,
} from "@/content/enquiry-emails";
import { enquiryOverview, replyLink } from "@/lib/email/enquiry-details";
import type { Enquiry } from "@/lib/enquiry";

const { navy } = emailColors;

function DetailRow({
  label,
  detail,
  children,
}: {
  label: string;
  detail?: string;
  children: ReactNode;
}) {
  const cell = {
    borderBottom: emailStyles.divider,
    padding: "12px 0",
    verticalAlign: "top",
  } as const;
  return (
    <Row>
      <Column style={{ ...cell, width: "84px" }}>
        <Text style={{ ...emailStyles.quiet, lineHeight: "24px" }}>
          {label}
        </Text>
      </Column>
      <Column style={cell}>
        <Text style={{ ...emailStyles.text, lineHeight: "24px" }}>
          {children}
        </Text>
        {detail && <Text style={emailStyles.quiet}>{detail}</Text>}
      </Column>
    </Row>
  );
}

/**
 * What the firm receives: a plain work item, unlike the visitor's letter. No
 * logo or images, so nothing is blocked and nothing waits to load. The reply
 * button comes first, because a long message would push it off the screen;
 * then what it is about, who sent it, their message and how to reach them.
 */
export function EnquiryNotification({
  enquiry,
  receivedAt,
}: {
  enquiry: Enquiry;
  receivedAt: Date;
}) {
  const overview = enquiryOverview(enquiry, receivedAt);
  return (
    <EmailShell
      preview={copy.preview(enquiry.name)}
      smallPrint={copy.smallPrint}
    >
      <Section
        className="email-pad"
        style={{ borderTop: `4px solid ${navy}`, padding: "28px 40px 40px" }}
      >
        <Text style={{ ...emailStyles.small, marginBottom: "20px" }}>
          <strong style={{ color: navy }}>{emailBrand.name}</strong>
          &nbsp;&nbsp;&middot;&nbsp; {copy.label}
        </Text>
        <Row style={{ marginBottom: "24px" }}>
          <Column className="email-stack" style={{ verticalAlign: "middle" }}>
            <Heading
              as="h1"
              style={{
                ...emailStyles.text,
                color: navy,
                fontSize: "26px",
                fontWeight: 700,
                lineHeight: "32px",
              }}
            >
              {copy.heading}
            </Heading>
            <Text style={{ ...emailStyles.quiet, marginTop: "4px" }}>
              {copy.received(overview.received)}
            </Text>
          </Column>
          <Column
            align="right"
            className="email-stack"
            style={{ verticalAlign: "middle" }}
          >
            <Button
              href={replyLink(enquiry)}
              data-skip-in-text={true}
              style={{
                ...emailStyles.text,
                borderRadius: "6px",
                background: navy,
                padding: "11px 20px",
                color: "#fff",
                fontSize: "15px",
                fontWeight: 700,
                lineHeight: "22px",
                textDecoration: "none",
              }}
            >
              {copy.reply}
            </Button>
          </Column>
        </Row>

        <Section style={{ borderTop: emailStyles.divider }}>
          <DetailRow label={copy.about} detail={overview.detail}>
            <strong>{overview.about}</strong>
          </DetailRow>
          <DetailRow label={copy.from} detail={overview.organisation}>
            <strong>{overview.name}</strong>
          </DetailRow>
        </Section>

        <Section
          style={{
            margin: "24px 0 12px",
            background: "#f5f7fa",
            padding: "20px 24px 24px",
          }}
        >
          <Text style={{ ...emailStyles.quiet, marginBottom: "8px" }}>
            {copy.message}
          </Text>
          <Text style={emailStyles.text}>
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

        {overview.contact.map(({ label, value, href }) => (
          <DetailRow key={label} label={label}>
            {href ? (
              <Link href={href} style={emailStyles.link}>
                {value}
              </Link>
            ) : (
              value
            )}
          </DetailRow>
        ))}
      </Section>
    </EmailShell>
  );
}
