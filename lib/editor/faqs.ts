import type { Faq } from "@/content/faqs";
import {
  byListOrder,
  cleanText,
  projectImage,
  publishableRecords,
  type EditorDocument,
  type EditorImage,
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

export type FaqEditorDocument = EditorDocument & {
  page?: string;
  question?: string;
  answer?: string;
  order?: number;
  image?: EditorImage | null;
};

/** One page's approved questions in list order, each with its answer. */
export function projectPageFaqs(
  documents: readonly FaqEditorDocument[],
  page: FaqPage,
  options: PreviewOptions,
): Faq[] {
  return publishableRecords(documents, options)
    .filter(({ document }) => document.page === page)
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
