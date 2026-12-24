import { describe, expect, it } from "vitest";
import { schemaTypes } from "@/sanity/schema";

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

type Field = {
  name: string;
  title?: string;
  description?: string;
  hidden?: unknown;
  fields?: Field[];
  of?: Field[];
  marks?: { annotations?: Field[] };
};

/** Every field an editor fills in, with its path, anywhere in the schemas. */
function editableFields(node: Field, path = node.name): [string, Field][] {
  const nested = (node.fields ?? [])
    .filter((field) => field.hidden !== true)
    .flatMap((field): [string, Field][] => {
      const fieldPath = `${path}.${field.name}`;
      return [[fieldPath, field], ...editableFields(field, fieldPath)];
    });
  return [
    ...nested,
    ...[...(node.of ?? []), ...(node.marks?.annotations ?? [])].flatMap(
      (item) => editableFields(item, path),
    ),
  ];
}

describe("pickers", () => {
  it("choose existing records only", () => {
    const insight = (schemaTypes as Field[]).find(
      ({ name }) => name === "insight",
    );
    for (const name of ["authors", "practices"])
      expect(insight?.fields?.find((field) => field.name === name)?.of).toEqual(
        [expect.objectContaining({ options: { disableNew: true } })],
      );
  });
});

describe("editor help", () => {
  const fields = (schemaTypes as Field[]).flatMap((type) =>
    editableFields(type),
  );

  it("gives every field a label and a description", () => {
    const unexplained = fields
      .filter(([, field]) => !field.title?.trim() || !field.description?.trim())
      .map(([path]) => path);
    expect(unexplained).toEqual([]);
  });

  it("asks for alt text with every image, or uses the client's name", () => {
    const named = fields.find(([path]) => path === "client.logo")?.[1];
    expect(named).toBeDefined();
    const images = [...(schemaTypes as Field[]), ...fields.map(([, f]) => f)]
      .filter((field) => (field as { type?: string }).type === "image")
      .filter((field) => field !== named)
      .map((field) => field.fields?.map(({ name }) => name));
    expect(images.length).toBeGreaterThan(0);
    for (const names of images) expect(names).toContain("alt");
  });
});

describe("practice questions in Studio", () => {
  type PracticeField = Field & {
    hidden: (context: { document?: object }) => boolean;
    validation: (rule: unknown) => unknown;
  };
  const faq = (schemaTypes as Field[]).find((type) => type.name === "faq");
  const practice = faq?.fields?.find(
    (field) => field.name === "practice",
  ) as PracticeField;

  /** Runs the field's own rule the way Studio does, for one document. */
  function check(document: object, value: unknown) {
    let rule: (value: unknown, context: object) => unknown = () => true;
    practice.validation({
      custom: (check: typeof rule) => {
        rule = check;
        return {};
      },
    });
    return rule(value, { document });
  }

  it("asks for a practice only on practice questions", () => {
    expect(practice.hidden({ document: { page: "contact" } })).toBe(true);
    expect(practice.hidden({ document: { page: "practice" } })).toBe(false);
    expect(check({ page: "practice" }, undefined)).toMatch(/Choose/);
    expect(check({ page: "practice" }, { _ref: "practice-a" })).toBe(true);
    expect(check({ page: "contact" }, undefined)).toBe(true);
  });
});
