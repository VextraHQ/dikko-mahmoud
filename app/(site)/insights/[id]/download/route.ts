import { insightFixtureFile } from "@/content/insight-editor-fixture";
import { getInsight } from "@/lib/insights/repository";
import { reviewDownloadUrl } from "@/lib/insights/sanity-data";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const article = await getInsight((await params).id);
  const file = article?.download;
  if (!file) return new Response("Not found", { status: 404 });
  const headers = {
    "Content-Type":
      file.format === "PDF" ? "application/pdf" : "text/plain; charset=utf-8",
    "Content-Disposition": `attachment; filename="download.${file.format.toLowerCase()}"; filename*=UTF-8''${encodeURIComponent(file.filename)}`,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex",
  };
  if (file.assetId === insightFixtureFile.id)
    return new Response(insightFixtureFile.contents, {
      headers: {
        ...headers,
        "Content-Disposition": `attachment; filename="${insightFixtureFile.filename}"`,
      },
    });
  const url = reviewDownloadUrl(file.assetId);
  if (!url) return new Response("Not found", { status: 404 });
  const asset = await fetch(url, { cache: "no-store", redirect: "error" });
  if (!asset.ok || !asset.body)
    return new Response("Download unavailable", { status: 502 });
  return new Response(asset.body, { headers });
}
