import { VideoPoster } from "@/components/firm/video-poster";
import { Eyebrow } from "@/components/ui/eyebrow";
import { firmHero as localContent } from "@/content/firm";

export function FirmHeroSection({
  copy,
}: {
  copy?: {
    heading: readonly string[];
    description: string;
    poster: { src: string; alt: string };
  } | null;
}) {
  // The header overlays the hero on desktop. Keep a page heading and its
  // clearance even when the review dataset has no approved hero content.
  if (copy === null) {
    return (
      <section
        id="firm-hero"
        data-header-dark
        aria-labelledby="firm-heading"
        className="bg-navy-deep pb-12 text-white lg:pt-40 lg:pb-20"
      >
        <div className="mx-auto w-full max-w-360 px-4 pt-8 sm:px-8 lg:pt-0 xl:px-20">
          <h1 id="firm-heading" className="type-title font-serif">
            The Firm
          </h1>
        </div>
      </section>
    );
  }

  const content = { ...localContent, ...copy };
  return (
    <section
      id="firm-hero"
      data-header-dark
      aria-labelledby="firm-heading"
      className="bg-navy-deep pb-12 text-white lg:pt-40 lg:pb-20"
    >
      <div className="mx-auto w-full max-w-360 px-4 pt-8 sm:px-8 lg:pt-0 xl:px-20">
        <div className="grid gap-8 lg:grid-cols-[2fr_1fr] lg:items-end lg:gap-16">
          <div>
            <Eyebrow className="text-white">{content.eyebrow}</Eyebrow>
            <h1 id="firm-heading" className="type-title mt-6 font-serif">
              {content.heading.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h1>
          </div>
          <p className="max-w-xl text-base/6 text-white/90 lg:text-lg/7">
            {content.description}
          </p>
        </div>
        <VideoPoster
          poster={content.poster}
          title="About Dikko & Mahmoud"
          loading="eager"
          className="ease-editorial mt-8 h-60 ring-1 ring-white/0 transition-shadow duration-500 hover:ring-white/20 motion-reduce:transition-none sm:h-80 lg:mt-16 lg:h-90"
          sizes="(min-width: 1440px) 1280px, (min-width: 1280px) calc(100vw - 160px), (min-width: 640px) calc(100vw - 64px), calc(100vw - 32px)"
        />
      </div>
    </section>
  );
}
