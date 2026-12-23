// SERVER ONLY: pages/tests/server components only.
import { cache } from "react";
import { draftMode } from "next/headers";
import {
  demoInsightAuthors,
  demoInsightIndex,
  insightSelection,
} from "@/content/insight-articles";
import { demoInsightBodies } from "@/content/insight-bodies";
import {
  insightEditorFixture,
  insightFixtureSlug,
} from "@/content/insight-editor-fixture";
import { people } from "@/content/people";
import { practiceIndex } from "@/content/practice-index";
import { previewOptions } from "@/lib/preview";
import {
  articlePlainText,
  estimateReadTime,
  shortenText,
  validInsightImage,
} from "@/lib/insights/article";
import { matchesSearch } from "@/lib/search";
import { contentIssues } from "@/lib/insights/content-rules";
import { projectInsightEditorData } from "@/lib/insights/editor-data";
import {
  defaultInsightView,
  insightPageSize,
  normalizeInsightQuery,
  type RawInsightQuery,
} from "@/lib/insights/query";
import { readSanityInsights, reviewContentEnabled } from "./sanity-data";
import {
  insightTypes,
  type InsightArticle,
  type InsightAuthor,
  type InsightBlock,
  type InsightCard,
  type InsightDownload,
  type InsightPage,
  type InsightQuery,
  type InsightReference,
  type InsightSource,
} from "@/types/insights";

export type InsightContent = {
  body: InsightBlock[];
  references: InsightReference[];
  download?: InsightDownload;
};

export type InsightData = {
  index: readonly InsightSource[];
  bodies: Record<string, InsightContent>;
  homeIds?: readonly string[];
  authors?: ReadonlyMap<string, InsightAuthor>;
  practices?: { slug: string; title: string; summary: string }[];
};

const editorData = projectInsightEditorData(
  insightEditorFixture,
  previewOptions,
);
const localData: InsightData = {
  index: [
    ...demoInsightIndex.filter((source) => source.id !== insightFixtureSlug),
    ...editorData.index,
  ],
  bodies: { ...demoInsightBodies, ...editorData.bodies },
  homeIds: [
    ...editorData.homeIds,
    ...insightSelection.homeIds.filter((id) => id !== insightFixtureSlug),
  ],
};
type Options = { allowPreview: boolean; now?: number };

function authorsFor(source: InsightSource, data = localData): InsightAuthor[] {
  if (data.authors)
    return source.authorIds.flatMap((id) => {
      const author = data.authors?.get(id);
      return author ? [author] : [];
    });
  return source.authorIds.flatMap((id) => {
    const person = people.find((entry) => entry.id === id);
    const demo =
      source.demoOnly && demoInsightAuthors.find((entry) => entry.id === id);
    return person
      ? [{ id, name: person.name, role: person.role, profileSlug: person.slug }]
      : demo
        ? [{ ...demo }]
        : [];
  });
}

export function insightIssues(
  source: InsightSource,
  content: InsightContent | undefined,
  options: Options,
  data = localData,
): string[] {
  const issues: string[] = [];
  if (source.demoOnly && !options.allowPreview) issues.push("demo-disabled");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(source.id) || !source.title.trim())
    issues.push("identity");
  const published = Date.parse(source.publishedAt);
  if (!Number.isFinite(published) || published > (options.now ?? Date.now()))
    issues.push("date");
  if (
    source.revisedAt &&
    (!Number.isFinite(Date.parse(source.revisedAt)) ||
      Date.parse(source.revisedAt) < published ||
      Date.parse(source.revisedAt) > (options.now ?? Date.now()))
  )
    issues.push("revision");
  if (!insightTypes.some((type) => type.value === source.type))
    issues.push("type");
  if (
    !source.authorIds.length ||
    authorsFor(source, data).length !== source.authorIds.length
  )
    issues.push("author");
  // Practices are optional: firm news can stand alone.
  if (
    source.practiceIds.some(
      (id) =>
        !(data.practices ?? practiceIndex).some(
          (practice) => practice.slug === id,
        ),
    )
  )
    issues.push("practice");
  issues.push(...contentIssues(content));
  return [...new Set(issues)];
}

