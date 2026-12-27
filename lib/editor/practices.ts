import { faqIntro } from "@/content/faqs";
import { practiceCategories, practiceImage } from "@/content/practice-index";
import type { Practice, PracticeDetail } from "@/content/practice-catalogue";
import { projectPracticeFaqs, type FaqEditorDocument } from "@/lib/editor/faqs";
import {
  addressedRecords,
  byListOrder,
  cleanList,
  cleanText,
  projectImage,
  publishableRecords,
  referenceId,
  referenceKeys,
  resolveReferences,
  whenComplete,
  type EditorDocument,
  type EditorImage,
  type Reference,
  type ReferenceEditorDocument,
  type References,
  type TextItem,
} from "@/lib/editor/records";
import type { PreviewOptions } from "@/lib/publication";

// SERVER ONLY: turns practice editor documents into the catalogue records the
// practice pages already use.

export type PracticeEditorDocument = ReferenceEditorDocument & {
  category?: string;
  summary?: string;
  order?: number;
  image?: EditorImage | null;
  introduction?: string;
  needsHeading?: string;
  needsDescription?: string;
  needs?: readonly string[];
  services?: readonly { title?: string; description?: string }[];
  contactPerson?: Reference;
  people?: References;
};

export type PracticeExampleEditorDocument = EditorDocument &
  TextItem<"organisation" | "category" | "matter" | "role"> & {
    practice?: Reference;
    services?: readonly string[];
    order?: number;
  };

export const practiceDetailFields = [
  "introduction",
  "needsHeading",
  "needsDescription",
] as const;

/** One practice's matter examples. Each needs its own client's consent. */
function projectExamples(
  documents: readonly PracticeExampleEditorDocument[],
  practiceId: string,
  options: PreviewOptions,
): PracticeDetail["experience"] {
  const examples = publishableRecords(documents, options)
    .filter(({ document }) => referenceId(document.practice) === practiceId)
    .sort(
      byListOrder(
        ({ document }) => document.order,
        ({ document }) => document.organisation,
      ),
    )
    .flatMap(({ id, document }) => {
      const example = whenComplete({
        organisation: cleanText(document.organisation),
        category: cleanText(document.category),
        matter: cleanText(document.matter),
        role: cleanText(document.role),
        services: cleanList(document.services),
      });
      const { publicationStatus } = document;
      return example && publicationStatus
        ? [{ id, publicationStatus, ...example }]
        : [];
    });
  return examples.length ? examples : undefined;
}

/** The detail sections, or undefined until their three opening texts exist. */
function projectDetail(
  document: PracticeEditorDocument,
  personIds: ReadonlyMap<string, string>,
  experience: PracticeDetail["experience"],
  faqs: PracticeDetail["faqs"],
): PracticeDetail | undefined {
  const [introduction, needsHeading, needsDescription] =
    practiceDetailFields.map((field) => cleanText(document[field]));
  if (!introduction || !needsHeading || !needsDescription) return undefined;
  const { contactPerson } = document;
  return {
    introduction,
    needsHeading,
    needsDescription,
    needs: cleanList(document.needs),
    services: (document.services ?? []).flatMap((service) => {
      const title = cleanText(service.title);
      const description = cleanText(service.description) ?? null;
      return title ? [{ title, description }] : [];
    }),
    contactId: resolveReferences([contactPerson], personIds).at(0),
    peopleIds: resolveReferences(document.people, personIds),
    experience,
    faqs,
  };
}

function practiceCard(document: PracticeEditorDocument) {
  return {
    title: cleanText(document.title),
    summary: cleanText(document.summary),
    category: practiceCategories.find((item) => item === document.category),
  };
}

/**
 * Practices that may be shown or linked to: approved (or pending in the
 * preview), with a unique permanent address, a title, a summary and a known
 * category. Every adapter that points at a practice uses this list, so no
 * page links to a practice that has no page.
 */
export function listedPractices(
  documents: readonly PracticeEditorDocument[],
  options: PreviewOptions,
) {
  return addressedRecords(documents, options, (draft) =>
    Object.values(practiceCard(draft)).every(Boolean),
  )
    .flatMap(({ id, slug, document }) => {
      const { title, summary, category } = practiceCard(document);
      return title && summary && category
        ? [{ id, slug, document, title, summary, category }]
        : [];
    })
    .sort(
      byListOrder(
        ({ document }) => document.order,
        ({ title }) => title,
      ),
    );
}

/** Document ID to practice address, for records that point at practices. */
export function listedPracticeKeys(
  documents: readonly PracticeEditorDocument[],
  options: PreviewOptions,
) {
  return referenceKeys(listedPractices(documents, options));
}

/**
 * The practice catalogue in list order. `personIds` comes from
 * `listedPersonIds`, so a withheld person never shows on a practice page.
 * Examples and questions carry their own approval, whatever the practice's is.
 */
export function projectPracticeEditorData(
  practices: readonly PracticeEditorDocument[],
  personIds: ReadonlyMap<string, string>,
  options: PreviewOptions,
  {
    examples = [],
    faqs = [],
  }: {
    examples?: readonly PracticeExampleEditorDocument[];
    faqs?: readonly FaqEditorDocument[];
  } = {},
): Practice[] {
  return listedPractices(practices, options).map(
    ({ id, slug, document, title, summary, category }) => {
      const items = projectPracticeFaqs(faqs, id, options);
      return {
        slug,
        title,
        category,
        summary,
        image: projectImage(document.image) ?? practiceImage(slug),
        detail: projectDetail(
          document,
          personIds,
          projectExamples(examples, id, options),
          items.length
            ? {
                heading: faqIntro.heading,
                description: faqIntro.description,
                items,
              }
            : undefined,
        ),
      };
    },
  );
}
