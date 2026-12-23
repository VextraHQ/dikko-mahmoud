import { defineLocations } from "sanity/presentation";
import { routes } from "@/lib/routes";

const location = (title: string, href: string) => ({ title, href });

const linkedRecord = (
  title: string,
  index: string,
  detail: (slug: string) => string,
) =>
  defineLocations({
    select: { slug: "slug.current" },
    resolve: (document) => ({
      locations: [
        ...(document?.slug
          ? [location("Detail page", detail(document.slug))]
          : []),
        location(title, index),
      ],
    }),
  });

const practiceLocation = defineLocations({
  select: { slug: "practice->slug.current" },
  resolve: (document) => ({
    locations: [
      location(
        "Practice area",
        document?.slug
          ? routes.practiceArea(document.slug)
          : routes.practiceAreas,
      ),
    ],
  }),
});

const faqPages: Record<string, string> = {
  home: routes.home,
  firm: routes.firm,
  "practice-areas": routes.practiceAreas,
  insights: routes.insights,
  contact: routes.contact,
};

/** Page links in the editor help staff see where each record is used. */
export const presentationLocations = {
  homePage: { locations: [location("Home", routes.home)] },
  firmPage: { locations: [location("The Firm", routes.firm)] },
  smePage: { locations: [location("SME retainer", routes.smeRetainer)] },
  siteSettings: {
    locations: [
      location("Contact and footer", routes.contact),
      location("Home", routes.home),
    ],
  },
  office: {
    locations: [
      location("Contact", routes.contact),
      location("The Firm", routes.firm),
      location("Our People", routes.people),
    ],
  },
  client: { locations: [location("Home", routes.home)] },
  insight: linkedRecord("Insights listing", routes.insights, routes.insight),
  person: linkedRecord("Our People", routes.people, routes.person),
  practice: linkedRecord(
    "Practice areas",
    routes.practiceAreas,
    routes.practiceArea,
  ),
  matter: linkedRecord("Selected matters", routes.experience, routes.matter),
  practiceExample: practiceLocation,
  legalDocument: defineLocations({
    select: { id: "_id" },
    resolve: (document) => {
      const id = document?.id?.replace(/^drafts\./, "");
      return {
        locations:
          id === "legal-privacy"
            ? [location("Privacy policy", routes.privacy)]
            : id === "legal-terms"
              ? [location("Terms of use", routes.terms)]
              : [],
      };
    },
  }),
  faq: defineLocations({
    select: { page: "page", slug: "practice->slug.current" },
    resolve: (document) => {
      const href =
        document?.page === "practice" && document.slug
          ? routes.practiceArea(document.slug)
          : faqPages[document?.page ?? ""];
      return { locations: href ? [location("FAQ page", href)] : [] };
    },
  }),
};
