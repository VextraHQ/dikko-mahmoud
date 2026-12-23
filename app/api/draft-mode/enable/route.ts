import { createClient } from "next-sanity";
import { defineEnableDraftMode } from "next-sanity/draft-mode";
import {
  reviewContentEnabled,
  reviewSettings,
} from "@/lib/editor/sanity-review";

export async function GET(request: Request) {
  if (!reviewContentEnabled() || !process.env.SANITY_API_PREVIEW_TOKEN)
    return new Response("Preview unavailable", { status: 404 });

  const address = new URL(request.url);
  const pathname =
    address.searchParams.get("sanity-preview-pathname") ?? "/insights";
  if (
    !pathname.startsWith("/") ||
    pathname.startsWith("//") ||
    pathname.includes("\\")
  )
    return new Response("Invalid preview destination", { status: 400 });
  const destination = new URL(pathname, address.origin);
  if (
    destination.origin !== address.origin ||
    !/^\/(?:|insights(?:\/[a-z0-9-]+)?|practice-areas(?:\/[a-z0-9-]+)?)$/.test(
      destination.pathname,
    )
  )
    return new Response("Invalid preview destination", { status: 400 });

  const { project, dataset } = reviewSettings();
  const client = createClient({
    projectId: project,
    dataset,
    apiVersion: "2025-02-19",
    token: process.env.SANITY_API_PREVIEW_TOKEN,
    useCdn: false,
  });
  return defineEnableDraftMode({ client }).GET(request);
}
