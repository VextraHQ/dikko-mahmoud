import { contact } from "@/content/contact";
import { seniorityGroups, type Person } from "@/content/people";
import { practiceIndex } from "@/content/practice-index";
import { hasText } from "@/lib/content";
import {
  isPublishable,
  type PreviewOptions,
  type PublicationStatus,
} from "@/lib/publication";

// SERVER ONLY: turns People editor documents into the roster records the site
// already uses. Draft reads and approval stay on the server.

type Reference = { _ref: string };

/** Drafts can be saved before every field is filled in, so keys may be absent. */
type EditorSlug = { current?: string } | null;

/** An office or practice as Studio holds it: a label and a permanent key. */
export type ReferenceEditorDocument = {
  _id: string;
  title?: string;
  slug?: EditorSlug;
};

export type PersonEditorDocument = {
  _id: string;
  name?: string;
  slug?: EditorSlug;
  role?: string;
  seniority?: string;
  initials?: string;
  practices?: readonly Reference[];
  offices?: readonly Reference[];
  publicationStatus?: PublicationStatus;
};

export type PeopleEditorData = {
  people: readonly PersonEditorDocument[];
  practices: readonly ReferenceEditorDocument[];
  offices: readonly ReferenceEditorDocument[];
};

/** Lowercase words separated by hyphens, as used in addresses and `?office=`. */
export function isEditorSlug(value: string | undefined): value is string {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value ?? "");
}

/**
 * Profile addresses and office/practice keys stay as published: a draft may
 * set one, but never change it (the Insights article address rule).
 */
export function isPermanentKey(
  current: string | undefined,
  published?: string,
) {
  return isEditorSlug(current) && (!published || current === published);
}

/**
 * The existing practice catalogue and office records as reference targets.
 * Each document ID is the key with a type prefix, so references stay stable
 * when a label changes.
 */
export const localPracticeDocuments: ReferenceEditorDocument[] =
  practiceIndex.map(({ slug, title }) => ({
    _id: `practice-${slug}`,
    title,
    slug: { current: slug },
  }));

export const localOfficeDocuments: ReferenceEditorDocument[] =
  contact.offices.map(({ id, city }) => ({
    _id: `office-${id}`,
    title: city,
    slug: { current: id },
  }));

/** A draft and its published document share one identity. */
function documentId(id: string) {
  return id.replace(/^drafts\./, "");
}

/**
 * One version of each document. Public reads use published documents only.
 * The preview prefers a draft, unless it has no valid key or changes the
 * published one; then the published version (if any) stays.
 */
function selectVersions<Document extends { _id: string; slug?: EditorSlug }>(
  documents: readonly Document[],
  allowPreview: boolean,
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
    if (isPermanentKey(draft.slug?.current, published.get(id)?.slug?.current))
      versions.set(id, draft);
  }
  return versions;
}

/** Document ID to key, for reference targets that may render. */
function referenceKeys(
  documents: readonly ReferenceEditorDocument[],
  allowPreview: boolean,
) {
  return new Map(
    [...selectVersions(documents, allowPreview)].flatMap(([id, document]) => {
      const key = document.slug?.current;
      return isEditorSlug(key) ? [[id, key] as const] : [];
    }),
  );
}

/** Keys for references that still resolve, once each; others drop. */
function resolveReferences(
  references: readonly Reference[] = [],
  keys: ReadonlyMap<string, string>,
) {
  return [
    ...new Set(
      references.flatMap(({ _ref }) => keys.get(documentId(_ref)) ?? []),
    ),
  ];
}

/**
 * Listed people, in document order. A person needs firm approval (or a
 * pending record in the no-index preview), a name, role, initials, directory
 * group and a unique address. Missing, deleted, unknown or draft-only (in
 * public reads) practice and office references drop without removing the
 * person. An incomplete draft is skipped, never thrown on.
 */
export function projectPeopleEditorData(
  input: PeopleEditorData,
  { allowPreview }: PreviewOptions,
): Person[] {
  const versions = selectVersions(input.people, allowPreview);
  const slugCounts = new Map<string, number>();
  for (const document of versions.values()) {
    const slug = document.slug?.current;
    if (slug) slugCounts.set(slug, (slugCounts.get(slug) ?? 0) + 1);
  }
  const practiceKeys = referenceKeys(input.practices, allowPreview);
  const officeKeys = referenceKeys(input.offices, allowPreview);

  return [...versions].flatMap(([id, document]) => {
    const seniority = seniorityGroups.find(
      (group) => group.id === document.seniority,
    )?.id;
    const slug = document.slug?.current;
    if (
      !isPublishable(document.publicationStatus, { allowPreview }) ||
      !seniority ||
      !hasText(document.name) ||
      !hasText(document.role) ||
      !hasText(document.initials) ||
      !isEditorSlug(slug) ||
      slugCounts.get(slug) !== 1
    )
      return [];
    return [
      {
        id,
        slug,
        name: document.name.trim(),
        role: document.role.trim(),
        seniority,
        initials: document.initials.trim(),
        practiceIds: resolveReferences(document.practices, practiceKeys),
        officeIds: resolveReferences(document.offices, officeKeys),
        portrait: null,
      },
    ];
  });
}
