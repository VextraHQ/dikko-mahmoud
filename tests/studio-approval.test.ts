import { describe, expect, it } from "vitest";
import {
  decisionEvidence,
  approvalFingerprint,
  approvalState,
  canApprove,
  needsApprovalReset,
  publishBlock,
  withdrawalBlock,
  withoutApproval,
  type Decision,
} from "@/sanity/approval";
import { studioSetupProblem } from "@/sanity/env";
import { insightDocument } from "@/sanity/insights-schema";
import { personDocument } from "@/sanity/people-schema";

type Draft = Record<string, unknown> & { _id: string };

const draft: Draft = {
  _id: "drafts.insight-test",
  _rev: "r1",
  title: "Test article",
  body: [{ _key: "a", _type: "block", children: [] }],
};

const decide = (
  document: Draft,
  revision = "decision-1",
  status: Decision = "approved",
): Draft => ({
  ...document,
  ...decisionEvidence(document, status, revision),
  _rev: revision,
});

describe("approval fingerprint", () => {
  it("is SHA-256 over content, ignoring system and approval fields", () => {
    const fingerprint = approvalFingerprint(draft);
    expect(fingerprint).toMatch(/^[0-9a-f]{64}$/);
    expect(
      approvalFingerprint({
        body: draft.body,
        title: draft.title,
        _rev: "r2",
        _updatedAt: "2026-12-17",
        publicationStatus: "approved",
      }),
    ).toBe(fingerprint);
  });

  it("separates content that a short hash would confuse", () => {
    expect(approvalFingerprint({ title: "Aa" })).not.toBe(
      approvalFingerprint({ title: "B@" }),
    );
  });

  it("stays the same when publishing strengthens a reference", () => {
    const reference = { _key: "a", _type: "reference", _ref: "person-test" };
    const before = {
      authors: [
        {
          ...reference,
          _weak: true,
          _strengthenOnPublish: { type: "person" },
        },
      ],
    };
    expect(approvalFingerprint(before)).toBe(
      approvalFingerprint({ authors: [reference] }),
    );
  });
});

describe("approving a version", () => {
  it("never approves a record that has no approval evidence", () => {
    const unproven: Draft = { ...draft, publicationStatus: "approved" };
    expect(approvalState(unproven)).toBe("changed");
    expect(publishBlock(unproven)).toContain("not the version");
    expect(needsApprovalReset(unproven)).toBe(true);
    expect(
      needsApprovalReset({ ...unproven, _id: "insight-test" }),
      "opening a published record must not create a draft",
    ).toBe(false);
  });

  it("needs a fresh approval for an edit before publishing", () => {
    const approved = decide(draft);
    expect(publishBlock(approved)).toBeNull();
    expect(needsApprovalReset(approved)).toBe(false);

    const edited = { ...approved, _rev: "r3", title: "Edited" };
    expect(publishBlock(edited)).toContain("not the version");
    expect(needsApprovalReset(edited)).toBe(true);

    const undone = { ...edited, _rev: "r4", title: draft.title };
    expect(publishBlock(undone)).toContain("not the version");
  });

  it("does not accept an old approval on a restored draft", () => {
    const restored = { ...decide(draft), _rev: "restore-1" };
    expect(publishBlock(restored)).toContain("restored");
    expect(needsApprovalReset(restored)).toBe(true);
    expect(publishBlock(decide(restored, "approval-2"))).toBeNull();
  });

  it("holds a Withheld draft to the same rules", () => {
    const withheld = decide(draft, "decision-1", "withheld");
    expect(publishBlock(withheld)).toBeNull();
    for (const changed of [
      { ...withheld, _rev: "restore-1" },
      { ...withheld, title: "Edited" },
      { ...draft, publicationStatus: "withheld" as const },
    ]) {
      expect(publishBlock(changed)).toContain("not the version");
      expect(needsApprovalReset(changed)).toBe(true);
    }
  });

  it("never shows a published Withheld record as anything else", () => {
    const published = {
      ...draft,
      _id: "insight-test",
      publicationStatus: "withheld" as const,
    };
    expect(approvalState(published)).toBe("withheld");
  });

  it("keeps a published record approved under its publish revision", () => {
    const published = { ...decide(draft), _id: "insight-test", _rev: "p1" };
    expect(approvalState(published)).toBe("approved");
    expect(approvalState({ ...published, title: "Edited" })).toBe("changed");
  });

  it("keeps Publish off for a new or pending record", () => {
    expect(publishBlock(draft)).toContain("Needs firm approval");
    expect(publishBlock(null)).toBeNull();
  });
});

describe("duplicating and withdrawing", () => {
  it("starts a copy of an approved record as Pending", () => {
    const original = decide(draft);
    const copy = withoutApproval(original);
    expect(copy).toMatchObject({
      title: draft.title,
      publicationStatus: "pending",
    });
    expect(copy).not.toHaveProperty("decidedFingerprint");
    expect(copy).not.toHaveProperty("decidedRevision");
    expect(approvalState(original)).toBe("approved");
  });

  it("holds a withdrawal until Home stops featuring the article", () => {
    const home = { articles: [{ _ref: "insight-test" }] };
    const other = { articles: [{ _ref: "insight-other" }] };
    expect(withdrawalBlock("insight-test", null)).toContain("Checking");
    expect(withdrawalBlock("insight-test", [null, home])).toContain(
      "Remove it there",
    );
    expect(
      withdrawalBlock("insight-test", [other, home]),
      "an unpublished Home edit is not enough",
    ).toContain("Remove it there");
    expect(withdrawalBlock("insight-test", [null, other])).toBeNull();
    expect(withdrawalBlock("insight-test", [null, null])).toBeNull();
  });
});

describe("Studio setup", () => {
  it("opens only with a valid project on the review dataset", () => {
    expect(studioSetupProblem(undefined, undefined)).toContain("No Sanity");
    expect(studioSetupProblem("not valid!", "review")).toContain("project ID");
    expect(studioSetupProblem("abc123", "production")).toContain("review");
    expect(studioSetupProblem("abc123", "review")).toBeNull();
    expect(studioSetupProblem("abc123", undefined)).toBeNull();
  });
});

describe("Studio fields", () => {
  it("lets only approver roles change firm approval", () => {
    const user = (name: string) => ({ roles: [{ name }] });
    expect(canApprove(user("administrator"))).toBe(true);
    expect(canApprove(user("approver"))).toBe(true);
    expect(canApprove(user("editor"))).toBe(false);
    expect(canApprove(user("contributor"))).toBe(false);
    expect(canApprove(null)).toBe(false);

    for (const document of [insightDocument, personDocument]) {
      const status = document.fields.find(
        (field) => field.name === "publicationStatus",
      ) as { readOnly: (context: object) => boolean };
      expect(status.readOnly({ currentUser: user("editor") })).toBe(true);
      expect(status.readOnly({ currentUser: user("approver") })).toBe(false);
    }
  });

  it("limits Insight author and practice pickers to existing records", () => {
    for (const name of ["authors", "practices"]) {
      const field = insightDocument.fields.find((item) => item.name === name);
      expect(field?.of).toEqual([
        expect.objectContaining({ options: { disableNew: true } }),
      ]);
    }
  });
});
