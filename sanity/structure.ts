import type {
  ListBuilder,
  StructureBuilder,
  StructureResolver,
} from "sanity/structure";
import { faqPlaces } from "@/lib/editor/faqs";
import { firmPageId, legalDocumentId, smePageId } from "@/lib/editor/pages";
import { homePageId, siteSettingsId } from "@/lib/editor/settings";
import { EditingGuide } from "./components/editing-guide";
import { apiVersion } from "./env";
import { faqTemplateId } from "./faq-templates";

const folder = (
  S: StructureBuilder,
  id: string,
  title: string,
  items: Parameters<ListBuilder["items"]>[0],
) =>
  S.listItem()
    .id(id)
    .title(title)
    .child(S.list().id(id).title(title).items(items));

const records = (S: StructureBuilder, type: string, title: string) =>
  S.documentTypeListItem(type).title(title);

const page = (S: StructureBuilder, id: string) => S.listItem().singleton(id);

/** One page's questions. A new one starts on that page. */
const pageFaqs = (
  S: StructureBuilder,
  { value, title }: (typeof faqPlaces)[number],
) =>
  S.listItem()
    .id(`faqs-${value}`)
    .title(title)
    .child(
      S.documentList()
        .id(`faqs-${value}`)
        .title(`${title} FAQs`)
        .schemaType("faq")
        .apiVersion(apiVersion)
        .filter("_type == $type && page == $page")
        .params({ type: "faq", page: value })
        .defaultOrdering([{ field: "order", direction: "asc" }])
        .initialValueTemplates([
          S.initialValueTemplateItem(faqTemplateId(value)),
        ]),
    );

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Website content")
    .items([
      page(S, homePageId),
      records(S, "insight", "Insights"),
      records(S, "person", "People"),
      records(S, "practice", "Practice areas"),
      folder(S, "matters-and-clients", "Matters and clients", [
        records(S, "matter", "Selected matters"),
        records(S, "practiceExample", "Practice page examples"),
        records(S, "client", "Selected clients"),
      ]),
      S.divider(),
      folder(S, "firm-information", "Firm information", [
        page(S, firmPageId),
        page(S, smePageId),
        folder(
          S,
          "faqs",
          "FAQs",
          faqPlaces.map((place) => pageFaqs(S, place)),
        ),
        folder(S, "legal", "Privacy and Terms", [
          page(S, legalDocumentId("privacy")),
          page(S, legalDocumentId("terms")),
        ]),
      ]),
      folder(S, "management", "Management", [
        records(S, "office", "Offices"),
        page(S, siteSettingsId),
      ]),
      S.listItem()
        .id("editing-guide")
        .title("Editing guide")
        .child(
          S.component(EditingGuide).id("editing-guide").title("Editing guide"),
        ),
    ]);
