import { Fragment } from "react";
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

const { navy, sky } = emailColors;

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
      <Text style={{ ...emailStyles.small, marginBottom: "4px" }}>{label}</Text>
      <Text
        style={{ ...emailStyles.serif, fontSize: "21px", lineHeight: "28px" }}
      >
        {value}
      </Text>
      {detail && (
        <Text style={{ ...emailStyles.quiet, marginTop: "4px" }}>{detail}</Text>
      )}
    </>
  );
}

/**
 * What the firm receives, laid out like the cover of a case file: a navy title
 * block with the date received, who sent it and what it is about, the message
 * set like a letter, then how to reach them. No logo or images, so nothing is
 * blocked. The reply button comes before the message, because a long one would
 * push it off the screen.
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
        bgcolor={navy}
        style={{
          background: navy,
          borderTop: `4px solid ${sky}`,
          padding: "32px 40px",
        }}
      >
        <Row>
          <Column style={{ verticalAlign: "bottom" }}>
            <Text style={{ ...emailStyles.quiet, color: sky }}>
              {emailBrand.name}
            </Text>
            <Heading
              as="h1"
              className="email-heading"
              style={{
                ...emailStyles.serif,
                margin: "6px 0 0",
                color: "#fff",
                fontSize: "38px",
                lineHeight: "44px",
              }}
            >
              {copy.heading}
            </Heading>
          </Column>
          <Column
            style={{
              width: "112px",
              borderLeft: "1px solid #3f6085",
              paddingLeft: "20px",
              verticalAlign: "bottom",
            }}
          >
            <Text style={{ ...emailStyles.small, color: sky }}>
              {copy.received}
              <br />
              <span
                style={{
                  ...emailStyles.serif,
                  color: "#fff",
                  fontSize: "24px",
                  lineHeight: "32px",
                }}
              >
                {overview.received.day}
              </span>
              <br />
              {overview.received.time}
              <br />
              {copy.timeZone}
            </Text>
          </Column>
        </Row>
      </Section>

      <Section
        className="email-pad"
        style={{ background: "#effaff", padding: "28px 40px 32px" }}
      >
        <Row>
          <Column
            className="email-stack"
            style={{
              width: "50%",
              paddingRight: "20px",
              verticalAlign: "top",
            }}
          >
            <Fact
              label={copy.about}
              value={overview.about}
              detail={overview.detail}
            />
          </Column>
          <Column
            className="email-stack"
            style={{ width: "50%", verticalAlign: "top" }}
          >
            <Fact
              label={copy.from}
              value={overview.name}
              detail={overview.organisation}
            />
          </Column>
        </Row>
        <Button
          href={replyLink(enquiry)}
          data-skip-in-text={true}
          style={{
            ...emailStyles.text,
            marginTop: "24px",
            borderRadius: "999px",
            background: navy,
            padding: "12px 26px",
            color: "#fff",
            fontSize: "15px",
            fontWeight: 700,
            lineHeight: "22px",
            textDecoration: "none",
          }}
        >
          {copy.reply}
        </Button>
      </Section>

      <Section className="email-pad" style={{ padding: "36px 40px 40px" }}>
        <Text style={{ ...emailStyles.small, marginBottom: "12px" }}>
          {copy.message}
        </Text>
        <Text
          style={{
            ...emailStyles.serif,
            color: "#101820",
            fontSize: "18px",
            lineHeight: "30px",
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
        <Section
          style={{
            marginTop: "36px",
            borderTop: `1px solid ${navy}`,
            paddingTop: "20px",
          }}
        >
          <Row>
            {overview.contact.map(({ label, value, href }) => (
              <Column
                key={label}
                className="email-stack"
                style={{ width: "50%", verticalAlign: "top" }}
              >
                <Text style={emailStyles.small}>{label}</Text>
                <Text style={emailStyles.text}>
                  {href ? (
                    <Link href={href} style={emailStyles.link}>
                      {value}
                    </Link>
                  ) : (
                    value
                  )}
                </Text>
              </Column>
            ))}
          </Row>
        </Section>
      </Section>
    </EmailShell>
  );
}
