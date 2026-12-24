import { cache } from "react";
import { draftMode } from "next/headers";
import { siteConfig } from "@/content/site";
import {
  clientConsentTypes,
  isDraft,
  referenceId,
  type EditorDocument,
} from "@/lib/editor/records";
import type { PreviewOptions, PublicationStatus } from "@/lib/publication";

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

/** Production stays off until its settings are added at launch. */
const contentModes = ["review", "production"];

const contentMode = () => process.env.SANITY_CONTENT_MODE ?? "";

export function cmsEnabled() {
  return contentModes.includes(contentMode());
}

/**
 * The live site reads only production, and nothing else can. Review content
 * never renders on a site that search engines may index.
 */
export function cmsSettings() {
  const project = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset = contentMode();
  const isProduction = dataset === "production";
  if (
    !cmsEnabled() ||
    !project ||
    !/^[a-z0-9-]+$/.test(project) ||
    process.env.NEXT_PUBLIC_SANITY_DATASET !== dataset ||
    isProduction !== (process.env.VERCEL_ENV === "production") ||
    (!isProduction && siteConfig.indexable)
  )
    throw new Error("The website's Sanity dataset is not configured.");
  return { project, dataset };
}

export async function reviewPreview() {
  return cmsEnabled() && (await draftMode()).isEnabled;
}

const query = `{
  "documents": *[_type in ["insight", "person", "practice", "office", "homePage", "siteSettings", "firmPage", "smePage", "faq", "legalDocument", "matter", "client", "practiceExample"]],
  "assets": *[_type in ["sanity.imageAsset", "sanity.fileAsset"]]{_id,url,originalFilename,mimeType,size,metadata{dimensions}}
}`;

export const cmsContentTag = "sanity-content";

/**
 * Publishing in Sanity is the approval, so a draft previews as it will publish.
 * A record that names a client also needs the client's agreement.
 */
function recordStatus(document: ReviewDocument): PublicationStatus {
  const isAllowed =
    !clientConsentTypes.includes(document._type) ||
    document.clientConsent === true;
  if (isAllowed) return "approved";
  return isDraft(document) ? "pending" : "withheld";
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

/** All content adapters use the same reads and the same publishing rule. */
export function prepareReviewDocuments(
  snapshot: ReviewSnapshot,
  options: PreviewOptions,
) {
  const assets = new Map(snapshot.assets.map((asset) => [asset._id, asset]));
  return snapshot.documents
    .filter((document) => options.allowPreview || !isDraft(document))
    .map((document) => ({
      ...(hydrateMedia(document, assets) as ReviewDocument),
      publicationStatus: recordStatus(document),
    }));
}

const readTimeoutMs = 8_000;

async function fetchSnapshot(
  token: string | undefined,
  perspective: "published" | "raw",
  caching: RequestInit,
): Promise<ReviewSnapshot> {
  const { project, dataset } = cmsSettings();
  if (!token) throw new Error("The website's Sanity token is missing.");
  const url = new URL(
    `https://${project}.api.sanity.io/v2025-02-19/data/query/${dataset}`,
  );
  url.searchParams.set("query", query);
  url.searchParams.set("perspective", perspective);
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(readTimeoutMs),
    ...caching,
  });
  if (!response.ok) throw new Error(`Sanity read failed (${response.status}).`);
  const { result } = (await response.json()) as { result: ReviewSnapshot };
  if (!Array.isArray(result?.documents) || !Array.isArray(result?.assets))
    throw new Error("Invalid Sanity response.");
  return result;
}

export const readReviewSnapshot = cache((preview = false) =>
  preview
    ? fetchSnapshot(process.env.SANITY_API_PREVIEW_TOKEN, "raw", {
        cache: "no-store",
      })
    : fetchSnapshot(process.env.SANITY_API_READ_TOKEN, "published", {
        next: { revalidate: 60, tags: [cmsContentTag] },
      }),
);

/** Whether Sanity answers right now, without using the cached copy. */
export async function canReadPublishedContent() {
  try {
    await fetchSnapshot(process.env.SANITY_API_READ_TOKEN, "published", {
      cache: "no-store",
    });
    return true;
  } catch {
    return false;
  }
}
