import { describe, expect, it } from "vitest";
import { faqIntro } from "@/content/faqs";
import {
  projectPageFaqs,
  projectPracticeFaqs,
  type FaqEditorDocument,
} from "@/lib/editor/faqs";
import {
  projectMatterEditorData,
  type MatterEditorDocument,
} from "@/lib/editor/matters";
import {
  listedPracticeKeys,
  projectPracticeEditorData,
  type PracticeEditorDocument,
} from "@/lib/editor/practices";
import {
  referenceId,
  resolveReferences,
  type References,
} from "@/lib/editor/records";
import {
  listedOfficeKeys,
  projectHomeSelection,
  projectSiteSettings,
  type OfficeEditorDocument,
} from "@/lib/editor/settings";
import {
  listedPersonIds,
  projectPeopleEditorData,
  type PersonEditorDocument,
} from "@/lib/people/editor-data";
import type { PublicationStatus } from "@/lib/publication";
import {
  localMatters,
  localOffices,
  localPeople,
  localPractices,
  localSettings,
} from "./fixtures/local-records";

const preview = { allowPreview: true };
const launch = { allowPreview: false };

const withStatus = <Document extends object>(
  document: Document,
  publicationStatus: PublicationStatus,
) => ({ ...document, publicationStatus });
const approved = <Document extends object>(document: Document) =>
  withStatus(document, "approved");

/** What a hand-edited or half-finished document can hold. */
const malformed = [
  null,
  {},
  { _ref: "" },
  { _ref: "   " },
  { _ref: 42 },
  { _type: "reference" },
] as unknown as References;

const practices = localPractices.map(approved);
const offices = localOffices.map(approved);
const [firstPractice] = practices;
const [firstOffice] = offices;

describe("reference resolution", () => {
  const values = new Map([
    ["practice-a", "a"],
    ["practice-b", "b"],
  ]);

  it("reads a reference's target, treating drafts as the same document", () => {
    expect(referenceId({ _ref: "practice-a" })).toBe("practice-a");
    expect(referenceId({ _ref: "drafts.practice-a" })).toBe("practice-a");
  });

  it("drops blank, malformed and unknown references, keeping order", () => {
    expect(
      resolveReferences(
        [
          ...(malformed ?? []),
          { _ref: "practice-b" },
          { _ref: "practice-deleted" },
          { _ref: "practice-a" },
          { _ref: "practice-b" },
        ],
        values,
      ),
    ).toEqual(["b", "a"]);
  });

  it.each([
    ["missing", undefined],
    ["null", null],
    ["a single reference instead of a list", { _ref: "practice-a" }],
    ["text", "practice-a"],
  ])("treats a %s list as empty", (_, references) => {
    expect(resolveReferences(references, values)).toEqual([]);
  });
});

describe("malformed references never break a page", () => {
  const person: PersonEditorDocument = {
    ...localPeople[0],
    publicationStatus: "approved",
    practices: malformed,
    offices: malformed,
  };

  it("keeps the person and drops the broken references", () => {
    const [listed] = projectPeopleEditorData(
      { people: [person], practices, offices },
      launch,
    );
    expect(listed).toMatchObject({ practiceIds: [], officeIds: [] });
  });

  it("keeps a practice whose contact, people and examples are broken", () => {
    const practice: PracticeEditorDocument = {
      ...firstPractice,
      contactPerson: { _ref: 42 } as never,
      people: "person-a" as never,
    };
    const [projected] = projectPracticeEditorData(
      [practice],
      listedPersonIds([person], launch),
      launch,
      {
        examples: [
          {
            _id: "example-broken",
            publicationStatus: "approved",
            practice: { _ref: null },
          },
        ],
      },
    );
    expect(projected.slug).toBe(firstPractice.slug?.current);
    expect(projected.detail?.contactId).toBeUndefined();
    expect(projected.detail?.peopleIds).toEqual([]);
    expect(projected.detail?.experience).toBeUndefined();
  });

  it("keeps Home, settings and matters working", () => {
    const home = projectHomeSelection(
      [{ _id: "homePage", people: malformed, practices: malformed }],
      listedPersonIds([person], launch),
      listedPracticeKeys(practices, launch),
      launch,
    );
    expect(home.personIds).toEqual([]);
    expect(home.practiceIds).toHaveLength(practices.length);

    const settings = projectSiteSettings(
      [approved({ ...localSettings, offices: malformed })],
      offices,
      launch,
    );
    expect(settings?.contact.offices).toEqual([]);

    const matter: MatterEditorDocument = {
      ...approved(localMatters[0]),
      practices: malformed,
    };
    const { experiences } = projectMatterEditorData(
      [matter],
      listedPracticeKeys(practices, launch),
      launch,
    );
    expect(experiences[0].practiceSlugs).toEqual([]);
  });
});

