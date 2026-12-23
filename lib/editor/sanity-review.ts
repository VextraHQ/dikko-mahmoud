import { cache } from "react";
import { draftMode } from "next/headers";
import { siteConfig } from "@/content/site";
import { referenceId, type EditorDocument } from "@/lib/editor/records";
import type { PreviewOptions, PublicationStatus } from "@/lib/publication";
import { approvalState, isDraft } from "@/sanity/approval";

type ReviewDocument = EditorDocument &
  Record<string, unknown> & { _type: string };
type Asset = {
  _id: string;
  url?: string;
  originalFilename?: string;
  mimeType?: string;
  size?: number;
  metadata?: { dimensions?: { width?: number; height?: number } };
};

export type ReviewSnapshot = {
  documents: ReviewDocument[];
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
  )
    throw new Error("The website review dataset is not configured.");
  return { project, dataset: "review" };
}

export async function reviewPreview() {
  return reviewContentEnabled() && (await draftMode()).isEnabled;
}

const query = `{
  "documents": *[_type in ["insight", "person", "practice", "office", "homePage", "siteSettings", "firmPage", "smePage", "faq", "legalDocument", "matter", "client", "practiceExample"]],
  "assets": *[_type in ["sanity.imageAsset", "sanity.fileAsset"]]{_id,url,originalFilename,mimeType,size,metadata{dimensions}}
}`;

export const reviewContentTag = "sanity-review-content";

/** Check the untouched Sanity document before adding dereferenced assets. */
function verifiedDocument(document: ReviewDocument): ReviewDocument {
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

function hydrateMedia(
  value: unknown,
  assets: ReadonlyMap<string, Asset>,
): unknown {
  if (Array.isArray(value))
    return value.map((item) => hydrateMedia(item, assets));
  if (!value || typeof value !== "object") return value;
  const object = value as Record<string, unknown>;
  return Object.fromEntries(
    Object.entries(object).map(([key, item]) => {
      if (key !== "asset") return [key, hydrateMedia(item, assets)];
      const asset = assets.get(referenceId(item) ?? "");
      return [key, asset ? { ...asset, ...asset.metadata?.dimensions } : null];
    }),
  );
}

/** All content adapters use the same raw reads and verified decisions. */
export function prepareReviewDocuments(
  snapshot: ReviewSnapshot,
  options: PreviewOptions,
) {
  const assets = new Map(snapshot.assets.map((asset) => [asset._id, asset]));
  return snapshot.documents
    .filter((document) => options.allowPreview || !isDraft(document))
    .map(
      (document) =>
        hydrateMedia(verifiedDocument(document), assets) as ReviewDocument,
    );
}

export const readReviewSnapshot = cache(
  async (preview = false): Promise<ReviewSnapshot> => {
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
    const { result } = (await response.json()) as { result: ReviewSnapshot };
    if (!Array.isArray(result?.documents) || !Array.isArray(result?.assets))
      throw new Error("Invalid Sanity review response.");
    return result;
  },
);
