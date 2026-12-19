import type { Rule, SlugValue } from "sanity";
import { stableInsightSlug } from "@/lib/insights/editor-data";
import { insightTypes } from "@/types/insights";
import { approverOnly } from "./approval";

const requiredText = (rule: Rule) =>
  rule
    .required()
    .custom<string>((value) => Boolean(value?.trim()) || "Enter a value.");
const required = (rule: Rule) => rule.required();
const safeUrl = (rule: Rule) =>
  rule.required().uri({ scheme: ["https", "http"] });

const editorsImage = {
  name: "insightImage",
  title: "Insight image",
  type: "image",
  options: { hotspot: true },
  validation: (rule: Rule) => rule.assetRequired(),
  fields: [
    {
      name: "alt",
      title: "Alt text",
      type: "string",
      description:
        "Describe what the image shows for someone who cannot see it.",
      validation: requiredText,
    },
    {
      name: "credit",
      title: "Image credit",
      type: "string",
      description:
        "Enter the photographer or source to credit beside the image.",
      validation: requiredText,
    },
    { name: "sourceUrl", title: "Source URL", type: "url" },
  ],
};

const researchReference = {
  name: "insightReference",
  title: "Source",
  type: "object",
  fields: [
    {
      name: "id",
      title: "Citation key",
      type: "string",
      validation: requiredText,
    },
    { name: "title", title: "Title", type: "string", validation: requiredText },
    {
      name: "publisher",
      title: "Publisher",
      type: "string",
      validation: requiredText,
    },
    { name: "href", title: "Source link", type: "url", validation: safeUrl },
    { name: "note", title: "Note", type: "text", rows: 2 },
  ],
};

const articleBody = [
  {
    type: "block",
    styles: [
      { title: "Paragraph", value: "normal" },
      { title: "Heading", value: "h2" },
      { title: "Subheading", value: "h3" },
      { title: "Quote", value: "blockquote" },
    ],
    lists: [
      { title: "Bulleted list", value: "bullet" },
      { title: "Numbered list", value: "number" },
    ],
    marks: {
      decorators: [
        { title: "Bold", value: "strong" },
        { title: "Italic", value: "em" },
        { title: "Code", value: "code" },
      ],
      annotations: [
        {
          name: "link",
          title: "Link",
          type: "object",
          fields: [
            { name: "href", title: "URL", type: "url", validation: safeUrl },
          ],
        },
        {
          name: "citation",
          title: "Citation",
          type: "object",
          fields: [
            {
              name: "referenceId",
              title: "Citation key",
              description: "Use the key of a source in this article.",
              type: "string",
              validation: requiredText,
            },
          ],
        },
      ],
    },
  },
  {
    name: "takeaways",
    title: "Key takeaways",
    type: "object",
    fields: [
      {
        name: "title",
        title: "Heading",
        type: "string",
        validation: requiredText,
      },
      {
        name: "items",
        title: "Takeaways",
        type: "array",
        of: [{ type: "string" }],
        validation: (rule: Rule) => rule.required().min(1),
      },
    ],
  },
  {
    name: "comparisonTable",
    title: "Comparison table",
    type: "object",
    fields: [
      {
        name: "caption",
        title: "Caption",
        type: "string",
        validation: requiredText,
      },
      {
        name: "headers",
        title: "Column headings",
        type: "array",
        of: [{ type: "string" }],
        validation: (rule: Rule) => rule.required().min(1),
      },
      {
        name: "rows",
        title: "Rows",
        type: "array",
        of: [
          {
            name: "tableRow",
            type: "object",
            fields: [
              {
                name: "cells",
                title: "Cells",
                type: "array",
                of: [{ type: "string" }],
                validation: (rule: Rule) => rule.required().min(1),
              },
            ],
          },
        ],
        validation: (rule: Rule) => rule.required().min(1),
      },
    ],
  },
  {
    name: "articleImage",
    title: "Body image",
    type: "object",
    fields: [
      {
        name: "image",
        title: "Image",
        type: "insightImage",
        validation: required,
      },
      { name: "caption", title: "Caption", type: "string" },
    ],
  },
];

function validateSlug(rule: Rule) {
  return rule.required().custom<SlugValue>(async (slug, context) => {
    const current = slug?.current ?? "";
    if (!stableInsightSlug(current))
      return "Use lowercase words separated by hyphens.";
    const id = context.document?._id?.replace(/^drafts\./, "");
    if (!id) return true;
    const published = await context
      .getClient({ apiVersion: "2025-02-19" })
      .withConfig({ perspective: "published", useCdn: false })
      .fetch<string | null>("*[_id == $id][0].slug.current", { id });
    return (
      stableInsightSlug(current, published ?? undefined) ||
      "Keep the published slug. Agree a redirect before changing this address."
    );
  });
}

