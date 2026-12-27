import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { presentationTool } from "sanity/presentation";
import { documentActions } from "./sanity/document-actions";
import { dataset, projectId } from "./sanity/env";
import { faqTemplates, isFaqTemplate } from "./sanity/faq-templates";
import { fixedDocuments } from "./sanity/fixed-documents";
import {
  presentationDocuments,
  presentationLocations,
} from "./sanity/presentation-locations";
import { schemaTypes } from "./sanity/schema";
import { structure } from "./sanity/structure";

export default defineConfig({
  name: "default",
  title: "Dikko & Mahmoud",
  basePath: "/admin",
  projectId: projectId ?? "",
  dataset,
  schema: {
    types: schemaTypes,
    templates: (templates) => [...templates, ...faqTemplates],
  },
  document: {
    actions: documentActions,
    singletons: fixedDocuments,
    newDocumentOptions: (options, { creationContext }) =>
      creationContext.type === "global"
        ? options.filter(({ templateId }) => !isFaqTemplate(templateId))
        : options,
  },
  releases: { enabled: false },
  scheduledDrafts: { enabled: false },
  scheduledPublishing: { enabled: false },
  plugins: [
    structureTool({ structure }),
    presentationTool({
      title: "Website preview",
      resolve: {
        locations: presentationLocations,
        mainDocuments: presentationDocuments,
      },
      previewUrl: {
        initial: "/",
        previewMode: {
          enable: "/api/draft-mode/enable",
          disable: "/api/draft-mode/disable",
          shareAccess: false,
        },
      },
    }),
  ],
});
