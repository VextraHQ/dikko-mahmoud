import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { ApprovalFormInput } from "./sanity/components/approval-input";
import {
  documentActions,
  documentBadges,
  fixedTypes,
} from "./sanity/document-actions";
import { dataset, projectId } from "./sanity/env";
import { schemaTypes } from "./sanity/schema";
import { structure } from "./sanity/structure";

export default defineConfig({
  name: "default",
  title: "Dikko & Mahmoud",
  basePath: "/studio",
  projectId: projectId ?? "",
  dataset,
  schema: {
    types: schemaTypes,
    templates: (templates) =>
      templates.filter(({ schemaType }) => !fixedTypes.includes(schemaType)),
  },
  document: {
    actions: documentActions,
    badges: documentBadges,
    newDocumentOptions: (options) =>
      options.filter(({ templateId }) => !fixedTypes.includes(templateId)),
  },
  releases: { enabled: false },
  scheduledDrafts: { enabled: false },
  scheduledPublishing: { enabled: false },
  form: { components: { input: ApprovalFormInput } },
  plugins: [structureTool({ structure })],
});
