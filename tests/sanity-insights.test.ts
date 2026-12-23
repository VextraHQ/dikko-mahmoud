import { describe, expect, it } from "vitest";
import { decisionEvidence } from "@/sanity/approval";
import {
  projectSanityInsights,
  type SanityInsightSnapshot,
} from "@/lib/insights/sanity-data";
import {
  resolveInsight,
  getHomeInsights,
  getInsightSitemapEntries,
} from "@/lib/insights/repository";

const author = {
  _type: "person",
  _id: "sample-author",
  slug: { current: "sample-author" },
  name: "Sample author",
  role: "Sample role",
  seniority: "partner",
  initials: "SA",
};
const practice = {
  _type: "practice",
  _id: "sample-practice",
  slug: { current: "sample-practice" },
  title: "Sample practice",
  summary: "Sample practice summary",
  category: "Advisory",
};
const article = {
  _type: "insight",
  _id: "sample-article",
  slug: { current: "sample-article" },
  title: "Sample title",
  excerpt: "Sample excerpt",
  type: "article" as const,
  publishedAt: "2020-01-01T00:00:00Z",
  authors: [{ _ref: author._id }],
  practices: [{ _ref: practice._id }],
  body: [
    {
      _type: "block",
      _key: "paragraph",
      style: "normal",
      children: [
        { _type: "span", _key: "span", text: "Sample text", marks: [] },
      ],
      markDefs: [],
    },
  ],
  image: {
    asset: { _ref: "image-sample" },
    alt: "Sample image",
    credit: "Sample source",
  },
  attachment: { title: "Sample file", asset: { _ref: "file-sample" } },
};

function approved<T extends Record<string, unknown>>(document: T) {
  return {
    ...document,
    ...decisionEvidence(document, "approved", "decision"),
    _rev: "published",
  };
}

const snapshot = {
  documents: [
    approved(author),
    approved(practice),
    approved(article),
    {
      _type: "homePage",
      _id: "homePage",
      articles: [{ _ref: article._id }],
    },
  ],
  assets: [
    {
      _id: "image-sample",
      url: "https://cdn.sanity.io/images/project/review/sample.png",
      metadata: { dimensions: { width: 480, height: 320 } },
    },
    {
      _id: "file-sample",
      originalFilename: "sample.txt",
      mimeType: "text/plain",
      size: 100,
    },
  ],
} as unknown as SanityInsightSnapshot;
const publicRead = { allowPreview: false };
const previewRead = { allowPreview: true };

describe("Sanity review Insights", () => {
  it("keeps the published author and category when their drafts are unfinished", () => {
    const data = projectSanityInsights(
      {
        ...snapshot,
        documents: [
          ...snapshot.documents,
          { ...snapshot.documents[0], _id: "drafts.sample-author", name: "" },
          {
            ...snapshot.documents[1],
            _id: "drafts.sample-practice",
            summary: "",
          },
        ],
      },
      previewRead,
    );
    expect(resolveInsight("sample-article", previewRead, data)).toMatchObject({
      authors: [{ name: "Sample author" }],
      category: "Sample practice",
    });
  });

  it("checks approval before dereferencing media and uses the same approved record everywhere", () => {
    const data = projectSanityInsights(snapshot, publicRead);
    const found = resolveInsight("sample-article", publicRead, data);
    expect(found).toMatchObject({
      title: "Sample title",
      category: "Sample practice",
      authors: [{ name: "Sample author" }],
      image: { width: 480, height: 320 },
      download: { filename: "sample.txt" },
    });
    expect(getHomeInsights(publicRead, data)?.feature.id).toBe(found?.id);
    expect(getInsightSitemapEntries(publicRead, data)).toEqual([
      { id: "sample-article", modified: article.publishedAt },
    ]);
  });

  it("excludes a changed published record even if its approval field is still Approved", () => {
    const changed = {
      ...snapshot,
      documents: snapshot.documents.map((document) =>
        document._id === article._id
          ? { ...document, title: "Changed outside Studio" }
          : document,
      ),
    };
    const data = projectSanityInsights(changed, publicRead);
    expect(resolveInsight("sample-article", publicRead, data)).toBeNull();
    expect(getHomeInsights(publicRead, data)).toBeNull();
  });

  it("shows a complete pending draft only in preview and keeps the published address", () => {
    const draft = {
      ...snapshot.documents[2],
      _id: `drafts.${article._id}`,
      title: "New title",
      publicationStatus: "pending" as const,
    };
    const both = { ...snapshot, documents: [...snapshot.documents, draft] };
    expect(
      resolveInsight(
        "sample-article",
        publicRead,
        projectSanityInsights(both, publicRead),
      )?.title,
    ).toBe("Sample title");
    expect(
      resolveInsight(
        "sample-article",
        previewRead,
        projectSanityInsights(both, previewRead),
      )?.title,
    ).toBe("New title");
    const renamed = {
      ...both,
      documents: [
        ...snapshot.documents,
        { ...draft, slug: { current: "renamed" } },
      ],
    };
    expect(
      resolveInsight(
        "sample-article",
        previewRead,
        projectSanityInsights(renamed, previewRead),
      )?.title,
    ).toBe("Sample title");
  });
});
