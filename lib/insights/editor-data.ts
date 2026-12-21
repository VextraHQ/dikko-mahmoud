import { hasText } from "@/lib/content";
import {
  addressedRecords,
  referenceId,
  referenceKeys,
  resolveReferences,
  type AddressedDocument,
  type References,
} from "@/lib/editor/records";
import { articlePlainText, validInsightImage } from "@/lib/insights/article";
import type { PreviewOptions } from "@/lib/publication";
import {
  insightTypes,
  type InsightDownload,
  type InsightImage,
  type InsightSource,
} from "@/types/insights";
import type { InsightContent, InsightData } from "@/lib/insights/repository";

type EditorImage = Omit<
  InsightImage,
  "src" | "width" | "height" | "focalPoint"
> & {
  asset: { url: string; width: number; height: number };
};

type EditorFile = {
  title: string;
  asset?: {
    _id: string;
    originalFilename: string;
    mimeType: string;
    size?: number;
  } | null;
};

/**
 * Fields needed after an Insights document and its assets are read. A draft
 * can be saved half finished, so any of them may be missing.
 */
export type InsightEditorDocument = AddressedDocument &
  Partial<
    Omit<
      InsightSource,
      "id" | "authorIds" | "practiceIds" | "image" | "heroImage"
    > &
      Pick<InsightContent, "body" | "references">
  > & {
    authors?: References;
    practices?: References;
    image?: EditorImage | null;
    heroImage?: EditorImage | null;
    attachment?: EditorFile;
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

function normalizeDownload(file?: EditorFile): InsightDownload | undefined {
  const asset = file?.asset;
  const title = file?.title.trim();
  const format = asset && fileFormats.get(asset.mimeType);
  const filename = asset?.originalFilename.trim();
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
  if (!image?.asset || !image.credit?.trim()) return null;
  const { asset, ...fields } = image;
  return validInsightImage({
    ...fields,
    src: asset.url,
    width: asset.width,
    height: asset.height,
  });
}

/** Every row resolves. A blank, malformed or deleted one does not. */
function allResolve(references: unknown, ids: ReadonlyMap<string, string>) {
  const list: unknown[] = Array.isArray(references) ? references : [];
  return list.every((reference) => ids.has(referenceId(reference) ?? ""));
}

/**
 * The article's fields once everything it needs is filled in, or null while it
 * is unfinished: a title, type, date, text, at least one author, and no
 * broken reference or image.
 */
function finishedArticle(
  document: InsightEditorDocument,
  input: InsightEditorData,
) {
  const { title, type, publishedAt, body, authors, practices } = document;
  const authorIds = resolveReferences(authors, input.authorIds);
  const image = normalizeImage(document.image);
  const heroImage = normalizeImage(document.heroImage);
  if (
    !hasText(title) ||
    !insightTypes.some(({ value }) => value === type) ||
    !type ||
    !publishedAt ||
    !Number.isFinite(Date.parse(publishedAt)) ||
    !Array.isArray(body) ||
    !hasText(articlePlainText(body)) ||
    !authorIds.length ||
    !allResolve(authors, input.authorIds) ||
    !allResolve(practices, input.practiceIds) ||
    (document.image && !image) ||
    (document.heroImage && !heroImage)
  )
    return null;

  return {
    source: {
      title,
      excerpt: document.excerpt ?? "",
      type,
      authorIds,
      practiceIds: resolveReferences(practices, input.practiceIds),
      publishedAt,
      revisedAt: document.revisedAt,
      keywords: document.keywords ?? [],
      demoOnly: document.demoOnly === true,
      image,
      heroImage: heroImage ?? undefined,
      readTimeOverride: document.readTimeOverride,
      relatedIds: document.relatedIds,
      seo: document.seo,
    },
    content: {
      body,
      references: document.references ?? [],
      download: normalizeDownload(document.attachment),
    },
  };
}

/**
 * Articles that may render, by the version rules People and the other editor
 * records use (`addressedRecords`). Unfinished documents are set aside first,
 * so an unfinished draft, like one that tries to change its address, leaves
 * the published article in the preview.
 */
export function projectInsightEditorData(
  input: InsightEditorData,
  options: PreviewOptions,
): InsightData & { homeIds: string[] } {
  const articles = new Map(
    input.documents.flatMap((document) => {
      const article = finishedArticle(document, input);
      return article ? [[document, article] as const] : [];
    }),
  );
  const records = addressedRecords([...articles.keys()], options).flatMap(
    ({ id, slug, document }) => {
      const article = articles.get(document);
      return article && (options.allowPreview || !article.source.demoOnly)
        ? [{ id, slug, ...article }]
        : [];
    },
  );
  return {
    index: records.map(({ slug, source }) => ({ id: slug, ...source })),
    bodies: Object.fromEntries(
      records.map(({ slug, content }) => [slug, content]),
    ),
    homeIds: resolveReferences(input.homeArticles, referenceKeys(records)),
  };
}
