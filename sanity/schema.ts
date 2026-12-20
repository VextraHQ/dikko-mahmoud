import { insightsSchemaTypes } from "./insights-schema";
import { peopleSchemaTypes } from "./people-schema";
import { practiceDocument } from "./practices-schema";

export const schemaTypes = [
  ...insightsSchemaTypes,
  ...peopleSchemaTypes,
  practiceDocument,
];
