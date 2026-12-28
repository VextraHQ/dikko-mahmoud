import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { homeMatters } from "@/content/matters";
import { readSiteContent } from "@/lib/editor/site-content";
import {
  getInsight,
  getInsightListing,
  getSiteHomeInsights,
  getSiteRelatedInsights,
  getSiteSitemapEntries,
} from "@/lib/insights/repository";
import { pickRelatedPeople } from "@/lib/people/profiles";
import { checkArticleText } from "@/sanity/insights-schema";

const { cachedSizes, preview } = vi.hoisted(() => ({
  cachedSizes: [] as number[],
  preview: { isEnabled: false },
}));
vi.mock("next/headers", () => ({ draftMode: async () => preview }));
vi.mock("next/cache", () => ({
  unstable_cache: (read: () => Promise<unknown>) => async () => {
    const result = await read();
    cachedSizes.push(JSON.stringify(result).length);
    return result;
  },
}));

const nextCacheLimit = 2 * 1024 * 1024;
const numbers = (length: number) => Array.from({ length }, (_, i) => i + 1);
const text = (words: number) => "sample ".repeat(words).trim();
const paragraph = (value: string) => ({
  _type: "block",
  _key: "text",
  style: "normal",
  markDefs: [],
  children: [{ _type: "span", _key: "span", text: value, marks: [] }],
});

const textImage = (image: object) => ({
  _type: "articleImage",
  _key: "image",
  image,
});
const finishedImage = {
  asset: { _ref: "image-abc123-1200x800-jpg" },
  alt: "Sample image",
  credit: "Sample credit",
};

const people = numbers(150).map((n) => ({
  _type: "person",
  _id: `person-${n}`,
  slug: { current: `person-${n}` },
  name: `Sample person ${n}`,
  role: "Sample role",
  seniority: "partner",
  initials: "SP",
  biography: [text(200)],
  practices: [{ _ref: `practice-${(n % 40) + 1}` }],
}));
const practices = numbers(40).map((n) => ({
  _type: "practice",
  _id: `practice-${n}`,
  slug: { current: `practice-${n}` },
  title: `Sample practice ${n}`,
  summary: "Sample summary",
  category: "Advisory",
}));
const matters = numbers(200).map((n) => ({
  _type: "matter",
  _id: `matter-${n}`,
  clientConsent: true,
  slug: { current: `matter-${n}` },
  organisation: `Sample client ${n}`,
  order: n,
  card: {
    category: "Sample",
    headline: "Sample",
    topic: "Sample",
    summary: text(30),
    qualifier: "Sample",
  },
  page: {
    category: "Sample",
    summary: text(30),
    involvement: "Sample",
    instructions: [{ title: "Sample", description: text(100), role: "Sample" }],
  },
}));
const articles = numbers(500).map((n) => ({
  _type: "insight",
  _id: `article-${n}`,
  slug: { current: `article-${n}` },
  title: `Sample article ${n}`,
  excerpt: text(28),
  type: "article",
  publishedAt: new Date(Date.UTC(2020, 0, n)).toISOString(),
  authors: [{ _ref: "person-1" }],
  practices: [{ _ref: "practice-1" }],
  body: [
    paragraph(n === 321 ? `${text(1_500)} zebra` : text(1_501)),
    ...(n === 7 ? [textImage({ ...finishedImage, asset: undefined })] : []),
    ...(n === 8 ? [textImage(finishedImage)] : []),
  ],
}));
const listedArticles = articles.map(({ body, ...article }) => ({
  ...article,
  body: null,
  wordCount: 1501,
  textImages: body.flatMap((block) => ("image" in block ? [block.image] : [])),
}));
const home = {
  _type: "homePage",
  _id: "homePage",
  articles: [{ _ref: "article-9" }],
};

let draftArticles: object[];
let textReads: number;
let articleReads: string[];
let isTextDown: boolean;

/** Answers as Sanity does: lists leave published article text out. */
function answer(url: URL) {
  const param = (name: string) =>
    JSON.parse(url.searchParams.get(`$${name}`) ?? "null");
  const slugs: string[] | null = param("slugs");
  if (slugs) {
    if (isTextDown) throw new Error("offline");
    textReads += 1;
    return articles
      .filter(({ slug }) => slugs.includes(slug.current))
      .map(({ slug, body }) => ({
        slug: slug.current,
        text: (body[0] as ReturnType<typeof paragraph>).children[0].text,
      }));
  }
  const slug: string | null = param("slug");
  if (slug) {
    articleReads.push(slug);
    return articles.filter((article) => article.slug.current === slug);
  }
  const isRaw = url.searchParams.get("perspective") === "raw";
  return [
    ...people,
    ...practices,
    ...matters,
    home,
    ...listedArticles,
    ...(isRaw ? draftArticles : []),
  ].filter((item) => param("types").includes((item as typeof home)._type));
}

