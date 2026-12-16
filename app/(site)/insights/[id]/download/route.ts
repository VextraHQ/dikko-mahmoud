import { insightFixtureFile } from "@/content/insight-editor-fixture";
import { getInsight } from "@/lib/insights/repository";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const article = await getInsight((await params).id);
  const file = article?.download;
  if (file?.assetId !== insightFixtureFile.id)
    return new Response("Not found", { status: 404 });

  return new Response(insightFixtureFile.contents, {
    headers: {
      "Content-Type": `${insightFixtureFile.mimeType}; charset=utf-8`,
      "Content-Disposition": `attachment; filename="${insightFixtureFile.filename}"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
    },
  });
}
