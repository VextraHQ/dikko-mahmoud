import { cache } from "react";
import { getLegalDocument, type LegalDocument } from "@/content/legal";
import { getPractice } from "@/content/practice-catalogue";
import {
  prepareReviewDocuments,
  readReviewSnapshot,
  cmsEnabled,
  reviewPreview,
  type ReviewSnapshot,
} from "@/lib/editor/sanity-review";
import {
  listedPersonIds,
  projectPeopleEditorData,
  projectProfileEditorData,
  type PersonEditorDocument,
} from "@/lib/people/editor-data";
import {
  listedPracticeKeys,
  projectPracticeEditorData,
  type PracticeEditorDocument,
  type PracticeExampleEditorDocument,
} from "@/lib/editor/practices";
import {
  projectHomeSelection,
  projectHomeSlides,
  projectSiteSettings,
  type HomePageEditorDocument,
  type OfficeEditorDocument,
  type SiteSettingsEditorDocument,
} from "@/lib/editor/settings";
import {
  projectPageFaqs,
  type FaqEditorDocument,
  type FaqPage,
} from "@/lib/editor/faqs";
import {
  projectFirmPage,
  projectLegalDocuments,
  projectSmePage,
  type FirmPageEditorDocument,
  type LegalEditorDocument,
  type SmePageEditorDocument,
} from "@/lib/editor/pages";
import {
  projectClients,
  projectMatterEditorData,
  type ClientEditorDocument,
  type MatterEditorDocument,
} from "@/lib/editor/matters";
import type { PreviewOptions } from "@/lib/publication";
import type { EditorDocument } from "@/lib/editor/records";

/** Project one raw snapshot consistently across the connected content pages. */
export function projectSiteContent(
  snapshot: ReviewSnapshot,
  options: PreviewOptions,
) {
  const documents = prepareReviewDocuments(snapshot, options);
  const records = <T extends EditorDocument>(type: string) =>
    documents.filter((document) => document._type === type) as unknown as T[];
  const personDocuments = records<PersonEditorDocument>("person");
  const practiceDocuments = records<PracticeEditorDocument>("practice");
  const offices = records<OfficeEditorDocument>("office");
  const faqs = records<FaqEditorDocument>("faq");
  const personIds = listedPersonIds(personDocuments, options);
  const practiceIds = listedPracticeKeys(practiceDocuments, options);
  const people = projectPeopleEditorData(
    { people: personDocuments, practices: practiceDocuments, offices },
    options,
  );
  const profiles = projectProfileEditorData(personDocuments, options);
  const practices = projectPracticeEditorData(
    practiceDocuments,
    personIds,
    options,
    {
      examples: records<PracticeExampleEditorDocument>("practiceExample"),
      faqs,
    },
  );
  const homeDocuments = records<HomePageEditorDocument>("homePage");
  const home = projectHomeSelection(
    homeDocuments,
    personIds,
    practiceIds,
    options,
  );
  const practiceTitles = new Map(
    [...practiceIds].flatMap(([id, slug]) => {
      const title = practices.find((item) => item.slug === slug)?.title;
      return title ? [[id, title] as const] : [];
    }),
  );
  return {
    options,
    people,
    profiles,
    practices,
    home,
    heroSlides: projectHomeSlides(homeDocuments, practiceTitles, options),
    settings: projectSiteSettings(
      records<SiteSettingsEditorDocument>("siteSettings"),
      offices,
      options,
    ),
    offices,
    faqs: (page: FaqPage) => projectPageFaqs(faqs, page, options),
    firm: projectFirmPage(
      records<FirmPageEditorDocument>("firmPage"),
      personIds,
      options,
    ),
    sme: projectSmePage(records<SmePageEditorDocument>("smePage"), options),
    legal: projectLegalDocuments(
      records<LegalEditorDocument>("legalDocument"),
      options,
    ),
    matters: projectMatterEditorData(
      records<MatterEditorDocument>("matter"),
      practiceIds,
      options,
    ),
    clients: projectClients(records<ClientEditorDocument>("client"), options),
  };
}

/** Local mode keeps the existing catalogue. */
export const readSiteContent = cache(async (publishedOnly = false) => {
  if (!cmsEnabled()) return null;
  const allowPreview = !publishedOnly && (await reviewPreview());
  return projectSiteContent(await readReviewSnapshot(allowPreview), {
    allowPreview,
  });
});

export async function readLegalDocument(key: LegalDocument["key"]) {
  const review = await readSiteContent();
  return (
    review?.legal.find((document) => document.key === key) ??
    getLegalDocument(key)
  );
}

export async function getSitePractice(slug: string) {
  const review = await readSiteContent();
  return review
    ? review.practices.find((practice) => practice.slug === slug)
    : getPractice(slug);
}
