import { House, MapPin, Settings } from "lucide-react";
import type { Rule } from "sanity";
import { footer } from "@/content/footer";
import { generalSlideLabel } from "@/content/home";
import { homePeopleLimit, homeSlideLimits } from "@/lib/editor/settings";
import {
  existingRecord,
  headingLines,
  imageField,
  permanentKey,
  requiredText,
  text,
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
  icon: MapPin,
  title: "Office",
  type: "document",
  preview: { select: { title: "title", subtitle: "note" } },
  groups: [
    { name: "office", title: "Office", default: true },
    { name: "contact", title: "Address and phone" },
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
  ],
};

const siteSettings = {
  name: "siteSettings",
  icon: Settings,
  title: "Site settings",
  type: "document",
  preview: { prepare: () => ({ title: "Site settings" }) },
  groups: [
    { name: "contact", title: "Contact details", default: true },
    { name: "footer", title: "Footer and social links" },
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
        "Drag to order. The footer, Contact page and The Firm list them this way. Addresses and numbers come from each office’s own record.",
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
  ],
};

const slide = {
  name: "heroSlide",
  title: "Slide",
  type: "object",
  preview: {
    select: {
      first: "heading.0",
      second: "heading.1",
      practice: "practice.title",
      media: "image",
    },
    prepare: ({
      first,
      second,
      practice,
      media,
    }: Partial<Record<"first" | "second" | "practice", string>> & {
      media?: object;
    }) => ({
      title: [first, second].filter(Boolean).join(" "),
      subtitle: practice ?? generalSlideLabel,
      media,
    }),
  },
  fields: [
    {
      name: "practice",
      title: "Practice area",
      description: `Its name is the small label above the heading. Leave blank to show “${generalSlideLabel}”.`,
      ...existingRecord("practice"),
    },
    {
      ...headingLines,
      description:
        "Each item is one line. Use one or two lines of about 14 letters each.",
    },
    text(
      "description",
      "Text",
      "One sentence under the heading, about 20 words.",
    ),
    imageField(
      "image",
      "Photograph",
      "Fills the space beside the text, so use a wide, fairly dark picture; the white menu sits on it. Leave blank to keep the current one; a new slide without one shows a plain navy cover.",
    ),
  ],
};

export const homePage = {
  name: "homePage",
  icon: House,
  title: "Home page",
  type: "document",
  preview: { prepare: () => ({ title: "Home page" }) },
  groups: [
    { name: "slides", title: "Top slides", default: true },
    { name: "practices", title: "Practice areas" },
    { name: "people", title: "People" },
    { name: "insights", title: "Insights" },
  ],
  fields: [
    {
      name: "slides",
      title: "Slides at the top of Home",
      type: "array",
      group: "slides",
      description: `Drag to order; the first one shows when the page opens. Use between ${homeSlideLimits.min} and ${homeSlideLimits.max}. Leave empty to keep the current slides.`,
      of: [slide],
      validation: (rule: Rule) =>
        rule.min(homeSlideLimits.min).max(homeSlideLimits.max),
    },
    {
      name: "practices",
      title: "Featured practice areas",
      type: "array",
      group: "practices",
      description:
        "Drag to order the “Our areas of expertise” list. Names, summaries and images come from each practice’s record. Leave empty to show every published practice in its usual order.",
      of: [existingRecord("practice")],
      validation: uniqueItems,
    },
    {
      name: "people",
      title: "Featured people",
      type: "array",
      group: "people",
      description: `Choose up to ${homePeopleLimit} and drag to order. Names, roles and portraits come from each person’s record. Leave empty to hide the section.`,
      of: [existingRecord("person")],
      validation: (rule: Rule) => rule.max(homePeopleLimit).unique(),
    },
    {
      name: "articles",
      title: "Featured articles",
      type: "array",
      group: "insights",
      description:
        "Choose up to four and drag to order. The first article is the large card. Leave empty to hide the section.",
      of: [existingRecord("insight")],
      validation: (rule: Rule) => rule.max(4).unique(),
    },
  ],
};

export const settingsSchemaTypes = [officeDocument, siteSettings, homePage];
