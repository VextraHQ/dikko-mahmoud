import { describe, expect, it } from "vitest";
import { people } from "@/content/people";
import {
  getPracticeSections,
  practiceCatalogue,
} from "@/content/practice-catalogue";
import { profiles } from "@/content/profiles";
import {
  projectPracticeEditorData,
  type PracticeEditorDocument,
} from "@/lib/editor/practices";
import { toDirectoryPerson } from "@/lib/people/directory-data";
import {
  listedPersonIds,
  projectPeopleEditorData,
  projectProfileEditorData,
  type PersonEditorDocument,
} from "@/lib/people/editor-data";
import { profileSectionLinks, resolveProfile } from "@/lib/people/profiles";
import { localPeople, localPractices } from "./fixtures/local-records";
import { peopleEditorFixture } from "./fixtures/people-editor";

const preview = { allowPreview: true };
const launch = { allowPreview: false };

const portrait = {
  asset: { url: "https://cdn.example.com/test-person.jpg" },
  alt: "Test Person beside a window",
  hotspot: { x: 0.25, y: 0.1 },
};

const person: PersonEditorDocument = {
  _id: "person-test-full",
  name: "Test Person",
  slug: { current: "test-person" },
  role: "Associate",
  seniority: "associate",
  initials: "TP",
  portrait,
  practices: [{ _ref: "practice-test" }],
  fullName: "Test Person Full",
  shortName: "Test",
  postnominals: ["TEST", " "],
  summary: "Sample summary.",
  biography: ["Sample paragraph one.", "Sample paragraph two."],
  milestones: [{ year: "2020", description: "Sample milestone" }, {}],
  focus: ["Sample focus"],
  qualifications: ["Sample qualification"],
  links: [
    { platform: "website", value: "https://example.com" },
    { platform: "email", value: "test@example.com" },
    { platform: "linkedin", value: "not a link" },
    {},
  ],
  publicationStatus: "approved",
};

const practice: PracticeEditorDocument = {
  _id: "practice-test",
  title: "Test practice",
  slug: { current: "test-practice" },
  category: "Advisory",
  summary: "Sample summary.",
  introduction: "Sample introduction.",
  needsHeading: "Sample heading.",
  needsDescription: "Sample description.",
  needs: ["Sample need"],
  services: [{ title: "Sample service" }, { description: "No title" }],
  contactPerson: { _ref: "person-test-full" },
  people: [{ _ref: "person-test-full" }, { _ref: "person-deleted" }],
  publicationStatus: "approved",
};

const draftOf = <Document extends { _id: string }>(
  document: Document,
  changes: Partial<Document>,
) => ({ ...document, ...changes, _id: `drafts.${document._id}` });

const roster = (
  documents: readonly PersonEditorDocument[],
  options = preview,
) =>
  projectPeopleEditorData(
    { ...peopleEditorFixture, people: documents },
    options,
  );

const profileOf = (
  documents: readonly PersonEditorDocument[],
  options = preview,
) =>
  resolveProfile("test-person", options, {
    people: roster(documents, options),
    ...projectProfileEditorData(documents, options),
  });

const catalogue = (
  practices: readonly PracticeEditorDocument[],
  documents: readonly PersonEditorDocument[] = [person],
  options = preview,
) =>
  projectPracticeEditorData(
    practices,
    listedPersonIds(documents, options),
    options,
  );

describe("today's records through the editor model", () => {
  it("returns the same people and profiles in the same order", () => {
    const projected = roster(localPeople);
    expect(projected.map(({ slug }) => slug)).toEqual(
      people.map(({ slug }) => slug),
    );
    people.forEach((record, index) =>
      expect(projected[index]).toMatchObject(record),
    );
    const local = projectProfileEditorData(localPeople, preview).profiles;
    profiles.forEach((profile, index) =>
      expect(local[index]).toMatchObject(profile),
    );
  });

  it("invents no practice or office assignment", () => {
    for (const { practiceIds, officeIds } of roster(localPeople)) {
      expect(practiceIds).toEqual([]);
      expect(officeIds).toEqual([]);
    }
  });

  it("returns the same practices, leaving examples for their own consent", () => {
    const projected = catalogue(localPractices, localPeople);
    const withoutExamples = practiceCatalogue.map(({ detail, ...record }) => ({
      ...record,
      image: undefined,
      detail: detail && { ...detail, experience: undefined },
    }));
    expect(projected).toEqual(withoutExamples);
  });

  it("publishes none of them before the firm approves", () => {
    expect(roster(localPeople, launch)).toEqual([]);
    expect(projectProfileEditorData(localPeople, launch).profiles).toEqual([]);
    expect(catalogue(localPractices, localPeople, launch)).toEqual([]);
  });
});

