import type {
  DocumentActionsResolver,
  DuplicateDocumentActionComponent,
} from "sanity";
import { clientConsentTypes } from "@/lib/editor/records";
import { fixedTypes } from "./fixed-documents";

const fixedDocumentRemovals = ["duplicate", "unpublish", "delete"];

function duplicateWithoutConsent(original: DuplicateDocumentActionComponent) {
  const DuplicateWithoutConsent: DuplicateDocumentActionComponent = (props) =>
    original({
      ...props,
      mapDocument: (document) => ({ ...document, clientConsent: false }),
    });
  DuplicateWithoutConsent.action = original.action;
  DuplicateWithoutConsent.displayName = original.displayName;
  return DuplicateWithoutConsent;
}

export const documentActions: DocumentActionsResolver = (
  actions,
  { schemaType },
) => {
  if (fixedTypes.includes(schemaType))
    return actions.filter(
      ({ action }) => !action || !fixedDocumentRemovals.includes(action),
    );
  if (clientConsentTypes.includes(schemaType))
    return actions.map((original) =>
      original.action === "duplicate"
        ? duplicateWithoutConsent(original)
        : original,
    );
  return actions;
};