/** The first practice names the card; news without one falls back to its type. */
function insightCategory(source: InsightSource, data: InsightData) {
  const practice = (data.practices ?? practiceIndex).find(
    (entry) => entry.slug === source.practiceIds[0],
  );
  const type = insightTypes.find((entry) => entry.value === source.type);
  return practice?.title ?? type?.label ?? "";
}

function toCard(source: InsightSource, data: InsightData): InsightCard {
  return {
    id: source.id,
    title: source.title,
    excerpt:
      source.excerpt.trim() ||
      shortenText(articlePlainText(data.bodies[source.id].body), 200),
    type: source.type,
    practiceIds: source.practiceIds,
    publishedAt: source.publishedAt,
    revisedAt: source.revisedAt,
    image: validInsightImage(source.image),
    heroImage: validInsightImage(source.heroImage),
    demoOnly: source.demoOnly,
    authors: authorsFor(source, data),
    category: insightCategory(source, data),
    readTimeMinutes: estimateReadTime(
      data.bodies[source.id].body,
      source.readTimeOverride,
    ),
  };
}

export function eligibleInsightSources(
  options: Options = previewOptions,
  data = localData,
) {
  return data.index.filter(
    (source) =>
      insightIssues(source, data.bodies[source.id], options, data).length === 0,
  );
}

export function insightDiagnostics(
  options: Options = previewOptions,
  data = localData,
) {
  return data.index.flatMap((source) => {
    const issues = insightIssues(
      source,
      data.bodies[source.id],
      options,
      data,
    ).filter((issue) => issue !== "demo-disabled");
    return issues.length ? [{ id: source.id, issues }] : [];
  });
}

const reportedDiagnostics = new Set<string>();

function reportLocalDiagnostics() {
  for (const diagnostic of insightDiagnostics()) {
    const key = JSON.stringify(diagnostic);
    if (!reportedDiagnostics.has(key)) {
      reportedDiagnostics.add(key);
      console.warn("Excluded invalid Insight record", diagnostic);
    }
  }
}

export function resolveInsight(
  id: string,
  options: Options = previewOptions,
  data = localData,
): InsightArticle | null {
  const source = data.index.find((entry) => entry.id === id);
  if (!source || insightIssues(source, data.bodies[id], options, data).length)
    return null;
  const content = data.bodies[id];
  const references = content.references.filter(
    (ref, index, refs) =>
      refs.findIndex((item) => item.id === ref.id || item.href === ref.href) ===
      index,
  );
  return {
    ...toCard(source, data),
    body: content.body,
    references,
    download: content.download,
    practices: (data.practices ?? practiceIndex).filter(
      (practice) =>
        source.practiceIds.includes(practice.slug) &&
        practiceIndex.some((entry) => entry.slug === practice.slug),
    ),
    seo: source.seo,
  };
}

export function selectInsightPage(
  query: InsightQuery,
  options: Options = previewOptions,
  data = localData,
): InsightPage {
  const eligible = eligibleInsightSources(options, data);
  const ordered = [...eligible].sort(
    (a, b) =>
      Date.parse(b.publishedAt) - Date.parse(a.publishedAt) ||
      a.id.localeCompare(b.id),
  );
  const featured =
    ordered.find(
      (source) =>
        source.id ===
        (data.authors ? data.homeIds?.[0] : insightSelection.featuredId),
    ) ?? ordered[0];

  // Archive membership stays stable when the editor changes the feature.
  // The hero highlights it only on the default first page.
  const matched = ordered.filter(
    (source) =>
      (!query.type || source.type === query.type) &&
      (!query.practice || source.practiceIds.includes(query.practice)) &&
      matchesSearch(
        [
          source.title,
          source.excerpt,
          ...source.keywords,
          articlePlainText(data.bodies[source.id].body),
        ].join(" "),
        query.q,
      ),
  );
  if (query.sort === "oldest") matched.reverse();
  const totalPages = Math.ceil(matched.length / insightPageSize);
  const page = Math.min(query.page, Math.max(1, totalPages));
  return {
    items: matched
      .slice((page - 1) * insightPageSize, page * insightPageSize)
      .map((source) => toCard(source, data)),
    total: matched.length,
    catalogueTotal: eligible.length,
    page,
    pageSize: insightPageSize,
    totalPages,
    query: { ...query, page },
    facets: {
      practices: (data.practices ?? practiceIndex)
        .filter((practice) =>
          eligible.some((source) => source.practiceIds.includes(practice.slug)),
        )
        .map((practice) => ({ value: practice.slug, label: practice.title })),
      types: insightTypes
        .filter((type) => eligible.some((source) => source.type === type.value))
        .map((type) => ({ ...type })),
    },
    featured:
      featured && defaultInsightView(query) ? toCard(featured, data) : null,
  };
}

