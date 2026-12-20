import { insightsSchemaTypes } from "./insights-schema";
import { mattersSchemaTypes } from "./matters-schema";
import { pagesSchemaTypes } from "./pages-schema";
import { personDocument } from "./people-schema";
import { practiceDocument } from "./practices-schema";
import { settingsSchemaTypes } from "./settings-schema";

export const schemaTypes = [
  ...insightsSchemaTypes,
  personDocument,
  practiceDocument,
  ...mattersSchemaTypes,
  ...settingsSchemaTypes,
  ...pagesSchemaTypes,
];
