import type { StructureBuilder, StructureResolver } from "sanity/structure";
import { faqPlaces } from "@/lib/editor/faqs";
import { firmPageId, legalDocumentId, smePageId } from "@/lib/editor/pages";
import { homePageId, siteSettingsId } from "@/lib/editor/settings";
import { EditingGuide } from "./components/editing-guide";
import { apiVersion } from "./env";
import { faqTemplateId } from "./faq-templates";

const statusLists = [
  { id: "pending", title: "Needs firm approval" },
  { id: "approved", title: "Approved" },
  { id: "withheld", title: "Withheld" },
];

/** One list per firm decision, so nothing waits unseen. */
function statusItems(S: StructureBuilder, type: string) {
  return statusLists.map((status) =>
    S.listItem()
      .id(`${type}-${status.id}`)
      .title(status.title)
      .child(
        S.documentList()
          .id(`${type}-${status.id}`)
          .title(status.title)
          .schemaType(type)
          .apiVersion(apiVersion)
          .filter(
            '_type == $type && coalesce(publicationStatus, "pending") == $status',
          )
          .params({ type, status: status.id }),
      ),
  );
}

function approvalSection(
  S: StructureBuilder,
  type: string,
  title: string,
  allTitle: string,
) {
  return S.listItem()
    .id(type)
    .title(title)
    .child(
      S.list()
        .id(type)
        .title(title)
        .items([
          ...statusItems(S, type),
          S.divider(),
          S.documentTypeListItem(type).title(allTitle),
        ]),
    );
}

function faqSection(S: StructureBuilder) {
  return S.listItem()
    .id("faqs")
    .title("FAQs")
    .child(
      S.list()
        .id("faqs")
        .title("FAQs")
        .items([
          ...faqPlaces.map(({ value, title }) =>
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
              ),
          ),
          S.divider(),
          ...statusItems(S, "faq"),
        ]),
    );
}

const fixedItem = (S: StructureBuilder, id: string) =>
  S.listItem().singleton(id);

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      fixedItem(S, homePageId),
      S.divider(),
      approvalSection(S, "insight", "Insights", "All articles"),
      approvalSection(S, "person", "People", "All people"),
      approvalSection(S, "practice", "Practice areas", "All practice areas"),
      S.documentTypeListItem("office").title("Offices"),
      S.listItem()
        .id("matters-and-clients")
        .title("Matters and clients")
        .child(
          S.list()
            .id("matters-and-clients")
            .title("Matters and clients")
            .items([
              approvalSection(S, "matter", "Selected matters", "All matters"),
              approvalSection(
                S,
                "practiceExample",
                "Practice page examples",
                "All examples",
              ),
              approvalSection(S, "client", "Selected clients", "All clients"),
            ]),
        ),
      S.divider(),
      fixedItem(S, firmPageId),
      fixedItem(S, smePageId),
      faqSection(S),
      S.listItem()
        .id("legal")
        .title("Privacy and Terms")
        .child(
          S.list()
            .id("legal")
            .title("Privacy and Terms")
            .items([
              fixedItem(S, legalDocumentId("privacy")),
              fixedItem(S, legalDocumentId("terms")),
            ]),
        ),
      S.divider(),
      fixedItem(S, siteSettingsId),
      S.listItem()
        .id("editing-guide")
        .title("Editing guide")
        .child(
          S.component(EditingGuide).id("editing-guide").title("Editing guide"),
        ),
    ]);
