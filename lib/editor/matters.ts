import type { selectedClients } from "@/content/clients";
import type { ExperienceRecord } from "@/content/experience";
import type { MatterManifestEntry } from "@/content/matter-manifest";
import type { SelectedMatter } from "@/content/matters";
import {
  addressedRecords,
  byListOrder,
  cleanText,
  completeItems,
  projectImage,
  publishableRecords,
  resolveReferences,
  whenComplete,
  type AddressedDocument,
  type EditorDocument,
  type EditorImage,
  type References,
  type TextItem,
} from "@/lib/editor/records";
import type { PreviewOptions } from "@/lib/publication";

// SERVER ONLY: turns matter and client editor documents into the records the
// site already uses. Each one carries its own approval.

type ClaimText = "value" | "label" | "qualification";

export type MatterEditorDocument = AddressedDocument & {
  organisation?: string;
  order?: number;
  card?: TextItem<"category" | "headline" | "topic" | "summary" | "qualifier">;
  page?: TextItem<"category" | "summary" | "involvement"> & {
    instructions?: readonly TextItem<"title" | "description" | "role">[];
    claim?: TextItem<ClaimText> | null;
  };
  practices?: References;
};

export type ClientEditorDocument = EditorDocument & {
  name?: string;
  order?: number;
  logo?: EditorImage | null;
};

/** A claim shows with its label and its "not an award" note, or not at all. */
function projectClaim(claim: TextItem<ClaimText> | null | undefined) {
  return (
    whenComplete({
      value: cleanText(claim?.value),
      label: cleanText(claim?.label),
      qualification: cleanText(claim?.qualification),
    }) ?? undefined
  );
}

function matterTexts({ organisation, card, page }: MatterEditorDocument) {
  return whenComplete({
    organisation: cleanText(organisation),
    cardText: whenComplete({
      category: cleanText(card?.category),
      headline: cleanText(card?.headline),
      topic: cleanText(card?.topic),
      summary: cleanText(card?.summary),
      qualifier: cleanText(card?.qualifier),
    }),
    pageText: whenComplete({
      category: cleanText(page?.category),
      summary: cleanText(page?.summary),
      involvement: cleanText(page?.involvement),
      instructions: completeItems(page?.instructions, [
        "title",
        "description",
        "role",
      ]),
    }),
  });
}

/**
 * Home cards, matter pages and the list of linkable matters. A matter is in all
 * three or in none, so a menu or card never leads to a missing page.
 * `practiceSlugs` comes from `listedPracticeKeys`.
 */
export function projectMatterEditorData(
  documents: readonly MatterEditorDocument[],
  practiceSlugs: ReadonlyMap<string, string>,
  options: PreviewOptions,
) {
  const matters: SelectedMatter[] = [];
  const experiences: ExperienceRecord[] = [];
  const manifest: MatterManifestEntry[] = [];
  const records = addressedRecords(
    documents,
    options,
    (draft) => matterTexts(draft) !== null,
  ).sort(
    byListOrder(
      ({ document }) => document.order,
      ({ document }) => document.organisation,
    ),
  );
  for (const { slug: id, document } of records) {
    const { publicationStatus, page } = document;
    const text = matterTexts(document);
    if (!publicationStatus || !text) continue;
    const { organisation, cardText, pageText } = text;
    matters.push({ id, publicationStatus, organisation, ...cardText });
    experiences.push({
      matterId: id,
      ...pageText,
      claim: projectClaim(page?.claim),
      practiceSlugs: resolveReferences(document.practices, practiceSlugs),
    });
    manifest.push({ id, publicationStatus });
  }
  return { matters, experiences, manifest };
}

/** Named clients in list order. The page reads out the name as the logo's alt. */
export function projectClients(
  documents: readonly ClientEditorDocument[],
  options: PreviewOptions,
): typeof selectedClients.slots {
  return publishableRecords(documents, options)
    .sort(
      byListOrder(
        ({ document }) => document.order,
        ({ document }) => document.name,
      ),
    )
    .flatMap(({ id, document }) => {
      const { publicationStatus, logo } = document;
      const name = cleanText(document.name);
      if (!publicationStatus || !name) return [];
      const image = projectImage({ ...logo, alt: name });
      return [{ id, name, publicationStatus, logo: image?.src ?? null }];
    });
}