describe("one rule for which practices and offices are listed", () => {
  const unfinishedPractice: PracticeEditorDocument = {
    ...firstPractice,
    summary: " ",
  };
  const unfinishedOffice: OfficeEditorDocument = {
    ...firstOffice,
    address: "",
  };
  const practiceSlug = firstPractice.slug?.current;
  const officeKey = firstOffice.slug?.current;
  const person: PersonEditorDocument = {
    ...localPeople[0],
    publicationStatus: "approved",
    practices: [{ _ref: firstPractice._id }],
    offices: [{ _ref: firstOffice._id }],
  };
  const everywhere = (
    practiceList: readonly PracticeEditorDocument[],
    officeList: readonly OfficeEditorDocument[],
  ) => {
    const practiceKeys = listedPracticeKeys(practiceList, launch);
    const [listed] = projectPeopleEditorData(
      { people: [person], practices: practiceList, offices: officeList },
      launch,
    );
    return {
      catalogue: projectPracticeEditorData(practiceList, new Map(), launch).map(
        (practice) => practice.slug,
      ),
      home: projectHomeSelection(
        [{ _id: "homePage", practices: [{ _ref: firstPractice._id }] }],
        new Map(),
        practiceKeys,
        launch,
      ).practiceIds,
      matter: projectMatterEditorData(
        [
          {
            ...approved(localMatters[0]),
            practices: [{ _ref: firstPractice._id }],
          },
        ],
        practiceKeys,
        launch,
      ).experiences[0].practiceSlugs,
      contact: projectSiteSettings(
        [approved(localSettings)],
        officeList,
        launch,
      )?.contact.offices.map((office) => office.id),
      officeKeys: [...listedOfficeKeys(officeList, launch).values()],
      person: { practices: listed.practiceIds, offices: listed.officeIds },
    };
  };

  it("lists a complete practice and office on every page", () => {
    const shown = everywhere(practices, offices);
    expect(shown.catalogue).toContain(practiceSlug);
    expect(shown.home).toContain(practiceSlug);
    expect(shown.matter).toEqual([practiceSlug]);
    expect(shown.contact).toContain(officeKey);
    expect(shown.officeKeys).toContain(officeKey);
    expect(shown.person).toEqual({
      practices: [practiceSlug],
      offices: [officeKey],
    });
  });

  it("leaves an unfinished practice or office off every page", () => {
    const shown = everywhere(
      [unfinishedPractice, ...practices.slice(1)],
      [unfinishedOffice, ...offices.slice(1)],
    );
    expect(shown.catalogue).not.toContain(practiceSlug);
    expect(shown.home).not.toContain(practiceSlug);
    expect(shown.matter).toEqual([]);
    expect(shown.contact).not.toContain(officeKey);
    expect(shown.officeKeys).not.toContain(officeKey);
    expect(shown.person).toEqual({ practices: [], offices: [] });
  });
});

describe("practice questions", () => {
  const detailed = practices.find(
    (practice) => practice.slug?.current === "corporate-commercial-advisory",
  ) as PracticeEditorDocument;
  const withoutDetail = practices.find((practice) => !practice.introduction);
  const question = (
    id: string,
    fields: Partial<FaqEditorDocument> = {},
  ): FaqEditorDocument => ({
    _id: id,
    page: "practice",
    practice: { _ref: detailed._id },
    question: `Sample question ${id}?`,
    answer: "Sample answer.",
    publicationStatus: "approved",
    ...fields,
  });
  const faqsOn = (
    practice: PracticeEditorDocument,
    faqs: readonly FaqEditorDocument[],
    options = launch,
  ) =>
    projectPracticeEditorData([practice], new Map(), options, { faqs })[0]
      .detail?.faqs;

  it("shows a practice's own approved questions in order", () => {
    const faqs = faqsOn(detailed, [
      question("b", { order: 2 }),
      question("a", { order: 1 }),
      question("other", { practice: { _ref: "practice-other" } }),
    ]);
    expect(faqs).toEqual({
      heading: faqIntro.heading,
      description: faqIntro.description,
      items: [
        expect.objectContaining({ id: "a" }),
        expect.objectContaining({ id: "b" }),
      ],
    });
  });

  it("hides the section until a question is approved and complete", () => {
    const pending = withStatus(question("pending"), "pending");
    expect(faqsOn(detailed, [])).toBeUndefined();
    expect(faqsOn(detailed, [pending])).toBeUndefined();
    expect(faqsOn(detailed, [pending], preview)?.items).toHaveLength(1);
    expect(
      faqsOn(detailed, [question("blank", { answer: "" })]),
    ).toBeUndefined();
    expect(
      faqsOn(detailed, [withStatus(question("no"), "withheld")], preview),
    ).toBeUndefined();
  });

  it("shows nowhere without a practice, and never on a general page", () => {
    const unassigned = [
      question("none", { practice: null }),
      question("broken", { practice: { _ref: 7 } }),
    ];
    expect(projectPracticeFaqs(unassigned, detailed._id, launch)).toEqual([]);
    expect(projectPageFaqs([question("a")], "practice-areas", launch)).toEqual(
      [],
    );
  });

  it("waits for a practice's page text, like the rest of its detail", () => {
    expect(withoutDetail).toBeDefined();
    const practice = withoutDetail as PracticeEditorDocument;
    const faqs = [question("a", { practice: { _ref: practice._id } })];
    expect(
      projectPracticeEditorData([practice], new Map(), launch, { faqs })[0]
        .detail,
    ).toBeUndefined();
  });
});
