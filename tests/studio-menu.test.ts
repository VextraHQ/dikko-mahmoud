import { createClient } from "next-sanity";
import { createSourceFromConfig, type Source } from "sanity";
import {
  createStructureBuilder,
  type StructureResolverContext,
} from "sanity/structure";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { deploymentDataset } from "@/lib/editor/deployment";
import config from "@/sanity.config";
import { studioSetupProblem } from "@/sanity/env";
import { fixedDocuments } from "@/sanity/fixed-documents";
import { presentationDocuments } from "@/sanity/presentation-locations";
import { structure } from "@/sanity/structure";

type MenuItem = {
  type: string;
  title: string;
  schemaType?: { name: string };
  child: { type: string; options?: object; items?: MenuItem[] };
  initialValueTemplates?: { templateId: string }[];
};

let studio: Source;
let items: MenuItem[];

beforeAll(async () => {
  const [{ schema, document, basePath }] = [config].flat();
  studio = await createSourceFromConfig({
    name: "default",
    basePath,
    projectId: "offline",
    dataset: "review",
    schema,
    document,
    currentUser: {
      id: "test",
      name: "Test",
      email: "",
      role: "administrator",
      roles: [{ name: "administrator", title: "Administrator" }],
    },
    getClient: (options) =>
      createClient({
        ...options,
        projectId: "offline",
        dataset: "review",
        useCdn: false,
        apiHost: "http://127.0.0.1:1",
        useProjectHostname: false,
      }),
  });
  const root = structure(
    createStructureBuilder({ source: studio, perspectiveStack: [] }),
    studio as unknown as StructureResolverContext,
  ) as unknown as { serialize: () => { items: MenuItem[] } };
  items = root.serialize().items.filter(({ type }) => type !== "divider");
});

describe("Studio menu, built by Sanity without a project", () => {
  it("uses the firm's admin address", () => {
    expect([config].flat()[0].basePath).toBe("/admin");
  });

  const titles = (list?: MenuItem[]) =>
    list?.filter(({ type }) => type !== "divider").map(({ title }) => title);
  const open = (list: MenuItem[] | undefined, name: string) =>
    list?.find(({ title }) => title === name)?.child.items;

  it("lists content by task", () => {
    expect(titles(items)).toEqual([
      "Home",
      "Insights",
      "People",
      "Practice areas",
      "Matters and clients",
      "Firm information",
      "Offices",
      "Site settings",
      "Editing guide",
    ]);
    expect(titles(open(items, "Matters and clients"))).toEqual([
      "Selected matters",
      "Practice page examples",
      "Selected clients",
    ]);
    const firm = open(items, "Firm information");
    expect(titles(firm)).toEqual([
      "The Firm",
      "SME retainer",
      "FAQs",
      "Legal pages",
    ]);
    expect(titles(open(firm, "FAQs"))).toEqual([
      "Home",
      "The Firm",
      "Practice areas",
      "Insights",
      "Contact",
      "Practice area pages",
    ]);
    expect(titles(open(firm, "Legal pages"))).toEqual([
      "Privacy Policy",
      "Terms of Use",
      "Cookie Policy",
    ]);
  });

  it("opens each main item straight to its records", () => {
    const listed = items.flatMap(({ title, schemaType }) =>
      schemaType ? [[title, schemaType.name]] : [],
    );
    expect(listed).toEqual([
      ["Home", "homePage"],
      ["Insights", "insight"],
      ["People", "person"],
      ["Practice areas", "practice"],
      ["Offices", "office"],
      ["Site settings", "siteSettings"],
    ]);
  });

  it("offers only repeatable records in the Create menu", () => {
    const options = studio.document
      .resolveNewDocumentOptions({ type: "global" })
      .map(({ templateId }) => templateId);
    expect(options).toEqual([
      "insight",
      "person",
      "practice",
      "matter",
      "practiceExample",
      "client",
      "office",
      "faq",
    ]);
  });

  it("gives every fixed page one permanent ID", () => {
    const ids = fixedDocuments.map(({ documentId }) => documentId);
    expect(new Set(ids).size).toBe(ids.length);
    expect(studio.document.singletons.map((item) => item.documentId)).toEqual(
      ids,
    );
  });

  it("opens every fixed page's form beside its preview", () => {
    const opened = presentationDocuments.flatMap(({ params }) =>
      params && "id" in params ? [params.id] : [],
    );
    expect([...opened].sort()).toEqual(
      fixedDocuments.map(({ documentId }) => documentId).sort(),
    );
  });

  it("starts a page's new FAQ on that page", () => {
    const template = studio.templates.find(({ id }) => id === "faq-contact");
    expect(template?.value).toEqual({ page: "contact" });
    const practice = studio.templates.find(({ id }) => id === "faq-practice");
    expect(practice?.value).toEqual({ page: "practice" });
  });
});

describe("Studio setup", () => {
  it("opens only with a valid project on a known dataset", () => {
    expect(studioSetupProblem(undefined, "review", "review")).toContain(
      "No Sanity",
    );
    expect(studioSetupProblem("not valid!", "review", "review")).toContain(
      "project ID",
    );
    expect(studioSetupProblem("abc123", "review", "review")).toBeNull();
  });

  it.each([
    { on: "production", opens: "production", refuses: "review" },
    { on: "preview", opens: "review", refuses: "production" },
    { on: undefined, opens: "review", refuses: "production" },
  ])("opens only $opens when VERCEL_ENV is $on", ({ on, opens, refuses }) => {
    vi.stubEnv("VERCEL_ENV", on);
    const problem = (dataset: string) =>
      studioSetupProblem("abc123", dataset, deploymentDataset());
    expect(problem(opens)).toBeNull();
    for (const dataset of [refuses, "other"])
      expect(problem(dataset)).toContain(`only the ${opens} dataset`);
    vi.unstubAllEnvs();
  });
});
