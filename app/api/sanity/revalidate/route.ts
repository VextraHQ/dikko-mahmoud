import { revalidateTag } from "next/cache";
import { parseBody } from "next-sanity/webhook";
import type { NextRequest } from "next/server";
import { clientConsentTypes } from "@/lib/editor/records";
import {
  canReadPublishedContent,
  clientContentTag,
  cmsEnabled,
  cmsContentTag,
  cmsSettings,
} from "@/lib/editor/sanity-review";

type ContentChange = {
  dataset?: string;
  projectId?: string;
  _id?: string;
  _type?: string;
};

export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!cmsEnabled() || !secret)
    return Response.json({ error: "Refresh unavailable" }, { status: 404 });

  let parsed;
  try {
    parsed = await parseBody<ContentChange>(request, secret);
  } catch {
    return Response.json({ error: "Invalid webhook" }, { status: 400 });
  }
  if (!parsed.isValidSignature)
    return Response.json({ error: "Invalid signature" }, { status: 401 });

  const { project, dataset } = cmsSettings();
  if (parsed.body?.dataset !== dataset || parsed.body?.projectId !== project)
    return Response.json({ error: "Wrong environment" }, { status: 403 });
  if (
    typeof parsed.body._id !== "string" ||
    !parsed.body._id ||
    parsed.body._id.startsWith("drafts.") ||
    parsed.body._id.startsWith("versions.")
  )
    return Response.json({ error: "Not a published record" }, { status: 400 });

  // Keep the cached pages while Sanity is unreachable; Sanity sends this again.
  // A client's record is the exception: it may be a withdrawal.
  const isReadable = await canReadPublishedContent();
  if (isReadable || clientConsentTypes.includes(parsed.body._type ?? ""))
    revalidateTag(clientContentTag, { expire: 0 });
  // "max" keeps the old copy until its replacement has loaded.
  if (isReadable) revalidateTag(cmsContentTag, "max");
  return isReadable
    ? Response.json({ refreshed: true })
    : Response.json({ error: "Content unavailable" }, { status: 503 });
}
