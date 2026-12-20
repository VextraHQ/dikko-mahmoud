import type { StructureBuilder, StructureResolver } from "sanity/structure";
import { EditingGuide } from "./components/editing-guide";
import { homeDocument } from "./document-actions";
import { apiVersion } from "./env";

const statusLists = [
  { id: "pending", title: "Needs firm approval" },
  { id: "approved", title: "Approved" },
  { id: "withheld", title: "Withheld" },
];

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
          ...statusLists.map((status) =>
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
          ),
          S.divider(),
          S.documentTypeListItem(type).title(allTitle),
        ]),
    );
}

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      S.listItem()
        .id(homeDocument.id)
        .title("Home page")
        .child(
          S.document()
            .schemaType(homeDocument.type)
            .documentId(homeDocument.id)
            .title("Home page"),
        ),
      S.divider(),
      approvalSection(S, "insight", "Insights", "All articles"),
      approvalSection(S, "person", "People", "All people"),
      approvalSection(S, "practice", "Practice areas", "All practice areas"),
      S.documentTypeListItem("office").title("Offices"),
      S.divider(),
      S.listItem()
        .id("editing-guide")
        .title("Editing guide")
        .child(
          S.component(EditingGuide).id("editing-guide").title("Editing guide"),
        ),
    ]);
