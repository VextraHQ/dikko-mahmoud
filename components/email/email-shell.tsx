import type { CSSProperties, ReactNode } from "react";
import {
  Body,
  Column,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Row,
  Section,
  Text,
} from "react-email";
import { emailBrand } from "@/content/enquiry-emails";
import { getSiteUrl } from "@/lib/metadata";

const navy = "#00264d";
const blue = "#133964";
const ink = "#101820";
const slate = "#475569";
const line = "#e2e8f0";
const serif = "Georgia, 'Times New Roman', serif";
const sans = "Arial, Helvetica, sans-serif";

const text: CSSProperties = {
  margin: "0 0 16px",
  color: ink,
  fontFamily: sans,
  fontSize: "15px",
  lineHeight: "24px",
};

export const emailStyles = {
  text,
  quiet: { ...text, color: slate, fontSize: "13px", lineHeight: "20px" },
  label: {
    ...text,
    margin: "0 0 6px",
    color: slate,
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "0.12em",
    lineHeight: "16px",
    textTransform: "uppercase",
  },
  lead: {
    ...text,
    margin: 0,
    color: navy,
    fontFamily: serif,
    fontSize: "20px",
    lineHeight: "28px",
    overflowWrap: "anywhere",
  },
  link: { color: blue, textDecoration: "underline" },
  border: `1px solid ${line}`,
  navy,
} satisfies Record<string, CSSProperties | string>;

// Phones: less padding, a smaller heading, and label and value rows stack.
const phoneStyles = `
  @media only screen and (max-width: 480px) {
    .email-pad > tbody > tr > td { padding-left: 24px !important; padding-right: 24px !important; }
    .email-heading { font-size: 26px !important; line-height: 32px !important; }
    .email-label, .email-value { display: block !important; width: 100% !important; }
    .email-label { padding-bottom: 0 !important; border-bottom: 0 !important; }
    .email-value { padding-top: 2px !important; }
    .email-masthead-label { display: none !important; }
  }
`;

/**
 * The letterhead both enquiry emails share: a navy masthead with the logo, a
 * serif heading, the content, and a signature that names the firm in text.
 * Fonts are the mail app's own, so opening an email loads only the logo. With
 * images off, the logo's alt text, the signature and the From name still say
 * who wrote. The masthead's colour is also a background image, which mail apps
 * that darken emails leave alone, so the white logo stays readable.
 */
export function EmailShell({
  preview,
  label,
  status,
  heading,
  dateline,
  footer,
  logoSrc = `${getSiteUrl()}/brand/logo-white.png`,
  children,
}: {
  preview: string;
  label?: string;
  status?: ReactNode;
  heading: string;
  dateline?: ReactNode;
  footer: string;
  logoSrc?: string;
  children: ReactNode;
}) {
  return (
    <Html lang="en">
      <Head>
        <meta name="color-scheme" content="light" />
        <meta name="supported-color-schemes" content="light" />
        <style>{phoneStyles}</style>
      </Head>
      <Preview>{preview}</Preview>
      <Body style={{ margin: 0, padding: "32px 0", background: "#eef2f6" }}>
        <Container
          style={{
            maxWidth: "600px",
            background: "#fff",
            border: emailStyles.border,
          }}
        >
          <Section
            className="email-pad email-keep"
            bgcolor={navy}
            style={{
              background: navy,
              backgroundImage: `linear-gradient(${navy}, ${navy})`,
              padding: "28px 40px",
            }}
          >
            <Row>
              <Column style={{ verticalAlign: "middle" }}>
                <Img
                  src={logoSrc}
                  alt={emailBrand.name}
                  width="148"
                  height="50"
                  style={{
                    color: "#fff",
                    fontFamily: serif,
                    fontSize: "22px",
                    lineHeight: "28px",
                  }}
                />
              </Column>
              {label && (
                <Column
                  align="right"
                  className="email-masthead-label"
                  style={{ verticalAlign: "middle" }}
                >
                  <Text
                    style={{
                      ...emailStyles.label,
                      margin: 0,
                      color: "#c7d6e6",
                    }}
                  >
                    {label}
                  </Text>
                </Column>
              )}
            </Row>
          </Section>

          <Section className="email-pad" style={{ padding: "40px 40px 8px" }}>
            {status}
            <Heading
              as="h1"
              className="email-heading"
              style={{
                margin: "0 0 12px",
                color: navy,
                fontFamily: serif,
                fontSize: "30px",
                fontWeight: 400,
                lineHeight: "38px",
                overflowWrap: "anywhere",
              }}
            >
              {heading}
            </Heading>
            {dateline}
            <Hr
              style={{
                width: "48px",
                margin: "20px 0 28px",
                border: 0,
                borderTop: `2px solid ${navy}`,
              }}
            />
            {children}
          </Section>

          <Section className="email-pad" style={{ padding: "8px 40px 36px" }}>
            <Section style={{ borderTop: emailStyles.border }}>
              <Text
                style={{
                  ...emailStyles.lead,
                  margin: "24px 0 2px",
                  fontSize: "17px",
                  lineHeight: "24px",
                }}
              >
                {emailBrand.name}
              </Text>
              <Text style={{ ...emailStyles.quiet, margin: "0 0 2px" }}>
                {emailBrand.descriptor}
              </Text>
              <Text style={{ ...emailStyles.quiet, margin: "0 0 16px" }}>
                <Link
                  href={`mailto:${emailBrand.address}`}
                  style={emailStyles.link}
                >
                  {emailBrand.address}
                </Link>
              </Text>
              <Text
                style={{ ...emailStyles.quiet, margin: 0, fontSize: "12px" }}
              >
                {footer}
              </Text>
            </Section>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
