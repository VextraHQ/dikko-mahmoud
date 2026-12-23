import {
  getPerson,
  peopleDirectory,
  seniorityGroups,
  type Person,
} from "@/content/people";
import { contact } from "@/content/contact";
import { practiceIndex } from "@/content/practice-index";
import { hasText } from "@/lib/content";
import type { DirectoryOption, DirectoryPerson } from "@/lib/people/directory";
import { resolveProfile } from "@/lib/people/profiles";
import { directoryPeople } from "@/lib/people/roster";
import type { PreviewOptions } from "@/lib/publication";

const practiceOptions = practiceIndex.map(({ slug, title }) => ({
  id: slug,
  title,
}));
const officeOptions = contact.offices.map(({ id, city }) => ({
  id,
  title: city,
}));

/** Known options for these IDs, once each, in the person's order. */
function resolveOptions(
  ids: readonly string[] = [],
  options: readonly DirectoryOption[],
) {
  return [...new Set(ids)].flatMap((id) =>
    options.filter((option) => option.id === id),
  );
}

/** Options someone listed actually holds, in catalogue order. */
function heldOptions(
  options: readonly DirectoryOption[],
  held: (person: DirectoryPerson) => readonly DirectoryOption[],
  people: readonly DirectoryPerson[],
) {
  return options.filter((option) =>
    people.some((person) => held(person).some((item) => item.id === option.id)),
  );
}

/**
 * Card fields plus confirmed practice and office labels. Unknown, deleted or
 * repeated IDs drop; the person stays listed.
 */
export function toDirectoryPerson(person: Person): DirectoryPerson {
  return projectDirectoryPerson(person, practiceOptions, officeOptions);
}

export function projectDirectoryPerson(
  person: Person,
  availablePractices: readonly DirectoryOption[],
  availableOffices: readonly DirectoryOption[],
): DirectoryPerson {
  const { id, slug, name, role, initials, portrait, seniority } = person;
  return {
    id,
    slug,
    name,
    role,
    initials,
    portrait,
    seniority,
    practices: resolveOptions(person.practiceIds, availablePractices),
    offices: resolveOptions(person.officeIds, availableOffices),
  };
}

/**
 * Everything the /people page needs, decided on the server: the listed people
 * (slim records) and only the filter options that actually narrow the list.
 * A role, practice or office nobody listed holds is never offered. Options
 * come from the whole eligible list, never filtered results, so choosing one
 * filter cannot remove another's selected option.
 */
export function peopleDirectoryData(
  options: PreviewOptions,
  people: readonly DirectoryPerson[] = directoryPeople(options).map((person) =>
    toDirectoryPerson(person),
  ),
  availablePractices: readonly DirectoryOption[] = practiceOptions,
  availableOffices: readonly DirectoryOption[] = officeOptions,
) {
  const roles = seniorityGroups.filter((group) =>
    people.some((person) => person.seniority === group.id),
  );
  const practices = heldOptions(availablePractices, (p) => p.practices, people);
  const offices = heldOptions(availableOffices, (p) => p.offices, people);
  // The toolbar also shows during the no-index preview (see showDirectoryToolbar).
  return { people, roles, practices, offices, preview: options.allowPreview };
}

export type PeopleDirectoryData = ReturnType<typeof peopleDirectoryData>;

/** Server-selected feature: the profile and the directory must both allow it. */
export function peopleDirectoryLeadership(
  options: PreviewOptions,
  listedPeople: readonly DirectoryPerson[],
) {
  const id = peopleDirectory.leadership.personId;
  if (!listedPeople.some((person) => person.id === id)) return null;
  const person = getPerson(id);
  if (!person || !hasText(person.biography)) return null;
  const profile = resolveProfile(person.slug, options);
  return profile ? { person, preview: profile.preview } : null;
}
