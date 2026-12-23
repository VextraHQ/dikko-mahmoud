import { notFound } from "next/navigation";
import { PracticeDetailPage } from "@/components/practices/detail-page";
import { practiceCatalogue } from "@/content/practice-catalogue";
import { getSitePractice, readSiteContent } from "@/lib/editor/site-content";
import { reviewContentEnabled } from "@/lib/editor/sanity-review";
import { getSitePracticeInsights } from "@/lib/insights/repository";
import { createPageMetadata, shareCardImage } from "@/lib/metadata";
import { routes } from "@/lib/routes";

export function generateStaticParams() {
  if (reviewContentEnabled()) return [];
  return practiceCatalogue.map((practice) => ({ slug: practice.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const practice = await getSitePractice(slug);
  if (!practice) notFound();
  return createPageMetadata({
    title: practice.title,
    description: practice.detail?.introduction ?? practice.summary,
    path: routes.practiceArea(practice.slug),
    image: shareCardImage(routes.practiceArea(practice.slug), practice.title),
  });
}

export default async function PracticePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const practice = await getSitePractice(slug);
  if (!practice) notFound();
  const review = await readSiteContent();
  return (
    <PracticeDetailPage
      practice={practice}
      insights={await getSitePracticeInsights(practice.slug)}
      practices={review?.practices}
      people={review?.people.map((person) => ({
        ...person,
        profileAvailable: review.profiles.manifest.some(
          (entry) => entry.personId === person.id,
        ),
      }))}
    />
  );
}
