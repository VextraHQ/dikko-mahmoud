import { describe, expect, it } from "vitest";
import { contact } from "@/content/contact";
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
import { faqPictures } from "@/content/faqs";
import { generalSlideLabel, heroSlides } from "@/content/home";
import { footer } from "@/content/footer";
import { legalDocuments, legalPresentation } from "@/content/legal";
import { homePeople } from "@/content/people";
import { practiceAreas } from "@/content/practice-areas";
import { smeRetainer } from "@/content/sme";
import { faqPages, projectPageFaqs } from "@/lib/editor/faqs";
import {
  projectFirmPage,
  projectLegalDocuments,
  projectSmePage,
  type LegalEditorDocument,
} from "@/lib/editor/pages";
import { listedPracticeKeys } from "@/lib/editor/practices";
import {
  homePageId,
  projectHomeSelection,
  projectHomeSlides,
  projectSiteSettings,
  type HomePageEditorDocument,
} from "@/lib/editor/settings";
import { firmFacts } from "@/lib/firm-facts";
import { directionsUrl } from "@/lib/maps";
import { listedPersonIds } from "@/lib/people/editor-data";
import type { PublicationStatus } from "@/lib/publication";
import {
  localFaqs,
  localFirmPage,
  localOffices,
  localPageFaqs,
  localPeople,
  localPractices,
  localSettings,
  localSmePage,
} from "./fixtures/local-records";

const preview = { allowPreview: true };
const launch = { allowPreview: false };

const withStatus = <Document extends object>(
  document: Document,
  publicationStatus: PublicationStatus,
) => ({ ...document, publicationStatus });
const approved = <Document extends object>(document: Document) =>
  withStatus(document, "approved");
const draftOf = <Document extends { _id: string }>(
  document: Document,
  changes: Partial<Document>,
) => ({ ...document, ...changes, _id: `drafts.${document._id}` });

const personIds = listedPersonIds(localPeople, preview);
const practiceIds = listedPracticeKeys(localPractices, preview);

describe("today's page content through the editor model", () => {
  it("returns the same contact details and footer", () => {
    const settings = projectSiteSettings(
      [localSettings],
      localOffices,
      preview,
    );
    expect(settings?.contact).toEqual(contact);
    expect(settings?.footer).toMatchObject({
      description: footer.description,
      socialLinks: footer.socialLinks,
    });
  });

  it("returns every page's questions in order", () => {
    for (const { value } of faqPages) {
      const shown = projectPageFaqs(localFaqs, value, preview);
      const texts = (items: readonly { question: string; answer: string }[]) =>
        items.map(({ question, answer }) => ({ question, answer }));
      expect(texts(shown)).toEqual(texts(localPageFaqs[value]));
    }
  });

  it("returns the same Firm page, with milestones pointing at people", () => {
    const page = projectFirmPage([localFirmPage], personIds, preview);
    expect(firmHero).toMatchObject(page?.hero ?? {});
    expect(page?.figures).toEqual(firmFigures);
    expect(firmStory).toMatchObject(page?.story ?? {});
    expect(coreValues).toMatchObject(page?.values ?? {});
    expect(workingWithUs).toMatchObject(page?.process ?? {});
    expect(firmPresence).toMatchObject(page?.presence ?? {});
    expect(page?.journey).toEqual({
      heading: journeyIntro.heading,
      description: journeyIntro.description,
      milestones: firmJourney,
    });
    for (const section of Object.values(page ?? {}))
      expect(section).not.toBeNull();
  });

  it("returns the same SME and legal pages", () => {
    expect(projectSmePage([localSmePage], preview)).toEqual(smeRetainer);
    expect(projectLegalDocuments([], preview)).toEqual(legalDocuments);
  });

  it("publishes none of it before the firm approves", () => {
    expect(
      projectSiteSettings([localSettings], localOffices, launch),
    ).toBeNull();
    expect(projectPageFaqs(localFaqs, "home", launch)).toEqual([]);
    expect(projectFirmPage([localFirmPage], personIds, launch)).toBeNull();
    expect(projectSmePage([localSmePage], launch)).toBeNull();
  });
});

