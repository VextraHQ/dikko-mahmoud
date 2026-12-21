import type { Rule } from "sanity";
import { footer } from "@/content/footer";
import { homePeopleLimit } from "@/lib/editor/settings";
import {
  approvalFields,
  approvalGroup,
  approvalPreview,
  existingRecord,
  pendingByDefault,
  permanentKey,
  requiredText,
  uniqueItems,
} from "./fields";

const coordinate = (name: string, title: string, limit: number) => ({
  name,
  title,
  type: "number",
  description: `In decimal degrees, between -${limit} and ${limit}.`,
  validation: (rule: Rule) => rule.required().min(-limit).max(limit),
});

const officeDocument = {
  name: "office",
  title: "Office",
  type: "document",
  initialValue: pendingByDefault,
  preview: approvalPreview("title", "note"),
  groups: [
    { name: "office", title: "Office", default: true },
    { name: "contact", title: "Address and phone" },
    approvalGroup,
  ],
  fields: [
    {
      name: "title",
      title: "Office name",
      type: "string",
      group: "office",
      description:
        "The city, for example Abuja. Shown in the footer, on Contact and The Firm, and in the People directory’s Office filter.",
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
    {
      name: "note",
      title: "Office note",
      type: "string",
      group: "office",
      description:
        "A short label beside the name, for example “Liaison office”. Leave blank for a full office.",
    },
    {
      name: "address",
      title: "Address",
      type: "text",
      rows: 2,
      group: "contact",
      description:
        "Street address without the city, as visitors should read it. Also used for Directions and the Contact page map. Leave it blank and the office is left off every page, including the footer, Contact and people’s office details.",
      validation: requiredText,
    },
    {
      name: "phone",
      title: "Phone number",
      type: "string",
      group: "contact",
      description:
        "Start with +234 and leave out the first 0. Visitors can tap it to call. Leave blank to show the general email instead on The Firm, and no number in the footer.",
      validation: (rule: Rule) =>
        rule
          .regex(/^\+[\d\s]{7,}$/)
          .error("Start with + and the country code, using only digits."),
    },
    {
      name: "pin",
      title: "Map position",
      type: "object",
      group: "contact",
      description:
        "The exact spot for Directions and the map, confirmed with the firm. Never guess it. Leave blank to search for the address instead.",
      fields: [
        coordinate("latitude", "Latitude", 90),
        coordinate("longitude", "Longitude", 180),
      ],
    },
    ...approvalFields(
      "Choose Approved only after the firm confirms this office’s details. Until then it stays out of the footer, the Contact page and the Office filter, even for people assigned to it.",
    ),
  ],
};

const siteSettings = {
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  initialValue: pendingByDefault,
  preview: { prepare: () => ({ title: "Site settings" }) },
  groups: [
    { name: "contact", title: "Contact details", default: true },
    { name: "footer", title: "Footer and social links" },
    approvalGroup,
  ],
  fields: [
    {
      name: "email",
      title: "General email",
      type: "string",
      group: "contact",
      description:
        "Shown in the footer, on Contact and on The Firm. It doesn't change where website enquiries are delivered. If it changes, check the Contact page FAQs for the old address.",
      validation: (rule: Rule) => rule.required().email(),
    },
    {
      name: "hours",
      title: "Opening hours",
      type: "string",
      group: "contact",
      description:
        "One line, for example “Monday to Friday, 9am to 5pm”. Shown in the footer, on Contact and on The Firm.",
      validation: requiredText,
    },
    {
      name: "officeSummary",
      title: "Offices in one line",
      type: "string",
      group: "contact",
      description:
        "For example “Abuja & Kano offices · Lagos liaison office”. Shown in the mobile menu, on Home, The Firm and Contact. Update it when an office opens or closes.",
      validation: requiredText,
    },
    {
      name: "offices",
      title: "Offices shown",
      type: "array",
      group: "contact",
      description:
        "Drag to order. The footer, Contact page and The Firm list them this way. Addresses and numbers come from each office’s own record. An office that isn't approved is left out.",
      of: [existingRecord("office")],
      validation: (rule: Rule) => rule.required().min(1).unique(),
    },
    {
      name: "footerDescription",
      title: "Footer description",
      type: "text",
      rows: 2,
      group: "footer",
      description: "One sentence about the firm, beside the footer logo.",
      validation: requiredText,
    },
    {
      name: "social",
      title: "Social profiles",
      type: "object",
      group: "footer",
      description:
        "The firm’s own accounts, shown in the footer and on Contact. A lawyer’s personal links belong on their own record.",
      fields: footer.socialLinks.map(({ platform, label }) => ({
        name: platform,
        title: label,
        type: "url",
        description:
          "The full address, starting with https://. Leave blank until the account is confirmed; its icon then says the profile is being prepared.",
        validation: (rule: Rule) => rule.uri({ scheme: ["https"] }),
      })),
    },
    ...approvalFields(
      "Choose Approved only after the firm confirms these details.",
    ),
  ],
};

export const homePage = {
  name: "homePage",
  title: "Home page",
  type: "document",
  preview: { prepare: () => ({ title: "Home page" }) },
  groups: [
    { name: "insights", title: "Insights", default: true },
    { name: "people", title: "People" },
    { name: "practices", title: "Practice areas" },
  ],
  fields: [
    {
      name: "articles",
      title: "Featured articles",
      type: "array",
      group: "insights",
      description:
        "Drag to order. The first eligible article is the lead card.",
      of: [existingRecord("insight")],
      validation: (rule: Rule) => rule.max(4).unique(),
    },
    {
      name: "people",
      title: "Featured people",
      type: "array",
      group: "people",
      description: `Choose up to ${homePeopleLimit} and drag to order. Names, roles and portraits come from each person’s record, and anyone not approved is left out. Leave empty to hide the section.`,
      of: [existingRecord("person")],
      validation: (rule: Rule) => rule.max(homePeopleLimit).unique(),
    },
    {
      name: "practices",
      title: "Featured practice areas",
      type: "array",
      group: "practices",
      description:
        "Drag to order the “Our areas of expertise” list. Names, summaries and images come from each practice’s record, and any not approved are left out. Leave empty to show every approved practice in its usual order.",
      of: [existingRecord("practice")],
      validation: uniqueItems,
    },
  ],
};

export const settingsSchemaTypes = [officeDocument, siteSettings, homePage];
