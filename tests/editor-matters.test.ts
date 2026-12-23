import { describe, expect, it } from "vitest";
import { publishableClients } from "@/content/clients";
import { experienceRecords } from "@/content/experience";
import { availableMatterIds, matterManifest } from "@/content/matter-manifest";
import { matterRecords, publishableMatters } from "@/content/matters";
import {
  getPracticeExperience,
  practiceCatalogue,
} from "@/content/practice-catalogue";
import {
  projectClients,
  projectMatterEditorData,
  type ClientEditorDocument,
  type MatterEditorDocument,
} from "@/lib/editor/matters";
import {
  listedPracticeKeys,
  projectPracticeEditorData,
  type PracticeExampleEditorDocument,
} from "@/lib/editor/practices";
import { referenceId } from "@/lib/editor/records";
import { resolveExperience } from "@/lib/experience";
import type { PublicationStatus } from "@/lib/publication";
import {
  localMatters,
  localPracticeExamples,
  localPractices,
} from "./fixtures/local-records";

const preview = { allowPreview: true };
const launch = { allowPreview: false };

const withStatus = <Document extends object>(
  document: Document,
  publicationStatus: PublicationStatus,
) => ({ ...document, publicationStatus });
const approved = <Document extends object>(document: Document) =>
  withStatus(document, "approved");

const practiceSlugs = listedPracticeKeys(localPractices, preview);

/** What Home, a matter's page and the menus would each show. */
function pages(documents: readonly MatterEditorDocument[], options = launch) {
  const { matters, experiences, manifest } = projectMatterEditorData(
    documents,
    practiceSlugs,
    options,
  );
  return {
    home: publishableMatters(matters).map(({ id }) => id),
    links: availableMatterIds(options, manifest),
    details: manifest.flatMap(
      ({ id }) =>
        resolveExperience(id, options, experiences, manifest, matters) ?? [],
    ),
  };
}

const sample: MatterEditorDocument = approved({
  _id: "matter-sample",
  organisation: "Sample organisation",
  slug: { current: "sample-organisation" },
  card: {
    category: "Sample category",
    headline: "Sample headline",
    topic: "Sample topic",
    summary: "Sample summary.",
    qualifier: "Sample note",
  },
  page: {
    category: "Sample category",
    summary: "Sample page summary.",
    involvement: "Sample role",
    instructions: [
      { title: "Sample one", description: "Sample.", role: "Sample" },
    ],
  },
  practices: [
    { _ref: "practice-energy-oil-gas" },
    { _ref: "practice-deleted" },
  ],
});

describe("today's matters through the editor model", () => {
  it("keeps the published matter when a draft is missing required card text", () => {
    expect(
      pages(
        [
          sample,
          {
            ...sample,
            _id: "drafts.matter-sample",
            publicationStatus: "pending",
            card: { ...sample.card, headline: "" },
          },
        ],
        preview,
      ),
    ).toEqual(pages([sample], preview));
  });

  it("returns the same cards, pages and approvals in the same order", () => {
    const projected = projectMatterEditorData(
      localMatters,
      practiceSlugs,
      preview,
    );
    expect(projected).toEqual({
      matters: matterRecords,
      experiences: experienceRecords,
      manifest: matterManifest,
    });
  });

  it("keeps pending matters off Home and out of public pages and links", () => {
    expect(pages(localMatters, preview).home).toEqual([]);
    expect(pages(localMatters, preview).links).toHaveLength(4);
    expect(pages(localMatters)).toEqual({ home: [], links: [], details: [] });
  });

  it("returns the same practice page examples, still pending", () => {
    const catalogue = (options: typeof preview) =>
      projectPracticeEditorData(
        localPractices.map(approved),
        new Map(),
        options,
        { examples: localPracticeExamples },
      );
    catalogue(preview).forEach((practice, index) =>
      expect(practice.detail?.experience).toEqual(
        practiceCatalogue[index].detail?.experience,
      ),
    );
    for (const practice of catalogue(launch))
      expect(practice.detail?.experience).toBeUndefined();
  });
});

