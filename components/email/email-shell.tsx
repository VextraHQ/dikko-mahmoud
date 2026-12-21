import type { CSSProperties, ReactNode } from "react";
import {
  Body,
  Container,
  Head,
  Html,
  Preview,
  Section,
  Text,
} from "react-email";

const text: CSSProperties = {
  margin: 0,
  color: "#101820",
  fontFamily: "Arial, Helvetica, sans-serif",
  fontSize: "16px",
  lineHeight: "26px",
  overflowWrap: "anywhere",
};

export const emailColors = {
  navy: "#00264d",
  slate: "#475569",
  sky: "#b2e6fa",
  line: "#e2e8f0",
};

export const emailStyles = {
  text,
  quiet: {
    ...text,
    color: emailColors.slate,
    fontSize: "14px",
    lineHeight: "22px",
  },
  small: {
    ...text,
    color: emailColors.slate,
    fontSize: "13px",
    lineHeight: "20px",
  },
  serif: {
    ...text,
    color: emailColors.navy,
    fontFamily: "Georgia, 'Times New Roman', serif",
    fontWeight: 400,
  },
  link: { color: "#00447b", textDecoration: "underline" },
  divider: `1px solid ${emailColors.line}`,
} satisfies Record<string, CSSProperties | string>;

// Phones: the email fills the screen and side-by-side columns stack.
const phoneStyles = `
  @media only screen and (max-width: 480px) {
    .email-canvas > tbody > tr > td { padding: 0 !important; }
    .email-pad > tbody > tr > td { padding-left: 24px !important; padding-right: 24px !important; }
    .email-heading { font-size: 32px !important; line-height: 38px !important; }
    .email-stack { display: block !important; width: 100% !important; box-sizing: border-box !important; padding-left: 0 !important; padding-right: 0 !important; text-align: inherit !important; }
    .email-stack + .email-stack { padding-top: 20px !important; }
  }
`;

/**
 * The page both enquiry emails sit on: a white sheet with one line of small
 * print below it. What goes on the sheet is each email's own design. Fonts are
 * the mail app's own.
 */
export function EmailShell({
  preview,
  smallPrint,
  children,
}: {
  preview: string;
  smallPrint: string;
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
        <Section className="email-canvas" style={{ padding: "40px 0 20px" }}>
          <Container style={{ maxWidth: "600px", background: "#fff" }}>
            {children}
          </Container>
          <Container style={{ maxWidth: "600px" }}>
            <Section className="email-pad" style={{ padding: "20px 40px" }}>
              <Text style={{ ...emailStyles.small, textAlign: "center" }}>
                {smallPrint}
              </Text>
            </Section>
          </Container>
        </Section>
      </Body>
    </Html>
  );
}
