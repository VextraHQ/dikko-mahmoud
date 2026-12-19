import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import type { SanityDocument } from "sanity";

type Patch = { id: string; ifRevisionID?: string; set: object };
type Action = {
  actionType: string;
  draftId: string;
  publishedId: string;
  ifDraftRevisionId?: string;
  ifPublishedRevisionId?: string;
  patch?: { set: object; unset: string[] };
};

/**
 * A local stand-in for Sanity's documented revision checks, so tests can use
 * the real client. It does not prove how the hosted API behaves.
 */
export async function startSanityServer() {
  const documents = new Map<string, SanityDocument>();
  let revisions = 0;
  const save = (document: object, _id: string, _rev = `r${++revisions}`) =>
    documents.set(_id, { ...document, _id, _rev } as SanityDocument);
  const isStale = (id: string, revision?: string) =>
    revision !== undefined && documents.get(id)?._rev !== revision;

  function change(patch: Patch, transactionId: string) {
    const document = documents.get(patch.id);
    if (!document || isStale(patch.id, patch.ifRevisionID)) return false;
    save({ ...document, ...patch.set }, patch.id, transactionId);
    return true;
  }

  function edit({ draftId, publishedId, patch }: Action) {
    const current = documents.get(draftId) ?? documents.get(publishedId);
    if (!current || !patch) return false;
    const kept = Object.entries(current).filter(
      ([field]) => !patch.unset.includes(field),
    );
    save({ ...Object.fromEntries(kept), ...patch.set }, draftId);
    return true;
  }

  function publish(action: Action) {
    if (
      isStale(action.draftId, action.ifDraftRevisionId) ||
      isStale(action.publishedId, action.ifPublishedRevisionId)
    )
      return false;
    save(documents.get(action.draftId)!, action.publishedId);
    documents.delete(action.draftId);
    return true;
  }

  const server = createServer(async (request, response) => {
    let text = "";
    for await (const chunk of request) text += chunk;
    const body = JSON.parse(text);
    const action: Action | undefined = [body.actions].flat()[0];
    const run = action?.actionType.endsWith(".edit") ? edit : publish;
    const isAccepted = action
      ? run(action)
      : change(body.mutations[0].patch, body.transactionId);
    response.writeHead(isAccepted ? 200 : 409, {
      "content-type": "application/json",
    });
    response.end(
      JSON.stringify(
        isAccepted
          ? { transactionId: body.transactionId ?? "published", results: [] }
          : { error: "Conflict", message: "Revision does not match" },
      ),
    );
  });
  await new Promise<void>((resolve) =>
    server.listen(0, "127.0.0.1", () => resolve()),
  );

  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    get: (id: string) => documents.get(id) ?? null,
    save,
    remove: (id: string) => documents.delete(id),
    stop: () => server.close(),
  };
}
