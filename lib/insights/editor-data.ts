import { hasText } from "@/lib/content";
import {
  addressedRecords,
  cleanList,
  cleanText,
  referenceId,
  referenceKeys,
  resolveReferences,
  type AddressedDocument,
  type References,
} from "@/lib/editor/records";
import { readTimeMinutes, validInsightImage } from "@/lib/insights/article";
import { contentIssues, isFields } from "@/lib/insights/content-rules";
import type { PreviewOptions } from "@/lib/publication";
import {
  insightTypes,
  type InsightDownload,
  type InsightImage,
  type InsightSource,
} from "@/types/insights";
import type { InsightContent, InsightData } from "@/lib/insights/repository";

type EditorImage = Partial<
  Omit<InsightImage, "src" | "width" | "height" | "focalPoint">
> & {
  asset?: { url?: string; width?: number; height?: number } | null;
};

type EditorFile = {
  title?: string | null;
  asset?: {
    _id?: string;
    originalFilename?: string | null;
    mimeType?: string;
    size?: number;
  } | null;
};

/**
 * Fields needed after an Insights document and its assets are read. A draft
 * can be saved half finished, so any of them may be missing, and the text and
 * sources stay unchecked until `contentIssues` reads them.
 */
export type InsightEditorDocument = AddressedDocument &
  Partial<
    Omit<
      InsightSource,
      "id" | "authorIds" | "practiceIds" | "image" | "heroImage"
    >
  > & {
    body?: unknown;
    references?: unknown;
    authors?: References;
    practices?: References;
    image?: EditorImage | null;
    heroImage?: EditorImage | null;
    attachment?: EditorFile | null;
    /** Set when a list left the text out. */
    wordCount?: number | null;
    /** The images inside that text, still checked by the list. */
    textImages?: (EditorImage | null)[] | null;
  };

export type InsightEditorData = {
  documents: readonly InsightEditorDocument[];
  authorIds: ReadonlyMap<string, string>;
  practiceIds: ReadonlyMap<string, string>;
  homeArticles: References;
};

const fileFormats = new Map([
  ["application/pdf", "PDF"],
  ["text/plain", "TXT"],
]);

/** A download with its label and a supported file, or none. */
function normalizeDownload(
  file: EditorFile | null | undefined,
): InsightDownload | undefined {
  const asset = file?.asset;
  const title = cleanText(file?.title);
  const format = fileFormats.get(asset?.mimeType ?? "");
  const filename = cleanText(asset?.originalFilename);
  if (
    !asset?._id ||
    !title ||
    !format ||
    !filename ||
    /[/\\\p{Cc}]/u.test(filename) ||
    !filename.toLowerCase().endsWith(`.${format.toLowerCase()}`)
  )
    return undefined;

  return {
    assetId: asset._id,
    title,
    filename,
    format,
    sizeBytes:
      Number.isSafeInteger(asset.size) && (asset.size ?? 0) > 0
        ? asset.size
        : undefined,
  };
}

function normalizeImage(image: EditorImage | null | undefined) {
  if (!image?.asset || !hasText(image.credit)) return null;
  const { asset, ...fields } = image;
  return validInsightImage({
    ...fields,
    src: asset.url,
    width: asset.width,
    height: asset.height,
  } as InsightImage);
}

/** Images inside the text arrive with their file, like the main image. */
function normalizeBlock(block: unknown) {
  return isFields(block) &&
    block._type === "articleImage" &&
    isFields(block.image) &&
    "asset" in block.image
    ? { ...block, image: normalizeImage(block.image) }
    : block;
}

/** The text and sources, or undefined when a page could not render them. */
export function finishedContent(document: InsightEditorDocument) {
  const blocks: unknown[] = Array.isArray(document.body) ? document.body : [];
  const sources: unknown[] = Array.isArray(document.references)
    ? document.references
    : [];
  const content = {
    body: blocks.map(normalizeBlock),
    references: sources,
    download: normalizeDownload(document.attachment),
  } as InsightContent;
  return contentIssues(content).length ? undefined : content;
}

/** Every row resolves. A blank, malformed or deleted one does not. */
function allResolve(references: unknown, ids: ReadonlyMap<string, string>) {
  const list: unknown[] = Array.isArray(references) ? references : [];
  return list.every((reference) => ids.has(referenceId(reference) ?? ""));
}

/**
 * The article's fields once everything it needs is filled in, or null while it
 * is unfinished: a title, type, dates in order, text a page can render, at
 * least one author, and no broken reference or image.
 */
function finishedArticle(
  document: InsightEditorDocument,
  input: InsightEditorData,
) {
  const { title, type, publishedAt, revisedAt, authors, practices } = document;
  const isTextLeftOut = Boolean(document.wordCount);
  const content = isTextLeftOut ? null : finishedContent(document);
  const authorIds = resolveReferences(authors, input.authorIds);
  const image = normalizeImage(document.image);
  const heroImage = normalizeImage(document.heroImage);
  const hasBrokenTextImage = document.textImages?.some(
    (textImage) => !normalizeImage(textImage),
  );
  if (
    !hasText(title) ||
    !insightTypes.some(({ value }) => value === type) ||
    !type ||
    !publishedAt ||
    !Number.isFinite(Date.parse(publishedAt)) ||
    (revisedAt && !(Date.parse(revisedAt) >= Date.parse(publishedAt))) ||
    content === undefined ||
    !authorIds.length ||
    !allResolve(authors, input.authorIds) ||
    !allResolve(practices, input.practiceIds) ||
    (document.image && !image) ||
    (document.heroImage && !heroImage) ||
    hasBrokenTextImage
  )
    return null;

  return {
    source: {
      title,
      excerpt: cleanText(document.excerpt) ?? "",
      type,
      authorIds,
      practiceIds: resolveReferences(practices, input.practiceIds),
      publishedAt,
      revisedAt,
      keywords: cleanList(document.keywords),
      demoOnly: document.demoOnly === true,
      image,
      heroImage: heroImage ?? undefined,
      readTimeOverride:
        document.readTimeOverride ??
        (document.wordCount ? readTimeMinutes(document.wordCount) : undefined),
      relatedIds: document.relatedIds,
      seo: document.seo,
    },
    content,
  };
}

/**
 * Articles that may render, by the version rules People and the other editor
 * records use (`addressedRecords`). Public reads never open a draft. In the
 * preview, an unfinished draft, or one that tries to change its address,
 * leaves the published article in place.
 */
export function projectInsightEditorData(
  input: InsightEditorData,
  options: PreviewOptions,
): InsightData & { homeIds: string[] } {
  const records = addressedRecords(
    input.documents,
    options,
    (draft) => finishedArticle(draft, input) !== null,
  ).flatMap(({ id, slug, document }) => {
    const article = finishedArticle(document, input);
    return article && (options.allowPreview || !article.source.demoOnly)
      ? [{ id, slug, ...article }]
      : [];
  });
  return {
    index: records.map(({ slug, source }) => ({ id: slug, ...source })),
    bodies: Object.fromEntries(
      records.map(({ slug, content }) => [slug, content]),
    ),
    homeIds: resolveReferences(input.homeArticles, referenceKeys(records)),
  };
}
