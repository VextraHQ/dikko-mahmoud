import { hasText } from "@/lib/content";
import {
  articlePlainText,
  safeArticleHref,
  validInsightImage,
} from "@/lib/insights/article";
import type { InsightContent } from "@/lib/insights/repository";
import type { InsightImage } from "@/types/insights";

// What an article's text and sources need before a page may render them. Editor
// documents can be saved or imported half finished, so nothing is assumed.

type Fields = { [name: string]: unknown };

export function isFields(value: unknown): value is Fields {
  return typeof value === "object" && value !== null;
}

function isString(value: unknown) {
  return typeof value === "string";
}

function isFilledList(value: unknown, isItem: (item: unknown) => boolean) {
  return Array.isArray(value) && value.length > 0 && value.every(isItem);
}

function isBlankOrList(value: unknown, isItem: (item: unknown) => boolean) {
  return value == null || (Array.isArray(value) && value.every(isItem));
}

/** Unknown block types pass here; `contentIssues` names them. */
function isCompleteBlock(block: unknown) {
  if (!isFields(block)) return false;
  switch (block._type) {
    case "block":
      return (
        isFilledList(
          block.children,
          (span) =>
            isFields(span) &&
            (span._type !== "span" || isString(span.text)) &&
            isBlankOrList(span.marks, isString),
        ) && isBlankOrList(block.markDefs, isFields)
      );
    case "takeaways":
      return hasText(block.title) && isFilledList(block.items, hasText);
    case "comparisonTable":
      return (
        hasText(block.caption) &&
        isFilledList(block.headers, isString) &&
        isFilledList(
          block.rows,
          (row) => isFields(row) && isFilledList(row.cells, isString),
        )
      );
    case "articleImage":
      return validInsightImage(block.image as InsightImage | null) !== null;
    default:
      return true;
  }
}

function isCompleteReference(reference: unknown) {
  return (
    isFields(reference) &&
    [reference.id, reference.title, reference.publisher, reference.href].every(
      hasText,
    )
  );
}

/** Why this text and its sources cannot render, or an empty list. */
export function contentIssues(content: InsightContent | undefined): string[] {
  if (!content?.body.length) return ["body"];
  if (
    !content.body.every(isCompleteBlock) ||
    !content.references.every(isCompleteReference)
  )
    return ["incomplete-content"];

  const issues: string[] = [];
  if (!articlePlainText(content.body)) issues.push("body");
  const keys = content.body.map((block) => block._key);
  if (
    keys.some((key) => !key || !/^[a-zA-Z0-9_-]+$/.test(key)) ||
    new Set(keys).size !== keys.length
  )
    issues.push("duplicate-key");
  const refs = new Set(content.references.map((ref) => ref.id));
  for (const block of content.body) {
    if (
      !["block", "takeaways", "comparisonTable", "articleImage"].includes(
        block._type,
      )
    )
      issues.push("unknown-block");
    if (block._type === "block") {
      if (
        !["normal", "h2", "h3", "blockquote"].includes(
          String(block.style ?? "normal"),
        )
      )
        issues.push("unknown-style");
      for (const mark of block.markDefs ?? []) {
        if (mark._type === "link" && !safeArticleHref(mark.href))
          issues.push("unsafe-link");
        if (mark._type === "citation" && !refs.has(String(mark.referenceId)))
          issues.push("citation");
        if (!["link", "citation"].includes(mark._type))
          issues.push("unknown-mark");
      }
      const allowedMarks = new Set([
        "strong",
        "em",
        "code",
        ...(block.markDefs ?? []).map((mark) => mark._key),
      ]);
      if (
        block.children.some(
          (span) =>
            span._type !== "span" ||
            (span.marks as string[] | undefined)?.some(
              (mark) => !allowedMarks.has(mark),
            ),
        )
      )
        issues.push("unsupported-span");
    }
  }
  if (content.references.some((ref) => !safeArticleHref(ref.href)))
    issues.push("unsafe-reference");
  return issues;
}
