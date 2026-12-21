import type { CSSProperties, ReactNode } from "react";
import {
  Body,
  Column,
  Container,
  Head,
  Heading,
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
const deepNavy = "#061a2e";
const ink = "#101820";
const slate = "#475569";
const sky = "#b2e6fa";
const mist = "#c7d6e6";
const serif = "Georgia, 'Times New Roman', serif";
const sans = "Arial, Helvetica, sans-serif";

const text: CSSProperties = {
  margin: 0,
  color: ink,
  fontFamily: sans,
  fontSize: "16px",
  lineHeight: "26px",
  overflowWrap: "anywhere",
};

export const emailStyles = {
  text,
  quiet: { ...text, color: slate, fontSize: "14px", lineHeight: "22px" },
  label: {
    ...text,
    margin: "0 0 8px",
    color: slate,
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "0.12em",
    lineHeight: "16px",
    textTransform: "uppercase",
  },
  lead: {
    ...text,
    color: navy,
    fontFamily: serif,
    fontSize: "22px",
    lineHeight: "30px",
  },
  link: { color: "#00447b", textDecoration: "underline" },
  panel: { background: "#effaff", padding: "28px" },
  button: {
    ...text,
    borderRadius: "999px",
    background: navy,
    padding: "13px 28px",
    color: "#fff",
    fontSize: "15px",
    fontWeight: 700,
    lineHeight: "22px",
    textDecoration: "none",
  },
  divider: "1px solid #e2e8f0",
} satisfies Record<string, CSSProperties | string>;

// Phones: the email fills the screen, side-by-side columns stack.
const phoneStyles = `
  @media only screen and (max-width: 480px) {
    .email-canvas > tbody > tr > td { padding: 0 !important; }
    .email-pad > tbody > tr > td { padding-left: 24px !important; padding-right: 24px !important; }
    .email-heading { font-size: 32px !important; line-height: 38px !important; }
    .email-stack { display: block !important; width: 100% !important; padding-left: 0 !important; padding-right: 0 !important; text-align: left !important; }
    .email-stack + .email-stack { padding-top: 24px !important; }
  }
`;

/**
 * The letterhead both enquiry emails share, built like the site's own pages: a
 * navy opening with the logo and a white serif title, a white body, and a deep
 * navy close that names the firm in text. Fonts are the mail app's own, so
 * opening an email loads only the logo.
 *
 * Only the logo's band is protected (`email-keep`, a colour that is also a
 * background image) from mail apps that swap light and dark. The title's band
 * is not: its background and text have to swap together to stay readable.
 */
export function EmailShell({
  preview,
  eyebrow,
  heading,
  dateline,
  footer,
  logoSrc = `${getSiteUrl()}/brand/logo-white.png`,
  children,
}: {
  preview: string;
  eyebrow: ReactNode;
  heading: string;
  dateline?: string;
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
      <Body style={{ margin: 0, background: "#eef2f6" }}>
        <Section className="email-canvas" style={{ padding: "40px 0" }}>
          <Container style={{ maxWidth: "600px", background: "#fff" }}>
            <Section
              className="email-pad email-keep"
              bgcolor={navy}
              style={{
                background: navy,
                backgroundImage: `linear-gradient(${navy}, ${navy})`,
                padding: "36px 48px 20px",
              }}
            >
              <Img
                src={logoSrc}
                alt={emailBrand.name}
                width="178"
                height="60"
                style={{
                  color: "#fff",
                  fontFamily: serif,
                  fontSize: "18px",
                  lineHeight: "60px",
                }}
              />
            </Section>
            <Section
              className="email-pad"
              bgcolor={navy}
              style={{ background: navy, padding: "24px 48px 48px" }}
            >
              <Text style={{ ...emailStyles.label, margin: 0, color: sky }}>
                {eyebrow}
              </Text>
              <Heading
                as="h1"
                className="email-heading"
                style={{
                  margin: "12px 0 0",
                  color: "#fff",
                  fontFamily: serif,
                  fontSize: "40px",
                  fontWeight: 400,
                  letterSpacing: "-0.01em",
                  lineHeight: "48px",
                }}
              >
                {heading}
              </Heading>
              {dateline && (
                <Text
                  style={{
                    ...emailStyles.quiet,
                    margin: "14px 0 0",
                    color: mist,
                  }}
                >
                  {dateline}
                </Text>
              )}
            </Section>

            <Section
              className="email-pad"
              style={{ padding: "44px 48px 48px" }}
            >
              {children}
            </Section>

            <Section
              className="email-pad"
              bgcolor={deepNavy}
              style={{ background: deepNavy, padding: "32px 48px" }}
            >
              <Row>
                <Column
                  className="email-stack"
                  style={{ verticalAlign: "bottom" }}
                >
                  <Text
                    style={{
                      ...emailStyles.lead,
                      color: "#fff",
                      fontSize: "18px",
                      lineHeight: "26px",
                    }}
                  >
                    {emailBrand.name}
                  </Text>
                  <Text style={{ ...emailStyles.quiet, color: mist }}>
                    {emailBrand.descriptor}
                  </Text>
                </Column>
                <Column
                  align="right"
                  className="email-stack"
                  style={{ verticalAlign: "bottom" }}
                >
                  <Link
                    href={`mailto:${emailBrand.address}`}
                    style={{
                      ...emailStyles.quiet,
                      color: sky,
                      textDecoration: "underline",
                    }}
                  >
                    {emailBrand.address}
                  </Link>
                </Column>
              </Row>
            </Section>
          </Container>
          <Container style={{ maxWidth: "600px" }}>
            <Section className="email-pad" style={{ padding: "20px 48px" }}>
              <Text
                style={{
                  ...emailStyles.quiet,
                  fontSize: "13px",
                  lineHeight: "20px",
                }}
              >
                {footer}
              </Text>
            </Section>
          </Container>
        </Section>
      </Body>
    </Html>
  );
}
