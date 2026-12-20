import { firmHero, firmPresence, type FirmMilestone } from "@/content/firm";
import { legalDocuments, type LegalDocument } from "@/content/legal";
import { smeRetainer } from "@/content/sme";
import {
  cleanList,
  cleanText,
  fixedRecord,
  projectImage,
  resolveReferences,
  type EditorDocument,
  type EditorImage,
  type Reference,
} from "@/lib/editor/records";
import type { PreviewOptions } from "@/lib/publication";

// SERVER ONLY: turns The Firm, SME retainer and legal documents into the copy
// those pages already use. Headings, labels and layout not listed here stay in
// code.

export const firmPageId = "firmPage";

export const smePageId = "smePage";

export const legalDocumentId = (key: LegalDocument["key"]) => `legal-${key}`;

type Text = string | null;
type Lines = readonly string[] | null;
type Item<Key extends string> = { [key in Key]?: Text };
type Section<Key extends string = never> = {
  heading?: Lines;
  description?: Text;
} & Item<Key>;

export type FirmPageEditorDocument = EditorDocument & {
  hero?: Section & { image?: EditorImage | null };
  story?: { heading?: Lines; paragraphs?: Lines };
  journey?: {
    heading?: Text;
    description?: Text;
    milestones?: readonly (Item<
      "_key" | "year" | "title" | "description" | "captionTitle" | "captionText"
    > & { person?: Reference | null; image?: EditorImage | null })[];
  };
  values?: Section & {
    items?: readonly Item<"title" | "description">[];
  };
  process?: Section<"introduction"> & {
    steps?: readonly Item<"label" | "title" | "description">[];
  };
  presence?: Section & { image?: EditorImage | null };
};

type SmeTrack = { description?: Text; services?: Lines };

export type SmePageEditorDocument = EditorDocument & {
  title?: Text;
  description?: Text;
  tracksHeading?: Text;
  advisory?: SmeTrack;
  secretarial?: SmeTrack;
};

export type LegalEditorDocument = EditorDocument & {
  description?: Text;
  updatedAt?: Text;
  sections?: readonly (Item<"_key" | "title"> & {
    paragraphs?: Lines;
    bullets?: Lines;
  })[];
};

/** The fields when all have content, or null so a section is never half shown. */
function whenComplete<Fields extends object>(fields: Fields) {
  const isComplete = Object.values(fields).every((value) =>
    Array.isArray(value) ? value.length > 0 : Boolean(value),
  );
  return isComplete
    ? (fields as { [Key in keyof Fields]: NonNullable<Fields[Key]> })
    : null;
}

/** List items whose every listed text is filled in. */
function completeItems<Key extends string>(
  items: readonly Item<Key>[] | undefined,
  keys: readonly Key[],
) {
  return (items ?? []).flatMap((item) => {
    const texts = keys.map((key) => [key, cleanText(item[key])] as const);
    return texts.every(([, text]) => text)
      ? [Object.fromEntries(texts) as Record<Key, string>]
      : [];
  });
}

/**
 * A milestone without its own story borrows the chosen person's career
 * milestone for that year.
 */
function projectMilestones(
  milestones: NonNullable<FirmPageEditorDocument["journey"]>["milestones"],
  personIds: ReadonlyMap<string, string>,
): FirmMilestone[] {
  return (milestones ?? []).flatMap((item) => {
    const year = cleanText(item.year);
    const title = cleanText(item.title);
    if (!item._key || !year || !title) return [];
    const description = cleanText(item.description) ?? null;
    const personId = resolveReferences(
      item.person ? [item.person] : [],
      personIds,
    ).at(0);
    const captionTitle = cleanText(item.captionTitle);
    const captionText = cleanText(item.captionText);
    return [
      {
        id: item._key,
        year,
        title,
        description,
        personId,
        personMilestoneYear: personId && !description ? year : undefined,
        media: projectImage(item.image) ?? undefined,
        caption:
          captionTitle && captionText
            ? { title: captionTitle, description: captionText }
            : undefined,
      },
    ];
  });
}

/** Each section of The Firm that is complete; the others are null. */
export function projectFirmPage(
  documents: readonly FirmPageEditorDocument[],
  personIds: ReadonlyMap<string, string>,
  options: PreviewOptions,
) {
  const page = fixedRecord(documents, firmPageId, options);
  if (!page) return null;
  const { hero, story, journey, values, process, presence } = page;
  return {
    hero: whenComplete({
      heading: cleanList(hero?.heading),
      description: cleanText(hero?.description),
      poster: projectImage(hero?.image) ?? firmHero.poster,
    }),
    story: whenComplete({
      heading: cleanList(story?.heading),
      paragraphs: cleanList(story?.paragraphs),
    }),
    journey: whenComplete({
      heading: cleanText(journey?.heading),
      description: cleanText(journey?.description),
      milestones: projectMilestones(journey?.milestones, personIds),
    }),
    values: whenComplete({
      heading: cleanList(values?.heading),
      description: cleanText(values?.description),
      items: completeItems(values?.items, ["title", "description"]),
    }),
    process: whenComplete({
      heading: cleanList(process?.heading),
      introduction: cleanText(process?.introduction),
      description: cleanText(process?.description),
      steps: completeItems(process?.steps, ["label", "title", "description"]),
    }),
    presence: whenComplete({
      heading: cleanList(presence?.heading),
      description: cleanText(presence?.description),
      media: projectImage(presence?.image) ?? firmPresence.media,
    }),
  };
}

/** The SME retainer copy. A track without details keeps its pending note. */
export function projectSmePage(
  documents: readonly SmePageEditorDocument[],
  options: PreviewOptions,
): typeof smeRetainer | null {
  const page = fixedRecord(documents, smePageId, options);
  const copy = whenComplete({
    title: cleanText(page?.title),
    description: cleanText(page?.description),
    tracksHeading: cleanText(page?.tracksHeading),
  });
  if (!page || !copy) return null;
  const tracks: Record<string, SmeTrack | undefined> = {
    advisory: page.advisory,
    secretarial: page.secretarial,
  };
  return {
    ...smeRetainer,
    ...copy,
    tracks: smeRetainer.tracks.map((track) => ({
      ...track,
      description: cleanText(tracks[track.id]?.description) ?? null,
      services: cleanList(tracks[track.id]?.services),
    })),
  };
}

/**
 * Privacy and Terms. Until the firm approves a document the page keeps its
 * "awaiting approval" state; `legalPresentation` makes the final check.
 */
export function projectLegalDocuments(
  documents: readonly LegalEditorDocument[],
  options: PreviewOptions,
): LegalDocument[] {
  return legalDocuments.map((local) => {
    const document = fixedRecord(
      documents,
      legalDocumentId(local.key),
      options,
    );
    if (!document?.publicationStatus) return local;
    return {
      ...local,
      description: cleanText(document.description) ?? local.description,
      publicationStatus: document.publicationStatus,
      approvedUpdatedAt: cleanText(document.updatedAt) ?? null,
      sections: (document.sections ?? []).flatMap((section) => {
        const title = cleanText(section.title);
        return section._key && title
          ? [
              {
                id: section._key,
                title,
                paragraphs: cleanList(section.paragraphs),
                bullets: cleanList(section.bullets),
              },
            ]
          : [];
      }),
    };
  });
}
