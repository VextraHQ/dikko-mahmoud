import { cache } from "react";
import { unstable_cache } from "next/cache";
import { draftMode } from "next/headers";
import { siteConfig } from "@/content/site";
import { deploymentDataset } from "@/lib/editor/deployment";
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

/**
 * An empty mode uses the content in the code. A misspelled mode, or a missing
 * one on the launched live site, stops the build instead.
 */
export function cmsEnabled() {
  const mode = contentMode();
  if (contentModes.includes(mode)) return true;
  const isLaunched =
    siteConfig.indexable && deploymentDataset() === "production";
  if (mode || isLaunched)
    throw new Error("SANITY_CONTENT_MODE is missing or misspelled.");
  return false;
}

/**
 * The live site reads only production, and nothing else can. Review content
 * never renders on a site that search engines may index.
 */
export function cmsSettings() {
  const project = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset = contentMode();
  if (
    !cmsEnabled() ||
    !project ||
    !/^[a-z0-9-]+$/.test(project) ||
    process.env.NEXT_PUBLIC_SANITY_DATASET !== dataset ||
    dataset !== deploymentDataset() ||
    (dataset === "review" && siteConfig.indexable)
  )
    throw new Error("The website's Sanity dataset is not configured.");
  return { project, dataset };
}

export async function reviewPreview() {
  return cmsEnabled() && (await draftMode()).isEnabled;
}

const siteTypes = [
  "insight",
  "person",
  "practice",
  "office",
  "homePage",
  "siteSettings",
  "firmPage",
  "smePage",
  "faq",
  "legalDocument",
];

const query = `{
  "documents": *[_type in $types],
  "assets": *[_type in ["sanity.imageAsset", "sanity.fileAsset"]]{_id,url,originalFilename,mimeType,size,metadata{dimensions}}
}`;

export const cmsContentTag = "sanity-content";

/** Matters, examples and clients, which a client can ask to have removed. */
export const clientContentTag = "sanity-clients";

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
  types: string[],
): Promise<ReviewSnapshot> {
  const { project, dataset } = cmsSettings();
  if (!token) throw new Error("The website's Sanity token is missing.");
  const url = new URL(
    `https://${project}.api.sanity.io/v2025-02-19/data/query/${dataset}`,
  );
  url.searchParams.set("query", query);
  url.searchParams.set("$types", JSON.stringify(types));
  url.searchParams.set("perspective", perspective);
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(readTimeoutMs),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Sanity read failed (${response.status}).`);
  const { result } = (await response.json()) as { result: ReviewSnapshot };
  if (!Array.isArray(result?.documents) || !Array.isArray(result?.assets))
    throw new Error("Invalid Sanity response.");
  return result;
}

const fetchPublished = (types: string[]) =>
  fetchSnapshot(process.env.SANITY_API_READ_TOKEN, "published", types);

/** Keeps the last good copy when Sanity can't be read, until `tag` is cleared. */
function readCached(types: string[], tag: string) {
  const { project, dataset } = cmsSettings();
  return unstable_cache(() => fetchPublished(types), [project, dataset, tag], {
    revalidate: 60,
    tags: [tag],
  })();
}

/** With no copy to trust, the site shows no clients rather than an old one. */
async function readClients(): Promise<ReviewSnapshot> {
  try {
    return await readCached(clientConsentTypes, clientContentTag);
  } catch {
    console.error("Matters and clients are hidden until Sanity can be read");
    return { documents: [], assets: [] };
  }
}

async function readPublished(): Promise<ReviewSnapshot> {
  const [site, clients] = await Promise.all([
    readCached(siteTypes, cmsContentTag),
    readClients(),
  ]);
  return {
    documents: [...site.documents, ...clients.documents],
    assets: [...site.assets, ...clients.assets],
  };
}

const allTypes = [...siteTypes, ...clientConsentTypes];

export const readReviewSnapshot = cache((preview = false) =>
  preview
    ? fetchSnapshot(process.env.SANITY_API_PREVIEW_TOKEN, "raw", allTypes)
    : readPublished(),
);

/** Whether Sanity answers right now, without using the cached copy. */
export async function canReadPublishedContent() {
  try {
    await fetchPublished(allTypes);
    return true;
  } catch {
    return false;
  }
}
