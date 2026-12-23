import { LegalPageLayout } from "@/components/legal/legal-page-layout";
import { getLegalDocument } from "@/content/legal";
import { readSiteContent } from "@/lib/editor/site-content";
import { createPageMetadata } from "@/lib/metadata";
const document = getLegalDocument("privacy");

export async function generateMetadata() {
  const review = await readSiteContent();
  const selected =
    review?.legal.find((item) => item.key === "privacy") ?? document;
  return createPageMetadata({
    title: selected.title,
    description: selected.description,
    path: selected.path,
  });
}

export default async function Page() {
  const review = await readSiteContent();
  return (
    <LegalPageLayout
      document={
        review?.legal.find((item) => item.key === "privacy") ?? document
      }
    />
  );
}
