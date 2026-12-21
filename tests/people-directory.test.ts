import { describe, expect, it } from "vitest";

import { people, seniorityGroups } from "@/content/people";
import {
  peopleDirectoryData,
  peopleDirectoryLeadership,
  toDirectoryPerson,
} from "@/lib/people/directory-data";
import {
  emptyFilters,
  directoryPresentation,
  filterPeople,
  filtersToSearch,
  groupPeople,
  hasActiveFilters,
  readFilters,
  showDirectoryToolbar,
} from "@/lib/people/directory";
import { projectPeopleEditorData } from "@/lib/people/editor-data";
import { normalizeText } from "@/lib/search";
import { personDocument } from "@/sanity/people-schema";
import { makeDirectoryPeople } from "./fixtures/directory-people";
import { peopleEditorFixture } from "./fixtures/people-editor";

const preview = { allowPreview: true };
const team = makeDirectoryPeople(60);
const valid = {
  practices: ["energy-oil-gas", "litigation-dispute-resolution"],
  roles: ["partner", "associate"],
  offices: ["abuja", "kano"],
};

describe("directory records", () => {
  it("sends card fields only, never biographies or milestones", () => {
    const record = toDirectoryPerson(people[0]);
    expect(Object.keys(record).sort()).toEqual(
      [
        "id",
        "initials",
        "name",
        "offices",
        "portrait",
        "practices",
        "role",
        "seniority",
        "slug",
      ].sort(),
    );
  });

  it("drops practice IDs that are not in the practice index", () => {
    const record = toDirectoryPerson({
      ...people[0],
      practiceIds: ["energy-oil-gas", "not-a-practice"],
    });
    expect(record.practices).toEqual([
      { id: "energy-oil-gas", title: "Energy, Oil & Gas" },
    ]);
  });

  it("puts every current partner in the Partners group", () => {
    expect(people.every((person) => person.seniority === "partner")).toBe(true);
  });
});

describe("filter options", () => {
  it("offers only roles and practices someone actually holds", () => {
    const current = peopleDirectoryData(preview);
    expect(current.roles.map((role) => role.id)).toEqual(["partner"]);
    expect(current.practices).toEqual([]);

    const large = peopleDirectoryData(preview, team);
    expect(large.roles.map((role) => role.id)).toEqual(
      seniorityGroups.map((group) => group.id),
    );
    expect(large.practices).toHaveLength(9);
  });
});

describe("directory leadership", () => {
  const listed = peopleDirectoryData(preview).people;

  it("selects only the configured, eligible profile for the server feature", () => {
    const feature = peopleDirectoryLeadership(preview, listed);
    expect(feature?.person.id).toBe("ab-mahmoud");
    expect(feature?.preview).toBe(true);
    expect(feature?.person.biography).toBeTruthy();
  });

  it("does not expose a pending feature when indexing or when absent from the roster", () => {
    expect(
      peopleDirectoryLeadership({ allowPreview: false }, listed),
    ).toBeNull();
    expect(peopleDirectoryLeadership(preview, listed.slice(1))).toBeNull();
    expect(peopleDirectoryLeadership(preview, [])).toBeNull();
  });
});

describe("directoryPresentation", () => {
  const listed = people.map(toDirectoryPerson);
  const founderId = listed[0].id;

  it("features a person once and preserves the remaining roster order", () => {
    const presentation = directoryPresentation(listed, emptyFilters, founderId);
    expect(presentation.showFeatured).toBe(true);
    expect(presentation.active).toBe(false);
    expect(presentation.results).toEqual(listed.slice(1));
    expect(listed).toHaveLength(4);
  });

  it("searches the full roster and returns the featured person in the grid", () => {
    const presentation = directoryPresentation(
      listed,
      { ...emptyFilters, query: "mahmoud" },
      founderId,
    );
    expect(presentation.showFeatured).toBe(false);
    expect(presentation.results.map((person) => person.id)).toEqual([
      founderId,
    ]);
  });

  it("restores all partners for a role filter and respects practice matches", () => {
    const partners = directoryPresentation(
      listed,
      { ...emptyFilters, role: "partner" },
      founderId,
    );
    expect(partners.showFeatured).toBe(false);
    expect(partners.results).toEqual(listed);
    const practice = directoryPresentation(
      team,
      { ...emptyFilters, practice: "energy-oil-gas" },
      team[0].id,
    );
    expect(practice.showFeatured).toBe(false);
    expect(practice.results).toEqual(
      filterPeople(team, { ...emptyFilters, practice: "energy-oil-gas" }),
    );
  });

  it("keeps every card if the feature is unavailable and handles a lone feature", () => {
    expect(directoryPresentation(listed, emptyFilters).results).toEqual(listed);
    expect(
      directoryPresentation(listed, emptyFilters, "unavailable").showFeatured,
    ).toBe(false);
    expect(
      directoryPresentation(listed.slice(0, 1), emptyFilters, founderId),
    ).toEqual({ active: false, showFeatured: true, results: [] });
  });

  it("restores the feature on clear and treats whitespace as an empty search", () => {
    expect(
      directoryPresentation(
        listed,
        { ...emptyFilters, query: "   " },
        founderId,
      ).showFeatured,
    ).toBe(true);
    expect(
      directoryPresentation(listed, emptyFilters, founderId).showFeatured,
    ).toBe(true);
  });
});

