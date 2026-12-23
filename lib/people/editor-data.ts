import { contact } from "@/content/contact";
import { seniorityGroups, type Person } from "@/content/people";
import { practiceIndex } from "@/content/practice-index";
import type { ProfileManifestEntry } from "@/content/profile-manifest";
import type { PersonProfile } from "@/content/profiles";
import { hasText } from "@/lib/content";
import {
  listedPracticeKeys,
  type PracticeEditorDocument,
} from "@/lib/editor/practices";
import {
  addressedRecords,
  byListOrder,
  cleanList,
  cleanText,
  projectImage,
  referenceKeys,
  resolveReferences,
  type AddressedDocument,
  type EditorImage,
  type References,
} from "@/lib/editor/records";
import {
  listedOfficeKeys,
  type OfficeEditorDocument,
} from "@/lib/editor/settings";
import { isCompleteProfile } from "@/lib/people/profiles";
import {
  normalizeProfileLinks,
  type ProfileLink,
} from "@/lib/people/profile-links";
import type { PreviewOptions } from "@/lib/publication";

// SERVER ONLY: turns People editor documents into the roster and profile
// records the site already uses. Draft reads and approval stay on the server.

export type PersonEditorDocument = AddressedDocument & {
  name?: string;
  role?: string;
  seniority?: string;
  initials?: string;
  order?: number;
  portrait?: EditorImage | null;
  practices?: References;
  offices?: References;
  introduction?: string;
  fullName?: string;
  shortName?: string;
  postnominals?: readonly string[];
  summary?: string;
  biography?: readonly string[];
  milestones?: readonly { year?: string; description?: string }[];
  focus?: readonly string[];
  qualifications?: readonly string[];
  links?: readonly Partial<ProfileLink>[];
};

export type PeopleEditorData = {
  people: readonly PersonEditorDocument[];
  practices: readonly PracticeEditorDocument[];
  offices: readonly OfficeEditorDocument[];
};

/**
 * The existing practice catalogue and office records as reference targets.
 * Each document ID is the key with a type prefix, so references stay stable
 * when a label changes. They are Pending until the firm confirms them.
 */
export const localPracticeDocuments: PracticeEditorDocument[] =
  practiceIndex.map(({ slug, title, category, summary }) => ({
    _id: `practice-${slug}`,
    title,
    slug: { current: slug },
    category,
    summary,
    publicationStatus: "pending",
  }));

export const localOfficeDocuments: OfficeEditorDocument[] = contact.offices.map(
  ({ id, city, address }) => ({
    _id: `office-${id}`,
    title: city,
    slug: { current: id },
    address,
    publicationStatus: "pending",
  }),
);

function personCard(document: PersonEditorDocument) {
  return {
    seniority: seniorityGroups.find((group) => group.id === document.seniority)
      ?.id,
    name: cleanText(document.name),
    role: cleanText(document.role),
    initials: cleanText(document.initials),
  };
}

/**
 * Listed people in list order, with the document each came from. A person
 * needs firm approval (or a pending record in the no-index preview), a name,
 * role, initials, directory group and a unique address. An incomplete draft
 * leaves any published card in place.
 */
export function listedPeople(
  documents: readonly PersonEditorDocument[],
  options: PreviewOptions,
) {
  return addressedRecords(documents, options, (draft) =>
    Object.values(personCard(draft)).every(Boolean),
  )
    .flatMap(({ id, slug, document }) => {
      const { seniority, name, role, initials } = personCard(document);
      return seniority && name && role && initials
        ? [{ id, slug, document, seniority, name, role, initials }]
        : [];
    })
    .sort(
      byListOrder(
        ({ document }) => document.order,
        ({ name }) => name,
      ),
    );
}

/** Document ID to person ID, for pages that feature people by reference. */
export function listedPersonIds(
  people: readonly PersonEditorDocument[],
  options: PreviewOptions,
) {
  return referenceKeys(listedPeople(people, options));
}

/**
 * The roster. The person's permanent address is also their ID. Blank,
 * malformed, deleted and unlisted practice and office references drop without
 * removing the person; practices and offices follow the same rules as their
 * own pages (`listedPractices`, `listedOffices`).
 */
export function projectPeopleEditorData(
  input: PeopleEditorData,
  options: PreviewOptions,
): Person[] {
  const practiceKeys = listedPracticeKeys(input.practices, options);
  const officeKeys = listedOfficeKeys(input.offices, options);

  return listedPeople(input.people, options).map(
    ({ slug, document, seniority, name, role, initials }) => ({
      id: slug,
      slug,
      name,
      role,
      seniority,
      initials,
      practiceIds: resolveReferences(document.practices, practiceKeys),
      officeIds: resolveReferences(document.offices, officeKeys),
      biography: cleanText(document.introduction),
      milestones: (document.milestones ?? []).flatMap(
        ({ year, description }) =>
          hasText(year) && hasText(description)
            ? [{ year: year.trim(), description: description.trim() }]
            : [],
      ),
      portrait: projectImage(document.portrait),
    }),
  );
}

/**
 * Profile bodies and their approval, in the shape `resolveProfile` reads. A
 * person without a biography stays in the roster but has no profile page.
 */
export function projectProfileEditorData(
  people: readonly PersonEditorDocument[],
  options: PreviewOptions,
) {
  const profiles: PersonProfile[] = [];
  const manifest: ProfileManifestEntry[] = [];
  for (const { slug, name, document } of listedPeople(people, options)) {
    const profile: PersonProfile = {
      personId: slug,
      fullName: cleanText(document.fullName) ?? name,
      shortName: cleanText(document.shortName),
      postnominals: cleanList(document.postnominals),
      summary: cleanText(document.summary),
      biography: cleanList(document.biography),
      qualifications: cleanList(document.qualifications),
      focus: cleanList(document.focus),
      links: normalizeProfileLinks(
        (document.links ?? []).map((link) => ({
          ...link,
          platform: link.platform ?? "",
          value: link.value ?? "",
        })),
      ),
    };
    if (!document.publicationStatus || !isCompleteProfile(profile)) continue;
    profiles.push(profile);
    manifest.push({
      personId: slug,
      publicationStatus: document.publicationStatus,
    });
  }
  return { profiles, manifest };
}
