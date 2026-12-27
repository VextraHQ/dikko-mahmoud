import { PracticeAreaExplorer } from "@/components/home/practice-area-explorer";
import { ArrowButton } from "@/components/ui/arrow-button";
import { Eyebrow } from "@/components/ui/eyebrow";
import {
  practiceAreasIntro as intro,
  visiblePracticeAreas as areas,
} from "@/content/practice-areas";
import { SiteLink } from "@/components/layout/site-link";
import { routes } from "@/lib/routes";
import { readSiteContent } from "@/lib/editor/site-content";

export async function PracticeAreasSection() {
  const review = await readSiteContent();
  const selected = review
    ? review.home.practiceIds.flatMap((id) => {
        const practice = review.practices.find((record) => record.slug === id);
        return practice
          ? [
              {
                id,
                title: practice.title,
                summary: practice.summary,
                image: practice.image ?? null,
              },
            ]
          : [];
      })
    : areas;
  if (!selected.length) return null;
  return (
    <section
      data-header-dark
      id="practice-areas"
      aria-labelledby="practice-areas-heading"
      className="bg-primary py-12 text-white lg:py-24"
    >
      <div className="mx-auto w-full max-w-360 px-4 sm:px-8 xl:px-20">
        <PracticeAreaExplorer
          areas={selected}
          available={review ? true : undefined}
        >
          <Eyebrow className="text-white/75">{intro.eyebrow}</Eyebrow>
          <h2
            id="practice-areas-heading"
            className="lg:laptop:text-5xl/[1.04] mt-4 max-w-lg font-serif text-4xl/[1.08] sm:text-5xl/[1.08] xl:text-6xl/[1.04]"
          >
            {intro.title}
          </h2>
          <p className="mt-5 max-w-md text-sm/6 text-white/75 sm:text-base/7 lg:mt-4">
            {intro.description}
          </p>
          <ArrowButton
            asChild
            variant="inverse"
            className="mt-6 lg:mt-5"
            size="sm"
          >
            <SiteLink href={routes.practiceAreas}>{intro.action}</SiteLink>
          </ArrowButton>
        </PracticeAreaExplorer>
      </div>
    </section>
  );
}
