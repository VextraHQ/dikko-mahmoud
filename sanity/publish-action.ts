import { useState } from "react";
import {
  useClient,
  useSyncState,
  useValidationStatus,
  type DocumentActionComponent,
  type DocumentActionProps,
} from "sanity";
import { publishProblem, publishVersion } from "./approval-requests";
import { apiVersion } from "./env";

/**
 * Sanity's Publish with its permission, validation and status checks, but
 * sending the exact draft revision that passed them.
 */
export function guardedPublish(
  original: DocumentActionComponent,
  useBlock: (props: DocumentActionProps) => string | null,
) {
  const GuardedPublish: DocumentActionComponent = (props) => {
    const { id, type, draft, published } = props;
    const result = original(props);
    const block = useBlock(props);
    const client = useClient({ apiVersion });
    const { isSyncing } = useSyncState(id, type);
    const validation = useValidationStatus(draft?._id ?? id, type, {
      listener: "document",
    });
    const [sentRevision, setSentRevision] = useState<string>();
    const [problem, setProblem] = useState<string>();

    if (!result) return result;
    if (problem)
      return {
        ...result,
        disabled: true,
        dialog: {
          type: "dialog",
          header: "Not published",
          content: problem,
          onClose: () => setProblem(undefined),
        },
      };
    if (block) return { ...result, disabled: true, title: block };
    if (result.disabled || !draft) return result;
    if (sentRevision === draft._rev)
      return { ...result, disabled: true, label: "Publishing…" };

    const isChecked =
      !isSyncing &&
      !validation.isValidating &&
      validation.revision === draft._rev;
    if (!isChecked)
      return {
        ...result,
        disabled: true,
        title: "Saving and checking the latest changes.",
      };

    return {
      ...result,
      onHandle: async () => {
        setSentRevision(draft._rev);
        try {
          await publishVersion(client, id, draft, published);
        } catch (error) {
          setSentRevision(undefined);
          setProblem(publishProblem(error));
        }
      },
    };
  };
  GuardedPublish.action = original.action;
  GuardedPublish.displayName = original.displayName;
  return GuardedPublish;
}
