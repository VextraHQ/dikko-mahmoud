import type { CSSProperties, ReactNode } from "react";
import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from "react-email";
import { emailBrand } from "@/content/enquiry-emails";
import { getSiteUrl } from "@/lib/metadata";

const navy = "#00264d";
const blue = "#133964";
const slate = "#475569";
const line = "#e2e8f0";
const serif = "Georgia, 'Times New Roman', serif";
const sans = "Arial, Helvetica, sans-serif";

const text: CSSProperties = {
  margin: "0 0 16px",
  color: "#101820",
  fontFamily: sans,
  fontSize: "15px",
  lineHeight: "24px",
};

export const emailStyles = {
  text,
  quiet: { ...text, color: slate, fontSize: "13px", lineHeight: "20px" },
  link: { color: blue, textDecoration: "underline" },
  border: `1px solid ${line}`,
} satisfies Record<string, CSSProperties | string>;

// Phones: less padding, and label and value rows stack.
const phoneStyles = `
  @media only screen and (max-width: 480px) {
    .email-pad > tbody > tr > td { padding-left: 20px !important; padding-right: 20px !important; }
    .email-heading { font-size: 24px !important; line-height: 30px !important; }
    .email-label, .email-value { display: block !important; width: 100% !important; }
    .email-label { padding-bottom: 0 !important; border-bottom: 0 !important; }
    .email-value { padding-top: 2px !important; }
  }
`;

/**
 * The frame both enquiry emails share: navy masthead with the logo, heading,
 * content and footer. Fonts are the mail app's own, so opening an email loads
 * nothing but the logo; with images off, the firm's name shows in its place.
 */
export function EmailShell({
  preview,
  eyebrow,
  heading,
  footer,
  logoSrc = `${getSiteUrl()}/brand/logo-white.png`,
  children,
}: {
  preview: string;
  eyebrow: string;
  heading: string;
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
      <Body style={{ margin: 0, padding: "24px 0", background: "#f1f5f9" }}>
        <Container
          style={{
            maxWidth: "600px",
            background: "#fff",
            border: `1px solid ${line}`,
          }}
        >
          <Section
            className="email-pad"
            style={{ background: navy, padding: "24px 40px" }}
          >
            <Img
              src={logoSrc}
              alt={emailBrand.logoAlt}
              width="160"
              height="54"
              style={{ color: "#fff", fontFamily: serif, fontSize: "20px" }}
            />
          </Section>
          <Section className="email-pad" style={{ padding: "36px 40px 20px" }}>
            <Text
              style={{
                ...emailStyles.quiet,
                margin: "0 0 10px",
                color: blue,
                fontWeight: 700,
              }}
            >
              {eyebrow}
            </Text>
            <Heading
              as="h1"
              className="email-heading"
              style={{
                margin: "0 0 20px",
                color: navy,
                fontFamily: serif,
                fontSize: "28px",
                fontWeight: 400,
                lineHeight: "36px",
                overflowWrap: "anywhere",
              }}
            >
              {heading}
            </Heading>
            {children}
          </Section>
          <Section
            className="email-pad"
            style={{ borderTop: `1px solid ${line}`, padding: "20px 40px" }}
          >
            <Text style={{ ...emailStyles.quiet, margin: "0 0 8px" }}>
              {footer}
            </Text>
            <Text style={{ ...emailStyles.quiet, margin: 0 }}>
              {emailBrand.logoAlt}, {emailBrand.descriptor}
              <br />
              <Link
                href={`mailto:${emailBrand.address}`}
                style={emailStyles.link}
              >
                {emailBrand.address}
              </Link>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
