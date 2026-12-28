import { LegalPageLayout } from "@/components/legal/legal-page-layout";
import { readLegalDocument } from "@/lib/editor/site-content";
import { createPageMetadata } from "@/lib/metadata";

export async function generateMetadata() {
  return createPageMetadata(await readLegalDocument("privacy"));
}

export default async function Page() {
  return <LegalPageLayout document={await readLegalDocument("privacy")} />;
}
