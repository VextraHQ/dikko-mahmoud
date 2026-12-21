import type { Rule } from "sanity";
import { faqPlaces, practiceFaqPage } from "@/lib/editor/faqs";
import {
  approvalFields,
  approvalGroup,
  approvalPreview,
  existingRecord,
  imageField,
  line,
  listOrder,
  paragraphItems,
  pendingByDefault,
  required,
  section,
  text,
  textItems,
} from "./fields";

const headingLines = {
  name: "heading",
  title: "Heading",
  type: "array",
  description:
    "Each item is one line of the large heading. The design fits two short lines.",
  of: textItems,
  validation: (rule: Rule) => rule.required().min(1).max(2),
};

const milestone = {
  name: "journeyMilestone",
  title: "Milestone",
  type: "object",
  preview: { select: { title: "year", subtitle: "title" } },
  fields: [
    line("year", "Year", "Shown on the timeline, for example 1993 or Today."),
    line("title", "Title", "A short headline for this moment."),
    {
      name: "description",
      title: "Story",
      type: "text",
      rows: 3,
      description:
        "One or two sentences. Leave blank to use the chosen person’s career milestone for the same year; with neither, the page says the story is awaiting confirmation.",
    },
    {
      name: "person",
      title: "Person",
      description:
        "Choose someone this milestone is about. Their portrait, name and position fill in for a missing image and caption. Leave blank if it is about the firm.",
      ...existingRecord("person"),
    },
    imageField(
      "image",
      "Image",
      "Shown beside the story. Leave blank to use the person’s portrait, or the firm’s cover when there is none.",
    ),
    {
      name: "captionTitle",
      title: "Caption title",
      type: "string",
      description:
        "The first line under the image. Fill in both caption fields, or leave both blank to use the person’s name and position.",
    },
    {
      name: "captionText",
      title: "Caption text",
      type: "string",
      description:
        "The second line under the image. Goes with the title above.",
    },
  ],
};

const firmPage = {
  name: "firmPage",
  title: "The Firm",
  type: "document",
  initialValue: pendingByDefault,
  preview: { prepare: () => ({ title: "The Firm" }) },
  groups: [
    { name: "hero", title: "Top of page", default: true },
    { name: "story", title: "Our story" },
    { name: "journey", title: "Our journey" },
    { name: "values", title: "Core values" },
    { name: "process", title: "Working with us" },
    { name: "presence", title: "Our presence" },
    approvalGroup,
  ],
  fields: [
    section("hero", "Top of page", "The opening heading, text and image.", [
      headingLines,
      text("description", "Introduction", "The paragraph beside the heading."),
      imageField(
        "image",
        "Wide image",
        "Shown across the page under the heading. Leave blank to keep the current image.",
      ),
    ]),
    section("story", "Our story", "The firm’s own account of itself.", [
      headingLines,
      {
        name: "paragraphs",
        title: "Story",
        type: "array",
        description:
          "One paragraph per item. State only what the firm has confirmed.",
        of: paragraphItems,
        validation: (rule: Rule) => rule.required().min(1),
      },
    ]),
    section("journey", "Our journey", "The timeline visitors step through.", [
      line("heading", "Heading", "The heading above the timeline."),
      text("description", "Introduction", "The text beside the heading."),
      {
        name: "milestones",
        title: "Milestones",
        type: "array",
        description: "Drag into date order, earliest first. Add at least one.",
        of: [milestone],
        validation: (rule: Rule) => rule.required().min(1),
      },
    ]),
    section("values", "Core values", "The four values and their meaning.", [
      headingLines,
      text("description", "Introduction", "The text under the heading."),
      {
        name: "items",
        title: "Values",
        type: "array",
        description: "The design holds four. Drag to order.",
        of: [
          {
            name: "value",
            title: "Value",
            type: "object",
            fields: [
              line("title", "Value", "One word, for example Transparency."),
              text("description", "Meaning", "One sentence for clients."),
            ],
          },
        ],
        validation: (rule: Rule) => rule.required().length(4),
      },
    ]),
    section("process", "Working with us", "How an engagement runs.", [
      headingLines,
      line("introduction", "Opening line", "The short line under the heading."),
      text(
        "description",
        "Description",
        "The paragraph that follows. Don't promise fees or turnaround times.",
        4,
      ),
      {
        name: "steps",
        title: "Steps",
        type: "array",
        description: "The design holds six, numbered in this order.",
        of: [
          {
            name: "step",
            title: "Step",
            type: "object",
            preview: { select: { title: "title", subtitle: "label" } },
            fields: [
              line("label", "Stage", "One word, for example Begin."),
              line("title", "Title", "A few words, for example Your brief."),
              text("description", "Description", "One sentence."),
            ],
          },
        ],
        validation: (rule: Rule) => rule.required().length(6),
      },
    ]),
    section(
      "presence",
      "Our presence",
      "The text and image above the offices.",
      [
        headingLines,
        text(
          "description",
          "Description",
          "The paragraph under the heading. The office list itself comes from Site settings.",
        ),
        imageField(
          "image",
          "Image",
          "Shown beside the offices. Leave blank to keep the current image.",
        ),
      ],
    ),
    ...approvalFields(
      "Choose Approved only after the firm confirms the whole page, including its images.",
    ),
  ],
};

const retainerTrack = (name: string, title: string) => ({
  name,
  title,
  type: "object",
  group: "tracks",
  description: `The ${title} card. Its name and place on the page are fixed.`,
  fields: [
    {
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
      description:
        "What this track covers. Don't enter fees, prices or contract terms. Leave blank to show a note that the details are awaiting confirmation.",
    },
    {
      name: "services",
      title: "Services",
      type: "array",
      description:
        "Short bullet points, one per item. Leave empty to show none.",
      of: textItems,
    },
  ],
});

