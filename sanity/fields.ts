import type { Rule, SlugValue } from "sanity";
import { isEditorSlug, isPermanentKey } from "@/lib/editor/records";
import { approverOnly } from "./approval";

export const required = (rule: Rule) => rule.required();

export const requiredText = (rule: Rule) =>
  rule
    .required()
    .custom<string>((value) => Boolean(value?.trim()) || "Enter a value.");

/** Checks the format, then that a draft keeps the published value. */
export const permanentKey = (changedMessage: string) => (rule: Rule) =>
  rule.required().custom<SlugValue>(async (slug, context) => {
    const current = slug?.current;
    if (!isEditorSlug(current))
      return "Use lowercase words separated by hyphens.";
    const id = context.document?._id?.replace(/^drafts\./, "");
    if (!id) return true;
    const published = await context
      .getClient({ apiVersion: "2025-02-19" })
      .withConfig({ perspective: "published", useCdn: false })
      .fetch<string | null>("*[_id == $id][0].slug.current", { id });
    return isPermanentKey(current, published ?? undefined) || changedMessage;
  });

export const keepPublishedAddress =
  "Keep the published address. Agree a redirect before changing it.";

/** A picker for one existing record; editors can't create one from it. */
export const existingRecord = (type: string) => ({
  type: "reference",
  to: [{ type }],
  options: { disableNew: true },
});

export const uniqueItems = (rule: Rule) => rule.unique();

/** A list of short lines, each of them filled in. */
export const textItems = [{ type: "string", validation: requiredText }];

export const paragraphItems = [
  { type: "text", rows: 5, validation: requiredText },
];

/** Required text: a paragraph, or a single line. */
export const text = (
  name: string,
  title: string,
  description: string,
  rows = 3,
) => ({
  name,
  title,
  type: "text",
  rows,
  description,
  validation: requiredText,
});

export const line = (name: string, title: string, description: string) => ({
  name,
  title,
  type: "string",
  description,
  validation: requiredText,
});

/** A page section as one block of fields in its own tab. */
export const section = (
  name: string,
  title: string,
  description: string,
  fields: object[],
) => ({
  name,
  title,
  type: "object",
  group: name,
  description,
  fields,
  validation: required,
});

export const listOrder = (description: string) => ({
  name: "order",
  title: "List order",
  type: "number",
  description,
  validation: (rule: Rule) => rule.integer().positive(),
});

/** An optional image that can't be published without alt text. */
export const imageField = (
  name: string,
  title: string,
  description: string,
) => ({
  name,
  title,
  type: "image",
  description,
  options: { hotspot: true },
  validation: (rule: Rule) => rule.assetRequired(),
  fields: [
    {
      name: "alt",
      title: "Alt text",
      type: "string",
      description:
        "Read aloud to people who can't see the image. Say what it shows, for example “Portrait of the partner in the Abuja office”. The image can't be published without it.",
      validation: requiredText,
    },
    {
      name: "credit",
      title: "Photographer or source",
      type: "string",
      description:
        "Kept for the firm's records and not shown on the page. Leave blank if there is nobody to credit.",
    },
  ],
});

const publicationStatuses = [
  { title: "Pending", value: "pending" },
  { title: "Approved", value: "approved" },
  { title: "Withheld", value: "withheld" },
];

export const approvalGroup = { name: "approval", title: "Firm approval" };

/** The firm's decision and the hidden evidence of what was decided on. */
export const approvalFields = (description: string) => [
  {
    name: "publicationStatus",
    title: "Firm publication approval",
    type: "string",
    group: approvalGroup.name,
    description: `Only the approver can change this. ${description} Any later edit sends it back to Pending.`,
    options: { list: publicationStatuses, layout: "radio" },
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
];

export const pendingByDefault = { publicationStatus: "pending" };

type PreviewValues = { title?: string; subtitle?: string; status?: string };

/** A list row showing the record's name, one detail and its approval. */
export const approvalPreview = (title: string, subtitle?: string) => ({
  select: {
    title,
    ...(subtitle && { subtitle }),
    status: "publicationStatus",
  },
  prepare: ({ title, subtitle, status }: PreviewValues) => ({
    title,
    subtitle: [
      subtitle,
      publicationStatuses.find((item) => item.value === status)?.title,
    ]
      .filter(Boolean)
      .join(" · "),
  }),
});
