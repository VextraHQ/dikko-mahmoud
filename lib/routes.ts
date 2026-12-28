import { practiceIndex as practiceCatalogue } from "@/content/practice-index";
import { availableProfileSlugs, directoryPeople } from "@/lib/people/roster";
import { previewOptions } from "@/lib/preview";
import { availableMatterIds } from "@/content/matter-manifest";
import { availableAwardIds, awardsEnabled } from "@/content/awards";

// Every internal page address lives here. Components link with `routes.*`,
// never a hand-typed path, so renaming a page is a one-line change.
const practiceAreasPath = "/practice-areas";

export const routes = {
  home: "/",
  firm: "/the-firm",
  awards: "/the-firm/awards",
  practiceAreas: practiceAreasPath,
  practiceFilter: (category: string) =>
    `${practiceAreasPath}?category=${encodeURIComponent(category)}`,
  practiceArea: (slug: string) => `${practiceAreasPath}/${slug}`,
  experience: "/experience",
  matter: (id: string) => `/experience/${id}`,
  people: "/people",
  person: (slug: string) => `/people/${slug}`,
  insights: "/insights",
  insight: (id: string) => `/insights/${id}`,
  insightDownload: (id: string) => `/insights/${id}/download`,
  careers: "/careers",
  contact: "/contact",
  smeRetainer: "/sme-retainer",
  privacy: "/privacy-policy",
  terms: "/terms-of-use",
  cookies: "/cookie-policy",
} as const;

/**
 * Pages that are built and live. Launching a page = adding its path here;
 * every `SiteLink` pointing at it switches from the "being prepared" notice
 * to a real link. Person profiles join from the public profile manifest (IDs
 * and review status only) under the same preview rule as their pages, and the
 * /people directory joins once it has someone to list.
 */
export const launchedRoutes: readonly string[] = [
  routes.home,
  routes.firm,
  routes.practiceAreas,
  routes.smeRetainer,
  routes.privacy,
  routes.terms,
  routes.cookies,
  routes.insights,
  routes.contact,
  ...(awardsEnabled &&
  (previewOptions.allowPreview || availableAwardIds(previewOptions).length)
    ? [routes.awards]
    : []),
  ...practiceCatalogue.map((practice) => routes.practiceArea(practice.slug)),
  ...(directoryPeople(previewOptions).length ? [routes.people] : []),
  ...availableProfileSlugs(previewOptions).map((slug) => routes.person(slug)),
  ...(availableMatterIds(previewOptions).length ? [routes.experience] : []),
  ...availableMatterIds(previewOptions).map((id) => routes.matter(id)),
];

export function isRouteAvailable(href: string) {
  if (href.startsWith("#") || href.startsWith("?")) return true;
  const path = href.split(/[?#]/, 1)[0];
  // Article URLs are a registered route family; record eligibility and 404s are
  // server-owned. Never bundle an ever-growing CMS slug inventory into nav.
  return (
    launchedRoutes.includes(path) ||
    (path.startsWith(`${routes.insights}/`) &&
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path.slice(routes.insights.length + 1)))
  );
}

/** The CMS may open these page routes even before an eligible record exists. */
export function isReviewPreviewPath(path: string) {
  return (
    [
      routes.home,
      routes.firm,
      routes.practiceAreas,
      routes.people,
      routes.experience,
      routes.insights,
      routes.contact,
      routes.smeRetainer,
      routes.privacy,
      routes.terms,
      routes.cookies,
    ].some((route) => route === path) ||
    [
      routes.insights,
      routes.people,
      routes.practiceAreas,
      routes.experience,
    ].some(
      (route) =>
        path.startsWith(`${route}/`) &&
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path.slice(route.length + 1)),
    )
  );
}

/**
 * Enquiries go to the Contact page's form once it launches; until then,
 * email. `practice` (a catalogue slug) preselects that area of law.
 */
export function enquiryHref(
  email: string,
  { practice }: { practice?: string } = {},
) {
  if (!isRouteAvailable(routes.contact)) return `mailto:${email}`;
  const query = practice ? `?practice=${encodeURIComponent(practice)}` : "";
  return `${routes.contact}${query}#enquiry`;
}