const smePage = {
  name: "smePage",
  title: "SME retainer",
  type: "document",
  initialValue: pendingByDefault,
  preview: { prepare: () => ({ title: "SME retainer" }) },
  groups: [
    { name: "intro", title: "Introduction", default: true },
    { name: "tracks", title: "Retainer tracks" },
    approvalGroup,
  ],
  fields: [
    {
      ...line("title", "Heading", "The large heading at the top of the page."),
      group: "intro",
    },
    {
      ...text("description", "Introduction", "The text beside the heading."),
      group: "intro",
    },
    {
      ...line(
        "tracksHeading",
        "Tracks heading",
        "The heading above the cards.",
      ),
      group: "tracks",
    },
    retainerTrack("advisory", "Advisory"),
    retainerTrack("secretarial", "Secretarial"),
    ...approvalFields(
      "Choose Approved only after the firm confirms the retainer wording.",
    ),
  ],
};

const legalDocument = {
  name: "legalDocument",
  title: "Legal document",
  type: "document",
  initialValue: pendingByDefault,
  preview: approvalPreview("description"),
  groups: [{ name: "text", title: "Text", default: true }, approvalGroup],
  fields: [
    {
      ...text(
        "description",
        "Short description",
        "One sentence under the page title, also used in search results.",
        2,
      ),
      group: "text",
    },
    {
      name: "updatedAt",
      title: "Last updated",
      type: "date",
      group: "text",
      description:
        "The date readers see. Enter the date the firm approved this wording. Leave blank and the page says the date is awaiting approval.",
    },
    {
      name: "sections",
      title: "Sections",
      type: "array",
      group: "text",
      description:
        "The approved wording, section by section. Drag to order. Enter only text the firm has approved; the page shows none of it until this document is Approved and published.",
      of: [
        {
          name: "legalSection",
          title: "Section",
          type: "object",
          fields: [
            line("title", "Heading", "The section heading."),
            {
              name: "paragraphs",
              title: "Paragraphs",
              type: "array",
              description:
                "One paragraph per item. Leave empty if the section is only a list.",
              of: paragraphItems,
            },
            {
              name: "bullets",
              title: "Bullet points",
              type: "array",
              description:
                "Shown under the paragraphs, one per item. Leave empty to show none.",
              of: textItems,
            },
          ],
          validation: (rule: Rule) =>
            rule.custom<{ paragraphs?: string[]; bullets?: string[] }>(
              (value) =>
                Boolean(value?.paragraphs?.length || value?.bullets?.length) ||
                "Add a paragraph or a bullet point. A heading alone doesn't show.",
            ),
        },
      ],
      validation: (rule: Rule) => rule.required().min(1),
    },
    ...approvalFields(
      "Choose Approved only with the firm’s written approval of this exact wording.",
    ),
  ],
};

type FaqValues = { page?: unknown };

const isPracticeFaq = (document?: FaqValues) =>
  document?.page === practiceFaqPage.value;

const faqDocument = {
  name: "faq",
  title: "FAQ",
  type: "document",
  initialValue: pendingByDefault,
  preview: {
    select: {
      title: "question",
      page: "page",
      practice: "practice.title",
      status: "publicationStatus",
    },
    prepare: ({
      title,
      page,
      practice,
      status,
    }: {
      title?: string;
      page?: string;
      practice?: string;
      status?: string;
    }) =>
      approvalPreview("question").prepare({
        title,
        status,
        subtitle:
          practice ?? faqPlaces.find((place) => place.value === page)?.title,
      }),
  },
  groups: [
    { name: "faq", title: "Question and answer", default: true },
    approvalGroup,
  ],
  fields: [
    {
      name: "page",
      title: "Page",
      type: "string",
      group: "faq",
      description:
        "Where the question appears. It is filled in when you start from a page’s own list. Choose Practice area pages for a question about one practice.",
      options: {
        list: faqPlaces.map(({ value, title }) => ({ value, title })),
      },
      validation: required,
    },
    {
      ...existingRecord("practice"),
      name: "practice",
      title: "Practice area",
      group: "faq",
      description:
        "The practice area page this question appears on. It shows once that page has its introduction and “needs” text, under the page’s other sections. Questions are optional: a practice with none simply has no FAQ section.",
      hidden: ({ document }: { document?: FaqValues }) =>
        !isPracticeFaq(document),
      validation: (rule: Rule) =>
        rule.custom((value, context) =>
          isPracticeFaq(context.document as FaqValues) && !value
            ? "Choose the practice area page for this question."
            : true,
        ),
    },
    {
      ...line(
        "question",
        "Question",
        "Written the way a visitor would ask it.",
      ),
      group: "faq",
    },
    {
      ...text(
        "answer",
        "Answer",
        "Two or three plain sentences. Don't state fees, turnaround times or promises the firm hasn't confirmed.",
        5,
      ),
      group: "faq",
    },
    {
      ...listOrder(
        "Places the question on its page: 1 comes first. Any left blank follow in alphabetical order.",
      ),
      group: "faq",
    },
    {
      ...imageField(
        "image",
        "Image",
        "An optional picture beside the answer. Most questions don't need one; leave blank to show text only.",
      ),
      group: "faq",
    },
    ...approvalFields(
      "Choose Approved only after the firm confirms the answer. Until then the question stays off the page, and a page with no approved questions hides its FAQ section.",
    ),
  ],
};

export const pagesSchemaTypes = [firmPage, smePage, legalDocument, faqDocument];
