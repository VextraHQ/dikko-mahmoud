import { referenceId, type References } from "@/lib/editor/records";
import { validInsightImage } from "@/lib/insights/article";
import { isPublishable, type PublicationStatus } from "@/lib/publication";
import type {
  InsightDownload,
  InsightImage,
  InsightSource,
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

/** Fields needed after an Insights document and its assets are read. */
export type InsightEditorDocument = Omit<
  InsightSource,
  "id" | "authorIds" | "practiceIds" | "image" | "heroImage" | "demoOnly"
> &
  Pick<InsightContent, "body" | "references"> & {
    _id: string;
    slug: { current: string };
    publicationStatus?: PublicationStatus;
    demoOnly?: boolean;
    authors: References;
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

/** A list that is not a list counts as empty. */
function referenceList(references: unknown): readonly unknown[] {
  return Array.isArray(references) ? references : [];
}

/** Resolved IDs only; a blank or malformed reference simply doesn't resolve. */
function resolveReferences(
  references: unknown,
  ids: ReadonlyMap<string, string>,
) {
  return referenceList(references).flatMap((reference) => {
    const id = ids.get(referenceId(reference) ?? "");
    return id ? [id] : [];
  });
}

/** A draft and its published document share an identity and one public slug. */
function documentId(id: string) {
  return id.replace(/^drafts\./, "");
}

export function stableInsightSlug(current: string, published?: string) {
  return (
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(current) &&
    (!published || current === published)
  );
}

export function projectInsightEditorData(
  input: InsightEditorData,
  { allowPreview }: { allowPreview: boolean },
): InsightData & { homeIds: string[] } {
  const published = new Map<string, InsightEditorDocument>();
  const drafts = new Map<string, InsightEditorDocument>();
  for (const document of input.documents) {
    if (document._id.startsWith("versions.")) continue;
    const id = documentId(document._id);
    (document._id === id ? published : drafts).set(id, document);
  }
  const versions = allowPreview
    ? new Map([...published, ...drafts])
    : published;
  const slugCounts = new Map<string, number>();
  for (const { slug } of versions.values())
    slugCounts.set(slug.current, (slugCounts.get(slug.current) ?? 0) + 1);
  const articleIds = new Map<string, string>();
  const index: InsightSource[] = [];
  const bodies: InsightData["bodies"] = {};

  for (const [id, document] of versions) {
    const slug = document.slug.current;
    if (
      !isPublishable(document.publicationStatus, { allowPreview }) ||
      (!allowPreview && document.demoOnly) ||
      !stableInsightSlug(slug, published.get(id)?.slug.current) ||
      slugCounts.get(slug) !== 1
    )
      continue;

    const authors = referenceList(document.authors);
    const practices = referenceList(document.practices);
    const authorIds = resolveReferences(authors, input.authorIds);
    const practiceIds = resolveReferences(practices, input.practiceIds);
    if (
      !authorIds.length ||
      authorIds.length !== authors.length ||
      practiceIds.length !== practices.length
    )
      continue;

    const image = normalizeImage(document.image);
    const heroImage = normalizeImage(document.heroImage);
    if ((document.image && !image) || (document.heroImage && !heroImage))
      continue;

    index.push({
      id: slug,
      title: document.title,
      excerpt: document.excerpt,
      type: document.type,
      authorIds,
      practiceIds,
      publishedAt: document.publishedAt,
      revisedAt: document.revisedAt,
      keywords: document.keywords,
      demoOnly: document.demoOnly === true,
      image,
      heroImage: heroImage ?? undefined,
      readTimeOverride: document.readTimeOverride,
      relatedIds: document.relatedIds,
      seo: document.seo,
    });
    bodies[slug] = {
      body: document.body,
      references: document.references,
      download: normalizeDownload(document.attachment),
    };
    articleIds.set(id, slug);
  }
  return {
    index,
    bodies,
    homeIds: resolveReferences(input.homeArticles, articleIds),
  };
}
