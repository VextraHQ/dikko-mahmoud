import type { Rule, SlugValue } from "sanity";
import {
  isEditorSlug,
  isPermanentKey,
  maxAddressLength,
} from "@/lib/editor/records";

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
      return `Use lowercase words separated by hyphens, up to ${maxAddressLength} characters.`;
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

/** A large heading, one item per line. */
export const headingLines = {
  name: "heading",
  title: "Heading",
  type: "array",
  description:
    "Each item is one line of the large heading. The design fits two short lines.",
  of: textItems,
  validation: (rule: Rule) => rule.required().min(1).max(2),
};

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

type PreviewValues = { title?: string; subtitle?: string; agreed?: boolean };

/** Publish stays off, and the website hides the record, until this is ticked. */
export const clientConsent = (group?: string) => ({
  name: "clientConsent",
  title: "The client has agreed to be named on the website",
  type: "boolean",
  ...(group && { group }),
  description:
    "Publish stays off until you tick this. Tick it only once the client has agreed to the wording and logo on this record. To take a published record off the website, use Unpublish; unticking this box doesn't remove it.",
  options: { layout: "checkbox" },
  initialValue: false,
  validation: (rule: Rule) =>
    rule.custom<boolean>(
      (value) =>
        value === true ||
        "Confirm the client has agreed to be named before publishing.",
    ),
});

/** A list row that says when the client's agreement is still missing. */
export const clientPreview = (title: string, subtitle?: string) => ({
  select: { title, ...(subtitle && { subtitle }), agreed: "clientConsent" },
  prepare: ({ title, subtitle, agreed }: PreviewValues) => ({
    title,
    subtitle: [!agreed && "Client agreement needed", subtitle]
      .filter(Boolean)
      .join(" · "),
  }),
});
