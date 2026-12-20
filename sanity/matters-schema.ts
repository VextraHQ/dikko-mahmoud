import type { Rule } from "sanity";
import {
  approvalFields,
  approvalGroup,
  approvalPreview,
  existingRecord,
  keepPublishedAddress,
  line,
  listOrder,
  pendingByDefault,
  permanentKey,
  required,
  section,
  text,
  textItems,
  uniqueItems,
} from "./fields";

const claimFields = [
  {
    name: "value",
    title: "Amount",
    type: "string",
    description: "For example $10m. Shown large in the side panel.",
  },
  {
    name: "label",
    title: "What the amount is",
    type: "string",
    description: "For example “Arbitration claim value”.",
  },
  {
    name: "qualification",
    title: "Note under the amount",
    type: "string",
    description:
      "Says what the amount is not, for example “Claim value, not an award or recovery.”",
  },
];

const allOrNone = (rule: Rule) =>
  rule.custom<Record<string, unknown>>((value) => {
    const filled = claimFields.filter(({ name }) =>
      String(value?.[name] ?? "").trim(),
    );
    return (
      filled.length === 0 ||
      filled.length === claimFields.length ||
      "Fill in all three, or leave all three blank."
    );
  });

const matter = {
  name: "matter",
  title: "Selected matter",
  type: "document",
  initialValue: pendingByDefault,
  preview: approvalPreview("organisation", "card.category"),
  groups: [
    { name: "matter", title: "Matter", default: true },
    { name: "card", title: "Home card" },
    { name: "page", title: "Matter page" },
    approvalGroup,
  ],
  fields: [
    {
      ...line(
        "organisation",
        "Organisation",
        "The client’s name as they agreed to have it shown. It is the heading of the matter’s page and appears on its cards.",
      ),
      group: "matter",
    },
    {
      name: "slug",
      title: "Page address",
      type: "slug",
      group: "matter",
      description:
        "The end of the page’s address, after /experience/. It can't change once published; a new address needs an agreed redirect.",
      options: { source: "organisation", maxLength: 96 },
      validation: permanentKey(keepPublishedAddress),
    },
    {
      ...listOrder(
        "Places the matter on Home and the Selected matters page: 1 comes first. Any left blank follow in alphabetical order.",
      ),
      group: "matter",
    },
    {
      name: "practices",
      title: "Related practices",
      type: "array",
      group: "matter",
      description:
        "Links at the side of the matter’s page, in the site’s usual practice order. A practice that isn't approved is left out. Leave empty to show none.",
      of: [existingRecord("practice")],
      validation: uniqueItems,
    },
    section(
      "card",
      "Home card",
      "The card on Home. Home shows approved matters only, even in the preview.",
      [
        line("category", "Category", "The small label at the top of the card."),
        line(
          "headline",
          "Headline",
          "The large text: a key figure or a short theme. If it is an amount, say what it is in the topic and the note below.",
        ),
        line("topic", "Topic", "One line under the headline."),
        text(
          "summary",
          "Summary",
          "One sentence on the firm’s role, under the organisation’s name.",
        ),
        line(
          "qualifier",
          "Note",
          "The small print at the foot of the card, for example “Claim value · not an award or recovery”.",
        ),
      ],
    ),
    section(
      "page",
      "Matter page",
      "The matter’s own page. Its category, summary and role also appear on the Selected matters page.",
      [
        line(
          "category",
          "Category",
          "Shown on the Selected matters card and in the trail above the page heading.",
        ),
        text(
          "summary",
          "Summary",
          "One or two sentences under the organisation’s name.",
        ),
        line(
          "involvement",
          "Our role",
          "A few words, for example “Legal advisers”. Shown in the side panel.",
        ),
        {
          name: "instructions",
          title: "Instructions",
          type: "array",
          description:
            "Each separate piece of work, numbered in this order. Don't merge two instructions or describe one as a win.",
          of: [
            {
              name: "instruction",
              title: "Instruction",
              type: "object",
              preview: { select: { title: "title", subtitle: "role" } },
              fields: [
                line(
                  "title",
                  "Title",
                  "Use a different title for each instruction.",
                ),
                text(
                  "description",
                  "Description",
                  "What the firm did, as the firm and the client confirmed it.",
                  4,
                ),
                line(
                  "role",
                  "Role",
                  "Who acted and how, for example “Firm · legal advisory and document review”.",
                ),
              ],
            },
          ],
          validation: (rule: Rule) => rule.required().min(1),
        },
        {
          name: "claim",
          title: "Claim value",
          type: "object",
          description:
            "Only for a confirmed claim amount. Never enter the firm’s fees. Fill in all three, or leave all three blank to hide it.",
          fields: claimFields,
          validation: allOrNone,
        },
      ],
    ),
    ...approvalFields(
      "Choose Approved only when the client has agreed to be named and the firm confirms this exact wording. Until then the matter has no public page, card or link.",
    ),
  ],
};

const practiceExample = {
  name: "practiceExample",
  title: "Practice page example",
  type: "document",
  initialValue: pendingByDefault,
  preview: approvalPreview("organisation", "category"),
  groups: [{ name: "example", title: "Example", default: true }, approvalGroup],
  fields: [
    {
      name: "practice",
      title: "Practice",
      group: "example",
      description:
        "The practice page this example belongs to. It shows once that practice is approved and its page text is filled in.",
      ...existingRecord("practice"),
      validation: required,
    },
    {
      ...line(
        "organisation",
        "Organisation",
        "The heading of the card: the client’s name as they agreed to have it shown.",
      ),
      group: "example",
    },
    {
      ...line(
        "category",
        "Category",
        "The small label on the card, for example “Contract negotiations”.",
      ),
      group: "example",
    },
    {
      ...text("matter", "The matter", "One sentence on what it was about."),
      group: "example",
    },
    {
      ...text("role", "Our role", "One sentence on what the firm did."),
      group: "example",
    },
    {
      name: "services",
      title: "Relevant services",
      type: "array",
      group: "example",
      description: "Short bullet points, one per item. Add at least one.",
      of: textItems,
      validation: (rule: Rule) => rule.required().min(1).unique(),
    },
    {
      ...listOrder(
        "Places the card on the practice page: 1 comes first. Any left blank follow in alphabetical order.",
      ),
      group: "example",
    },
    ...approvalFields(
      "Choose Approved only when the client has agreed to be named here. Approving the practice doesn't approve its examples. With none approved, the section is hidden.",
    ),
  ],
};

const client = {
  name: "client",
  title: "Selected client",
  type: "document",
  initialValue: pendingByDefault,
  preview: approvalPreview("name"),
  groups: [{ name: "client", title: "Client", default: true }, approvalGroup],
  fields: [
    {
      ...line(
        "name",
        "Client name",
        "Shown on Home under “Selected clients”, and read aloud in place of the logo.",
      ),
      group: "client",
    },
    {
      name: "logo",
      title: "Logo",
      type: "image",
      group: "client",
      description:
        "Use the file the client supplied, on a transparent or white background. Leave blank to show the name as text.",
      validation: (rule: Rule) => rule.assetRequired(),
    },
    {
      ...listOrder(
        "Places the client in the row: 1 comes first. Any left blank follow in alphabetical order.",
      ),
      group: "client",
    },
    ...approvalFields(
      "Choose Approved only when the client has agreed to their name and logo being shown. With none approved, Home hides the section.",
    ),
  ],
};

export const mattersSchemaTypes = [matter, practiceExample, client];
