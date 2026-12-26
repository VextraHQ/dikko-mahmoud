import { BrandLogo } from "@/components/layout/brand-logo";
import { MobileNavigation } from "@/components/layout/mobile-navigation";
import { SiteNavigation } from "@/components/layout/site-navigation";
import { StickyHeader } from "@/components/layout/sticky-header";
import { HeaderEnquiryButton } from "@/components/layout/header-enquiry-button";
import { SiteLink } from "@/components/layout/site-link";
import { routes } from "@/lib/routes";
import { readSiteContent } from "@/lib/editor/site-content";

export async function SiteHeader() {
  const review = await readSiteContent();
  const navigationProps = {
    practices: review?.practices.map(({ slug, title }) => ({ slug, title })),
    hasPeople: review ? !!review.people.length : undefined,
    hasMatters: review ? !!review.matters.matters.length : undefined,
  };
  return (
    <>
      <StickyHeader>
        <div className="flex h-18 items-center justify-between gap-3 xl:gap-6">
          <BrandLogo className="xl:h-18" />
          <div className="hidden items-center gap-4 xl:flex 2xl:gap-6">
            <SiteNavigation {...navigationProps} />
            <HeaderEnquiryButton />
          </div>
          <MobileNavigation
            {...navigationProps}
            officeSummary={
              review
                ? (review.settings?.contact.officeSummary ?? "")
                : undefined
            }
            offices={
              review ? (review.settings?.contact.offices ?? []) : undefined
            }
          />
        </div>
      </StickyHeader>
      <noscript>
        <nav
          aria-label="Basic navigation"
          className="bg-secondary flex flex-wrap gap-5 px-4 py-4 text-sm text-white xl:hidden"
        >
          <SiteLink href={routes.home}>Home</SiteLink>
          <SiteLink href={routes.firm}>The firm</SiteLink>
          <SiteLink href={routes.practiceAreas}>Practice areas</SiteLink>
        </nav>
      </noscript>
    </>
  );
}