/** Bounded read-model interface. Future CMS adapter returns only this page. */
const readData = cache(async (publishedOnly = false) => {
  if (reviewContentEnabled()) {
    const preview = !publishedOnly && (await draftMode()).isEnabled;
    return {
      data: await readSanityInsights(preview),
      options: { allowPreview: preview },
    };
  }
  reportLocalDiagnostics();
  return { data: localData, options: previewOptions };
});

export async function getInsightPage(query: InsightQuery) {
  const { data, options } = await readData();
  return selectInsightPage(query, options, data);
}

export async function getInsightListing(raw: RawInsightQuery) {
  const { data, options } = await readData();
  const query = normalizeInsightQuery(raw, data.practices);
  return selectInsightPage(query, options, data);
}

/**
 * One article per request. `cache` lets generateMetadata and the page share a
 * single read, so the future CMS adapter makes one query, not two.
 */
export const getInsight = cache(async (id: string) => {
  const { data, options } = await readData();
  return resolveInsight(id, options, data);
});

export async function getSiteHomeInsights() {
  const { data, options } = await readData();
  return getHomeInsights(options, data);
}

export async function getSitePracticeInsights(slug: string) {
  const { data, options } = await readData();
  return getPracticeInsights(slug, 3, options, data);
}

export async function getSiteRelatedInsights(article: InsightArticle) {
  const { data, options } = await readData();
  return getRelatedInsights(article, 3, options, data);
}

export async function getSiteSitemapEntries() {
  const { data, options } = await readData(true);
  return getInsightSitemapEntries(options, data);
}

export function getInsightSlugs(
  options: Options = previewOptions,
  data = localData,
) {
  return eligibleInsightSources(options, data).map((source) => source.id);
}

export function getInsightSitemapEntries(
  options: Options = previewOptions,
  data = localData,
) {
  return eligibleInsightSources(options, data).map((source) => ({
    id: source.id,
    modified: source.revisedAt ?? source.publishedAt,
  }));
}

export function getRelatedInsights(
  article: InsightArticle,
  limit = 3,
  options: Options = previewOptions,
  data = localData,
) {
  const source = data.index.find((entry) => entry.id === article.id);
  const explicit = source?.relatedIds ?? [];
  return eligibleInsightSources(options, data)
    .filter((candidate) => candidate.id !== article.id)
    .sort((a, b) => {
      const rank = (candidate: InsightSource) =>
        explicit.includes(candidate.id)
          ? explicit.indexOf(candidate.id) - explicit.length - 2
          : candidate.practiceIds.some((id) => article.practiceIds.includes(id))
            ? -1
            : 0;
      return (
        rank(a) - rank(b) ||
        Date.parse(b.publishedAt) - Date.parse(a.publishedAt) ||
        a.id.localeCompare(b.id)
      );
    })
    .slice(0, limit)
    .map((candidate) => toCard(candidate, data));
}

export function getHomeInsights(
  options: Options = previewOptions,
  data = localData,
) {
  const available = eligibleInsightSources(options, data);
  const selected = (data.homeIds ?? insightSelection.homeIds).flatMap((id) => {
    const item = available.find((source) => source.id === id);
    return item ? [toCard(item, data)] : [];
  });
  const [feature, ...supporting] = selected;
  return feature ? { feature, supporting: supporting.slice(0, 3) } : null;
}

/** Newest articles tagged with one practice, for its practice page. */
export function getPracticeInsights(
  practiceSlug: string,
  limit = 3,
  options: Options = previewOptions,
  data = localData,
) {
  return eligibleInsightSources(options, data)
    .filter((source) => source.practiceIds.includes(practiceSlug))
    .sort(
      (a, b) =>
        Date.parse(b.publishedAt) - Date.parse(a.publishedAt) ||
        a.id.localeCompare(b.id),
    )
    .slice(0, limit)
    .map((source) => toCard(source, data));
}
