import type { CSSProperties, ReactNode } from "react";

const sectionStyle: CSSProperties = {
  borderTop: "1px solid color-mix(in srgb, currentColor 18%, transparent)",
  paddingTop: "1.5rem",
  marginTop: "1.5rem",
};

const headingStyle: CSSProperties = {
  fontSize: "1.125rem",
  fontWeight: 600,
  lineHeight: 1.4,
  margin: "0 0 0.75rem",
};

const listStyle: CSSProperties = {
  display: "grid",
  gap: "0.625rem",
  paddingInlineStart: "1.5rem",
  margin: "0.75rem 0",
};

function GuideSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section style={sectionStyle}>
      <h2 style={headingStyle}>{title}</h2>
      {children}
    </section>
  );
}

export function EditingGuide() {
  return (
    <article
      style={{
        boxSizing: "border-box",
        padding: "clamp(1rem, 5vw, 2rem)",
        width: "100%",
        maxWidth: "44rem",
        marginInline: "auto",
        lineHeight: 1.6,
        fontSize: "0.9375rem",
        overflowWrap: "anywhere",
      }}
    >
      <header>
        <h1
          style={{
            fontSize: "1.75rem",
            fontWeight: 600,
            lineHeight: 1.25,
            margin: "0 0 0.625rem",
          }}
        >
          Managing your website
        </h1>
        <p style={{ margin: 0 }}>
          Use this reference to find content, make safe changes and publish
          updates. The current review workspace is for sample content. Your live
          workspace will be introduced at handover.
        </p>
      </header>

      <GuideSection title="Where to find things">
        <dl style={{ display: "grid", gap: "1rem", margin: 0 }}>
          <div>
            <dt style={{ fontWeight: 600 }}>Website content</dt>
            <dd style={{ margin: 0 }}>
              Home features, Insights, People and Practice areas. Home selects
              existing records, which need their own approval.
            </dd>
          </div>
          <div>
            <dt style={{ fontWeight: 600 }}>Firm information</dt>
            <dd style={{ margin: 0 }}>
              The Firm, matters and clients, SME retainer, FAQs, Privacy and
              Terms.
            </dd>
          </div>
          <div>
            <dt style={{ fontWeight: 600 }}>Management</dt>
            <dd style={{ margin: 0 }}>
              Offices and Site settings. Update contact details here once, and
              the relevant pages follow.
            </dd>
          </div>
        </dl>
      </GuideSection>

      <GuideSection title="Publish an update">
        <ol style={listStyle}>
          <li>
            <strong>Edit.</strong> Save the content as a draft and check it in
            Website preview.
          </li>
          <li>
            <strong>Approve.</strong> The designated approver marks the reviewed
            version Approved under Firm approval.
          </li>
          <li>
            <strong>Publish.</strong> Publish the approved version. The website
            refreshes automatically. For Home selections, publish Home itself.
          </li>
        </ol>
        <p style={{ margin: 0 }}>
          Content under firm approval needs a fresh decision after an edit,
          duplicate or restore. The version already live stays visible while its
          revision is pending.
        </p>
      </GuideSection>

      <GuideSection title="Before you publish or withdraw">
        <ul style={listStyle}>
          <li>
            Confirm the publication date, image alt text and article image
            credit.
          </li>
          <li>
            Choose existing authors, practices and offices. Ask the
            administrator for a redirect if a published address needs changing.
          </li>
          <li>
            Confirm client consent before publishing named matters or clients.
          </li>
          <li>
            To withdraw a featured record, remove it from Home and publish Home
            first. Then use Withheld and Publish, or Unpublish, as appropriate.
          </li>
        </ul>
        <p style={{ margin: 0 }}>
          If choosing Withheld first opens a draft, check that draft before
          selecting Withheld again and publishing.
        </p>
      </GuideSection>

      <GuideSection title="When you need help">
        <p style={{ margin: 0 }}>
          Contact the designated website administrator for access, new reference
          records, redirects or recovery after a mistaken edit. Enquiries are
          handled through the firm’s designated inbox once email delivery is
          enabled.
        </p>
      </GuideSection>
    </article>
  );
}