describe("normalizeText", () => {
  it("ignores case, accents and initials punctuation", () => {
    expect(normalizeText("A.B. Mahmoud, SAN")).toBe("ab mahmoud san");
    expect(normalizeText("Sèfiullahi  Ọseni")).toBe("sefiullahi oseni");
    expect(normalizeText("Energy, Oil & Gas")).toBe("energy oil gas");
  });
});

describe("filterPeople", () => {
  const partners = people.map(toDirectoryPerson);

  it("returns everyone when no filter is active", () => {
    expect(filterPeople(team, emptyFilters)).toHaveLength(60);
  });

  it("matches every search word anywhere in name, role or practice", () => {
    const hits = (query: string) =>
      filterPeople(partners, { ...emptyFilters, query }).map((p) => p.slug);
    expect(hits("ab mahmoud")).toEqual(["ab-mahmoud"]);
    expect(hits("MAHMOUD  a.b.")).toEqual(["ab-mahmoud"]);
    expect(hits("senior partner")).toEqual(["bello-aminu-abdullahi"]);
    expect(hits("aminu")).toEqual(["bello-aminu-abdullahi", "aminu-sadauki"]);
    expect(hits("nobody here")).toEqual([]);
  });

  it("combines role, practice and search", () => {
    const result = filterPeople(team, {
      query: "test",
      role: "partner",
      practice: "energy-oil-gas",
      office: "",
    });
    expect(result.length).toBeGreaterThan(0);
    for (const person of result) {
      expect(person.seniority).toBe("partner");
      expect(person.practices.map((p) => p.id)).toContain("energy-oil-gas");
    }
  });
});

describe("groupPeople", () => {
  it("keeps group order and roster order, and drops empty groups", () => {
    const groups = groupPeople(team, seniorityGroups);
    expect(groups.map((group) => group.id)).toEqual([
      "partner",
      "counsel",
      "senior-associate",
      "associate",
    ]);
    expect(groups.reduce((sum, group) => sum + group.people.length, 0)).toBe(
      60,
    );
    expect(groupPeople(people.map(toDirectoryPerson), seniorityGroups)).toEqual(
      [expect.objectContaining({ id: "partner" })],
    );
  });
});

describe("URL filters", () => {
  it("reads known values and ignores unknown ones", () => {
    const params = new URLSearchParams(
      "q=ab&practice=energy-oil-gas&role=chairman&office=lagos",
    );
    expect(readFilters(params, valid)).toEqual({
      query: "ab",
      practice: "energy-oil-gas",
      role: "",
      office: "",
    });
  });

  it("round-trips through the URL and stays empty when nothing is set", () => {
    const filters = {
      query: " ab mahmoud ",
      practice: "litigation-dispute-resolution",
      role: "partner",
      office: "kano",
    };
    const search = filtersToSearch(filters);
    expect(search).toBe(
      "?q=ab+mahmoud&practice=litigation-dispute-resolution&role=partner&office=kano",
    );
    expect(filtersToSearch({ ...filters, office: "" })).toBe(
      "?q=ab+mahmoud&practice=litigation-dispute-resolution&role=partner",
    );
    expect(readFilters(new URLSearchParams(search), valid)).toEqual({
      ...filters,
      query: "ab mahmoud",
    });
    expect(filtersToSearch(emptyFilters)).toBe("");
  });
});

describe("showDirectoryToolbar", () => {
  const launch = { minPeople: 9, filters: emptyFilters, preview: false };

  it("at launch, uses the full list size against the threshold", () => {
    expect(showDirectoryToolbar({ ...launch, total: 4 })).toBe(false);
    expect(showDirectoryToolbar({ ...launch, total: 9 })).toBe(true);
  });

  it("stays visible while a filter is active, even below the threshold", () => {
    const filters = { ...emptyFilters, query: "x" };
    expect(hasActiveFilters(filters)).toBe(true);
    expect(showDirectoryToolbar({ ...launch, total: 4, filters })).toBe(true);
  });

  it("always shows during the no-index preview", () => {
    expect(showDirectoryToolbar({ ...launch, total: 4, preview: true })).toBe(
      true,
    );
  });

  it("passes the preview switch through from the page data", () => {
    expect(peopleDirectoryData({ allowPreview: true }).preview).toBe(true);
    expect(peopleDirectoryData({ allowPreview: false }).preview).toBe(false);
  });
});

