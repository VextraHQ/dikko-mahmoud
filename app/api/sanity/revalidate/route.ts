import { revalidateTag } from "next/cache";
import { parseBody } from "next-sanity/webhook";
import type { NextRequest } from "next/server";
import {
  reviewContentEnabled,
  reviewContentTag,
  reviewSettings,
} from "@/lib/editor/sanity-review";

type ContentChange = {
  dataset?: string;
  projectId?: string;
  _id?: string;
  _type?: string;
};

export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!reviewContentEnabled() || !secret)
    return Response.json({ error: "Refresh unavailable" }, { status: 404 });

  let parsed;
  try {
    parsed = await parseBody<ContentChange>(request, secret);
  } catch {
    return Response.json({ error: "Invalid webhook" }, { status: 400 });
  }
  if (!parsed.isValidSignature)
    return Response.json({ error: "Invalid signature" }, { status: 401 });

  const { project, dataset } = reviewSettings();
  if (parsed.body?.dataset !== dataset || parsed.body?.projectId !== project)
    return Response.json(
      { error: "Wrong review environment" },
      { status: 403 },
    );
  if (
    !parsed.body._id ||
    parsed.body._id.startsWith("drafts.") ||
    parsed.body._id.startsWith("versions.")
  )
    return Response.json({ error: "Not a published record" }, { status: 400 });

  revalidateTag(reviewContentTag, { expire: 0 });
  return Response.json({ refreshed: true });
}
