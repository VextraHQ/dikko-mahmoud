import { createClient } from "next-sanity";
import { createSourceFromConfig, type Source } from "sanity";
import {
  createStructureBuilder,
  type StructureResolverContext,
} from "sanity/structure";
import { beforeAll, describe, expect, it } from "vitest";
import config from "@/sanity.config";
import { fixedDocuments } from "@/sanity/fixed-documents";
import { structure } from "@/sanity/structure";

type MenuItem = {
  type: string;
  title: string;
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

  it("lists content by task", () => {
    expect(items.map(({ title }) => title)).toEqual([
      "Home page",
      "Insights",
      "People",
      "Practice areas",
      "Offices",
      "Matters and clients",
      "The Firm",
      "SME retainer",
      "FAQs",
      "Privacy and Terms",
      "Site settings",
      "Editing guide",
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

  it("starts a page's new FAQ on that page, as Pending", () => {
    const template = studio.templates.find(({ id }) => id === "faq-contact");
    expect(template?.value).toEqual({
      page: "contact",
      publicationStatus: "pending",
    });
    const practice = studio.templates.find(({ id }) => id === "faq-practice");
    expect(practice?.value).toEqual({
      page: "practice",
      publicationStatus: "pending",
    });
  });
});
