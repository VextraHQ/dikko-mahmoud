import { faqPlaces } from "@/lib/editor/faqs";
import { pendingByDefault } from "./fields";

export const faqTemplateId = (page: string) => `faq-${page}`;

/** Starts a new FAQ on the page whose list the editor opened. */
export const faqTemplates = faqPlaces.map(({ value, title }) => ({
  id: faqTemplateId(value),
  title: `FAQ on ${title}`,
  schemaType: "faq",
  value: { ...pendingByDefault, page: value },
}));

/** The Create menu offers one plain FAQ; each page's list has its own. */
export const isFaqTemplate = (id: string) =>
  faqTemplates.some((template) => template.id === id);
