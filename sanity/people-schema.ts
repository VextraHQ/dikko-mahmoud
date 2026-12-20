import type { Rule } from "sanity";
import { seniorityGroups } from "@/content/people";
import {
  isValidProfileLink,
  profileLinkPlatforms,
} from "@/lib/people/profile-links";
import {
  approvalFields,
  approvalGroup,
  approvalPreview,
  existingRecord,
  imageField,
  keepPublishedAddress,
  listOrder,
  paragraphItems,
  pendingByDefault,
  permanentKey,
  required,
  requiredText,
  textItems,
  uniqueItems,
} from "./fields";

const officeDocument = {
  name: "office",
  title: "Office",
  type: "document",
  initialValue: pendingByDefault,
  preview: approvalPreview("title"),
  groups: [{ name: "office", title: "Office", default: true }, approvalGroup],
  fields: [
    {
      name: "title",
      title: "Office name",
      type: "string",
      group: "office",
      description:
        "Shown in the People directory’s Office filter. Use the city as it appears in the footer, for example Abuja. Addresses and phone numbers stay in the site’s contact details for now.",
      validation: requiredText,
    },
    {
      name: "slug",
      title: "Link key",
      type: "slug",
      group: "office",
      description:
        "Used in shared directory links such as /people?office=abuja. Generate it from the name; it can't change once published.",
      options: { source: "title", maxLength: 40 },
      validation: permanentKey(
        "Keep the published link key. Shared ?office= links use it.",
      ),
    },
    ...approvalFields(
      "Choose Approved only after the firm confirms this office’s details. Until then the office stays out of the Office filter, even for people assigned to it.",
    ),
  ],
};

