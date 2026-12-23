import { cache } from "react";
import { addressedRecords, selectVersions } from "@/lib/editor/records";
import {
  prepareReviewDocuments,
  readReviewSnapshot,
  reviewContentEnabled,
  reviewSettings,
  type ReviewSnapshot,
} from "@/lib/editor/sanity-review";
import {
  projectInsightEditorData,
  type InsightEditorDocument,
} from "@/lib/insights/editor-data";
import {
  listedPersonIds,
  type PersonEditorDocument,
} from "@/lib/people/editor-data";
import {
  listedPracticeKeys,
  type PracticeEditorDocument,
} from "@/lib/editor/practices";
import type { InsightData } from "@/lib/insights/repository";
import type { PreviewOptions } from "@/lib/publication";
import type { InsightAuthor } from "@/types/insights";

type RecordDocument = InsightEditorDocument & {
  _type: string;
  name?: string;
  role?: string;
  summary?: string;
  articles?: { _ref?: string }[];
};

export type SanityInsightSnapshot = ReviewSnapshot;

export function projectSanityInsights(
  snapshot: SanityInsightSnapshot,
  options: PreviewOptions,
): InsightData {
  const documents = prepareReviewDocuments(
    snapshot,
    options,
  ) as RecordDocument[];
  const people = documents.filter(
    (document) => document._type === "person",
  ) as unknown as PersonEditorDocument[];
  const practiceDocuments = documents.filter(
    (document) => document._type === "practice",
  ) as unknown as PracticeEditorDocument[];
  const personIds = listedPersonIds(people, options);
  const practiceIds = listedPracticeKeys(practiceDocuments, options);
  const authors = new Map<string, InsightAuthor>();
  for (const { id, document } of addressedRecords(people, options)) {
    if (!personIds.has(id)) continue;
    authors.set(id, { id, name: document.name ?? "", role: document.role });
  }
  const practices: InsightData["practices"] = [];
  for (const { id, document } of addressedRecords(practiceDocuments, options)) {
    const slug = practiceIds.get(id);
    if (slug)
      practices.push({
        slug,
        title: document.title ?? "",
        summary: document.summary ?? "",
      });
  }
  const articles = documents.filter((document) => document._type === "insight");
  const home = selectVersions(
    documents.filter((document) => document._type === "homePage"),
    options,
  ).get("homePage");
  const data = projectInsightEditorData(
    {
      documents: articles,
      authorIds: new Map([...authors.keys()].map((id) => [id, id])),
      practiceIds,
      homeArticles: home?.articles ?? null,
    },
    options,
  );
  return { ...data, authors, practices };
}

export const readSanityInsights = cache(async (preview = false) => {
  return projectSanityInsights(await readReviewSnapshot(preview), {
    allowPreview: preview,
  });
});

/** The asset path is derived from a validated Sanity file ID, never an editor URL. */
export function reviewDownloadUrl(assetId: string) {
  const match = /^file-([a-f0-9]{40})-(pdf|txt)$/.exec(assetId);
  if (!match || !reviewContentEnabled()) return null;
  const { project, dataset } = reviewSettings();
  return `https://cdn.sanity.io/files/${project}/${dataset}/${match[1]}.${match[2]}`;
}
