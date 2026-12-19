"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  getPublishedId,
  PatchEvent,
  set,
  unset,
  useClient,
  useEditState,
  useSyncState,
  type InputProps,
  type ObjectInputProps,
  type StringInputProps,
} from "sanity";
import type { PublicationStatus } from "@/lib/publication";
import {
  approvalTypes,
  isPublicationStatus,
  needsApprovalReset,
} from "../approval";
import {
  decideVersion,
  decisionProblem,
  startDraft,
} from "../approval-requests";
import { apiVersion } from "../env";

const DecisionContext = createContext<{
  decide: (status: PublicationStatus) => void;
  message?: string;
} | null>(null);

const pendingPatches = [
  set("pending", ["publicationStatus"]),
  unset(["decidedFingerprint"]),
  unset(["decidedRevision"]),
];

function ApprovalDocumentInput({
  documentId,
  ...props
}: ObjectInputProps & { documentId: string }) {
  const { onChange, readOnly } = props;
  const type = props.schemaType.name;
  const client = useClient({ apiVersion });
  const { draft, published } = useEditState(documentId, type);
  const { isSyncing } = useSyncState(documentId, type);
  const [message, setMessage] = useState<string>();
  const mustReset = !readOnly && !isSyncing && needsApprovalReset(draft);

  useEffect(() => {
    if (mustReset) onChange(pendingPatches);
  }, [mustReset, onChange]);

  const decide = async (status: PublicationStatus) => {
    setMessage(undefined);
    if (status === "pending") return onChange(pendingPatches);
    if (!draft && !published)
      return setMessage("Add the content first, then choose a status.");
    if (isSyncing) return setMessage("Still saving. Choose again in a moment.");
    try {
      if (draft) return await decideVersion(client, draft, status);
      await startDraft(client, documentId);
      setMessage(
        "A draft of the live version was started. Check it, then choose again.",
      );
    } catch (error) {
      setMessage(decisionProblem(error));
    }
  };

  return (
    <DecisionContext value={{ decide, message }}>
      {props.renderDefault(props)}
    </DecisionContext>
  );
}

function ApprovalStatusInput(props: StringInputProps) {
  const decision = useContext(DecisionContext);
  const onChange: StringInputProps["onChange"] = (change) => {
    const patch = PatchEvent.from(change).patches.at(-1);
    const status = patch?.type === "set" ? patch.value : undefined;
    decision?.decide(isPublicationStatus(status) ? status : "pending");
  };
  return (
    <>
      {props.renderDefault({ ...props, onChange })}
      <p role="alert" style={{ margin: "0.5rem 0 0", fontSize: "0.8125rem" }}>
        {decision?.message}
      </p>
    </>
  );
}

export function ApprovalFormInput(props: InputProps) {
  if (props.id === "root" && approvalTypes.includes(props.schemaType.name)) {
    const documentProps = props as ObjectInputProps;
    const id = documentProps.value?._id;
    if (typeof id === "string")
      return (
        <ApprovalDocumentInput
          {...documentProps}
          documentId={getPublishedId(id)}
        />
      );
  }
  if (props.path.length === 1 && props.path[0] === "publicationStatus")
    return <ApprovalStatusInput {...(props as StringInputProps)} />;
  return props.renderDefault(props);
}
