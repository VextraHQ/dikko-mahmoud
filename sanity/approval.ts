import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex, utf8ToBytes } from "@noble/hashes/utils.js";
import type { PublicationStatus } from "@/lib/publication";

export const approvalTypes = [
  "insight",
  "person",
  "practice",
  "office",
  "matter",
  "practiceExample",
  "client",
  "faq",
  "siteSettings",
  "firmPage",
  "smePage",
  "legalDocument",
];

/** Studio roles that may set Firm publication approval. */
const approverRoles = ["administrator", "approver"];

const approvalFields = [
  "publicationStatus",
  "decidedFingerprint",
  "decidedRevision",
];

export type ApprovalDocument = {
  publicationStatus?: PublicationStatus;
  decidedFingerprint?: string;
  decidedRevision?: string;
  [field: string]: unknown;
};

export type ApprovalState = PublicationStatus | "changed";

type StudioUser = { roles: { name: string }[] } | null | undefined;

export function canApprove(user: StudioUser) {
  return Boolean(user?.roles.some((role) => approverRoles.includes(role.name)));
}

export const approverOnly = ({ currentUser }: { currentUser?: StudioUser }) =>
  !canApprove(currentUser);

/**
 * Text that is the same for the same content. Sanity turns a reference to an
 * unpublished record from weak to strong on publish, so that is left out.
 */
function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (value && typeof value === "object") {
    const ignored =
      "_strengthenOnPublish" in value ? ["_strengthenOnPublish", "_weak"] : [];
    const entries = Object.entries(value)
      .filter(([key, item]) => item !== undefined && !ignored.includes(key))
      .sort(([a], [b]) => (a < b ? -1 : 1));
    return `{${entries
      .map(([key, item]) => `${JSON.stringify(key)}:${stableJson(item)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}

/** SHA-256 of everything an approver reviews: the content fields only. */
export function approvalFingerprint(document: ApprovalDocument) {
  const content = Object.fromEntries(
    Object.entries(document).filter(
      ([key]) => !key.startsWith("_") && !approvalFields.includes(key),
    ),
  );
  return bytesToHex(sha256(utf8ToBytes(stableJson(content))));
}

export const isDraft = (document: ApprovalDocument) =>
  /^(drafts|versions)\./.test(String(document._id));

/**
 * A draft keeps its Approved or Withheld decision only while it has the content
 * and the revision that were decided on, so an edit, a restore or an unpublish
 * always needs a fresh one. A published Withheld record always stays Withheld.
 */
export function approvalState(document: ApprovalDocument): ApprovalState {
  const status = document.publicationStatus ?? "pending";
  if (status === "pending") return status;
  const isSameContent =
    document.decidedFingerprint === approvalFingerprint(document);
  const isSameRevision =
    Boolean(document.decidedRevision) &&
    document.decidedRevision === document._rev;
  const isCurrent = isDraft(document)
    ? isSameContent && isSameRevision
    : isSameContent || status === "withheld";
  return isCurrent ? status : "changed";
}

export type Decision = Exclude<PublicationStatus, "pending">;

/** What a decision stores. Its transaction ID becomes the draft's revision. */
export const decisionEvidence = (
  reviewed: ApprovalDocument,
  status: Decision,
  transactionId: string,
) => ({
  publicationStatus: status,
  decidedFingerprint: approvalFingerprint(reviewed),
  decidedRevision: transactionId,
});

export const isPublicationStatus = (
  value: unknown,
): value is PublicationStatus =>
  value === "pending" || value === "approved" || value === "withheld";

/** Sends a draft that no longer matches its decision back to Pending. */
export function needsApprovalReset(document?: ApprovalDocument | null) {
  return Boolean(
    document && isDraft(document) && approvalState(document) === "changed",
  );
}

export function withoutApproval<T extends object>(document: T) {
  const copy: T & ApprovalDocument = {
    ...document,
    publicationStatus: "pending",
  };
  delete copy.decidedFingerprint;
  delete copy.decidedRevision;
  return copy;
}

/** Why Publish is off, or null when this version may be published. */
export function publishBlock(document?: ApprovalDocument | null) {
  if (!document) return null;
  const state = approvalState(document);
  if (state === "pending")
    return "Needs firm approval first. Publish turns on once the approver marks it Approved.";
  if (state === "changed")
    return "This is not the version the approver decided on. Edited and restored records need a fresh decision.";
  return null;
}

const homeFeatures = ["articles", "people", "practices"];

type HomeSelection = { [field: string]: unknown } | null;

/** Why a record can't be withdrawn yet. Null versions: still loading. */
export function withdrawalBlock(
  recordId: string,
  homeVersions: HomeSelection[] | null,
) {
  if (!homeVersions) return "Checking whether the Home page features this.";
  const isFeatured = homeVersions.some((home) =>
    homeFeatures.some((field) => {
      const features = home?.[field] as { _ref?: string }[] | undefined;
      return features?.some((feature) => feature._ref === recordId);
    }),
  );
  return isFeatured
    ? "Featured on the Home page. Remove it there and publish the Home page first."
    : null;
}

export const approvalLabels: Record<ApprovalState, string> = {
  pending: "Pending firm approval",
  approved: "Firm approved",
  withheld: "Withheld",
  changed: "Needs a fresh decision",
};
