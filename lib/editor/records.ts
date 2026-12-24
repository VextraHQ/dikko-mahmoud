import { hasText } from "@/lib/content";
import { safeArticleHref } from "@/lib/insights/article";
import {
  isPublishable,
  type PreviewOptions,
  type PublicationStatus,
} from "@/lib/publication";

// Rules shared by every editor adapter: which version may render, permanent
// addresses, references and images. Drafts can be saved half finished, so any
// field may be missing.

/**
 * A reference as Studio saves it. An editor can add a row and never pick its
 * target, and a hand-edited or imported document can hold anything, so every
 * part may be missing.
 */
export type Reference = { _ref?: unknown } | null;

export type References = readonly Reference[] | null;

/** A group of texts an editor may leave unfinished. */
export type TextItem<Key extends string> = { [key in Key]?: string | null };

type EditorSlug = { current?: string } | null;

export type EditorDocument = {
  _id: string;
  publicationStatus?: PublicationStatus;
};

export type AddressedDocument = EditorDocument & { slug?: EditorSlug };

/** A document other records point to: a label and a permanent address. */
export type ReferenceEditorDocument = AddressedDocument & { title?: string };

export type EditorImage = {
  asset?: { url: string } | null;
  alt?: string;
  credit?: string;
  hotspot?: { x: number; y: number };
};

export const maxAddressLength = 96;

/** Lowercase words separated by hyphens, as used in addresses and `?office=`. */
export function isEditorSlug(value: string | undefined): value is string {
  return (
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value ?? "") &&
    (value ?? "").length <= maxAddressLength
  );
}

/** A draft may set an address or key, but never change the published one. */
export function isPermanentKey(
  current: string | undefined,
  published?: string,
) {
  return isEditorSlug(current) && (!published || current === published);
}

/** Records that name a client. Each needs its own client's consent. */
export const clientConsentTypes = ["matter", "practiceExample", "client"];

/** Unpublished versions never reach a public read. */
export const isDraft = ({ _id }: { _id: string }) =>
  /^(drafts|versions)\./.test(_id);

/** A draft and its published document share one identity. */
function documentId(id: string) {
  return id.replace(/^drafts\./, "");
}

/**
 * One version of each document. Public reads use published documents only.
 * The preview prefers a draft, unless `canReplace` refuses it; then the
 * published version (if any) stays.
 */
export function selectVersions<Document extends EditorDocument>(
  documents: readonly Document[],
  { allowPreview }: PreviewOptions,
  canReplace: (draft: Document, published?: Document) => boolean = () => true,
) {
  const published = new Map<string, Document>();
  const drafts = new Map<string, Document>();
  for (const document of documents) {
    if (document._id.startsWith("versions.")) continue;
    const id = documentId(document._id);
    (document._id === id ? published : drafts).set(id, document);
  }
  if (!allowPreview) return published;
  const versions = new Map(published);
  for (const [id, draft] of drafts) {
    if (canReplace(draft, published.get(id))) versions.set(id, draft);
  }
  return versions;
}

/** Records that may render, for kinds without an address. */
export function publishableRecords<Document extends EditorDocument>(
  documents: readonly Document[],
  options: PreviewOptions,
) {
  return [...selectVersions(documents, options)].flatMap(([id, document]) =>
    isPublishable(document.publicationStatus, options)
      ? [{ id, document }]
      : [],
  );
}

/** The one document with this fixed ID, once it may render. */
export function fixedRecord<Document extends EditorDocument>(
  documents: readonly Document[],
  id: string,
  options: PreviewOptions,
) {
  return publishableRecords(documents, options).find(
    (record) => record.id === id,
  )?.document;
}

/**
 * Records that may render, with a valid address nobody else uses.
 * In the preview, a draft `isFinished` refuses leaves the published version in
 * place. The published address counts even when that version cannot render.
 */
