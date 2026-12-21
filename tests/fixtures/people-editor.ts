// Synthetic People editor documents for tests and local harness checks only.
// The names and the extra office are obviously fake and must never render on
// the real site. The real roster has no confirmed office assignments.
import {
  localOfficeDocuments,
  localPracticeDocuments,
  type PeopleEditorData,
  type PersonEditorDocument,
} from "@/lib/people/editor-data";

/** Test records stand in for practices and offices the firm has approved. */
const approved = <Document extends object>(document: Document) => ({
  ...document,
  publicationStatus: "approved" as const,
});

const person = (
  key: string,
  fields: Partial<PersonEditorDocument> = {},
): PersonEditorDocument => ({
  _id: `person-test-${key}`,
  name: `Test Person ${key}`,
  slug: { current: `test-person-${key}` },
  role: "Associate",
  seniority: "associate",
  initials: "TP",
  publicationStatus: "approved",
  ...fields,
});

export const peopleEditorFixture: PeopleEditorData = {
  practices: localPracticeDocuments.map(approved),
  offices: [
    ...localOfficeDocuments.map(approved),
    // Exists in the editor but not in the site's office records.
    approved({
      _id: "office-test-unlisted",
      title: "Test office",
      slug: { current: "test-office" },
      address: "Sample address",
    }),
  ],
  people: [
    person("abuja", {
      role: "Partner",
      seniority: "partner",
      practices: [{ _ref: "practice-energy-oil-gas" }],
      offices: [{ _ref: "office-abuja" }],
    }),
    person("kano", {
      practices: [{ _ref: "practice-litigation-dispute-resolution" }],
      offices: [{ _ref: "office-kano" }, { _ref: "office-kano" }],
    }),
    // Draft edit of the Kano person: moves them to Abuja.
    person("kano", {
      _id: "drafts.person-test-kano",
      practices: [{ _ref: "practice-litigation-dispute-resolution" }],
      offices: [{ _ref: "office-abuja" }],
    }),
    person("unassigned", {
      seniority: "counsel",
      role: "Counsel",
      practices: [{ _ref: "practice-energy-oil-gas" }],
    }),
    person("missing", {
      practices: [{ _ref: "practice-deleted" }],
      offices: [{ _ref: "office-deleted" }, { _ref: "office-test-unlisted" }],
    }),
    person("withheld", {
      publicationStatus: "withheld",
      offices: [{ _ref: "office-lagos" }],
    }),
    person("pending", {
      publicationStatus: "pending",
      practices: [{ _ref: "practice-government-policy-advisory" }],
    }),
  ],
};
