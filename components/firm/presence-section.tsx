import { RevealGroup } from "@/components/shared/reveal-group";
import { MapPin } from "lucide-react";
import { keepTogether } from "@/lib/typography";
import { Eyebrow } from "@/components/ui/eyebrow";
import { ImageWithFallback } from "@/components/shared/image-with-fallback";
import { EditorialCover } from "@/components/shared/editorial-cover";
import { firmPresence as localContent } from "@/content/firm";
import { contact as localContact, type Office } from "@/content/contact";

export function PresenceSection({
  copy,
  details,
}: {
  copy?: {
    heading: readonly string[];
    description: string;
    media: { src: string; alt: string };
  };
  details?: { hours: string; email: string; offices: readonly Office[] } | null;
}) {
  const content = { ...localContent, ...copy };
  const contact = details === undefined ? localContact : details;
  return (
    <section aria-labelledby="presence-heading" className="py-12 lg:py-24">
      <RevealGroup className="mx-auto w-full max-w-360 px-4 sm:px-8 xl:px-20">
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-20">
          <div data-reveal>
            <Eyebrow>{content.eyebrow}</Eyebrow>
            <h2 id="presence-heading" className="type-section mt-6 font-serif">
              {content.heading.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h2>
            <p className="text-muted-foreground mt-8 text-base/7">
              {content.description}
            </p>
            <p className="text-primary mt-6 text-sm/6">{contact?.hours}</p>
          </div>
          <div
            data-reveal
            data-reveal-order={1}
            className="hover:ring-primary/25 ease-editorial relative isolate aspect-2/1 overflow-hidden rounded-xl ring-1 ring-transparent transition-colors duration-500 motion-reduce:transition-none"
          >
            <ImageWithFallback
              src={content.media.src}
              alt={content.media.alt}
              fill
              sizes="(min-width: 1440px) 600px, (min-width: 1024px) 46vw, 100vw"
              className="object-cover"
              fallback={<EditorialCover label={content.eyebrow} />}
            />
          </div>
        </div>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3">
          {contact?.offices.map((office, index) => (
            <li
              key={office.city}
              data-reveal={index < 3 || undefined}
              data-reveal-order={index}
              className="group/office border-border hover:border-primary/30 focus-within:border-primary/30 ease-editorial flex min-w-0 flex-col rounded-xl border bg-slate-50 p-6 transition-colors duration-500 focus-within:bg-sky-50/70 hover:bg-sky-50/70 motion-reduce:transition-none"
            >
              <MapPin
                aria-hidden="true"
                className="text-primary size-8"
                strokeWidth={1.5}
              />
              <h3 className="type-card mt-5 font-serif">
                {office.city}
                {office.note && ` · ${office.note}`}
              </h3>
              <address className="text-muted-foreground mt-5 text-sm/6 not-italic">
                {keepTogether(office.address)}
              </address>
              <a
                className="text-primary mt-auto inline-flex min-h-11 items-center pt-4 text-sm/6 font-semibold underline underline-offset-4"
                href={
                  office.telephone
                    ? `tel:${office.telephone}`
                    : `mailto:${contact.email}`
                }
              >
                <span className="wrap-anywhere">
                  {office.phone ?? contact.email}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </RevealGroup>
    </section>
  );
}
