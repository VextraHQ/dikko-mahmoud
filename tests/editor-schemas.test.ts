import { describe, expect, it } from "vitest";
import { insightsSchemaTypes } from "@/sanity/insights-schema";
import { peopleSchemaTypes } from "@/sanity/people-schema";

const schemaTypes = [...insightsSchemaTypes, ...peopleSchemaTypes];

/** Every `to` target of a reference field, anywhere in a schema definition. */
function referenceTargets(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(referenceTargets);
  if (!value || typeof value !== "object") return [];
  const node = value as { type?: unknown; to?: { type: string }[] };
  const own =
    node.type === "reference" && Array.isArray(node.to)
      ? node.to.map((target) => target.type)
      : [];
  return [...own, ...Object.values(node).flatMap(referenceTargets)];
}

describe("editor schemas registered together", () => {
  it("defines each type once", () => {
    const names = schemaTypes.map((type) => type.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it("resolves every cross-schema reference to a registered document type", () => {
    const documents = new Set(
      schemaTypes
        .filter((type) => type.type === "document")
        .map((type) => type.name),
    );
    const targets = new Set(referenceTargets(schemaTypes));
    expect([...targets].sort()).toEqual(
      ["insight", "office", "person", "practice"].sort(),
    );
    for (const target of targets) expect(documents).toContain(target);
  });
});
