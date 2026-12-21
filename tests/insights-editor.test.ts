import { describe, expect, it } from "vitest";
import { GET } from "@/app/(site)/insights/[id]/download/route";
import {
  insightEditorFixture,
  insightFixtureFile,
  insightFixtureSlug,
} from "@/content/insight-editor-fixture";
import { people } from "@/content/people";
import { imagePosition, insightDownloadDetails } from "@/lib/insights/article";
import {
  projectInsightEditorData,
  type InsightEditorDocument,
} from "@/lib/insights/editor-data";
import { insightArticleMetadata } from "@/lib/insights/metadata";
import { normalizeInsightQuery } from "@/lib/insights/query";
import {
  getHomeInsights,
  getInsight,
  getInsightPage,
  getInsightSitemapEntries,
  getPracticeInsights,
  resolveInsight,
  selectInsightPage,
} from "@/lib/insights/repository";
import { routes } from "@/lib/routes";
import { insightDocument } from "@/sanity/insights-schema";
import { homePage } from "@/sanity/settings-schema";

const fixture = insightEditorFixture.documents[0];
const slug = insightFixtureSlug;
const practice = "corporate-commercial-advisory";
const archive = normalizeInsightQuery({});
const preview = { allowPreview: true, now: Date.parse("2026-12-14T12:00:00Z") };
const publicRead = { ...preview, allowPreview: false };
const published: InsightEditorDocument = {
  ...fixture,
  _id: fixture._id.replace(/^drafts\./, ""),
  demoOnly: false,
  publicationStatus: "approved",
  authors: [{ _ref: "person-test" }],
  attachment: undefined,
};

function project(
  documents: readonly InsightEditorDocument[],
  options = preview,
) {
  return projectInsightEditorData(
    {
      ...insightEditorFixture,
      documents,
      authorIds: new Map([
        ...insightEditorFixture.authorIds,
        ["person-test", people[0].id],
      ]),
    },
    options,
  );
}

