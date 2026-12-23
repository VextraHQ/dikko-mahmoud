import { RevealGroup } from "@/components/shared/reveal-group";
import { Eyebrow, eyebrowClass } from "@/components/ui/eyebrow";
import { workingWithUs as localContent } from "@/content/firm";
import { formatIndex } from "@/lib/format";

export function ProcessSection({
  copy,
}: {
  copy?: {
    heading: readonly string[];
    introduction: string;
    description: string;
    steps: readonly { label: string; title: string; description: string }[];
  };
}) {
  const content = { ...localContent, ...copy };
  return (
    <section aria-labelledby="process-heading" className="py-12 lg:py-24">
      <RevealGroup className="mx-auto w-full max-w-360 px-4 sm:px-8 xl:px-20">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <div data-reveal>
            <Eyebrow>{content.eyebrow}</Eyebrow>
            <h2 id="process-heading" className="type-section mt-6 font-serif">
              {content.heading.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h2>
          </div>
          <div data-reveal data-reveal-order={1}>
            <p className="text-base/7 lg:text-lg/7">{content.introduction}</p>
            <p className="text-muted-foreground mt-6 text-sm/6 sm:text-base/7">
              {content.description}
            </p>
          </div>
        </div>
        <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-12">
          {content.steps.map((step, index) => (
            <li
              key={step.title}
              data-reveal={index < 3 || undefined}
              data-reveal-order={index}
              className="group/step border-border hover:border-primary/60 ease-editorial border-t pt-6 transition-colors duration-500 hover:bg-sky-50/60 motion-reduce:transition-none"
            >
              <p className={eyebrowClass}>
                {formatIndex(index)} / {step.label}
              </p>
              <h3 className="group-hover/step:text-primary ease-editorial type-subsection mt-4 font-serif transition-colors duration-500 motion-reduce:transition-none">
                {step.title}
              </h3>
              <p className="text-primary mt-5 text-sm/6 sm:text-base/7">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </RevealGroup>
    </section>
  );
}
