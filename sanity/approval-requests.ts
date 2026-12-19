import type { SanityClient, SanityDocument } from "sanity";
import { decisionEvidence, isDraft, type Decision } from "./approval";

/**
 * Approves or withholds the saved draft on the approver's screen. The request
 * fails if the draft has changed since, and its transaction ID becomes the
 * draft's `_rev`. A published record is refused before anything is sent.
 */
export function decideVersion(
  client: SanityClient,
  draft: SanityDocument,
  status: Decision,
) {
  if (!isDraft(draft)) throw new Error("Only a saved draft can be decided on.");
  const transactionId = crypto.randomUUID();
  return client
    .transaction()
    .transactionId(transactionId)
    .patch(draft._id, (patch) =>
      patch
        .ifRevisionId(draft._rev)
        .set(decisionEvidence(draft, status, transactionId)),
    )
    .commit({ returnDocuments: false });
}

/** Starts a Pending draft. Sanity copies the version that is live right now. */
export function startDraft(client: SanityClient, publishedId: string) {
  return client.action({
    actionType: "sanity.action.document.edit",
    draftId: `drafts.${publishedId}`,
    publishedId,
    patch: {
      set: { publicationStatus: "pending" },
      unset: ["decidedFingerprint", "decidedRevision"],
    },
  });
}

/** Publishes this draft revision only. Any later change makes Sanity refuse. */
export function publishVersion(
  client: SanityClient,
  publishedId: string,
  draft: SanityDocument,
  published: SanityDocument | null,
) {
  return client.action({
    actionType: "sanity.action.document.publish",
    draftId: draft._id,
    publishedId,
    ifDraftRevisionId: draft._rev,
    ifPublishedRevisionId: published?._rev,
  });
}

const isConflict = (error: unknown) =>
  error instanceof Error && "statusCode" in error && error.statusCode === 409;

export const decisionProblem = (error: unknown) =>
  isConflict(error)
    ? "This changed while you were deciding, so your choice was not saved. Check the latest version, then choose again."
    : "Your choice was not confirmed. Check the status, then try again.";

export const publishProblem = (error: unknown) =>
  isConflict(error)
    ? "This changed while it was being published, so nothing was published. The version on the site is unchanged. Check the latest version and have it approved again."
    : "Sanity did not confirm the publish. Check this record’s status before you try again.";
