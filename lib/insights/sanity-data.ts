import { cache } from "react";
import { siteConfig } from "@/content/site";
import {
  addressedRecords,
  referenceId,
  selectVersions,
} from "@/lib/editor/records";
import {
  projectInsightEditorData,
  type InsightEditorDocument,
} from "@/lib/insights/editor-data";
import { isFields } from "@/lib/insights/content-rules";
import type { InsightData } from "@/lib/insights/repository";
import type { PreviewOptions, PublicationStatus } from "@/lib/publication";
import { approvalState, isDraft } from "@/sanity/approval";
import type { InsightAuthor } from "@/types/insights";

type RecordDocument = InsightEditorDocument & {
  _type: string;
  name?: string;
  role?: string;
  summary?: string;
  articles?: { _ref?: string }[];
};
type Asset = {
  _id: string;
  url?: string;
  originalFilename?: string;
  mimeType?: string;
  size?: number;
  metadata?: { dimensions?: { width?: number; height?: number } };
};

export type SanityInsightSnapshot = {
  documents: RecordDocument[];
  assets: Asset[];
};

export function reviewContentEnabled() {
  return process.env.SANITY_CONTENT_MODE === "review";
}

/** Only review is permitted, even if the deployment is misconfigured. */
export function reviewSettings() {
  const project = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  if (
    siteConfig.indexable ||
    process.env.VERCEL_ENV === "production" ||
    !project ||
    !/^[a-z0-9-]+$/.test(project) ||
    process.env.NEXT_PUBLIC_SANITY_DATASET !== "review"
  ) {
    throw new Error("The website review dataset is not configured.");
  }
  return { project, dataset: "review" };
}

const query = `{
  "documents": *[_type in ["insight", "person", "practice", "homePage"]],
  "assets": *[_type in ["sanity.imageAsset", "sanity.fileAsset"]]{_id,url,originalFilename,mimeType,size,metadata{dimensions}}
}`;

export const reviewContentTag = "sanity-review-content";

/** Check the untouched Sanity document before adding dereferenced assets. */
function verifiedRecord(document: RecordDocument): RecordDocument {
  if (document._type === "homePage") return document;
  const state = approvalState(document);
  const publicationStatus: PublicationStatus =
    state === "changed" ? "pending" : state;
  return {
    ...document,
    publicationStatus:
      !document.publicationStatus && state === "pending"
        ? undefined
        : publicationStatus,
  };
}

function hydrateAssetField(value: unknown, assets: ReadonlyMap<string, Asset>) {
  if (!isFields(value)) return value;
  const asset = assets.get(referenceId(value.asset) ?? "");
  return {
    ...value,
    asset: asset ? { ...asset, ...asset.metadata?.dimensions } : null,
  };
}

export function projectSanityInsights(
  snapshot: SanityInsightSnapshot,
  options: PreviewOptions,
): InsightData {
  const documents = snapshot.documents
    .filter((document) => options.allowPreview || !isDraft(document))
    .map(verifiedRecord);
  const assets = new Map(snapshot.assets.map((asset) => [asset._id, asset]));
  const authors = new Map<string, InsightAuthor>();
  for (const { id, document } of addressedRecords(
    documents.filter((document) => document._type === "person"),
    options,
  )) {
    if (typeof document.name !== "string" || !document.name.trim()) continue;
    authors.set(id, { id, name: document.name, role: document.role });
  }
  const practiceIds = new Map<string, string>();
  const practices: InsightData["practices"] = [];
  for (const { id, slug, document } of addressedRecords(
    documents.filter((document) => document._type === "practice"),
    options,
  )) {
    if (typeof document.title !== "string" || !document.title.trim()) continue;
    practiceIds.set(id, slug);
    practices.push({
      slug,
      title: document.title,
      summary: document.summary ?? "",
    });
  }
  const articles = documents
    .filter((document) => document._type === "insight")
    .map(
      (document) =>
        ({
          ...document,
          image: hydrateAssetField(document.image, assets),
          heroImage: hydrateAssetField(document.heroImage, assets),
          attachment: hydrateAssetField(document.attachment, assets),
          body: Array.isArray(document.body)
            ? document.body.map((block) =>
                isFields(block) && block._type === "articleImage"
                  ? { ...block, image: hydrateAssetField(block.image, assets) }
                  : block,
              )
            : document.body,
        }) as InsightEditorDocument,
    );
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
  const { project, dataset } = reviewSettings();
  const token = preview
    ? process.env.SANITY_API_PREVIEW_TOKEN
    : process.env.SANITY_API_READ_TOKEN;
  if (!token) throw new Error("The website review read token is missing.");
  const url = new URL(
    `https://${project}.api.sanity.io/v2025-02-19/data/query/${dataset}`,
  );
  url.searchParams.set("query", query);
  url.searchParams.set("perspective", preview ? "raw" : "published");
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    ...(preview
      ? { cache: "no-store" as const }
      : { next: { revalidate: 60, tags: [reviewContentTag] } }),
  });
  if (!response.ok)
    throw new Error(`Sanity review read failed (${response.status}).`);
  const { result } = (await response.json()) as {
    result: SanityInsightSnapshot;
  };
  if (!Array.isArray(result?.documents) || !Array.isArray(result?.assets))
    throw new Error("Invalid Sanity review response.");
  return projectSanityInsights(result, { allowPreview: preview });
});

/** The asset path is derived from a validated Sanity file ID, never an editor URL. */
export function reviewDownloadUrl(assetId: string) {
  const match = /^file-([a-f0-9]{40})-(pdf|txt)$/.exec(assetId);
  if (!match || !reviewContentEnabled()) return null;
  const { project, dataset } = reviewSettings();
  return `https://cdn.sanity.io/files/${project}/${dataset}/${match[1]}.${match[2]}`;
}
