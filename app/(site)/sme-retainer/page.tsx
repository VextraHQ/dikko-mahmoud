import { RetainerSection } from "@/components/sme/retainer-section";
import { smeRetainer } from "@/content/sme";
import { readSiteContent } from "@/lib/editor/site-content";
import { routes } from "@/lib/routes";
import { createPageMetadata } from "@/lib/metadata";

export async function generateMetadata() {
  const review = await readSiteContent();
  return createPageMetadata({
    title: "SME retainer",
    description: review?.sme?.description ?? smeRetainer.description,
    path: routes.smeRetainer,
  });
}

export default async function SmeRetainerPage() {
  const review = await readSiteContent();
  return <RetainerSection copy={review?.sme ?? undefined} />;
}
