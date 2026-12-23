import { notFound } from "next/navigation";
import { ExperienceHeroSection } from "@/components/experience/hero-section";
import { ExperienceListingSection } from "@/components/experience/listing-section";
import { EnquiryCta } from "@/components/shared/enquiry-cta";
import { experienceCopy } from "@/content/experience";
import { getSiteExperiences } from "@/lib/experience";

import { createPageMetadata } from "@/lib/metadata";
import { routes } from "@/lib/routes";

export const metadata = createPageMetadata({
  title: experienceCopy.title,
  description: experienceCopy.introduction,
  path: routes.experience,
});

export default async function ExperiencePage() {
  const items = await getSiteExperiences();
  if (!items.length) notFound();
  return (
    <>
      <ExperienceHeroSection />
      <ExperienceListingSection items={items} />
      <EnquiryCta />
    </>
  );
}