export function addressedRecords<Document extends AddressedDocument>(
  documents: readonly Document[],
  options: PreviewOptions,
  isFinished: (draft: Document) => boolean = () => true,
) {
  const versions = selectVersions(
    documents,
    options,
    (draft, published) =>
      isPermanentKey(draft.slug?.current, published?.slug?.current) &&
      isFinished(draft),
  );
  const slugCounts = new Map<string, number>();
  for (const { slug } of versions.values()) {
    if (slug?.current)
      slugCounts.set(slug.current, (slugCounts.get(slug.current) ?? 0) + 1);
  }
  return [...versions].flatMap(([id, document]) => {
    const slug = document.slug?.current;
    return isPublishable(document.publicationStatus, options) &&
      isEditorSlug(slug) &&
      slugCounts.get(slug) === 1
      ? [{ id, slug, document }]
      : [];
  });
}

/** Document ID to address or key, for references that may render. */
export function referenceKeys(
  records: readonly { id: string; slug: string }[],
) {
  return new Map(records.map(({ id, slug }) => [id, slug]));
}

/** The referenced document, or undefined for a blank or malformed reference. */
export function referenceId(reference: unknown) {
  const ref =
    typeof reference === "object" && reference !== null && "_ref" in reference
      ? reference._ref
      : undefined;
  return typeof ref === "string" && hasText(ref) ? documentId(ref) : undefined;
}

/**
 * Values for references that still resolve, once each. Blank, malformed,
 * deleted and ineligible references drop, as does a list that is not a list.
 */
export function resolveReferences<Value>(
  references: unknown,
  values: ReadonlyMap<string, Value>,
) {
  const list: unknown[] = Array.isArray(references) ? references : [];
  return [
    ...new Set(
      list.flatMap((reference) => {
        const id = referenceId(reference);
        return id !== undefined && values.has(id)
          ? [values.get(id) as Value]
          : [];
      }),
    ),
  ];
}

/** Numbered records first, lowest number first; the rest follow by name. */
export function byListOrder<Item>(
  order: (item: Item) => number | null | undefined,
  name: (item: Item) => string | null | undefined,
) {
  return (a: Item, b: Item) =>
    (order(a) ?? Infinity) - (order(b) ?? Infinity) ||
    (name(a) ?? "").localeCompare(name(b) ?? "");
}

/** Trimmed text, or undefined when there is nothing to show. */
export function cleanText(value?: string | null) {
  return hasText(value) ? value.trim() : undefined;
}

export function cleanList(values: readonly string[] | null | undefined) {
  return (values ?? []).flatMap((value) => cleanText(value) ?? []);
}

/** The fields when all have content, or null so a section is never half shown. */
export function whenComplete<Fields extends object>(fields: Fields) {
  const isComplete = Object.values(fields).every((value) =>
    Array.isArray(value) ? value.length > 0 : Boolean(value),
  );
  return isComplete
    ? (fields as { [Key in keyof Fields]: NonNullable<Fields[Key]> })
    : null;
}

/** List items whose every listed text is filled in. */
export function completeItems<Key extends string>(
  items: readonly TextItem<Key>[] | undefined,
  keys: readonly Key[],
) {
  return (items ?? []).flatMap((item) => {
    const texts = keys.map((key) => [key, cleanText(item[key])] as const);
    return texts.every(([, text]) => text)
      ? [Object.fromEntries(texts) as Record<Key, string>]
      : [];
  });
}

/**
 * An image with a safe address and alt text, or null so the page keeps its
 * fallback. The focal point becomes the CSS position.
 */
export function projectImage(image: EditorImage | null | undefined) {
  const src = safeArticleHref(image?.asset?.url);
  const alt = cleanText(image?.alt);
  if (!src || !alt) return null;
  const { x, y } = image?.hotspot ?? {};
  const position =
    x !== undefined && y !== undefined ? `${x * 100}% ${y * 100}%` : undefined;
  return { src, alt, ...(position && { position }) };
}
