import type { CSSProperties, ReactNode } from "react";
import { dataset } from "../env";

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
  listStyle: "decimal",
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

/** A term and what it means, one per line. */
function GuideTerms({ items }: { items: readonly [string, string][] }) {
  return (
    <dl style={{ display: "grid", gap: "0.875rem", margin: 0 }}>
      {items.map(([term, meaning]) => (
        <div key={term}>
          <dt style={{ fontWeight: 600 }}>{term}</dt>
          <dd style={{ margin: 0 }}>{meaning}</dd>
        </div>
      ))}
    </dl>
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
          Edit, preview, then publish. Your changes save by themselves as a
          draft, and visitors see nothing until you press Publish.
        </p>
        {dataset === "review" && (
          <p style={{ margin: "0.625rem 0 0" }}>
            This is the review workspace. Visitors to the live website never see
            it.
          </p>
        )}
      </header>

      <GuideSection title="Make a change">
        <ol style={listStyle}>
          <li>
            Open a record from the menu, or add one with the + button at the top
            of its list.
          </li>
          <li>
            Edit it. The note under each field says where the text appears.
          </li>
          <li>
            Open <strong>Website preview</strong> at the top to see the draft on
            the page.
          </li>
          <li>
            Press <strong>Publish</strong>. The website updates within about a
            minute.
          </li>
        </ol>
        <p style={{ margin: 0 }}>
          Changed your mind? Open the menu beside Publish and choose Discard
          changes. The published version stays as it was.
        </p>
      </GuideSection>

      <GuideSection title="If Publish is off">
        <p style={{ margin: "0 0 0.875rem" }}>
          Look for the red marks. Each one is something to finish first.
        </p>
        <GuideTerms
          items={[
            ["An empty box in red", "It needs filling in."],
            [
              "A red row in a list",
              "That person, practice or office isn’t published yet. Publish it first, then come back. The red clears by itself.",
            ],
            [
              "Many things to publish",
              "Go in this order: offices, people, practice areas, matters, The Firm, Site settings, then Home.",
            ],
          ]}
        />
      </GuideSection>

      <GuideSection title="What the dots mean">
        <GuideTerms
          items={[
            ["Green", "Published. It is on the website."],
            ["Orange", "A draft. Visitors can’t see it yet."],
            [
              "Both",
              "Published, with newer changes that aren’t on the website yet.",
            ],
          ]}
        />
      </GuideSection>

      <GuideSection title="Matters and clients">
        <p style={{ margin: 0 }}>
          Tick <strong>The client has agreed to be named on the website</strong>{" "}
          only once they have. Publish stays off until then. A duplicate starts
          unticked, so each record needs its own agreement.
        </p>
      </GuideSection>

      <GuideSection title="Take something off the website">
        <ol style={listStyle}>
          <li>
            Open the record, click <strong>Published</strong> at the top, then
            press <strong>Unpublish</strong> at the bottom. The page then looks
            empty, but nothing is lost: click <strong>Draft</strong> to see it.
          </li>
          <li>
            If Sanity lists other records that use it, press Cancel and open
            each one. Remove the link there, or choose someone or something
            else, and publish.
          </li>
          <li>Come back and press Unpublish again.</li>
        </ol>
        <p style={{ margin: 0 }}>
          For example, before unpublishing a person, take them off Home and
          choose another author for their articles.
        </p>
      </GuideSection>

      <GuideSection title="Where to find things">
        <GuideTerms
          items={[
            [
              "Home",
              "The large slides at the top, and which practice areas, people and articles show below. Edit those in their own records.",
            ],
            [
              "Matters and clients",
              "Matters on Home and the Selected matters page, examples on practice pages, and the client row on Home.",
            ],
            [
              "Firm information",
              "The Firm, including the figures also shown on Home, SME retainer, FAQs and the legal pages.",
            ],
            [
              "Offices",
              "Each office’s address, phone number and map position.",
            ],
            [
              "Site settings",
              "The general email, opening hours, which offices are shown, footer text and social links.",
            ],
          ]}
        />
      </GuideSection>

      <GuideSection title="What you can’t change here">
        <p style={{ margin: 0 }}>
          Section headings on Home, the wording around the Contact form and the
          menus are part of the design. Ask your website administrator to change
          them.
        </p>
      </GuideSection>

      <GuideSection title="Ask for help">
        <p style={{ margin: 0 }}>
          Page addresses can’t change once published. Ask your website
          administrator if one needs to, or if you need access for someone or a
          mistake undone.
        </p>
      </GuideSection>
    </article>
  );
}
