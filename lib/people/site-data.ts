import { cache } from "react";
import { readSiteContent } from "@/lib/editor/site-content";
import { listedOfficeKeys } from "@/lib/editor/settings";
import { addressedRecords } from "@/lib/editor/records";
import {
  peopleDirectoryData,
  projectDirectoryPerson,
} from "@/lib/people/directory-data";
import { relatedProfiles, resolveProfile } from "@/lib/people/profiles";
import { previewOptions } from "@/lib/preview";
import { peopleDirectory } from "@/content/people";

/** The popup and standalone profile share the same source and approval rules. */
export const getSiteProfile = cache(async (slug: string) => {
  const content = await readSiteContent();
  return content
    ? resolveProfile(slug, content.options, {
        people: content.people,
        ...content.profiles,
      })
    : resolveProfile(slug, previewOptions);
});

export async function getSiteRelatedProfiles(slug: string) {
  const content = await readSiteContent();
  return content
    ? content.people
        .filter(
          (person) =>
            person.slug !== slug &&
            content.profiles.manifest.some(
              (entry) => entry.personId === person.id,
            ),
        )
        .map((person) => ({ ...person, profileAvailable: true }))
    : relatedProfiles(slug, previewOptions);
}

export async function getSiteDirectory() {
  const content = await readSiteContent();
  if (!content)
    return { data: peopleDirectoryData(previewOptions), feature: undefined };
  const practiceOptions = content.practices.map((practice) => ({
    id: practice.slug,
    title: practice.title,
  }));
  const officeKeys = listedOfficeKeys(content.offices, content.options);
  const officeOptions = addressedRecords(
    content.offices,
    content.options,
  ).flatMap(({ id, document }) => {
    const slug = officeKeys.get(id);
    return slug && document.title ? [{ id: slug, title: document.title }] : [];
  });
  const people = content.people.map((person) => ({
    ...projectDirectoryPerson(person, practiceOptions, officeOptions),
    profileAvailable: content.profiles.manifest.some(
      (entry) => entry.personId === person.id,
    ),
  }));
  const data = peopleDirectoryData(
    content.options,
    people,
    practiceOptions,
    officeOptions,
  );
  const leader = content.people.find(
    (person) =>
      person.id === peopleDirectory.leadership.personId && person.biography,
  );
  const profile = leader ? await getSiteProfile(leader.slug) : null;
  return {
    data,
    feature:
      leader && profile ? { person: leader, preview: profile.preview } : null,
  };
}