describe("Insights editor fixture", () => {
  it("offers clear editor fields and a bounded Home reference list", () => {
    const fields = Object.fromEntries(
      insightDocument.fields.map((field) => [field.name, field]),
    );
    expect(insightDocument.initialValue.publicationStatus).toBe("pending");
    expect(fields.slug).toMatchObject({
      type: "slug",
      options: { source: "title" },
      description: expect.stringContaining("Keep the address"),
    });
    expect(fields.authors).toMatchObject({
      of: [{ type: "reference", to: [{ type: "person" }] }],
    });
    expect(fields.practices).toMatchObject({
      of: [{ type: "reference", to: [{ type: "practice" }] }],
    });
    expect(fields.attachment).toMatchObject({
      type: "file",
      fields: [{ name: "title" }],
    });
    expect(homePage.fields[0]).toMatchObject({
      name: "articles",
      of: [{ type: "reference", to: [{ type: "insight" }] }],
    });
  });

  it("shows the same local edit on Home, the archive, the detail and practice reads", () => {
    const updated = { ...fixture, title: "Corporate decisions sample edit" };
    const data = project([updated]);
    const home = getHomeInsights(preview, data);
    const listing = selectInsightPage(archive, preview, data);
    const detail = resolveInsight(slug, preview, data)!;
    expect(home?.feature).toEqual(listing.items[0]);
    expect(detail).toMatchObject(listing.items[0]);
    expect(detail.title).toBe(updated.title);
    expect(detail.id).toBe(slug);
    expect(detail.authors).toEqual([
      { id: "sample-contributor", name: "Sample contributor" },
    ]);
    expect(detail.practiceIds).toEqual([practice]);
    expect(detail.image).toMatchObject({
      alt: fixture.image?.alt,
      credit: fixture.image?.credit,
      crop: fixture.image?.crop,
      hotspot: fixture.image?.hotspot,
    });
    expect(imagePosition(detail.image)).toBe("50% 50%");
    expect(getPracticeInsights(practice, 3, preview, data)).toEqual(
      listing.items,
    );
    expect(insightArticleMetadata(detail).title).toEqual({
      absolute: `${updated.title} | Dikko & Mahmoud`,
    });
    expect(getInsightSitemapEntries(preview, data)[0].id).toBe(slug);
    expect(listing.items[0]).not.toHaveProperty("download");

    const unfeatured = { ...data, homeIds: [] };
    expect(getHomeInsights(preview, unfeatured)).toBeNull();
    expect(selectInsightPage(archive, preview, unfeatured).items).toEqual(
      listing.items,
    );
  });

  it("passes the fixture through the normal app reads and retains the archive count", async () => {
    const article = await getInsight(slug);
    const archivePage = await getInsightPage(archive);
    expect(getHomeInsights()?.feature).toMatchObject({
      id: slug,
      title: article?.title,
    });
    expect(archivePage.items.find((card) => card.id === slug)).toMatchObject({
      title: article?.title,
      authors: article?.authors,
    });
    expect(archivePage.catalogueTotal).toBe(27);
    expect(article?.download?.filename).toBe(insightFixtureFile.filename);
  });

  it("allows an approved published version while keeping the newer draft and its file private", () => {
    const draft = {
      ...fixture,
      title: "Changed in draft",
      demoOnly: false,
      authors: published.authors,
    };
    const local = resolveInsight(slug, preview, project([published, draft]))!;
    const live = resolveInsight(
      slug,
      publicRead,
      project([published, draft], publicRead),
    )!;
    expect(local.title).toBe(draft.title);
    expect(local.download?.assetId).toBe(insightFixtureFile.id);
    expect(live.title).toBe(published.title);
    expect(live.download).toBeUndefined();

    const changedSlug = { ...draft, slug: { current: "different-slug" } };
    expect(project([published, changedSlug]).index).toMatchObject([
      { id: slug, title: published.title },
    ]);
    expect(project([published, changedSlug], publicRead).index[0].id).toBe(
      slug,
    );
  });

  it("keeps the published article in the preview while its draft is unfinished", () => {
    const draft = {
      ...fixture,
      authors: published.authors,
      title: "Changed in draft",
    };
    const unfinished: InsightEditorDocument[] = [
      { _id: fixture._id },
      { ...draft, slug: undefined },
      { ...draft, slug: null },
      { ...draft, slug: {} },
      { ...draft, slug: { current: "Not An Address" } },
      { ...draft, title: undefined },
      { ...draft, type: undefined },
      { ...draft, publishedAt: undefined },
      { ...draft, body: undefined },
      { ...draft, body: [] },
      { ...draft, authors: undefined },
      { ...draft, practices: [null] },
    ];
    for (const record of unfinished) {
      expect(project([record]).index).toEqual([]);
      for (const documents of [
        [published, record],
        [record, published],
      ]) {
        const data = project(documents);
        expect(data.index).toMatchObject([
          { id: slug, title: published.title },
        ]);
        expect(resolveInsight(slug, preview, data)?.title).toBe(
          published.title,
        );
      }
    }
  });

  it("treats half-written text, sources and dates as unfinished", () => {
    const span = { _type: "span", _key: "s", text: "Sample text", marks: [] };
    const text = { _type: "block", _key: "text", children: [span] };
    const linked = { ...text, children: [{ ...span, marks: ["m"] }] };
    const table = {
      _type: "comparisonTable",
      _key: "table",
      caption: "Sample table",
      headers: ["One"],
      rows: [{ _key: "row", cells: ["Cell"] }],
    };
    const blocks: unknown[] = [
      null,
      "text",
      { _type: "block", _key: "a" },
      { _type: "block", _key: "a", children: [null] },
      { _type: "block", _key: "a", children: [{ _type: "span" }] },
      { ...text, markDefs: [null] },
      { ...linked, markDefs: [{ _type: "link", _key: "m" }] },
      { ...linked, markDefs: [{ _type: "citation", _key: "m" }] },
      { _type: "takeaways", _key: "a" },
      { _type: "takeaways", _key: "a", title: "In short", items: [null] },
      { _type: "takeaways", _key: "a", title: null, items: ["Point"] },
      { ...table, headers: undefined },
      { ...table, rows: undefined },
      { ...table, rows: [null] },
      { ...table, rows: [{ _key: "row" }] },
      { _type: "articleImage", _key: "a" },
      { _type: "articleImage", _key: "a", image: { alt: "Sample" } },
      { _type: "articleImage", _key: "a", image: { asset: null } },
    ];
    const drafts = [
      ...blocks.map((block) => ({ body: [text, block] })),
      { references: [null] },
      { references: [{ id: "source" }] },
      { revisedAt: "2000-01-01T00:00:00Z" },
    ].map((fields) => ({ ...fixture, authors: published.authors, ...fields }));

    expect(project([{ ...fixture, body: [text, table] }]).index).toHaveLength(
      1,
    );
    for (const draft of drafts) {
      expect(project([draft]).index).toEqual([]);
      expect(project([published, draft]).index).toMatchObject([
        { id: slug, title: published.title },
      ]);
      const live = { ...draft, _id: published._id, demoOnly: false };
      const approved = { ...live, publicationStatus: "approved" as const };
      expect(project([approved], publicRead).index).toEqual([]);
    }
  });

  it("reads images inside the text with their file", () => {
    const image = {
      _type: "articleImage",
      _key: "inline",
      image: fixture.image,
    };
    const body = [...(fixture.body as object[]), image];
    const article = resolveInsight(
      slug,
      preview,
      project([{ ...fixture, body }]),
    );
    expect(article?.body.at(-1)).toMatchObject({
      image: { src: fixture.image?.asset?.url, alt: fixture.image?.alt },
    });
  });

  it("never opens a draft on a public read", () => {
    const draft = new Proxy(fixture, {
      get(target, field) {
        if (field === "_id") return target._id;
        throw new Error(`Public read opened the draft's ${String(field)}`);
      },
    });
    expect(project([published, draft], publicRead).index).toMatchObject([
      { id: slug, title: published.title },
    ]);
  });

  it("protects the published address even while that article is incomplete", () => {
    const incomplete: InsightEditorDocument[] = [
      { ...published, title: undefined },
      { ...published, body: undefined },
      { ...published, authors: [null] },
      { ...published, publicationStatus: "withheld" },
    ];
    const draft = { ...fixture, title: "Changed in draft" };
    const moved = { ...draft, slug: { current: "different-slug" } };
    for (const record of incomplete) {
      for (const documents of [
        [record, moved],
        [moved, record],
      ])
        expect(project(documents).index).toEqual([]);
      expect(project([record, draft]).index).toMatchObject([
        { id: slug, title: draft.title },
      ]);
      expect(project([record, draft], publicRead).index).toEqual([]);
    }
  });

  it("previews a draft whose optional fields are still blank", () => {
    const data = project([
      {
        ...fixture,
        excerpt: undefined,
        keywords: undefined,
        references: undefined,
        practices: undefined,
      },
    ]);
    expect(selectInsightPage(archive, preview, data).items).toHaveLength(1);
    expect(resolveInsight(slug, preview, data)?.references).toEqual([]);
  });

  it("lets a withheld draft hide the article in the preview only", () => {
    const withheld = {
      ...fixture,
      authors: published.authors,
      publicationStatus: "withheld" as const,
    };
    expect(project([published, withheld]).index).toEqual([]);
    expect(project([published, withheld], publicRead).index).toHaveLength(1);
  });

  it("excludes drafts, unapproved, scheduled, release and demo records from public reads", () => {
    const variants: InsightEditorDocument[] = [
      fixture,
      { ...published, _id: fixture._id },
      { ...published, publicationStatus: "pending" },
      { ...published, publicationStatus: "withheld" },
      { ...published, publicationStatus: undefined },
      { ...published, publishedAt: "2099-01-01T00:00:00Z" },
      { ...published, _id: `versions.release.${published._id}` },
      { ...published, demoOnly: true },
    ];
    for (const variant of variants) {
      const data = project([variant], publicRead);
      expect(getHomeInsights(publicRead, data)).toBeNull();
      expect(selectInsightPage(archive, publicRead, data).items).toEqual([]);
      expect(resolveInsight(slug, publicRead, data)).toBeNull();
      expect(getInsightSitemapEntries(publicRead, data)).toEqual([]);
    }
    expect(
      project([{ ...fixture, publicationStatus: "withheld" }]).index,
    ).toEqual([]);
  });

  it("excludes records with duplicate slugs, missing references or incomplete media", () => {
    const invalid: InsightEditorDocument[] = [
      { ...fixture, authors: [{ _ref: "missing-person" }] },
      { ...fixture, authors: null },
      { ...fixture, authors: [...(fixture.authors ?? []), null] },
      { ...fixture, practices: [{ _ref: "missing-practice" }] },
      { ...fixture, practices: [{}, { _ref: 7 }] },
      { ...fixture, image: { ...fixture.image!, alt: " " } },
      { ...fixture, image: { ...fixture.image!, credit: "" } },
    ];
    for (const record of invalid) expect(project([record]).index).toEqual([]);
    expect(
      projectInsightEditorData(
        { ...insightEditorFixture, homeArticles: [null, {}, { _ref: 7 }] },
        preview,
      ).homeIds,
    ).toEqual([]);
    expect(
      project([fixture, { ...fixture, _id: "drafts.duplicate" }]).index,
    ).toEqual([]);
  });

  it("shows no file control in the read model when the attachment is absent or invalid", () => {
    const invalidFile = {
      ...fixture.attachment!,
      asset: { ...fixture.attachment!.asset!, mimeType: "text/html" },
    };
    const { title, asset } = fixture.attachment!;
    const attachments: InsightEditorDocument["attachment"][] = [
      undefined,
      null,
      {},
      { title },
      { asset },
      { title: null, asset },
      { title: " ", asset },
      { title, asset: null },
      { title, asset: {} },
      { title, asset: { ...asset, originalFilename: null } },
      invalidFile,
    ];
    for (const attachment of attachments) {
      const draft = { ...fixture, attachment };
      const live = { ...published, attachment };
      for (const [documents, options] of [
        [[draft], preview],
        [[live, draft], publicRead],
      ] as const) {
        const detail = resolveInsight(
          slug,
          options,
          project(documents, options),
        );
        expect(detail?.id).toBe(slug);
        expect(detail?.download).toBeUndefined();
      }
    }
    const download = resolveInsight(
      slug,
      preview,
      project([fixture]),
    )!.download!;
    expect(insightDownloadDetails(download)).toMatch(/^TXT · \d+ byte/);
    expect(insightDownloadDetails({ ...download, sizeBytes: undefined })).toBe(
      "TXT",
    );
    const pdf = {
      ...fixture.attachment!,
      asset: {
        ...fixture.attachment!.asset!,
        originalFilename: "Corporate decisions briefing.pdf",
        mimeType: "application/pdf",
      },
    };
    expect(
      resolveInsight(slug, preview, project([{ ...fixture, attachment: pdf }]))
        ?.download,
    ).toMatchObject({
      filename: "Corporate decisions briefing.pdf",
      format: "PDF",
    });
  });

  it("serves only the linked preview attachment with download and no-cache headers", async () => {
    const request = new Request(
      `http://localhost${routes.insightDownload(slug)}`,
    );
    const response = await GET(request, {
      params: Promise.resolve({ id: slug }),
    });
    expect(response.status).toBe(200);
    expect(response.headers.get("content-disposition")).toBe(
      `attachment; filename="${insightFixtureFile.filename}"`,
    );
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("x-robots-tag")).toBe("noindex");
    expect(await response.text()).toBe(insightFixtureFile.contents);

    for (const id of ["patent-registration-nigeria", "missing-article"]) {
      const absent = await GET(request, { params: Promise.resolve({ id }) });
      expect(absent.status).toBe(404);
    }
  });
});
