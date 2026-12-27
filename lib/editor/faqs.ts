import { faqPictures, type Faq } from "@/content/faqs";
import {
  byListOrder,
  cleanText,
  projectImage,
  publishableRecords,
  referenceId,
  type EditorDocument,
  type EditorImage,
  type Reference,
} from "@/lib/editor/records";
import type { PreviewOptions } from "@/lib/publication";

// SERVER ONLY: turns FAQ editor documents into each page's question list.

export const faqPages = [
  { value: "home", title: "Home" },
  { value: "firm", title: "The Firm" },
  { value: "practice-areas", title: "Practice areas" },
  { value: "insights", title: "Insights" },
  { value: "contact", title: "Contact" },
] as const;

export type FaqPage = (typeof faqPages)[number]["value"];

/** Questions for one practice's own page, chosen in the question's form. */
export const practiceFaqPage = {
  value: "practice",
  title: "Practice area pages",
} as const;

/** Every place a question can appear, for Studio's list and menu. */
export const faqPlaces = [...faqPages, practiceFaqPage] as const;

export type FaqEditorDocument = EditorDocument & {
  page?: string;
  question?: string;
  answer?: string;
  order?: number;
  image?: EditorImage | null;
  practice?: Reference;
};

/** Approved, complete questions that `belongs` accepts, in list order. */
function projectFaqs(
  documents: readonly FaqEditorDocument[],
  belongs: (document: FaqEditorDocument) => boolean,
  options: PreviewOptions,
): Faq[] {
  return publishableRecords(documents, options)
    .filter(({ document }) => belongs(document))
    .sort(
      byListOrder(
        ({ document }) => document.order,
        ({ document }) => document.question,
      ),
    )
    .flatMap(({ id, document }) => {
      const question = cleanText(document.question);
      const answer = cleanText(document.answer);
      const media = projectImage(document.image) ?? undefined;
      return question && answer ? [{ id, question, answer, media }] : [];
    });
}

/** One page's approved questions in list order, each with its answer. */
export function projectPageFaqs(
  documents: readonly FaqEditorDocument[],
  page: FaqPage,
  options: PreviewOptions,
) {
  return projectFaqs(
    documents,
    (document) => document.page === page,
    options,
  ).map((item, index) =>
    index === 0 && !item.media ? { ...item, media: faqPictures[page] } : item,
  );
}

/** One practice's own questions. A question with no practice chosen shows nowhere. */
export function projectPracticeFaqs(
  documents: readonly FaqEditorDocument[],
  practiceId: string,
  options: PreviewOptions,
) {
  return projectFaqs(
    documents,
    (document) =>
      document.page === practiceFaqPage.value &&
      referenceId(document.practice) === practiceId,
    options,
  );
}
