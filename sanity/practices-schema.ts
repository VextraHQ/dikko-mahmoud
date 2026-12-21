import type { Rule } from "sanity";
import { practiceCategories } from "@/content/practice-index";
import { practiceDetailFields } from "@/lib/editor/practices";
import {
  approvalFields,
  approvalGroup,
  approvalPreview,
  existingRecord,
  imageField,
  keepPublishedAddress,
  listOrder,
  pendingByDefault,
  permanentKey,
  required,
  requiredText,
  textItems,
  uniqueItems,
} from "./fields";

/** The detail page needs all three opening texts, or none of them. */
const filledTogether = (rule: Rule) =>
  rule.custom<string>((value, { document }) => {
    const isFilled = (text: unknown) =>
      typeof text === "string" && Boolean(text.trim());
    return (
      isFilled(value) ||
      !practiceDetailFields.some((field) => isFilled(document?.[field])) ||
      "Fill in the introduction, “Your needs” heading and “Your needs” text together, or leave all three blank."
    );
  });

export const practiceDocument = {
  name: "practice",
  title: "Practice area",
  type: "document",
  groups: [
    { name: "summary", title: "Name and card", default: true },
    { name: "detail", title: "Practice page" },
    { name: "people", title: "People" },
    approvalGroup,
  ],
  initialValue: pendingByDefault,
  preview: approvalPreview("title", "category"),
  fields: [
    {
      name: "title",
      title: "Practice name",
      type: "string",
      group: "summary",
      description:
        "Shown on Home, the Practice areas page, the practice’s own page, the menus, person cards, Insights labels and the Contact form.",
      validation: requiredText,
    },
    {
      name: "slug",
      title: "Page address",
      type: "slug",
      group: "summary",
      description:
        "Used for the practice page and in ?practice= links. It can't change once published; a new address needs an agreed redirect.",
      options: { source: "title", maxLength: 96 },
      validation: permanentKey(keepPublishedAddress),
    },
    {
      name: "category",
      title: "Category",
      type: "string",
      group: "summary",
      description:
        "Decides which filter on the Practice areas page lists this practice.",
      options: { list: [...practiceCategories], layout: "radio" },
      validation: required,
    },
    {
      name: "summary",
      title: "Summary",
      type: "text",
      rows: 3,
      group: "summary",
      description:
        "One sentence shown on Home and the Practice areas page. It also opens the practice page until the introduction is written. A practice without a summary or category is left off every page, people’s profiles included.",
      validation: requiredText,
    },
    {
      ...listOrder(
        "Places the practice in the menus and lists: 1 comes first. Any left blank follow in alphabetical order.",
      ),
      group: "summary",
    },
    {
      ...imageField(
        "image",
        "Image",
        "Shown on Home when the practice is selected and at the top of the practice page. Leave blank to keep the plain navy panel.",
      ),
      group: "summary",
    },
    {
      name: "introduction",
      title: "Introduction",
      type: "text",
      rows: 3,
      group: "detail",
      description:
        "Opens the practice page and is used in search results. Leave this, the “Your needs” heading and its text blank until the firm supplies the copy; the page then shows the summary and a short note, and none of the fields below.",
      validation: filledTogether,
    },
    {
      name: "needsHeading",
      title: "“Your needs” heading",
      type: "string",
      group: "detail",
      description:
        "The heading of the first section on the practice page, for example “Clarity for the decisions ahead.” Fill it in with the introduction.",
      validation: filledTogether,
    },
    {
      name: "needsDescription",
      title: "“Your needs” text",
      type: "text",
      rows: 4,
      group: "detail",
      description:
        "The paragraph under that heading. Fill it in with the introduction.",
      validation: filledTogether,
    },
    {
      name: "needs",
      title: "When clients come to us",
      type: "array",
      group: "detail",
      description:
        "Short situations shown as numbered cards, for example “You are negotiating a commercial agreement”. Leave empty to show none.",
      of: textItems,
      validation: uniqueItems,
    },
    {
      name: "services",
      title: "Services",
      type: "array",
      group: "detail",
      description:
        "Listed under “How we can help”, and on the Practice areas page. Leave empty to hide the section.",
      of: [
        {
          name: "service",
          title: "Service",
          type: "object",
          preview: { select: { title: "title", subtitle: "description" } },
          fields: [
            {
              name: "title",
              title: "Service name",
              type: "string",
              description: "Use a different name for each service.",
              validation: requiredText,
            },
            {
              name: "description",
              title: "Description",
              type: "text",
              rows: 3,
              description:
                "Shown when a visitor opens the service. Leave blank to show a note that the details are being prepared.",
            },
          ],
        },
      ],
    },
    {
      name: "contactPerson",
      title: "Contact for this practice",
      group: "people",
      description:
        "Shown as “Your contact” beside the practice page. Choose someone the firm has confirmed. Leave blank, or choose a person who isn’t approved yet, and the panel is hidden.",
      ...existingRecord("person"),
    },
    {
      name: "people",
      title: "People shown on this page",
      type: "array",
      group: "people",
      description:
        "Drag to order. Add only people the firm has confirmed for this practice; anyone not approved is left out. Leave empty to hide the section.",
      of: [existingRecord("person")],
      validation: uniqueItems,
    },
    ...approvalFields(
      "Choose Approved only after the firm confirms the name, the copy and the people shown. Until then the practice stays off the site, including menus, filters and person cards.",
    ),
  ],
};