describe("office references from the editor model", () => {
  const listed = (options = preview) =>
    projectPeopleEditorData(peopleEditorFixture, options).map(
      toDirectoryPerson,
    );
  const byKey = (people: ReturnType<typeof listed>, key: string) =>
    people.find((person) => person.slug === `test-person-${key}`);

  it("resolves valid references to stable IDs and readable labels", () => {
    const abuja = byKey(listed(), "abuja");
    expect(abuja?.offices).toEqual([{ id: "abuja", title: "Abuja" }]);
    expect(abuja?.practices).toEqual([
      { id: "energy-oil-gas", title: "Energy, Oil & Gas" },
    ]);
  });

  it("keeps unassigned people and those with missing, deleted or unknown references", () => {
    const people = listed();
    expect(byKey(people, "unassigned")?.offices).toEqual([]);
    const missing = byKey(people, "missing");
    expect(missing).toBeDefined();
    expect(missing?.offices).toEqual([]);
    expect(missing?.practices).toEqual([]);
  });

  it("offers only offices that an eligible listed person holds", () => {
    const data = peopleDirectoryData(preview, listed());
    // The draft moves the Kano person to Abuja; Lagos is only withheld.
    expect(data.offices).toEqual([{ id: "abuja", title: "Abuja" }]);
    expect(data.people.map((person) => person.slug)).not.toContain(
      "test-person-withheld",
    );
  });

  it("keeps CMS draft state separate from firm approval", () => {
    const publicPeople = listed({ allowPreview: false });
    expect(byKey(publicPeople, "kano")?.offices).toEqual([
      { id: "kano", title: "Kano" },
    ]);
    expect(byKey(publicPeople, "pending")).toBeUndefined();
    expect(
      peopleDirectoryData({ allowPreview: false }, publicPeople).offices,
    ).toEqual([
      { id: "abuja", title: "Abuja" },
      { id: "kano", title: "Kano" },
    ]);
    expect(byKey(listed(), "pending")).toBeDefined();
  });

  it("drops records that cannot be listed or would share an address", () => {
    const base = peopleEditorFixture.people[0];
    const project = (people: typeof peopleEditorFixture.people) =>
      projectPeopleEditorData({ ...peopleEditorFixture, people }, preview);
    expect(project([{ ...base, name: "  " }])).toEqual([]);
    expect(project([{ ...base, seniority: "chairman" }])).toEqual([]);
    expect(project([{ ...base, slug: { current: "Not A Slug" } }])).toEqual([]);
    expect(project([base, { ...base, _id: "person-test-copy" }]).length).toBe(
      0,
    );
  });

  it("shows no office option, and ignores ?office=, when nobody is assigned", () => {
    const current = peopleDirectoryData(preview);
    expect(current.offices).toEqual([]);
    expect(
      readFilters(new URLSearchParams("office=abuja"), {
        practices: [],
        roles: ["partner"],
        offices: current.offices.map((office) => office.id),
      }).office,
    ).toBe("");
  });

  it("combines office with search, role and practice", () => {
    const people = listed();
    const ids = (filters: Partial<typeof emptyFilters>) =>
      filterPeople(people, { ...emptyFilters, ...filters }).map((p) => p.slug);
    expect(ids({ office: "abuja" })).toEqual([
      "test-person-abuja",
      "test-person-kano",
    ]);
    expect(ids({ office: "abuja", role: "partner" })).toEqual([
      "test-person-abuja",
    ]);
    expect(
      ids({ office: "abuja", practice: "litigation-dispute-resolution" }),
    ).toEqual(["test-person-kano"]);
    expect(ids({ office: "abuja", query: "kano" })).toEqual([
      "test-person-kano",
    ]);
    expect(ids({ office: "abuja", role: "counsel" })).toEqual([]);
  });

  it("keeps the leadership feature only while no office is chosen", () => {
    const people = listed();
    const featured = people[0].id;
    expect(
      directoryPresentation(people, emptyFilters, featured).showFeatured,
    ).toBe(true);
    const filtered = directoryPresentation(
      people,
      { ...emptyFilters, office: "abuja" },
      featured,
    );
    expect(filtered.showFeatured).toBe(false);
    expect(filtered.results.map((person) => person.id)).toContain(featured);
    expect(hasActiveFilters({ ...emptyFilters, office: "abuja" })).toBe(true);
  });

  it("describes office and practice references for editors", () => {
    const field = (name: string) =>
      personDocument.fields.find((item) => item.name === name);
    for (const [name, type] of [
      ["offices", "office"],
      ["practices", "practice"],
    ])
      expect(field(name)).toMatchObject({
        of: [{ type: "reference", to: [{ type }] }],
      });
    expect(field("offices")?.description).toContain(
      "A blank office keeps the person in the directory.",
    );
    expect(
      personDocument.preview.prepare({
        title: "Test Person",
        subtitle: "Partner",
        status: "pending",
      }),
    ).toEqual({ title: "Test Person", subtitle: "Partner · Pending" });
  });
});

