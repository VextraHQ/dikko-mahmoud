import { FaqSection as SharedFaqSection } from "@/components/shared/faq-section";
import { faqs, faqIntro, type Faq } from "@/content/faqs";
import { readSiteContent } from "@/lib/editor/site-content";

export async function FaqSection({ items }: { items?: readonly Faq[] } = {}) {
  const review = await readSiteContent();
  return (
    <SharedFaqSection
      items={items ?? (review ? review.faqs("home") : faqs)}
      intro={faqIntro}
    />
  );
}
