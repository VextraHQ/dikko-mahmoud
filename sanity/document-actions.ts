import {
  useEditState,
  type DocumentActionComponent,
  type DocumentActionProps,
  type DocumentActionsResolver,
  type DocumentBadgeComponent,
  type DocumentBadgesResolver,
  type DuplicateDocumentActionComponent,
} from "sanity";
import {
  approvalLabels,
  approvalState,
  approvalTypes,
  publishBlock,
  withdrawalBlock,
  withoutApproval,
} from "./approval";
import { guardedPublish } from "./publish-action";

export const homeDocument = {
  type: "homeInsightsSelection",
  id: "homeInsightsSelection",
};

export const fixedTypes = [homeDocument.type];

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
  const home = useEditState(homeDocument.id, homeDocument.type);
  return withdrawalBlock(id, home.ready ? [home.draft, home.published] : null);
}

function usePublishBlock({ draft }: DocumentActionProps) {
  return publishBlock(draft);
}

function useInsightPublishBlock(props: DocumentActionProps) {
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
  if (fixedTypes.includes(schemaType))
    return actions.filter(
      ({ action }) => !action || !fixedDocumentRemovals.includes(action),
    );
  if (!approvalTypes.includes(schemaType)) return actions;

  const isInsight = schemaType === "insight";
  return actions.map((original) => {
    switch (original.action) {
      case "publish":
        return guardedPublish(
          original,
          isInsight ? useInsightPublishBlock : usePublishBlock,
        );
      case "unpublish":
      case "delete":
        return isInsight ? blockAction(original, useWithdrawalBlock) : original;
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
  return { label: approvalLabels[state], color: colors[state] };
};

export const documentBadges: DocumentBadgesResolver = (badges, context) =>
  approvalTypes.includes(context.schemaType)
    ? [...badges, ApprovalBadge]
    : badges;
