import { practiceCategories } from "@/content/practice-index";
import type { Practice, PracticeDetail } from "@/content/practice-catalogue";
import {
  addressedRecords,
  byListOrder,
  cleanList,
  cleanText,
  projectImage,
  resolveReferences,
  type EditorImage,
  type Reference,
} from "@/lib/editor/records";
import type { ReferenceEditorDocument } from "@/lib/people/editor-data";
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
  contactPerson?: Reference | null;
  people?: readonly Reference[];
};

export const practiceDetailFields = [
  "introduction",
  "needsHeading",
  "needsDescription",
] as const;

/** The detail sections, or undefined until their three opening texts exist. */
function projectDetail(
  document: PracticeEditorDocument,
  personIds: ReadonlyMap<string, string>,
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
    contactId: resolveReferences(
      contactPerson ? [contactPerson] : [],
      personIds,
    ).at(0),
    peopleIds: resolveReferences(document.people, personIds),
  };
}

/**
 * The practice catalogue in list order. `personIds` comes from
 * `listedPersonIds`, so a withheld person never shows on a practice page.
 */
export function projectPracticeEditorData(
  practices: readonly PracticeEditorDocument[],
  personIds: ReadonlyMap<string, string>,
  options: PreviewOptions,
): Practice[] {
  return addressedRecords(practices, options)
    .sort(
      byListOrder(
        ({ document }) => document.order,
        ({ document }) => document.title,
      ),
    )
    .flatMap(({ slug, document }) => {
      const title = cleanText(document.title);
      const summary = cleanText(document.summary);
      const category = practiceCategories.find(
        (item) => item === document.category,
      );
      if (!title || !summary || !category) return [];
      return [
        {
          slug,
          title,
          category,
          summary,
          image: projectImage(document.image) ?? undefined,
          detail: projectDetail(document, personIds),
        },
      ];
    });
}
