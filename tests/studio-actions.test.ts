import { describe, expect, it, vi } from "vitest";
import type {
  DocumentActionComponent,
  DocumentActionsContext,
  DuplicateActionProps,
} from "sanity";
import { clientConsentTypes } from "@/lib/editor/records";
import { documentActions } from "@/sanity/document-actions";
import { fixedTypes } from "@/sanity/fixed-documents";
import { schemaTypes } from "@/sanity/schema";

const names = ["publish", "unpublish", "delete", "duplicate", "restore"];
const received = vi.fn();

function resolve(schemaType: string) {
  const originals = names.map((action) => {
    const original: DocumentActionComponent = (props) => {
      received(props);
      return null;
    };
    original.action = action as DocumentActionComponent["action"];
    return original;
  });
  const actions = documentActions(originals, {
    schemaType,
  } as DocumentActionsContext);
  return { originals, actions };
}

describe("Studio document actions", () => {
  it("removes Duplicate, Unpublish and Delete from every fixed page", () => {
    for (const type of fixedTypes)
      expect(resolve(type).actions.map(({ action }) => action)).toEqual([
        "publish",
        "restore",
      ]);
  });

  it("leaves Sanity's own actions alone on other records", () => {
    for (const type of ["insight", "person", "practice", "office", "faq"]) {
      const { originals, actions } = resolve(type);
      expect(actions).toEqual(originals);
    }
  });

  it("starts a copy of a client record without the client's agreement", () => {
    for (const type of clientConsentTypes) {
      received.mockClear();
      const duplicate = resolve(type).actions.find(
        ({ action }) => action === "duplicate",
      );
      duplicate?.({} as Parameters<DocumentActionComponent>[0]);
      const { mapDocument } = received.mock.calls[0][0] as DuplicateActionProps;
      expect(
        mapDocument?.({ _id: "a", _type: type, clientConsent: true }),
      ).toMatchObject({ clientConsent: false });
    }
  });
});

describe("client agreement", () => {
  type Consent = {
    name: string;
    initialValue?: boolean;
    validation: (rule: object) => unknown;
  };
  const consentField = (type: string) =>
    (
      schemaTypes.find(({ name }) => name === type) as { fields: Consent[] }
    ).fields.find(({ name }) => name === "clientConsent");

  it("keeps Publish off until the box is ticked", () => {
    for (const type of clientConsentTypes) {
      const field = consentField(type);
      let check: (value?: boolean) => unknown = () => true;
      field?.validation({
        custom: (rule: typeof check) => {
          check = rule;
        },
      });
      expect(field?.initialValue).toBe(false);
      expect(check(true)).toBe(true);
      for (const value of [false, undefined])
        expect(check(value)).toContain("client has agreed");
    }
  });

  it("asks only on records that name a client", () => {
    const asking = schemaTypes
      .map(({ name }) => name)
      .filter((name) => {
        const type = schemaTypes.find((item) => item.name === name);
        return type?.type === "document" && consentField(name);
      });
    expect(asking.sort()).toEqual([...clientConsentTypes].sort());
  });
});
