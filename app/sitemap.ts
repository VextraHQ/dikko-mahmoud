import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getSiteUrl } from "@/lib/metadata";
import { getSiteSitemapEntries } from "@/lib/insights/repository";
import { readSiteContent } from "@/lib/editor/site-content";
import { reviewContentEnabled } from "@/lib/editor/sanity-review";
import { launchedRoutes, routes } from "@/lib/routes";

// Lists only live pages, so it grows automatically as pages launch.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Vercel cached the generated metadata route across document publishes in
  // the protected review. Render it per request while reusing the tagged data.
  if (reviewContentEnabled()) await connection();
  const siteUrl = getSiteUrl();
  const lastModified = new Date();
  const review = await readSiteContent(true);
  const paths = review
    ? [
        ...launchedRoutes.filter(
          (path) =>
            !path.startsWith(routes.practiceAreas + "/") &&
            path !== routes.people &&
            !path.startsWith(routes.people + "/") &&
            path !== routes.experience &&
            !path.startsWith(routes.experience + "/"),
        ),
        ...review.practices.map((practice) =>
          routes.practiceArea(practice.slug),
        ),
        ...(review.people.length ? [routes.people] : []),
        ...review.profiles.manifest.map((profile) =>
          routes.person(profile.personId),
        ),
        ...(review.matters.matters.length ? [routes.experience] : []),
        ...review.matters.matters.map((matter) => routes.matter(matter.id)),
      ]
    : launchedRoutes;
  return [
    ...paths.map((path) => ({
      url: `${siteUrl}${path === routes.home ? "" : path}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: path === routes.home ? 1 : 0.8,
    })),
    ...(await getSiteSitemapEntries()).map((entry) => ({
      url: `${siteUrl}${routes.insight(entry.id)}`,
      lastModified: new Date(entry.modified),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
