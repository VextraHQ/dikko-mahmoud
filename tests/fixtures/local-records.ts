// The site's own records written as editor documents, to prove the editor
// model holds everything the pages use today. They stay Pending, as they are
// on the site.
import { people } from "@/content/people";
import { practiceCatalogue } from "@/content/practice-catalogue";
import { profiles } from "@/content/profiles";
import type { PracticeEditorDocument } from "@/lib/editor/practices";
import type { PersonEditorDocument } from "@/lib/people/editor-data";

const pending = { publicationStatus: "pending" as const };
const references = (type: string, ids: readonly string[] = []) =>
  ids.map((id) => ({ _ref: `${type}-${id}` }));

export const localPeople: PersonEditorDocument[] = people.map(
  ({ id, slug, biography, practiceIds, officeIds, ...person }, index) => {
    const { personId, ...profile } =
      profiles.find((item) => item.personId === id) ?? {};
    return {
      ...person,
      ...profile,
      ...pending,
      _id: `person-${personId ?? id}`,
      slug: { current: slug },
      order: index + 1,
      portrait: null,
      introduction: biography,
      practices: references("practice", practiceIds),
      offices: references("office", officeIds),
    };
  },
);

export const localPractices: PracticeEditorDocument[] = practiceCatalogue.map(
  ({ slug, title, category, summary, detail }, index) => ({
    ...pending,
    _id: `practice-${slug}`,
    title,
    slug: { current: slug },
    category,
    summary,
    order: index + 1,
    introduction: detail?.introduction,
    needsHeading: detail?.needsHeading,
    needsDescription: detail?.needsDescription,
    needs: detail?.needs,
    services: detail?.services.map(({ title, description }) => ({
      title,
      description: description ?? undefined,
    })),
    contactPerson: references(
      "person",
      detail?.contactId ? [detail.contactId] : [],
    )[0],
    people: references("person", detail?.peopleIds),
  }),
);