describe("one client's consent at a time", () => {
  it("shows an approved matter on Home, its own page and the links", () => {
    const result = pages([...localMatters, sample]);
    expect(result.home).toEqual(["sample-organisation"]);
    expect(result.links).toEqual(["sample-organisation"]);
    expect(result.details).toMatchObject([
      {
        organisation: "Sample organisation",
        preview: false,
        practices: [{ slug: "energy-oil-gas" }],
      },
    ]);
  });

  it("removes a withheld matter everywhere, the preview included", () => {
    const nothing = { home: [], links: [], details: [] };
    const withheld = withStatus(sample, "withheld");
    expect(pages([withheld], preview)).toEqual(nothing);
    expect(pages([withheld])).toEqual(nothing);
    expect(pages([{ ...sample, publicationStatus: undefined }])).toEqual(
      nothing,
    );
  });

  it("keeps a newer draft in the preview only", () => {
    const draft = withStatus(
      { ...sample, _id: "drafts.matter-sample", organisation: "Edited" },
      "pending",
    );
    expect(pages([sample, draft]).details[0].organisation).toBe(
      "Sample organisation",
    );
    const inPreview = pages([sample, draft], preview);
    expect(inPreview.details[0]).toMatchObject({
      organisation: "Edited",
      preview: true,
    });
    expect(inPreview.home).toEqual([]);
  });

  it("links to no matter that is missing its card or page text", () => {
    for (const changes of [
      { organisation: " " },
      { card: { ...sample.card, qualifier: "" } },
      { page: { ...sample.page, instructions: [] } },
      { page: undefined },
      { slug: null },
    ])
      expect(pages([{ ...sample, ...changes }]).links).toEqual([]);
  });

  it("shows an amount only with its label and its note", () => {
    const claim = { value: "Sample", label: "Claim value" };
    const show = (fields: object) =>
      pages([{ ...sample, page: { ...sample.page, claim: fields } }]).details[0]
        .claim;
    expect(show(claim)).toBeUndefined();
    expect(show({ ...claim, qualification: "Not an award." })).toEqual({
      ...claim,
      qualification: "Not an award.",
    });
  });
});

describe("practice page examples", () => {
  const example: PracticeExampleEditorDocument = {
    ...localPracticeExamples[0],
    _id: "example-sample",
    organisation: "Sample organisation",
  };
  const shown = (documents: readonly PracticeExampleEditorDocument[]) =>
    projectPracticeEditorData(localPractices.map(approved), new Map(), launch, {
      examples: documents,
    }).flatMap((practice) =>
      getPracticeExperience(practice).map(({ id }) => `${practice.slug}/${id}`),
    );

  it("shows only the approved example, on its own practice", () => {
    const practice = referenceId(example.practice)?.replace("practice-", "");
    expect(shown([approved(example), ...localPracticeExamples])).toEqual([
      `${practice}/example-sample`,
    ]);
  });

  it("leaves out withheld, incomplete and unassigned examples", () => {
    expect(
      shown([
        withStatus(example, "withheld"),
        approved({ ...example, _id: "no-services", services: [] }),
        approved({ ...example, _id: "no-practice", practice: null }),
      ]),
    ).toEqual([]);
  });
});

describe("clients", () => {
  const asset = { url: "https://cdn.example.com/sample.png" };
  const client = (id: string, fields: ClientEditorDocument | object = {}) =>
    approved({ _id: `client-${id}`, name: `Sample ${id}`, ...fields });

  it("shows approved, named clients in order, with a logo or their name", () => {
    const documents = [
      client("b"),
      client("a", { logo: { asset } }),
      client("first", { order: 1, logo: null }),
      client("blank", { name: " " }),
      withStatus(client("withheld"), "withheld"),
      withStatus(client("pending"), "pending"),
    ];
    expect(
      projectClients(documents, launch).map(({ name, logo }) => [name, logo]),
    ).toEqual([
      ["Sample first", null],
      ["Sample a", asset.url],
      ["Sample b", null],
    ]);
  });

  it("keeps a pending client off Home, the preview included", () => {
    const pending = [withStatus(client("a"), "pending")];
    expect(publishableClients(projectClients(pending, preview))).toEqual([]);
    expect(projectClients(pending, launch)).toEqual([]);
  });
});
