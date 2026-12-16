import { seniorityGroups } from "@/content/people";
import { isEditorSlug, isPermanentKey } from "@/lib/people/editor-data";

// Plain People, Office and Practice definitions, checked locally before Studio
// is configured. Only the fields the People directory reads are modelled.
type ValidationContext = {
  document?: { _id?: string };
  getClient(options: { apiVersion: string }): {
    withConfig(options: { perspective: "published"; useCdn: false }): {
      fetch<T>(query: string, params: { id: string }): Promise<T>;
    };
  };
};

type Rule<Value = unknown> = {
  required(): Rule<Value>;
  max(limit: number): Rule<Value>;
  unique(): Rule<Value>;
  custom(
    validate: (
      value: Value | undefined,
      context: ValidationContext,
    ) => true | string | Promise<true | string>,
  ): Rule<Value>;
};

const requiredText = (rule: Rule<string>) =>
  rule.required().custom((value) => Boolean(value?.trim()) || "Enter a value.");
const required = (rule: Rule) => rule.required();
/** Checks the format, then that a draft keeps the published value. */
const permanentKey =
  (changedMessage: string) => (rule: Rule<{ current?: string }>) =>
    rule.required().custom(async (slug, context) => {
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

const publicationStatuses = [
  { title: "Pending", value: "pending" },
  { title: "Approved", value: "approved" },
  { title: "Withheld", value: "withheld" },
];

const officeDocument = {
  name: "office",
  title: "Office",
  type: "document",
  preview: { select: { title: "title", subtitle: "slug.current" } },
  fields: [
    {
      name: "title",
      title: "Office name",
      type: "string",
      description:
        "Shown in the People directory’s Office filter. Use the city as it appears in the footer, for example Abuja. Addresses and phone numbers stay in the site’s contact details for now.",
      validation: requiredText,
    },
    {
      name: "slug",
      title: "Link key",
      type: "slug",
      description:
        "Used in shared directory links such as /people?office=abuja. Generate it from the name; it can't change once published.",
      options: { source: "title", maxLength: 40 },
      validation: permanentKey(
        "Keep the published link key. Shared ?office= links use it.",
      ),
    },
  ],
};

const practiceDocument = {
  name: "practice",
  title: "Practice area",
  type: "document",
  preview: { select: { title: "title" } },
  fields: [
    {
      name: "title",
      title: "Practice name",
      type: "string",
      description:
        "Shown in the People directory’s Practice filter, on person cards and on Insights labels.",
      validation: requiredText,
    },
    {
      name: "slug",
      title: "Page address",
      type: "slug",
      description:
        "Used for the practice page and in ?practice= links. It can't change once published; a new address needs an agreed redirect.",
      options: { source: "title", maxLength: 96 },
      validation: permanentKey(
        "Keep the published address. Agree a redirect before changing it.",
      ),
    },
  ],
};

export const personDocument = {
  name: "person",
  title: "Person",
  type: "document",
  groups: [
    { name: "card", title: "Directory card", default: true },
    { name: "assignments", title: "Practices and offices" },
    { name: "approval", title: "Firm approval" },
  ],
  initialValue: { publicationStatus: "pending" },
  preview: {
    select: { title: "name", subtitle: "role", status: "publicationStatus" },
    prepare: ({
      title,
      subtitle,
      status,
    }: {
      title?: string;
      subtitle?: string;
      status?: string;
    }) => ({
      title,
      subtitle: [
        subtitle,
        publicationStatuses.find((item) => item.value === status)?.title,
      ]
        .filter(Boolean)
        .join(" · "),
    }),
  },
  fields: [
    {
      name: "name",
      title: "Name as shown",
      type: "string",
      group: "card",
      description:
        "Shown on the directory card, the profile heading and article bylines. Include only postnominals the firm has confirmed, for example SAN.",
      validation: requiredText,
    },
    {
      name: "slug",
      title: "Profile address",
      type: "slug",
      group: "card",
      description:
        "Generate from the name before publishing. It can't change once published; a new address needs an agreed redirect.",
      options: { source: "name", maxLength: 96 },
      validation: permanentKey(
        "Keep the published address. Agree a redirect before changing it.",
      ),
    },
    {
      name: "role",
      title: "Position title",
      type: "string",
      group: "card",
      description:
        "Shown under the name on cards and searched in the directory, for example Senior Partner.",
      validation: requiredText,
    },
    {
      name: "seniority",
      title: "Directory group",
      type: "string",
      group: "card",
      description:
        "Decides the heading the person is listed under and their Role filter.",
      options: {
        list: seniorityGroups.map(({ id, label }) => ({
          title: label,
          value: id,
        })),
        layout: "radio",
      },
      validation: required,
    },
    {
      name: "initials",
      title: "Initials",
      type: "string",
      group: "card",
      description:
        "Shown in place of a portrait until an approved photograph is added.",
      validation: (rule: Rule<string>) => requiredText(rule).max(4),
    },
    {
      name: "practices",
      title: "Practice areas",
      type: "array",
      group: "assignments",
      description:
        "Choose only practices the firm has confirmed for this person. The first one appears on the card. Leave empty if none are confirmed; the person stays in the directory.",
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
      name: "offices",
      title: "Offices",
      type: "array",
      group: "assignments",
      description:
        "Choose an office only after the assignment is confirmed. A blank office keeps the person in the directory. The Office filter appears once an approved person has an office.",
      of: [
        {
          type: "reference",
          to: [{ type: "office" }],
          options: { disableNew: true },
        },
      ],
      validation: (rule: Rule) => rule.unique(),
    },
    {
      name: "publicationStatus",
      title: "Firm publication approval",
      type: "string",
      group: "approval",
      description:
        "Choose Approved only after the firm confirms this person’s details. Publishing in the Studio does not show a pending or withheld person on the public site. Withheld keeps them out of the directory and its filters.",
      options: { list: publicationStatuses, layout: "radio" },
      validation: required,
    },
  ],
};

export const peopleSchemaTypes = [
  officeDocument,
  practiceDocument,
  personDocument,
];
