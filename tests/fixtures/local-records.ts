// The site's own records written as editor documents, to prove the editor
// model holds everything the pages use today. They stay Pending, as they are
// on the site.
import { contact } from "@/content/contact";
import { experienceRecords } from "@/content/experience";
import { contactFaqs, faqs, firmFaqs, type Faq } from "@/content/faqs";
import {
  coreValues,
  firmFigures,
  firmHero,
  firmJourney,
  firmPresence,
  firmStory,
  journeyIntro,
  workingWithUs,
} from "@/content/firm";
import { footer } from "@/content/footer";
import { insightsFaqs } from "@/content/insight-copy";
import { matterRecords } from "@/content/matters";
import { people } from "@/content/people";
import { practiceCatalogue } from "@/content/practice-catalogue";
import { practiceHubFaq } from "@/content/practice-faqs";
import { profiles } from "@/content/profiles";
import { smeRetainer } from "@/content/sme";
import type { FaqEditorDocument, FaqPage } from "@/lib/editor/faqs";
import {
  firmPageId,
  smePageId,
  type FirmPageEditorDocument,
  type SmePageEditorDocument,
} from "@/lib/editor/pages";
import type { MatterEditorDocument } from "@/lib/editor/matters";
import type {
  PracticeEditorDocument,
  PracticeExampleEditorDocument,
} from "@/lib/editor/practices";
import {
  siteSettingsId,
  type OfficeEditorDocument,
  type SiteSettingsEditorDocument,
} from "@/lib/editor/settings";
import type { PersonEditorDocument } from "@/lib/people/editor-data";

const pending = { publicationStatus: "pending" as const };
const references = (type: string, ids: readonly string[] = []) =>
  ids.map((id) => ({ _ref: `${type}-${id}` }));

export const localPeople: PersonEditorDocument[] = people.map(
  ({ id, slug, biography, practiceIds, officeIds, ...person }, index) => {
    const { personId, ...profile } =
      profiles.find((item) => item.personId === id) ?? {};
    return {
      ...person,
      ...profile,
      ...pending,
      _id: `person-${personId ?? id}`,
      slug: { current: slug },
      order: index + 1,
      portrait: null,
      introduction: biography,
      practices: references("practice", practiceIds),
      offices: references("office", officeIds),
    };
  },
);

export const localPractices: PracticeEditorDocument[] = practiceCatalogue.map(
  ({ slug, title, category, summary, detail }, index) => ({
    ...pending,
    _id: `practice-${slug}`,
    title,
    slug: { current: slug },
    category,
    summary,
    order: index + 1,
    introduction: detail?.introduction,
    needsHeading: detail?.needsHeading,
    needsDescription: detail?.needsDescription,
    needs: detail?.needs,
    services: detail?.services.map(({ title, description }) => ({
      title,
      description: description ?? undefined,
    })),
    contactPerson: references(
      "person",
      detail?.contactId ? [detail.contactId] : [],
    )[0],
    people: references("person", detail?.peopleIds),
  }),
);

export const localPracticeExamples: PracticeExampleEditorDocument[] =
  practiceCatalogue.flatMap(({ slug, detail }) =>
    (detail?.experience ?? []).map(({ id, ...example }, index) => ({
      ...example,
      ...pending,
      _id: id,
      order: index + 1,
      practice: references("practice", [slug])[0],
    })),
  );

export const localMatters: MatterEditorDocument[] = matterRecords.map(
  ({ id, organisation, ...card }, index) => {
    const page = experienceRecords.find((item) => item.matterId === id);
    return {
      ...pending,
      _id: `matter-${id}`,
      organisation,
      slug: { current: id },
      order: index + 1,
      card,
      page,
      practices: references("practice", page?.practiceSlugs),
    };
  },
);

export const localOffices: OfficeEditorDocument[] = contact.offices.map(
  ({ id, city, address, note, phone }) => ({
    ...pending,
    _id: `office-${id}`,
    title: city,
    slug: { current: id },
    address,
    note,
    phone: phone ?? undefined,
  }),
);

export const localSettings: SiteSettingsEditorDocument = {
  ...pending,
  _id: siteSettingsId,
  email: contact.email,
  hours: contact.hours,
  officeSummary: contact.officeSummary,
  offices: references(
    "office",
    contact.offices.map(({ id }) => id),
  ),
  footerDescription: footer.description,
};

export const localPageFaqs: Record<FaqPage, readonly Faq[]> = {
  home: faqs,
  firm: firmFaqs,
  "practice-areas": practiceHubFaq.items,
  insights: insightsFaqs,
  contact: contactFaqs,
};

export const localFaqs: FaqEditorDocument[] = Object.entries(
  localPageFaqs,
).flatMap(([page, items]) =>
  items.map(({ id, question, answer }, index) => ({
    ...pending,
    _id: `faq-${page}-${id}`,
    page,
    question,
    answer,
    order: index + 1,
  })),
);

export const localFirmPage: FirmPageEditorDocument = {
  ...pending,
  _id: firmPageId,
  hero: firmHero,
  figures: firmFigures,
  story: firmStory,
  journey: {
    ...journeyIntro,
    milestones: firmJourney.map(
      ({ id, year, title, description, personId }) => ({
        _key: id,
        year,
        title,
        description,
        person: references("person", personId ? [personId] : [])[0],
      }),
    ),
  },
  values: coreValues,
  process: workingWithUs,
  presence: {
    heading: firmPresence.heading,
    description: firmPresence.description,
  },
};

export const localSmePage: SmePageEditorDocument = {
  ...pending,
  _id: smePageId,
  title: smeRetainer.title,
  description: smeRetainer.description,
  tracksHeading: smeRetainer.tracksHeading,
};
