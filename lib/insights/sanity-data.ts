import { cache } from "react";
import { referenceKeys, selectVersions } from "@/lib/editor/records";
import {
  prepareReviewDocuments,
  readPublishedArticle,
  readReviewSnapshot,
  cmsEnabled,
  cmsSettings,
  type ReviewSnapshot,
} from "@/lib/editor/sanity-review";
import {
  finishedContent,
  projectInsightEditorData,
  type InsightEditorDocument,
} from "@/lib/insights/editor-data";
import {
  listedPeople,
  type PersonEditorDocument,
} from "@/lib/people/editor-data";
import {
  listedPractices,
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
  const practiceRecords = listedPractices(practiceDocuments, options);
  const practiceIds = referenceKeys(practiceRecords);
  const authors = new Map<string, InsightAuthor>();
  for (const { id, name, role } of listedPeople(people, options)) {
    authors.set(id, { id, name, role });
  }
  const practices = practiceRecords.map(({ slug, title, summary }) => ({
    slug,
    title,
    summary,
  }));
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

/** The text, sources and download, read only for the article's own page. */
export const readSanityArticleContent = cache(async (slug: string) => {
  const article = await readPublishedArticle(slug);
  return article && finishedContent(article as InsightEditorDocument);
});

/** The asset path is derived from a validated Sanity file ID, never an editor URL. */
export function reviewDownloadUrl(assetId: string) {
  const match = /^file-([a-f0-9]{40})-(pdf|txt)$/.exec(assetId);
  if (!match || !cmsEnabled()) return null;
  const { project, dataset } = cmsSettings();
  return `https://cdn.sanity.io/files/${project}/${dataset}/${match[1]}.${match[2]}`;
}