export const insightDocument = {
  name: "insight",
  title: "Insight article",
  type: "document",
  groups: [
    { name: "article", title: "Article", default: true },
    { name: "media", title: "Images and download" },
    { name: "publication", title: "Dates and approval" },
  ],
  initialValue: { type: "article", publicationStatus: "pending" },
  preview: {
    select: { title: "title", subtitle: "publicationStatus", media: "image" },
  },
  fields: [
    {
      name: "title",
      title: "Article title",
      type: "string",
      group: "article",
      description:
        "Used on Home, in the archive and at the top of the article.",
      validation: requiredText,
    },
    {
      name: "slug",
      title: "Article address",
      type: "slug",
      group: "article",
      description:
        "Generate from the title before publishing. Keep the address when the title changes.",
      options: { source: "title", maxLength: 96 },
      validation: validateSlug,
    },
    {
      name: "excerpt",
      title: "Summary",
      type: "text",
      rows: 3,
      group: "article",
      description:
        "Write a short summary that can stand alone on a card. Cards show about 200 characters.",
      validation: (rule: Rule) => [
        requiredText(rule),
        rule
          .max(200)
          .warning("Cards may cut a summary longer than 200 characters."),
      ],
    },
    {
      name: "type",
      title: "Article type",
      type: "string",
      group: "article",
      options: {
        list: insightTypes.map(({ value, label }) => ({ title: label, value })),
      },
      validation: required,
    },
    {
      name: "authors",
      title: "Authors",
      type: "array",
      group: "article",
      description: "Select contributors in byline order.",
      of: [
        {
          type: "reference",
          to: [{ type: "person" }],
          options: { disableNew: true },
        },
      ],
      validation: (rule: Rule) => rule.required().min(1).unique(),
    },
    {
      name: "practices",
      title: "Related practices",
      type: "array",
      group: "article",
      description:
        "The first practice supplies the card label. Firm news can leave this empty.",
      of: [
        {
          type: "reference",
          to: [{ type: "practice" }],
          options: { disableNew: true },
        },
      ],
      validation: (rule: Rule) => rule.unique(),
    },
    {
      name: "keywords",
      title: "Search keywords",
      type: "array",
      group: "article",
      of: [{ type: "string" }],
    },
    {
      name: "body",
      title: "Article text",
      type: "array",
      group: "article",
      description:
        "Use headings for sections and add sources with a citation key.",
      of: articleBody,
      validation: (rule: Rule) => rule.required().min(1),
    },
    {
      name: "references",
      title: "Sources",
      type: "array",
      group: "article",
      of: [{ type: "insightReference" }],
    },
    {
      name: "image",
      title: "Card and article image",
      type: "insightImage",
      group: "media",
      description:
        "Set the focal point for the wide card and the article image.",
    },
    {
      name: "heroImage",
      title: "Article image override",
      type: "insightImage",
      group: "media",
      description:
        "Add this only when the main image cannot crop well in the article.",
    },
    {
      name: "attachment",
      title: "Optional download",
      type: "file",
      group: "media",
      description:
        "Upload a PDF or text file cleared for the same audience as the article.",
      options: { accept: "application/pdf,text/plain" },
      validation: (rule: Rule) => rule.assetRequired(),
      fields: [
        {
          name: "title",
          title: "Download label",
          type: "string",
          description: "Describe what readers will download.",
          validation: requiredText,
        },
      ],
    },
    {
      name: "publishedAt",
      title: "Publication date",
      type: "datetime",
      group: "publication",
      description:
        "This is the date readers see. Future-dated articles stay out of site results.",
      validation: required,
    },
    {
      name: "revisedAt",
      title: "Editorial revision date",
      type: "datetime",
      group: "publication",
      description: "Use this when the article itself has been revised.",
      validation: (rule: Rule) =>
        rule.custom<string>(
          (value, { document }) =>
            !value ||
            !document?.publishedAt ||
            Date.parse(value) >= Date.parse(String(document.publishedAt)) ||
            "The revision must be on or after the publication date.",
        ),
    },
    {
      name: "publicationStatus",
      title: "Firm publication approval",
      type: "string",
      group: "publication",
      description:
        "Only the approver can change this. Choose Approved after the firm gives consent for the article and its media. Any later edit sends it back to Pending.",
      options: {
        list: [
          { title: "Pending", value: "pending" },
          { title: "Approved", value: "approved" },
          { title: "Withheld", value: "withheld" },
        ],
      },
      readOnly: approverOnly,
      validation: required,
    },
    {
      name: "decidedFingerprint",
      title: "Decided version",
      type: "string",
      hidden: true,
      readOnly: true,
    },
    {
      name: "decidedRevision",
      title: "Decision revision",
      type: "string",
      hidden: true,
      readOnly: true,
    },
  ],
};

export const homeInsightsSelection = {
  name: "homeInsightsSelection",
  title: "Home Insights",
  type: "document",
  fields: [
    {
      name: "articles",
      title: "Featured articles",
      type: "array",
      description:
        "Drag to order. The first eligible article is the lead card.",
      of: [{ type: "reference", to: [{ type: "insight" }] }],
      validation: (rule: Rule) => rule.max(4).unique(),
    },
  ],
};

export const insightsSchemaTypes = [
  editorsImage,
  researchReference,
  insightDocument,
  homeInsightsSelection,
];