describe("one person on every page that shows them", () => {
  it("fills the card, the profile page and the practice page", () => {
    const [record] = roster([person], launch);
    expect(toDirectoryPerson(record)).toMatchObject({
      name: "Test Person",
      portrait: { src: portrait.asset.url, position: "25% 10%" },
    });

    const profile = profileOf([person], launch);
    expect(profile).toMatchObject({
      preview: false,
      shortName: "Test",
      personalEmail: "test@example.com",
      person: {
        milestones: [{ year: "2020", description: "Sample milestone" }],
      },
      profile: { fullName: "Test Person Full", postnominals: ["TEST"] },
    });
    expect(profile?.links.map(({ platform }) => platform)).toEqual([
      "email",
      "website",
    ]);

    const [page] = catalogue([practice], [person], launch);
    expect(page.detail).toMatchObject({
      contactId: record.id,
      peopleIds: [record.id],
    });
  });

  it("hides a withheld person everywhere", () => {
    const withheld = { ...person, publicationStatus: "withheld" as const };
    expect(roster([withheld])).toEqual([]);
    expect(profileOf([withheld])).toBeNull();
    const [page] = catalogue([practice], [withheld]);
    expect(page.detail).toMatchObject({ contactId: undefined, peopleIds: [] });
  });

  it("keeps the approved profile public while a draft is reviewed", () => {
    const documents = [
      person,
      draftOf(person, {
        summary: "Edited summary.",
        publicationStatus: "pending",
      }),
    ];
    expect(profileOf(documents, launch)?.profile.summary).toBe(
      "Sample summary.",
    );
    expect(profileOf(documents)).toMatchObject({
      preview: true,
      profile: { summary: "Edited summary." },
    });
  });
});

describe("blank and unfinished fields", () => {
  const card = {
    _id: person._id,
    name: person.name,
    slug: person.slug,
    role: person.role,
    seniority: person.seniority,
    initials: person.initials,
    publicationStatus: person.publicationStatus,
  };

  it("lists a person without a biography but gives them no profile page", () => {
    expect(roster([card], launch)).toHaveLength(1);
    expect(profileOf([card], launch)).toBeNull();
  });

  it("leaves out blank profile sections and reuses the name", () => {
    const profile = profileOf([{ ...card, biography: ["Sample."] }], launch);
    expect(profile).toMatchObject({
      shortName: "Test Person",
      links: [],
      profile: { fullName: "Test Person" },
    });
    expect(profile && profileSectionLinks(profile)).toHaveLength(2);
  });

  it("falls back to initials unless a portrait has alt text", () => {
    for (const image of [
      null,
      { ...portrait, alt: " " },
      { alt: portrait.alt },
      { ...portrait, asset: { url: "javascript:alert(1)" } },
    ])
      expect(roster([{ ...card, portrait: image }])[0].portrait).toBeNull();
  });

  it("orders numbered people first, then by name", () => {
    const at = (key: string, name: string, order?: number) => ({
      ...card,
      _id: key,
      slug: { current: key },
      name,
      order,
    });
    const listed = roster([
      at("c", "C"),
      at("second", "A", 2),
      at("b", "B"),
      at("first", "Z", 1),
    ]);
    expect(listed.map(({ id }) => id)).toEqual(["first", "second", "b", "c"]);
  });

  it("shows only the practice summary until all opening texts exist", () => {
    for (const field of ["introduction", "needsHeading", "needsDescription"]) {
      const [record] = catalogue([{ ...practice, [field]: " " }]);
      expect(record.detail).toBeUndefined();
      expect(getPracticeSections(record).map(({ id }) => id)).toEqual([
        "needs",
        "working-together",
      ]);
    }
  });

  it("keeps a service without a description and drops one without a name", () => {
    expect(catalogue([practice])[0].detail?.services).toEqual([
      { title: "Sample service", description: null },
    ]);
  });

  it("skips practices that are withheld, unfinished or change address", () => {
    expect(catalogue([{ ...practice, publicationStatus: "withheld" }])).toEqual(
      [],
    );
    expect(catalogue([{ ...practice, category: "Other" }])).toEqual([]);
    const renamed = draftOf(practice, { slug: { current: "new-address" } });
    expect(catalogue([practice, renamed])[0].slug).toBe("test-practice");
  });

  it("drops an unapproved practice or office from an approved person", () => {
    const listed = (status: "approved" | "pending") =>
      projectPeopleEditorData(
        {
          people: [{ ...person, offices: [{ _ref: "office-test" }] }],
          practices: [{ ...practice, publicationStatus: status }],
          offices: [
            {
              _id: "office-test",
              title: "Test office",
              slug: { current: "test-office" },
              address: "Sample address",
              publicationStatus: status,
            },
          ],
        },
        launch,
      )[0];
    expect(listed("approved")).toMatchObject({
      practiceIds: ["test-practice"],
      officeIds: ["test-office"],
    });
    expect(listed("pending")).toMatchObject({ practiceIds: [], officeIds: [] });
  });
});