const profileLink = {
  name: "profileLink",
  title: "Contact link",
  type: "object",
  preview: { select: { title: "platform", subtitle: "value" } },
  fields: [
    {
      name: "platform",
      title: "Type",
      type: "string",
      description: "Decides the icon and how the link opens.",
      options: { list: [...profileLinkPlatforms], layout: "radio" },
      validation: required,
    },
    {
      name: "value",
      title: "Address or number",
      type: "string",
      description:
        "A full web address starting with https:// for LinkedIn or a website, an email address, or a phone number with its country code.",
      validation: (rule: Rule) =>
        rule.required().custom<string>((value, { parent }) => {
          const { platform } = (parent ?? {}) as { platform?: string };
          return (
            !value ||
            !platform ||
            isValidProfileLink({ platform, value }) ||
            "This doesn't match the type above. Check the address or number."
          );
        }),
    },
    {
      name: "label",
      title: "Screen reader label",
      type: "string",
      description:
        "Read aloud in place of the usual wording, such as “Email Bello at…”. Leave blank to use the usual wording.",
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
    { name: "profile", title: "Profile page" },
    { name: "contact", title: "Contact links" },
    approvalGroup,
  ],
  initialValue: pendingByDefault,
  preview: approvalPreview("name", "role"),
  fields: [
    {
      name: "name",
      title: "Name as shown",
      type: "string",
      group: "card",
      description:
        "Shown on the directory card and article bylines. Include only postnominals the firm has confirmed, for example SAN.",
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
      validation: permanentKey(keepPublishedAddress),
    },
    {
      name: "role",
      title: "Position title",
      type: "string",
      group: "card",
      description:
        "Shown under the name on cards and above it on the profile page, and searched in the directory. For example Senior Partner.",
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
      ...listOrder(
        "Places the person within their directory group: 1 comes first. Anyone left blank follows in alphabetical order.",
      ),
      group: "card",
    },
    {
      ...imageField(
        "portrait",
        "Portrait",
        "Shown on the directory card and the profile page. Use a photograph the firm has approved and set the focal point on the face, because cards crop it square. Leave blank to show the initials instead.",
      ),
      group: "card",
    },
    {
      name: "initials",
      title: "Initials",
      type: "string",
      group: "card",
      description:
        "Shown in place of a portrait until an approved photograph is added.",
      validation: (rule: Rule) => requiredText(rule).max(4),
    },
    {
      name: "practices",
      title: "Practice areas",
      type: "array",
      group: "assignments",
      description:
        "Choose only practices the firm has confirmed for this person. The first one appears on the card. Leave empty if none are confirmed; the person stays in the directory.",
      of: [existingRecord("practice")],
      validation: uniqueItems,
    },
    {
      name: "offices",
      title: "Offices",
      type: "array",
      group: "assignments",
      description:
        "Choose an office only after the assignment is confirmed. A blank office keeps the person in the directory. The Office filter appears once an approved person has an approved office.",
      of: [existingRecord("office")],
      validation: uniqueItems,
    },
    {
      name: "fullName",
      title: "Full name",
      type: "string",
      group: "profile",
      description:
        "The heading of the profile page, without postnominals. Leave blank to use the name as shown on the card.",
    },
    {
      name: "shortName",
      title: "Short name",
      type: "string",
      group: "profile",
      description:
        "Used in buttons such as “Enquire about Bello”. Leave blank to use the full name.",
    },
    {
      name: "postnominals",
      title: "Postnominals",
      type: "array",
      group: "profile",
      description:
        "Shown in small capitals under the profile heading, in this order. Add one per line, and only grades the firm has confirmed. Leave empty to show none.",
      of: textItems,
      validation: uniqueItems,
    },
    {
      name: "summary",
      title: "Summary",
      type: "text",
      rows: 2,
      group: "profile",
      description:
        "One sentence under the profile heading, also used in search results and shared links. Leave blank to show none; search results then use the first biography paragraph.",
    },
    {
      name: "biography",
      title: "Biography",
      type: "array",
      group: "profile",
      description:
        "The main text of the profile page, one paragraph per item. State only what the firm has confirmed. Leave empty and the person stays in the directory without a profile page.",
      of: paragraphItems,
    },
    {
      name: "milestones",
      title: "Career milestones",
      type: "array",
      group: "profile",
      description:
        "A short timeline beside the profile heading. The Firm’s journey section reuses a milestone when the years match. Leave empty to show the areas of focus there instead.",
      of: [
        {
          name: "milestone",
          title: "Milestone",
          type: "object",
          preview: { select: { title: "year", subtitle: "description" } },
          fields: [
            {
              name: "year",
              title: "Year",
              type: "string",
              description: "Four digits, for example 2016.",
              validation: (rule: Rule) =>
                rule
                  .required()
                  .regex(/^\d{4}$/)
                  .error("Enter a four-digit year."),
            },
            {
              name: "description",
              title: "What happened",
              type: "string",
              description: "One short line, without a full stop.",
              validation: requiredText,
            },
          ],
        },
      ],
    },
    {
      name: "focus",
      title: "Areas of focus",
      type: "array",
      group: "profile",
      description:
        "Short phrases listed on the profile page, one per item. Leave empty to hide the list.",
      of: textItems,
      validation: uniqueItems,
    },
    {
      name: "qualifications",
      title: "Qualifications and memberships",
      type: "array",
      group: "profile",
      description:
        "Listed on the profile page, one per item, for example “Member · Nigerian Bar Association”. Leave empty to hide the section.",
      of: textItems,
      validation: uniqueItems,
    },
    {
      name: "introduction",
      title: "Leadership introduction",
      type: "text",
      rows: 3,
      group: "profile",
      description:
        "Shown only when this person is the leadership feature at the top of the People page. Leave blank for everyone else; a leader without one appears as an ordinary card.",
    },
    {
      name: "links",
      title: "Contact links",
      type: "array",
      group: "contact",
      description:
        "Professional links this person has agreed to make public, shown beside the enquiry button on the profile page. Leave empty and visitors are offered the firm’s enquiry form. Firm-wide social accounts belong in Site settings.",
      of: [profileLink],
    },
    ...approvalFields(
      "Choose Approved only after the firm confirms this person’s details, portrait and contact links. Withheld keeps them out of the directory, its filters and their profile page.",
    ),
  ],
};

export const peopleSchemaTypes = [officeDocument, personDocument];
