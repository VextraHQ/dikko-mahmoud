import { Eyebrow } from "@/components/ui/eyebrow";
import { ImageWithFallback } from "@/components/shared/image-with-fallback";
import { EditorialCover } from "@/components/shared/editorial-cover";
import { practiceCopy as copy } from "@/content/practice-catalogue";

export function PracticesHeroSection() {
  return (
    <section
      aria-labelledby="practices-heading"
      data-header-dark
      className="bg-navy-deep pb-12 text-white lg:pt-40 lg:pb-20"
    >
      <div className="mx-auto max-w-360 px-4 pt-8 sm:px-8 lg:pt-0 xl:px-20">
        <div className="grid gap-8 lg:grid-cols-[2fr_1fr] lg:items-end lg:gap-16">
          <div>
            <Eyebrow className="text-white">{copy.heroEyebrow}</Eyebrow>
            <h1 id="practices-heading" className="type-title mt-6 font-serif">
              {copy.heroHeading.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h1>
          </div>
          <p className="max-w-xl text-base/7 text-white/85">
            {copy.heroDescription}
          </p>
        </div>
        <div className="relative isolate mt-8 h-60 overflow-hidden rounded-xl sm:h-80 lg:mt-16 lg:h-90">
          <ImageWithFallback
            src={copy.heroImage.src}
            alt={copy.heroImage.alt}
            fill
            loading="eager"
            sizes="(min-width: 1440px) 1280px, (min-width: 640px) calc(100vw - 64px), calc(100vw - 32px)"
            className="object-cover"
            fallback={<EditorialCover />}
          />
        </div>
      </div>
    </section>
  );
}