describe("editor drafts and permanent keys", () => {
  const [abuja] = peopleEditorFixture.people;
  const project = (
    input: Partial<typeof peopleEditorFixture>,
    options = preview,
  ) => projectPeopleEditorData({ ...peopleEditorFixture, ...input }, options);
  const slugs = (people: ReturnType<typeof project>) =>
    people.map((person) => person.slug);

  it("skips unfinished person and office drafts and still loads the roster", () => {
    const people = [
      ...peopleEditorFixture.people,
      { _id: "drafts.person-new" },
      { _id: "drafts.person-test-abuja", slug: null },
    ];
    const offices = [
      ...peopleEditorFixture.offices,
      { _id: "drafts.office-new" },
      { _id: "drafts.office-kano", slug: { current: "" } },
    ];
    for (const options of [preview, { allowPreview: false }]) {
      const result = project({ people, offices }, options);
      expect(slugs(result)).toEqual(slugs(project({}, options)));
      expect(
        result.find((p) => p.slug === "test-person-abuja")?.officeIds,
      ).toEqual(["abuja"]);
    }
  });

  it("ignores draft-only offices and practices in public reads", () => {
    const offices = [
      {
        _id: "drafts.office-abuja",
        title: "Abuja",
        slug: { current: "abuja" },
        address: "Sample address",
        publicationStatus: "approved" as const,
      },
    ];
    const practices = [
      {
        _id: "drafts.practice-energy-oil-gas",
        title: "Energy, Oil & Gas",
        slug: { current: "energy-oil-gas" },
        category: "Contentious",
        summary: "Sample summary.",
        publicationStatus: "approved" as const,
      },
    ];
    const people = [abuja];
    const publicPerson = project(
      { people, offices, practices },
      { allowPreview: false },
    )[0];
    expect(publicPerson.officeIds).toEqual([]);
    expect(publicPerson.practiceIds).toEqual([]);
    expect(
      peopleDirectoryData({ allowPreview: false }, [
        toDirectoryPerson(publicPerson),
      ]).offices,
    ).toEqual([]);
    const previewPerson = project({ people, offices, practices })[0];
    expect(previewPerson.officeIds).toEqual(["abuja"]);
    expect(previewPerson.practiceIds).toEqual(["energy-oil-gas"]);
  });

  it("keeps the published profile address and office key when a draft renames them", () => {
    const people = [
      abuja,
      {
        ...abuja,
        _id: `drafts.${abuja._id}`,
        slug: { current: "test-person-renamed" },
      },
      {
        _id: "drafts.person-test-new",
        name: "Test Person new",
        slug: { current: "test-person-new" },
        role: "Associate",
        seniority: "associate",
        initials: "TP",
        publicationStatus: "approved" as const,
      },
    ];
    const offices = [
      ...peopleEditorFixture.offices,
      {
        _id: "drafts.office-abuja",
        title: "Abuja",
        slug: { current: "abuja-hq" },
      },
    ];
    const result = project({ people, offices });
    expect(slugs(result)).toEqual(["test-person-abuja", "test-person-new"]);
    expect(result[0].officeIds).toEqual(["abuja"]);
  });

  it("validates that Studio drafts keep the published address", async () => {
    const field = personDocument.fields.find((item) => item.name === "slug");
    const validate = async (
      current: string | undefined,
      published: string | null,
      id = "drafts.person-test",
    ) => {
      let check:
        | ((value: unknown, context: unknown) => Promise<true | string>)
        | undefined;
      const rule = {
        required: () => rule,
        custom: (fn: typeof check) => {
          check = fn;
          return rule;
        },
      };
      (field?.validation as (rule: unknown) => unknown)(rule);
      const client = { fetch: async () => published };
      return check?.(
        { current },
        {
          document: { _id: id },
          getClient: () => ({ withConfig: () => client }),
        },
      );
    };
    expect(await validate("test-person", "test-person")).toBe(true);
    expect(await validate("test-person", null)).toBe(true);
    expect(await validate("test-person-renamed", "test-person")).toBe(
      "Keep the published address. Agree a redirect before changing it.",
    );
    expect(await validate(undefined, null)).toBe(
      "Use lowercase words separated by hyphens.",
    );
  });
});
