import { firmPageId, legalDocumentId, smePageId } from "@/lib/editor/pages";
import { homePageId, siteSettingsId } from "@/lib/editor/settings";

/**
 * Records that exist once. Sanity keeps them out of the Create menu, and the
 * Studio removes their Duplicate, Unpublish and Delete actions.
 */
export const fixedDocuments = [
  { documentId: homePageId, schemaType: "homePage", title: "Home page" },
  {
    documentId: siteSettingsId,
    schemaType: "siteSettings",
    title: "Site settings",
  },
  { documentId: firmPageId, schemaType: "firmPage", title: "The Firm" },
  { documentId: smePageId, schemaType: "smePage", title: "SME retainer" },
  {
    documentId: legalDocumentId("privacy"),
    schemaType: "legalDocument",
    title: "Privacy Policy",
  },
  {
    documentId: legalDocumentId("terms"),
    schemaType: "legalDocument",
    title: "Terms of Use",
  },
];

export const fixedTypes = [
  ...new Set(fixedDocuments.map(({ schemaType }) => schemaType)),
];
