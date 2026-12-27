import { Briefcase, Building2, Files } from "lucide-react";
import type { Rule } from "sanity";
import { maxAddressLength } from "@/lib/editor/records";
import {
  clientConsent,
  clientPreview,
  existingRecord,
  keepPublishedAddress,
  line,
  listOrder,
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
  icon: Briefcase,
  title: "Selected matter",
  type: "document",
  preview: clientPreview("organisation", "card.category"),
  groups: [
    { name: "matter", title: "Matter", default: true },
    { name: "card", title: "Home card" },
    { name: "page", title: "Matter page" },
  ],
  fields: [
    clientConsent("matter"),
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
      options: { source: "organisation", maxLength: maxAddressLength },
      validation: permanentKey(keepPublishedAddress),
    },
    {
      ...listOrder(
        "Places the matter on Home and the Selected matters page: 1 comes first. Any left blank follow in alphabetical order. Home shows the first six.",
      ),
      group: "matter",
    },
    {
      name: "practices",
      title: "Related practices",
      type: "array",
      group: "matter",
      description:
        "Links at the side of the matter’s page, in the site’s usual practice order. A practice that isn't published is left out. Leave empty to show none.",
      of: [existingRecord("practice")],
      validation: uniqueItems,
    },
    section(
      "card",
      "Home card",
      "The card on Home, under “Selected matters”.",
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
  ],
};

const practiceExample = {
  name: "practiceExample",
  icon: Files,
  title: "Practice page example",
  type: "document",
  preview: clientPreview("organisation", "category"),
  fields: [
    clientConsent(),
    {
      name: "practice",
      title: "Practice",
      description:
        "The practice page this example belongs to. It shows once that practice is published and its page text is filled in.",
      ...existingRecord("practice"),
      validation: required,
    },
    {
      ...line(
        "organisation",
        "Organisation",
        "The heading of the card: the client’s name as they agreed to have it shown.",
      ),
    },
    {
      ...line(
        "category",
        "Category",
        "The small label on the card, for example “Contract negotiations”.",
      ),
    },
    {
      ...text("matter", "The matter", "One sentence on what it was about."),
    },
    {
      ...text("role", "Our role", "One sentence on what the firm did."),
    },
    {
      name: "services",
      title: "Relevant services",
      type: "array",
      description: "Short bullet points, one per item. Add at least one.",
      of: textItems,
      validation: (rule: Rule) => rule.required().min(1).unique(),
    },
    {
      ...listOrder(
        "Places the card on the practice page: 1 comes first. Any left blank follow in alphabetical order.",
      ),
    },
  ],
};

const client = {
  name: "client",
  icon: Building2,
  title: "Selected client",
  type: "document",
  preview: clientPreview("name"),
  fields: [
    clientConsent(),
    {
      ...line(
        "name",
        "Client name",
        "Shown on Home under “Selected clients”, and read aloud in place of the logo.",
      ),
    },
    {
      name: "logo",
      title: "Logo",
      type: "image",
      description:
        "Use the file the client supplied, on a transparent or white background. Leave blank to show the name as text.",
      validation: (rule: Rule) => rule.assetRequired(),
    },
    {
      ...listOrder(
        "Places the client in the row: 1 comes first. Any left blank follow in alphabetical order.",
      ),
    },
  ],
};

export const mattersSchemaTypes = [matter, practiceExample, client];
