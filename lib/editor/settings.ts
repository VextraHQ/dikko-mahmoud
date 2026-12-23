import type { Office } from "@/content/contact";
import { footer, type SocialPlatform } from "@/content/footer";
import {
  addressedRecords,
  cleanText,
  fixedRecord,
  resolveReferences,
  selectVersions,
  type EditorDocument,
  type ReferenceEditorDocument,
  type References,
} from "@/lib/editor/records";
import { safeArticleHref } from "@/lib/insights/article";
import type { PreviewOptions } from "@/lib/publication";

// SERVER ONLY: turns the office, Site settings and Home documents into the
// contact, footer and Home records the site already uses.

export const homePageId = "homePage";

export const siteSettingsId = "siteSettings";

export const homePeopleLimit = 4;

export type OfficeEditorDocument = ReferenceEditorDocument & {
  address?: string;
  note?: string;
  phone?: string;
  pin?: { latitude?: number; longitude?: number } | null;
};

export type SiteSettingsEditorDocument = EditorDocument & {
  email?: string;
  hours?: string;
  officeSummary?: string;
  offices?: References;
  footerDescription?: string;
  social?: Partial<Record<SocialPlatform, string>> | null;
};

export type HomePageEditorDocument = EditorDocument & {
  people?: References;
  practices?: References;
};

/** The number a phone dials: digits and the leading plus sign only. */
function dialNumber(phone: string) {
  return phone.replace(/(?!^\+)\D/g, "");
}

function projectPin(pin: OfficeEditorDocument["pin"]): Office["pin"] {
  const { latitude, longitude } = pin ?? {};
  return latitude != null && longitude != null
    ? { latitude, longitude }
    : undefined;
}

/**
 * Document ID to office, for offices that may be shown or linked to: approved
 * (or pending in the preview), with a unique permanent address, a city and a
 * street address. Contact, the footer and people's office filters all use it.
 */
function listedOffices(
  documents: readonly OfficeEditorDocument[],
  options: PreviewOptions,
) {
  return new Map(
    addressedRecords(documents, options, (draft) =>
      Boolean(cleanText(draft.title) && cleanText(draft.address)),
    ).flatMap(({ id, slug, document }) => {
      const city = cleanText(document.title);
      const address = cleanText(document.address);
      if (!city || !address) return [];
      const phone = cleanText(document.phone) ?? null;
      const office: Office = {
        id: slug,
        city,
        address,
        note: cleanText(document.note),
        phone,
        telephone: phone && dialNumber(phone),
        pin: projectPin(document.pin),
      };
      return [[id, office] as const];
    }),
  );
}

/** Document ID to office key, for records that point at offices. */
export function listedOfficeKeys(
  documents: readonly OfficeEditorDocument[],
  options: PreviewOptions,
) {
  return new Map(
    [...listedOffices(documents, options)].map(([id, office]) => [
      id,
      office.id,
    ]),
  );
}

/**
 * Contact details and footer content, or null until the settings are approved
 * and complete. Offices come from their own records, in the settings' order.
 */
export function projectSiteSettings(
  settings: readonly SiteSettingsEditorDocument[],
  offices: readonly OfficeEditorDocument[],
  options: PreviewOptions,
) {
  const document = fixedRecord(settings, siteSettingsId, options);
  const email = cleanText(document?.email);
  const hours = cleanText(document?.hours);
  const officeSummary = cleanText(document?.officeSummary);
  const description = cleanText(document?.footerDescription);
  if (!email || !hours || !officeSummary || !description) return null;
  return {
    contact: {
      officeSummary,
      email,
      hours,
      offices: resolveReferences(
        document?.offices,
        listedOffices(offices, options),
      ),
    },
    footer: {
      description,
      socialLinks: footer.socialLinks.map((link) => ({
        ...link,
        href: safeArticleHref(document?.social?.[link.platform]),
      })),
    },
  };
}

/**
 * The featured people and practices on Home. Home only picks and orders
 * records, so each one's own approval decides whether it shows. `personIds`
 * and `practiceIds` come from `listedPersonIds` and `listedPracticeKeys`. With
 * no practice chosen, every listed practice shows in list order.
 */
export function projectHomeSelection(
  home: readonly HomePageEditorDocument[],
  personIds: ReadonlyMap<string, string>,
  practiceIds: ReadonlyMap<string, string>,
  options: PreviewOptions,
) {
  const document = selectVersions(home, options).get(homePageId);
  const practices = resolveReferences(document?.practices, practiceIds);
  return {
    personIds: resolveReferences(document?.people, personIds).slice(
      0,
      homePeopleLimit,
    ),
    practiceIds: practices.length ? practices : [...practiceIds.values()],
  };
}
