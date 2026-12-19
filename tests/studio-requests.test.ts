import { createClient } from "next-sanity";
import type { SanityClient } from "sanity";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { approvalState, publishBlock, type Decision } from "@/sanity/approval";
import {
  decisionProblem,
  decideVersion,
  publishProblem,
  publishVersion,
  startDraft,
} from "@/sanity/approval-requests";
import { startSanityServer } from "./fixtures/sanity-server";

const id = "insight-test";
const draftId = `drafts.${id}`;
let server: Awaited<ReturnType<typeof startSanityServer>>;
let client: SanityClient;

beforeAll(async () => {
  server = await startSanityServer();
  client = createClient({
    projectId: "test",
    dataset: "review",
    apiVersion: "2025-02-19",
    apiHost: server.url,
    useProjectHostname: false,
    useCdn: false,
    maxRetries: 0,
  }) as unknown as SanityClient;
});
afterAll(() => {
  server.stop();
});

const decide = (status: Decision) =>
  decideVersion(client, server.get(draftId)!, status);
const approve = () => decide("approved");
const publish = (draft = server.get(draftId)!) =>
  publishVersion(client, id, draft, server.get(id));
const failure = (request: Promise<unknown>) =>
  request.then(
    () => {
      throw new Error("The request should have been refused");
    },
    (error: unknown) => error,
  );

beforeEach(async () => {
  server.remove(id);
  server.save({ _type: "insight", title: "A" }, draftId);
  await approve();
  await publish();
  server.save({ ...server.get(id), title: "B" }, draftId);
});

describe("approving and publishing", () => {
  it("publishes the approved revision", async () => {
    await approve();
    expect(publishBlock(server.get(draftId))).toBeNull();
    await publish();
    expect(server.get(id)?.title).toBe("B");
    expect(approvalState(server.get(id)!)).toBe("approved");
  });

  it("keeps the live article when an edit lands during publishing", async () => {
    await approve();
    const checked = server.get(draftId)!;
    server.save({ ...checked, title: "B, edited" }, draftId);

    const error = await failure(publish(checked));
    expect(publishProblem(error)).toContain("nothing was published");
    expect(server.get(id)?.title).toBe("A");
    expect(approvalState(server.get(id)!)).toBe("approved");
    expect(publishBlock(server.get(draftId))).toContain("not the version");
  });

  it("does not approve an edit the approver hasn't seen", async () => {
    const reviewed = server.get(draftId)!;
    server.save({ ...reviewed, title: "B, edited" }, draftId);

    const error = await failure(decideVersion(client, reviewed, "approved"));
    expect(decisionProblem(error)).toContain("was not saved");
    expect(publishBlock(server.get(draftId))).not.toBeNull();
  });

  it("refuses to decide on a published record", () => {
    const published = server.get(id)!;
    for (const status of ["approved", "withheld"] as const)
      expect(() => decideVersion(client, published, status)).toThrow(
        "Only a saved draft",
      );
    expect(server.get(id)).toBe(published);
  });

  it("starts a new draft from the version that is live now", async () => {
    await approve();
    await publish();
    expect(server.get(draftId)).toBeNull();

    await startDraft(client, id);
    expect(server.get(draftId)?.title).toBe("B");
    expect(publishBlock(server.get(draftId))).toContain("Needs firm approval");
  });

  it("takes an article down only with a current Withheld decision", async () => {
    await decide("withheld");
    expect(publishBlock(server.get(draftId))).toBeNull();
    await publish();
    expect(approvalState(server.get(id)!)).toBe("withheld");
  });
});

describe("restoring", () => {
  it("needs a fresh approval for an earlier approved version", async () => {
    await approve();
    const earlier = server.get(draftId)!;
    server.save({ ...earlier, title: "C" }, draftId);
    server.save(earlier, draftId);

    expect(publishBlock(server.get(draftId))).toContain("restored");
    await approve();
    expect(publishBlock(server.get(draftId))).toBeNull();
  });

  it("needs a fresh decision for an earlier Withheld version", async () => {
    await decide("withheld");
    const earlier = server.get(draftId)!;
    await approve();
    await publish();
    server.save(earlier, draftId);

    expect(publishBlock(server.get(draftId))).toContain("restored");
    expect(approvalState(server.get(id)!)).toBe("approved");
  });

  it("needs a fresh approval for a deleted article", () => {
    const deleted = server.get(id)!;
    expect(approvalState(deleted)).toBe("approved");
    server.remove(id);
    server.save(deleted, draftId);

    expect(publishBlock(server.get(draftId))).toContain("restored");
  });
});

it("does not call an unconfirmed request a conflict", () => {
  expect(publishProblem(new Error("Network"))).toContain("did not confirm");
  expect(decisionProblem(new Error("Network"))).toContain("not confirmed");
});
