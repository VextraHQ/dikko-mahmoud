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
      "Firm information",
      "Management",
    ]);
    const firm = items.find(({ title }) => title === "Firm information");
    expect(firm?.child.items?.map(({ title }) => title)).toEqual([
      "The Firm",
      "Matters and clients",
      "SME retainer",
      "FAQs",
      "Privacy and Terms",
    ]);
    const management = items.find(({ title }) => title === "Management");
    expect(
      management?.child.items
        ?.filter(({ type }) => type !== "divider")
        .map(({ title }) => title),
    ).toEqual(["Offices", "Site settings", "Editing guide"]);
    const matters = firm?.child.items?.find(
      ({ title }) => title === "Matters and clients",
    );
    expect(matters?.child.items?.map(({ title }) => title)).toEqual([
      "Selected matters",
      "Practice page examples",
      "Selected clients",
    ]);
    const legal = firm?.child.items?.find(
      ({ title }) => title === "Privacy and Terms",
    );
    expect(legal?.child.items?.map(({ title }) => title)).toEqual([
      "Privacy Policy",
      "Terms of Use",
    ]);
    const faqs = firm?.child.items?.find(({ title }) => title === "FAQs");
    expect(
      faqs?.child.items
        ?.filter(({ type }) => type !== "divider")
        .map(({ title }) => title),
    ).toEqual([
      "Home",
      "The Firm",
      "Practice areas",
      "Insights",
      "Contact",
      "Practice area pages",
      "Needs firm approval",
      "Withheld",
    ]);
  });

  it("offers all content first, with only the decision and withheld shortcuts", () => {
    for (const [title, allTitle] of [
      ["Insights", "All articles"],
      ["People", "All people"],
      ["Practice areas", "All practice areas"],
    ]) {
      const section = items.find((item) => item.title === title);
      expect(
        section?.child.items
          ?.filter(({ type }) => type !== "divider")
          .map((item) => item.title),
      ).toEqual([allTitle, "Needs firm approval", "Withheld"]);
    }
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
