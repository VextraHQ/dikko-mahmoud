import type { Metadata } from "next";
import { FirmHeroSection } from "@/components/firm/hero-section";
import { FirmStorySection } from "@/components/firm/story-section";
import { JourneySection } from "@/components/firm/journey-section";
import { ValuesSection } from "@/components/firm/values-section";
import { AwardsSection } from "@/components/firm/awards-section";
import { ProcessSection } from "@/components/firm/process-section";
import { FirmPeopleSection } from "@/components/firm/people-section";
import { PresenceSection } from "@/components/firm/presence-section";
import { FirmFactsSection } from "@/components/shared/firm-facts-section";
import { FaqSection } from "@/components/shared/faq-section";
import { EnquiryCta } from "@/components/shared/enquiry-cta";
import { firmFaqIntro, firmFaqs } from "@/content/faqs";
import { createPageMetadata } from "@/lib/metadata";
import { readSiteContent } from "@/lib/editor/site-content";
import { routes } from "@/lib/routes";

export const metadata: Metadata = createPageMetadata({
  title: "The Firm",
  description:
    "Built on experience. Guided by principles. Discover the story, people and approach of Dikko & Mahmoud.",
  path: routes.firm,
});

export default async function TheFirmPage() {
  const review = await readSiteContent();
  const firm = review?.firm;
  return (
    <>
      {(!review || firm?.hero) && (
        <FirmHeroSection copy={firm?.hero ?? undefined} />
      )}
      {(!review || firm?.story) && (
        <FirmStorySection copy={firm?.story ?? undefined} />
      )}
      <FirmFactsSection surface="pale" />
      {(!review || firm?.journey) && (
        <JourneySection
          copy={firm?.journey ?? undefined}
          people={review?.people}
        />
      )}
      {(!review || firm?.values) && (
        <ValuesSection copy={firm?.values ?? undefined} />
      )}
      <AwardsSection />
      {(!review || firm?.process) && (
        <ProcessSection copy={firm?.process ?? undefined} />
      )}
      <FirmPeopleSection
        people={review?.people.map((person) => ({
          ...person,
          profileAvailable: review.profiles.manifest.some(
            (record) => record.personId === person.id,
          ),
        }))}
      />
      {(!review || firm?.presence) && (
        <PresenceSection
          copy={firm?.presence ?? undefined}
          details={review ? (review.settings?.contact ?? null) : undefined}
        />
      )}
      <FaqSection
        intro={firmFaqIntro}
        items={review?.faqs("firm") ?? firmFaqs}
      />
      <EnquiryCta />
    </>
  );
}
