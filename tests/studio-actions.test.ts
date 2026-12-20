import { beforeEach, describe, expect, it, vi } from "vitest";
import type {
  DocumentActionComponent,
  DocumentActionDescription,
  DocumentActionProps,
  DocumentActionsContext,
  DuplicateActionProps,
} from "sanity";
import { approvalTypes, decisionEvidence } from "@/sanity/approval";
import { fixedTypes } from "@/sanity/fixed-documents";

const home = vi.hoisted(() => ({
  ready: true,
  draft: null as object | null,
  published: null as object | null,
}));
const studio = vi.hoisted(() => ({
  isSyncing: false,
  validation: { isValidating: false, revision: "approval-1" },
  action: vi.fn(),
  state: [] as unknown[],
  slot: 0,
}));
vi.mock("sanity", () => ({
  useEditState: () => home,
  useClient: () => ({ action: studio.action }),
  useSyncState: () => ({ isSyncing: studio.isSyncing }),
  useValidationStatus: () => studio.validation,
}));
vi.mock("react", () => ({
  useState: () => {
    const slot = studio.slot++;
    return [
      studio.state[slot],
      (value: unknown) => (studio.state[slot] = value),
    ];
  },
}));

const { documentActions } = await import("@/sanity/document-actions");

const names = [
  "publish",
  "unpublish",
  "delete",
  "duplicate",
  "restore",
] as const;
const received = vi.fn();
let originalResult: DocumentActionDescription | null;

function resolve(schemaType: string) {
  const originals = names.map((action) => {
    const original: DocumentActionComponent = (props) => {
      received(props);
      return originalResult;
    };
    original.action = action;
    return original;
  });
  return documentActions(originals, { schemaType } as DocumentActionsContext);
}

function run(
  action: (typeof names)[number],
  draft: object | null,
  { schemaType = "insight", published = null as object | null } = {},
) {
  studio.slot = 0;
  const component = resolve(schemaType).find((item) => item.action === action);
  return component?.({
    id: "insight-test",
    type: schemaType,
    draft,
    published,
  } as unknown as DocumentActionProps);
}

const content = { _id: "drafts.insight-test", title: "Test" };
const approved = {
  ...content,
  ...decisionEvidence(content, "approved", "approval-1"),
  _rev: "approval-1",
};
const withheld = {
  ...content,
  ...decisionEvidence(content, "withheld", "approval-1"),
  _rev: "approval-1",
};
const featured = { articles: [{ _ref: "insight-test" }] };

beforeEach(() => {
  received.mockClear();
  studio.action.mockReset().mockResolvedValue({});
  studio.state = [];
  studio.isSyncing = false;
  studio.validation = { isValidating: false, revision: "approval-1" };
  originalResult = { label: "Original", onHandle: () => {} };
  Object.assign(home, { ready: true, draft: null, published: null });
});

describe("Studio document actions", () => {
  it("turns Publish on only for the approved version", () => {
    for (const schemaType of approvalTypes) {
      expect(run("publish", content, { schemaType })?.disabled).toBe(true);
      expect(run("publish", approved, { schemaType })?.disabled).toBeFalsy();
      expect(
        run("publish", { ...approved, title: "Edited" }, { schemaType })
          ?.disabled,
      ).toBe(true);
    }
  });

  it("stops every way of withdrawing a featured article", () => {
    home.published = featured;
    for (const action of ["publish", "unpublish", "delete"] as const) {
      const result = run(action, withheld);
      expect(result?.disabled).toBe(true);
      expect(result?.title).toContain("Remove it there");
    }
    expect(run("publish", approved)?.disabled).toBeFalsy();

    home.published = null;
    for (const action of ["publish", "unpublish", "delete"] as const)
      expect(run(action, withheld)?.disabled).toBeFalsy();
  });

  it("holds featured people and practices to the same rule", () => {
    for (const [schemaType, field] of [
      ["person", "people"],
      ["practice", "practices"],
    ]) {
      home.published = { [field]: [{ _ref: "insight-test" }] };
      expect(run("unpublish", withheld, { schemaType })?.disabled).toBe(true);
    }
    expect(
      run("unpublish", withheld, { schemaType: "office" })?.disabled,
    ).toBeFalsy();
  });

  it("waits for the Home page before allowing a withdrawal", () => {
    home.ready = false;
    expect(run("publish", withheld)?.disabled).toBe(true);
    expect(run("publish", approved)?.disabled).toBeFalsy();
  });

  it("passes Duplicate a copy step that clears the approval", () => {
    run("duplicate", approved);
    const { mapDocument } = received.mock.calls[0][0] as DuplicateActionProps;
    const copy = mapDocument?.({ ...approved, _type: "insight" });
    expect(copy?.publicationStatus).toBe("pending");
    expect(copy).not.toHaveProperty("decidedFingerprint");
  });

  it("needs a fresh decision after any restore", () => {
    for (const document of [approved, withheld]) {
      const result = run("publish", { ...document, _rev: "restore-1" });
      expect(result?.disabled).toBe(true);
      expect(result?.title).toContain("restored");
    }
  });

  it("removes Duplicate, Unpublish and Delete from every fixed page", () => {
    for (const type of fixedTypes)
      expect(resolve(type).map(({ action }) => action)).toEqual([
        "publish",
        "restore",
      ]);
  });
});

describe("Publish", () => {
  const published = { _id: "insight-test", _rev: "live-1" };

  it("sends the exact draft and live revisions, once", async () => {
    await run("publish", approved, { published })?.onHandle?.();
    expect(studio.action).toHaveBeenCalledWith({
      actionType: "sanity.action.document.publish",
      draftId: "drafts.insight-test",
      publishedId: "insight-test",
      ifDraftRevisionId: "approval-1",
      ifPublishedRevisionId: "live-1",
    });
    expect(run("publish", approved, { published })?.disabled).toBe(true);
  });

  it("keeps Sanity's own permission and validation blocks", () => {
    originalResult = { label: "Publish", disabled: true, title: "No access" };
    expect(run("publish", approved)).toEqual(originalResult);
    originalResult = null;
    expect(run("publish", approved)).toBeNull();
  });

  it("waits until this revision is saved and checked", () => {
    studio.isSyncing = true;
    expect(run("publish", approved)?.disabled).toBe(true);
    studio.isSyncing = false;
    studio.validation = { isValidating: true, revision: "approval-1" };
    expect(run("publish", approved)?.disabled).toBe(true);
    studio.validation = { isValidating: false, revision: "older" };
    expect(run("publish", approved)?.disabled).toBe(true);
  });

  it("explains a refused publish, then allows another try", async () => {
    studio.action.mockRejectedValue(
      Object.assign(new Error("Conflict"), { statusCode: 409 }),
    );
    await run("publish", approved)?.onHandle?.();
    const dialog = run("publish", approved)?.dialog;
    if (!dialog || dialog.type !== "dialog") throw new Error("No dialog");
    expect(dialog.content).toContain("nothing was published");
    dialog.onClose();
    expect(run("publish", approved)?.disabled).toBeFalsy();
  });
});