describe("Home selection", () => {
  const select = (
    document: Partial<HomePageEditorDocument>,
    people = personIds,
  ) =>
    projectHomeSelection(
      [{ _id: homePageId, ...document }],
      people,
      practiceIds,
      launch,
    );
  const refs = (type: string, ids: string[]) =>
    ids.map((id) => ({ _ref: `${type}-${id}` }));
  const featured = homePeople.map(({ id }) => id);

  it("keeps the editor's order for people and practices", () => {
    const people = [...featured].reverse();
    expect(
      select({
        people: refs("person", people),
        practices: refs("practice", ["energy-oil-gas", "deleted"]),
      }),
    ).toEqual({ personIds: people, practiceIds: ["energy-oil-gas"] });
  });

  it("drops a withheld person and never shows more than four", () => {
    const withheld = localPeople.map((person, index) =>
      index === 0 ? withStatus(person, "withheld") : person,
    );
    expect(
      select(
        { people: refs("person", featured) },
        listedPersonIds(withheld, preview),
      ).personIds,
    ).toEqual(featured.slice(1));
    const five = new Map(
      ["a", "b", "c", "d", "e"].map((id) => [`person-${id}`, id]),
    );
    expect(
      select({ people: refs("person", [...five.values()]) }, five).personIds,
    ).toHaveLength(4);
  });

  it("hides people but shows every practice when nothing is chosen", () => {
    expect(select({})).toEqual({
      personIds: [],
      practiceIds: practiceAreas.map(({ id }) => id),
    });
  });

  it("keeps an unpublished reorder in the preview only", () => {
    const published = { _id: homePageId, people: refs("person", featured) };
    const documents = [
      published,
      draftOf(published, { people: refs("person", [featured[1]]) }),
    ];
    const ids = (options: typeof preview) =>
      projectHomeSelection(documents, personIds, practiceIds, options)
        .personIds;
    expect(ids(launch)).toEqual(featured);
    expect(ids(preview)).toEqual([featured[1]]);
  });
});

describe("Home slides", () => {
  const titles = new Map([["practice-energy", "Sample energy practice"]]);
  const slide = {
    _key: "new",
    practice: { _ref: "practice-energy" },
    heading: ["Sample", " ", "heading"],
    description: "Sample text.",
    image: {
      asset: { url: "https://cdn.example.com/slide.jpg" },
      alt: "Test",
      hotspot: { x: 0.25, y: 0.5 },
    },
  };
  const show = (slides: HomePageEditorDocument["slides"], options = launch) =>
    projectHomeSlides([{ _id: homePageId, slides }], titles, options);

  it("shows the editor's text, photograph and practice name", () => {
    expect(show([slide])).toEqual([
      {
        id: "new",
        practice: "Sample energy practice",
        title: ["Sample", "heading"],
        description: "Sample text.",
        image: "https://cdn.example.com/slide.jpg",
        position: "25% 50%",
        darkenImage: true,
      },
    ]);
  });

  it("keeps a slide's first photograph, and none for a new slide", () => {
    const [first] = heroSlides;
    const [kept, added] =
      show([
        { ...slide, _key: first.id, image: null },
        { ...slide, image: null, practice: { _ref: "practice-deleted" } },
      ]) ?? [];
    expect(kept.image).toBe(first.image);
    expect(added).toMatchObject({ image: null, practice: generalSlideLabel });
  });

  it("skips an unfinished slide, and keeps the usual slides when none is left", () => {
    const unfinished = { ...slide, _key: "blank", description: " " };
    expect(show([unfinished, slide])?.map(({ id }) => id)).toEqual(["new"]);
    expect(show([unfinished])).toBeNull();
    expect(show(undefined)).toBeNull();
  });

  it("keeps draft slides out of public reads", () => {
    const documents = [
      { _id: homePageId },
      { _id: `drafts.${homePageId}`, slides: [slide] },
    ];
    expect(projectHomeSlides(documents, titles, launch)).toBeNull();
    expect(projectHomeSlides(documents, titles, preview)).toHaveLength(1);
  });
});

describe("firm figures", () => {
  it("places the offices line third, and leaves it out when missing", () => {
    const labels = (offices?: string) =>
      firmFacts(firmFigures, offices).map(({ label }) => label);
    const [first, second, third] = firmFigures.map(({ label }) => label);
    expect(labels("Sample")).toEqual([first, second, "Our presence", third]);
    expect(labels()).toEqual([first, second, third]);
  });

  it("keeps the usual figures until one is complete", () => {
    const page = projectFirmPage(
      [approved({ ...localFirmPage, figures: [{ value: "1", label: "" }] })],
      personIds,
      launch,
    );
    expect(page?.figures).toBeNull();
  });
});