beforeEach(() => {
  vi.stubEnv("SANITY_CONTENT_MODE", "review");
  vi.stubEnv("SANITY_API_READ_TOKEN", "test-token");
  vi.stubEnv("SANITY_API_PREVIEW_TOKEN", "test-token");
  vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "sample-project");
  vi.stubEnv("NEXT_PUBLIC_SANITY_DATASET", "review");
  vi.stubEnv("VERCEL_ENV", "preview");
  vi.stubGlobal("fetch", async (url: URL) =>
    Response.json({ result: answer(url) }),
  );
  draftArticles = [];
  textReads = 0;
  articleReads = [];
  isTextDown = false;
  cachedSizes.length = 0;
  preview.isEnabled = false;
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("a site with hundreds of records", () => {
  it("lists every article without reading any article's text", async () => {
    const page = await getInsightListing({ page: "2" });
    expect(page).toMatchObject({ total: 499, totalPages: 56, page: 2 });
    expect(page.items).toHaveLength(9);
    expect(page.items[0]).toMatchObject({
      title: "Sample article 491",
      readTimeMinutes: 8,
    });
    expect((await getSiteHomeInsights())?.feature.id).toBe("article-9");
    expect(await getSiteSitemapEntries()).toHaveLength(499);
    expect(articleReads).toEqual([]);
    expect(textReads).toBe(0);
  });

  it("keeps every saved copy well inside Next's limit", async () => {
    await getInsightListing({ q: "zebra" });
    await getInsight("article-9");
    await readSiteContent();
    expect(Math.max(...cachedSizes)).toBeLessThan(nextCacheLimit / 2);
  });

  it("reads one article's text for its own page", async () => {
    const article = await getInsight("article-9");
    expect(article?.body).toHaveLength(1);
    expect(article?.readTimeMinutes).toBe(8);
    expect(articleReads).toEqual(["article-9"]);
  });

  it("has no page for an unknown article", async () => {
    expect(await getInsight("missing")).toBeNull();
    expect(articleReads).toEqual([]);
  });

  it("leaves an article with a broken image out everywhere, not its neighbour", async () => {
    const articleIds = ["article-7", "article-8"];
    const pages = await Promise.all(articleIds.map((id) => getInsight(id)));
    expect(pages.map((page) => page?.id)).toEqual([undefined, "article-8"]);

    const sitemap = (await getSiteSitemapEntries()).map(({ id }) => id);
    const listed = await getInsightListing({ sort: "oldest" });
    const found = await getInsightListing({ q: "sample article 7" });
    const related = await getSiteRelatedInsights({
      ...pages[1]!,
      id: "article-9",
    });
    expect(articleIds.map((id) => sitemap.includes(id))).toEqual([false, true]);
    expect(listed.items.map(({ id }) => id)).toContain("article-8");
    for (const { items } of [listed, found, { items: related }])
      expect(items.map(({ id }) => id)).not.toContain("article-7");
  });

  it("finds a word that appears only in one article's text", async () => {
    const { items } = await getInsightListing({ q: "zebra" });
    expect(items.map(({ id }) => id)).toEqual(["article-321"]);
    expect(textReads).toBe(20);
  });

  it("still searches titles when the text can't be read", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    isTextDown = true;
    const { items } = await getInsightListing({ q: "article 321" });
    expect(items.map(({ id }) => id)).toEqual(["article-321"]);
  });

  it("previews a finished draft and keeps the published article otherwise", async () => {
    preview.isEnabled = true;
    const [first, second] = articles;
    draftArticles = [
      { ...first, _id: "drafts.article-1", title: "Finished draft" },
      { ...second, _id: "drafts.article-2", title: "Unfinished", body: [] },
    ];
    expect((await getInsight("article-1"))?.title).toBe("Finished draft");
    expect(articleReads).toEqual([]);
    expect((await getInsight("article-2"))?.title).toBe("Sample article 2");
  });

  it("shortens the long lists on Home and profile pages", async () => {
    const content = await readSiteContent();
    expect(content?.matters.matters).toHaveLength(200);
    expect(
      homeMatters(content?.matters.matters ?? []).map(({ id }) => id),
    ).toEqual(numbers(6).map((n) => `matter-${n}`));
    const related = pickRelatedPeople("person-1", content?.people ?? []);
    expect(related).toHaveLength(6);
    expect(related.slice(0, 3).map(({ slug }) => slug)).toEqual([
      "person-121",
      "person-41",
      "person-81",
    ]);
  });
});

describe("article text checked before publishing", () => {
  const cited = {
    ...paragraph("Sample text"),
    markDefs: [{ _type: "citation", _key: "note", referenceId: "source" }],
  };
  const document = (references?: object[]) =>
    ({ references }) as unknown as Parameters<typeof checkArticleText>[1];
  const source = {
    id: "source",
    title: "Sample source",
    publisher: "Sample publisher",
    href: "https://example.com",
  };

  it("accepts finished text and leaves an empty body to its own message", () => {
    expect(checkArticleText([cited], document([source]))).toBe(true);
    expect(checkArticleText(undefined, document())).toBe(true);
  });

  it("names a citation without a source", () => {
    expect(checkArticleText([cited], document())).toContain("Sources");
  });

  it("refuses blank text", () => {
    expect(checkArticleText([paragraph(" ")], document())).toContain("empty");
  });
});
