import { describe, expect, it } from "vitest";
import { legalPresentation } from "@/content/legal";
import { projectSiteContent } from "@/lib/editor/site-content";
import type { ReviewSnapshot } from "@/lib/editor/sanity-review";
import { createEnquirySchema, practiceFromQuery } from "@/lib/enquiry";

const published = (
  type: string,
  id: string,
  fields: Record<string, unknown>,
) => ({ _type: type, _id: id, ...fields });

const person = published("person", "person-sample", {
  slug: { current: "sample-person" },
  name: "Sample person",
  role: "Sample role",
  initials: "SP",
  seniority: "partner",
  biography: ["Review sample biography."],
  practices: [{ _ref: "practice-sample" }],
  offices: [{ _ref: "office-sample" }],
});
const practice = published("practice", "practice-sample", {
  slug: { current: "sample-practice" },
  title: "Sample practice",
  category: "Advisory",
  summary: "Review sample summary.",
});
const office = published("office", "office-sample", {
  slug: { current: "sample-office" },
  title: "Sample office",
  address: "Review sample address.",
});
const faq = published("faq", "faq-sample", {
  page: "home",
  question: "Sample question?",
  answer: "Sample answer.",
});
const settings = published("siteSettings", "siteSettings", {
  email: "example@example.com",
  hours: "Sample hours",
  officeSummary: "Sample office",
  footerDescription: "Sample footer",
  offices: [{ _ref: office._id }],
});
const home = {
  _id: "homePage",
  _type: "homePage",
  people: [{ _ref: person._id }],
  practices: [{ _ref: practice._id }],
};
const documents = [person, practice, office, faq, settings, home];
const snapshot = (items: object[] = documents) =>
  ({ documents: items, assets: [] }) as ReviewSnapshot;

describe("connected review pages", () => {
  it("projects the same published references into the directory, Home, FAQs and settings", () => {
    const content = projectSiteContent(snapshot(), { allowPreview: false });
    expect(content.people[0]).toMatchObject({
      slug: "sample-person",
      practiceIds: ["sample-practice"],
      officeIds: ["sample-office"],
    });
    expect(content.profiles.manifest[0]?.personId).toBe("sample-person");
    expect(content.home).toEqual({
      personIds: ["sample-person"],
      practiceIds: ["sample-practice"],
    });
    expect(content.settings?.contact.offices[0]?.address).toBe(
      "Review sample address.",
    );
    expect(content.faqs("home")[0]?.answer).toBe("Sample answer.");
  });

  it("keeps private drafts out of normal reads", () => {
    const draft = {
      ...person,
      _id: "drafts.person-sample",
      name: "Pending revision",
    };
    const both = snapshot([...documents, draft]);
    const publicContent = projectSiteContent(both, { allowPreview: false });
    expect(publicContent.people[0]?.name).toBe("Sample person");
    expect(
      projectSiteContent(both, { allowPreview: true }).people[0]?.name,
    ).toBe("Pending revision");
    const renamed = { ...draft, slug: { current: "renamed-person" } };
    expect(
      projectSiteContent(snapshot([...documents, renamed]), {
        allowPreview: true,
      }).people[0]?.slug,
    ).toBe("sample-person");
  });

  it("accepts a connected practice slug in the enquiry form and rejects unknown slugs", () => {
    const allowed = ["sample-practice"];
    const input = {
      reason: "legal",
      practice: "sample-practice",
      topic: "",
      name: "Sample Person",
      email: "sample@example.com",
      phone: "",
      organisation: "",
      message: "Disposable review enquiry for local testing.",
      website: "",
    };
    expect(practiceFromQuery("sample-practice", allowed)).toBe(
      "sample-practice",
    );
    expect(createEnquirySchema(allowed).safeParse(input).success).toBe(true);
    expect(
      createEnquirySchema(allowed).safeParse({ ...input, practice: "unknown" })
        .success,
    ).toBe(false);
  });

  it("keeps existing directory, Home and office links when required draft fields are blank", () => {
    const unfinished = [
      { ...person, _id: "drafts.person-sample", name: "" },
      { ...practice, _id: "drafts.practice-sample", summary: "" },
      { ...office, _id: "drafts.office-sample", address: "" },
    ];
    const content = projectSiteContent(
      snapshot([...documents, ...unfinished]),
      {
        allowPreview: true,
      },
    );
    expect(content.people[0]).toMatchObject({
      name: "Sample person",
      practiceIds: ["sample-practice"],
      officeIds: ["sample-office"],
    });
    expect(content.home.personIds).toEqual(["sample-person"]);
    expect(content.home.practiceIds).toEqual(["sample-practice"]);
    expect(content.settings?.contact.offices[0]?.address).toBe(
      "Review sample address.",
    );
  });

  it("shows a client only once they have agreed to be named", () => {
    const client = (id: string, clientConsent?: boolean) =>
      published("client", id, { name: id, clientConsent });
    const items = [
      client("agreed", true),
      client("not-agreed", false),
      client("never-asked"),
      { ...client("draft", true), _id: "drafts.draft" },
    ];
    const names = (allowPreview: boolean) =>
      projectSiteContent(snapshot(items), { allowPreview }).clients.map(
        ({ name, publicationStatus }) => [name, publicationStatus],
      );
    expect(names(false)).toEqual([["agreed", "approved"]]);
    expect(names(true)).toEqual([
      ["agreed", "approved"],
      ["draft", "approved"],
    ]);
  });

  it("previews a legal draft with its text, and hides it from visitors", () => {
    const draft = published("legalDocument", "drafts.legal-privacy", {
      sections: [{ _key: "one", title: "Sample", paragraphs: ["Sample."] }],
    });
    const sections = (allowPreview: boolean) =>
      legalPresentation(
        projectSiteContent(snapshot([draft]), { allowPreview }).legal[0],
      ).sections;
    expect(sections(true)).toHaveLength(1);
    expect(sections(false)).toEqual([]);
  });
});