describe("one office wherever it is shown", () => {
  const [abuja, kano, lagos] = localOffices.map(approved);
  const settings = approved(localSettings);
  const offices = (documents: typeof localOffices, changes = {}) =>
    projectSiteSettings([{ ...settings, ...changes }], documents, launch)
      ?.contact.offices;

  it("follows the settings' order and leaves out unapproved offices", () => {
    const order = { offices: [{ _ref: kano._id }, { _ref: abuja._id }] };
    expect(offices([abuja, kano, lagos], order)?.map(({ id }) => id)).toEqual([
      "kano",
      "abuja",
    ]);
    expect(
      offices([abuja, withStatus(kano, "withheld"), lagos])?.map(
        ({ id }) => id,
      ),
    ).toEqual(["abuja", "lagos"]);
  });

  it("turns the phone into a dialling number and uses a complete pin only", () => {
    const [office] =
      offices([
        {
          ...abuja,
          phone: " +234 700 000 0000 ",
          pin: { latitude: 0, longitude: 1.5 },
        },
      ]) ?? [];
    expect(office).toMatchObject({
      phone: "+234 700 000 0000",
      telephone: "+2347000000000",
    });
    expect(directionsUrl(office)).toContain(encodeURIComponent("0,1.5"));
    expect(
      offices([{ ...abuja, phone: " ", pin: { latitude: 9 } }])?.[0],
    ).toMatchObject({ phone: null, telephone: null, pin: undefined });
  });

  it("skips an office without an address", () => {
    expect(offices([{ ...abuja, address: " " }, kano])).toHaveLength(1);
  });

  it("links only safe social addresses", () => {
    const links = projectSiteSettings(
      [
        {
          ...settings,
          social: {
            linkedin: "https://example.com/firm",
            facebook: "javascript:alert(1)",
          },
        },
      ],
      [],
      launch,
    )?.footer.socialLinks;
    expect(links?.filter(({ href }) => href)).toEqual([
      expect.objectContaining({ platform: "linkedin" }),
    ]);
  });

  it("returns nothing when a required detail is blank", () => {
    expect(
      projectSiteSettings([{ ...settings, hours: "" }], [abuja], launch),
    ).toBeNull();
  });
});

describe("FAQs", () => {
  const faq = (id: string, fields = {}) =>
    approved({
      _id: `faq-test-${id}`,
      page: "home",
      question: `Sample question ${id}?`,
      answer: "Sample answer.",
      ...fields,
    });

  it("shows approved, complete questions on their own page", () => {
    const documents = [
      faq("b"),
      faq("a"),
      faq("first", { order: 1 }),
      faq("blank", { answer: " " }),
      faq("contact", { page: "contact" }),
      withStatus(faq("pending"), "pending"),
      withStatus(faq("withheld"), "withheld"),
    ];
    expect(
      projectPageFaqs(documents, "home", launch).map(({ id }) => id),
    ).toEqual(["faq-test-first", "faq-test-a", "faq-test-b"]);
  });

  it("shows an image only when it has alt text", () => {
    const asset = { url: "https://cdn.example.com/test.jpg" };
    const [withAlt, withoutAlt] = projectPageFaqs(
      [
        faq("a", { image: { asset, alt: "Test" } }),
        faq("b", { image: { asset } }),
      ],
      "home",
      launch,
    );
    expect(withAlt.media).toEqual({ src: asset.url, alt: "Test" });
    expect(withoutAlt.media).toBeUndefined();
  });

  it("gives the first question a stock picture until it has its own", () => {
    const [first, second] = projectPageFaqs(
      [faq("a"), faq("b")],
      "home",
      launch,
    );
    expect(first.media).toEqual(faqPictures.home);
    expect(second.media).toBeUndefined();
  });
});

describe("page sections and legal text", () => {
  it("leaves out a Firm section that is missing any of its text", () => {
    const page = projectFirmPage(
      [
        approved({
          ...localFirmPage,
          values: { ...localFirmPage.values, description: " " },
          story: undefined,
        }),
      ],
      personIds,
      launch,
    );
    expect(page).toMatchObject({ values: null, story: null });
    expect(page?.process?.steps).toHaveLength(6);
  });

  it("fills one SME track and keeps the other's pending note", () => {
    const page = projectSmePage(
      [
        approved({
          ...localSmePage,
          advisory: { description: "Sample.", services: ["Sample", " "] },
        }),
      ],
      launch,
    );
    expect(page?.tracks).toMatchObject([
      { id: "advisory", description: "Sample.", services: ["Sample"] },
      { id: "secretarial", description: null, services: [] },
    ]);
  });

  it("shows legal text only once it is approved", () => {
    const text: LegalEditorDocument = {
      _id: "legal-privacy",
      description: "Sample description.",
      updatedAt: "2026-12-20",
      sections: [
        { _key: "one", title: "Sample", paragraphs: ["Sample text."] },
        { _key: "two", title: "Empty" },
      ],
    };
    const show = (status: PublicationStatus, options = launch) => {
      const [privacy, terms] = projectLegalDocuments(
        [withStatus(text, status)],
        options,
      );
      expect(terms).toEqual(legalDocuments[1]);
      return legalPresentation(privacy);
    };
    expect(show("approved")).toMatchObject({
      updatedAt: "2026-12-20",
      sections: [{ id: "one", title: "Sample" }],
    });
    for (const result of [
      show("pending"),
      show("withheld"),
      show("pending", preview),
    ])
      expect(result).toEqual({ sections: [], updatedAt: null });
  });
});
