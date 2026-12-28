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

export type ReviewSnapshot = { documents: ReviewDocument[] };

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
  if (mode || siteConfig.indexable)
    throw new Error("SANITY_CONTENT_MODE is missing or misspelled.");
  return false;
}

/** The live site reads only production, and nothing else can. */
export function cmsSettings() {
  const project = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset = contentMode();
  if (
    !cmsEnabled() ||
    !project ||
    !/^[a-z0-9-]+$/.test(project) ||
    process.env.NEXT_PUBLIC_SANITY_DATASET !== dataset ||
    dataset !== deploymentDataset()
  )
    throw new Error("The website's Sanity dataset is not configured.");
  return { project, dataset };
}

export async function reviewPreview() {
  return cmsEnabled() && (await draftMode()).isEnabled;
}

const siteTypes = [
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
const articleTypes = ["insight"];

const joined = (texts: string) => `array::join(array::compact(${texts}), " ")`;

/** An article's words, matching `articlePlainText`. */
const articleText = joined(`[
  array::join(string::split(pt::text(body), "\\n"), " "),
  ${joined("body[].title")},
  ${joined("body[].items[]")},
  ${joined("body[].caption")},
  ${joined("body[].headers[]")},
  ${joined("body[].rows[].cells[]")}
]`);

const attachment = `"attachment": attachment{
  ...,
  "asset": asset->{_id, originalFilename, mimeType, size}
}`;

/** Lists leave a published article's text out, so they stay small. */
const listQuery = `*[_type in $types]{
  ...,
  _type == "insight" => {${attachment}},
  _type == "insight" && !(_id in path("drafts.**")) => {
    "body": null,
    "references": null,
    "textImages": body[_type == "articleImage"].image,
    "wordCount": length(string::split(${articleText}, " ")[@ != ""])
  }
}`;

const articleQuery = `*[_type == "insight" && slug.current == $slug]{
  ...,
  ${attachment}
}`;

const articleTextsQuery = `*[_type == "insight" && slug.current in $slugs]{
  "slug": slug.current,
  "text": ${articleText}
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

/** Sanity's image ID holds the file's address and size. */
function imageFile(id: string | undefined, folder: string) {
  const match = /^image-([a-f0-9]+-(\d+)x(\d+))-([a-z0-9]+)$/.exec(id ?? "");
  if (!match) return null;
  const [, name, width, height, format] = match;
  return {
    url: `${folder}/${name}.${format}`,
    width: Number(width),
    height: Number(height),
  };
}

/** Swaps each image reference for its file. Files already read stay as they are. */
function withImageFiles(value: unknown, folder: string): unknown {
  if (Array.isArray(value))
    return value.map((item) => withImageFiles(item, folder));
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key,
      key === "asset" && referenceId(item)
        ? imageFile(referenceId(item), folder)
        : withImageFiles(item, folder),
    ]),
  );
}

/** All content adapters use the same reads and the same publishing rule. */
export function prepareReviewDocuments(
  snapshot: ReviewSnapshot,
  options: PreviewOptions,
) {
  return snapshot.documents
    .filter((document) => options.allowPreview || !isDraft(document))
    .map((document) => ({
      ...document,
      publicationStatus: recordStatus(document),
    }));
}

const readTimeoutMs = 8_000;

async function fetchSanity<Item>(
  perspective: "published" | "raw",
  query: string,
  params: Record<string, unknown>,
): Promise<Item[]> {
  const { project, dataset } = cmsSettings();
  const token =
    perspective === "raw"
      ? process.env.SANITY_API_PREVIEW_TOKEN
      : process.env.SANITY_API_READ_TOKEN;
  if (!token) throw new Error("The website's Sanity token is missing.");
  const url = new URL(
    `https://${project}.api.sanity.io/v2025-02-19/data/query/${dataset}`,
  );
  url.searchParams.set("query", query);
  for (const [name, value] of Object.entries(params))
    url.searchParams.set(`$${name}`, JSON.stringify(value));
  url.searchParams.set("perspective", perspective);
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(readTimeoutMs),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Sanity read failed (${response.status}).`);
  const { result } = (await response.json()) as { result: unknown };
  if (!Array.isArray(result)) throw new Error("Invalid Sanity response.");
  const folder = `https://cdn.sanity.io/images/${project}/${dataset}`;
  return withImageFiles(result, folder) as Item[];
}

/**
 * Keeps the last good copy when Sanity can't be read, until `tag` is cleared.
 * Next refuses a copy over 2 MB, so each read asks only for what it shows.
 */
function readCached<Item>(
  query: string,
  params: Record<string, unknown>,
  tag = cmsContentTag,
) {
  const { project, dataset } = cmsSettings();
  return unstable_cache(
    () => fetchSanity<Item>("published", query, params),
    [project, dataset, query, JSON.stringify(params)],
    { revalidate: 60, tags: [tag] },
  )();
}

const readList = (types: string[], tag?: string) =>
  readCached<ReviewDocument>(listQuery, { types }, tag);

/** With no copy to trust, the site shows no clients rather than an old one. */
async function readClients() {
  try {
    return await readList(clientConsentTypes, clientContentTag);
  } catch {
    console.error("Matters and clients are hidden until Sanity can be read");
    return [];
  }
}

async function readPublished() {
  const lists = await Promise.all([
    readList(siteTypes),
    readList(articleTypes),
    readClients(),
  ]);
  return lists.flat();
}

const allTypes = [...siteTypes, ...articleTypes, ...clientConsentTypes];

/** Every record, with the text of published articles left out. */
export const readReviewSnapshot = cache(
  async (preview = false): Promise<ReviewSnapshot> => ({
    documents: preview
      ? await fetchSanity<ReviewDocument>("raw", listQuery, { types: allTypes })
      : await readPublished(),
  }),
);

/** One published article with its text, sources and download. */
export async function readPublishedArticle(slug: string) {
  const [article] = await readCached<ReviewDocument>(articleQuery, { slug });
  return article;
}

const textsPerRead = 25;

/** The words of published articles, for search. */
export async function readArticleTexts(slugs: readonly string[]) {
  const sorted = [...slugs].sort();
  const groups = Array.from(
    { length: Math.ceil(sorted.length / textsPerRead) },
    (_, index) =>
      sorted.slice(index * textsPerRead, (index + 1) * textsPerRead),
  );
  const texts = await Promise.all(
    groups.map((group) =>
      readCached<{ slug: string; text: string }>(articleTextsQuery, {
        slugs: group,
      }),
    ),
  );
  return Object.fromEntries(texts.flat().map(({ slug, text }) => [slug, text]));
}

/** Whether Sanity answers right now, without using the cached copy. */
export async function canReadPublishedContent() {
  try {
    await fetchSanity("published", listQuery, { types: ["siteSettings"] });
    return true;
  } catch {
    return false;
  }
}
