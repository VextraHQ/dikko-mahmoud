import { Heading, Img, Link, Section, Text } from "react-email";
import {
  EmailShell,
  emailColors,
  emailStyles,
} from "@/components/email/email-shell";
import { contact as siteContact } from "@/content/contact";
import { emailBrand, receiptEmail as copy } from "@/content/enquiry-emails";
import type { ReceiptContact } from "@/lib/email/send-enquiry";
import { getSiteUrl } from "@/lib/metadata";
import { routes } from "@/lib/routes";
import { keepTogether } from "@/lib/typography";

const { navy, sky } = emailColors;

/** One line per office; "Wuse II" and "No. 10" never split. */
function officeLine(address: string, note?: string) {
  const line = keepTogether(address).replace(/ (?=[IVX]+$)/, "\u00a0");
  return note ? `${line} (${note.replaceAll(" ", "\u00a0")})` : line;
}

/**
 * What the visitor receives: a letter from the firm, centred like letterhead,
 * with the offices at its foot. It repeats nothing they typed: a mistyped
 * address never receives someone's enquiry, and the form cannot be used to
 * send a stranger's words to someone else.
 *
 * Only the logo's band is protected (`email-keep`, a colour that is also a
 * background image) from mail apps that swap light and dark. The title's band
 * is not: its background and text have to swap together to stay readable.
 */
export function EnquiryReceipt({
  logoSrc = `${getSiteUrl()}/brand/logo-white.png`,
  contact = siteContact,
}: {
  logoSrc?: string;
  contact?: ReceiptContact;
}) {
  return (
    <EmailShell preview={copy.text}>
      <Section
        className="email-pad email-keep"
        bgcolor={navy}
        style={{
          background: navy,
          backgroundImage: `linear-gradient(${navy}, ${navy})`,
          padding: "44px 40px 20px",
        }}
      >
        <Img
          src={logoSrc}
          alt={emailBrand.name}
          width="202"
          height="68"
          style={{
            ...emailStyles.serif,
            margin: "0 auto",
            color: "#fff",
            fontSize: "20px",
            lineHeight: "68px",
            textAlign: "center",
          }}
        />
      </Section>
      <Section
        className="email-pad"
        bgcolor={navy}
        style={{
          background: navy,
          padding: "20px 40px 52px",
          textAlign: "center",
        }}
      >
        <Text style={{ ...emailStyles.quiet, color: sky }}>
          &#10003;&nbsp;&nbsp;{copy.status}
        </Text>
        <Heading
          as="h1"
          className="email-heading"
          style={{
            ...emailStyles.serif,
            margin: "10px 0 0",
            color: "#fff",
            fontSize: "38px",
            lineHeight: "46px",
          }}
        >
          {copy.heading}
        </Heading>
      </Section>

      <Section
        className="email-pad"
        style={{ padding: "44px 56px 48px", textAlign: "center" }}
      >
        <Text
          style={{
            ...emailStyles.serif,
            fontSize: "21px",
            lineHeight: "31px",
          }}
        >
          {copy.text}
        </Text>
        <Text style={{ ...emailStyles.text, marginTop: "24px" }}>
          {copy.confidentiality}
        </Text>
        <Text style={{ ...emailStyles.quiet, marginTop: "16px" }}>
          {copy.relationship}
        </Text>
      </Section>

      <Section
        className="email-pad"
        style={{ padding: "0 40px 40px", textAlign: "center" }}
      >
        <Section style={{ borderTop: emailStyles.divider, paddingTop: "32px" }}>
          <Text
            style={{
              ...emailStyles.serif,
              fontSize: "18px",
              lineHeight: "26px",
            }}
          >
            {emailBrand.name}
          </Text>
          <Text style={emailStyles.small}>{emailBrand.descriptor}</Text>
          <Section style={{ marginTop: "20px" }}>
            {contact.offices.map(({ id, city, address, note }) => (
              <Text key={id} style={{ ...emailStyles.small, marginTop: "4px" }}>
                <strong style={{ color: navy }}>{city}</strong>&nbsp;{" "}
                {officeLine(address, note)}
              </Text>
            ))}
          </Section>
          <Text style={{ ...emailStyles.small, marginTop: "24px" }}>
            <Link href={`mailto:${contact.email}`} style={emailStyles.link}>
              {contact.email}
            </Link>
            &nbsp;&nbsp;&middot;&nbsp;{" "}
            <Link
              href={`${getSiteUrl()}${routes.privacy}`}
              style={emailStyles.link}
            >
              {copy.privacy}
            </Link>
          </Text>
          <Text style={{ ...emailStyles.small, marginTop: "12px" }}>
            {copy.ignore}
          </Text>
        </Section>
      </Section>
    </EmailShell>
  );
}
