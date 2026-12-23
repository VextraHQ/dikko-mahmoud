import {
  useEditState,
  type DocumentActionComponent,
  type DocumentActionProps,
  type DocumentActionsResolver,
  type DocumentBadgeComponent,
  type DocumentBadgesResolver,
  type DuplicateDocumentActionComponent,
} from "sanity";
import { homePageId } from "@/lib/editor/settings";
import {
  approvalLabels,
  approvalState,
  approvalTypes,
  publishBlock,
  withdrawalBlock,
  withoutApproval,
} from "./approval";
import { fixedTypes } from "./fixed-documents";
import { guardedPublish } from "./publish-action";

/** Types the Home page can feature. */
const featuredTypes = ["insight", "person", "practice"];

const fixedDocumentRemovals = ["duplicate", "unpublish", "delete"];

function blockAction(
  original: DocumentActionComponent,
  useReason: (props: DocumentActionProps) => string | null,
) {
  const BlockedAction: DocumentActionComponent = (props) => {
    const result = original(props);
    const reason = useReason(props);
    if (!result || !reason) return result;
    return { ...result, disabled: true, dialog: false, title: reason };
  };
  BlockedAction.action = original.action;
  BlockedAction.displayName = original.displayName;
  return BlockedAction;
}

function useWithdrawalBlock({ id }: DocumentActionProps) {
  const home = useEditState(homePageId, "homePage");
  return withdrawalBlock(id, home.ready ? [home.draft, home.published] : null);
}

function usePublishBlock({ draft }: DocumentActionProps) {
  return publishBlock(draft);
}

function useFeaturedPublishBlock(props: DocumentActionProps) {
  const withdrawal = useWithdrawalBlock(props);
  const block = publishBlock(props.draft);
  if (block) return block;
  return props.draft?.publicationStatus === "withheld" ? withdrawal : null;
}

function pendingDuplicate(original: DuplicateDocumentActionComponent) {
  const PendingDuplicate: DuplicateDocumentActionComponent = (props) =>
    original({ ...props, mapDocument: withoutApproval });
  PendingDuplicate.action = original.action;
  PendingDuplicate.displayName = original.displayName;
  return PendingDuplicate;
}

export const documentActions: DocumentActionsResolver = (actions, context) => {
  const { schemaType } = context;
  const allowed = fixedTypes.includes(schemaType)
    ? actions.filter(
        ({ action }) => !action || !fixedDocumentRemovals.includes(action),
      )
    : actions;
  if (!approvalTypes.includes(schemaType)) return allowed;

  const canBeFeatured = featuredTypes.includes(schemaType);
  return allowed.map((original) => {
    switch (original.action) {
      case "publish":
        return guardedPublish(
          original,
          canBeFeatured ? useFeaturedPublishBlock : usePublishBlock,
        );
      case "unpublish":
      case "delete":
        return canBeFeatured
          ? blockAction(original, useWithdrawalBlock)
          : original;
      case "duplicate":
        return pendingDuplicate(original);
      default:
        return original;
    }
  });
};

const colors = {
  pending: "warning",
  changed: "warning",
  approved: "success",
  withheld: "danger",
} as const;

const ApprovalBadge: DocumentBadgeComponent = ({ draft, published }) => {
  const document = draft ?? published;
  if (!document) return null;
  const state = approvalState(document);
  if (draft && published) {
    return {
      label: `Draft: ${approvalLabels[state]}`,
      title: `Published version: ${approvalLabels[approvalState(published)]}`,
      color: colors[state],
    };
  }
  return { label: approvalLabels[state], color: colors[state] };
};

export const documentBadges: DocumentBadgesResolver = (badges, context) =>
  approvalTypes.includes(context.schemaType)
    ? [...badges, ApprovalBadge]
    : badges;
