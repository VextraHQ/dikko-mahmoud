import { RevealGroup } from "@/components/shared/reveal-group";
import { Eyebrow } from "@/components/ui/eyebrow";
import { firmFacts, firmHomePreview } from "@/content/firm";
import { readSiteContent } from "@/lib/editor/site-content";
import { keepTogether } from "@/lib/typography";
import { cn } from "@/lib/utils";

export async function FirmFactsSection({
  surface = "white",
}: {
  surface?: "white" | "pale";
}) {
  const review = await readSiteContent();
  const facts = review
    ? firmFacts.flatMap<{
        value: string;
        label: string;
        detail: string;
        compact?: boolean;
      }>((fact) =>
        "compact" in fact
          ? review.settings
            ? [{ ...fact, value: review.settings.contact.officeSummary }]
            : []
          : [fact],
      )
    : firmFacts;
  return (
    <section
      aria-labelledby="firm-facts-heading"
      className={cn(
        "py-12",
        surface === "pale" ? "bg-slate-50" : "bg-background",
      )}
    >
      <div className="mx-auto w-full max-w-360 px-4 sm:px-8 xl:px-20">
        <Eyebrow
          as="h2"
          id="firm-facts-heading"
          className="text-navy-deep text-xs/4"
        >
          {firmHomePreview.factsHeading}
        </Eyebrow>
        <RevealGroup className="mt-8">
          <dl className="grid gap-6 sm:grid-cols-2 sm:gap-8 xl:grid-cols-4 xl:gap-x-0">
            {facts.map((fact, index) => (
              <div
                key={fact.label}
                data-reveal
                data-reveal-order={index}
                className={cn(
                  "border-border flex min-w-0 flex-col border-l pl-4 xl:pl-6",
                  surface === "pale" &&
                    "hover:border-primary/50 ease-editorial transition-colors duration-500 hover:bg-white/70 motion-reduce:transition-none",
                )}
              >
                <dt className="mt-4 text-base/6 font-semibold">{fact.label}</dt>
                <dd
                  className={cn(
                    "text-primary order-first font-serif",
                    "compact" in fact
                      ? "text-xl/7 text-balance sm:min-h-10 sm:text-lg/5 xl:min-h-12 xl:text-xl/6"
                      : "text-4xl/10 xl:text-[44px]/12",
                    !("compact" in fact) &&
                      fact.value.length > 10 &&
                      "xl:text-[clamp(2rem,2.5vw,2.25rem)]/12",
                  )}
                >
                  {keepTogether(fact.value)}
                </dd>
                {fact.detail && (
                  <dd className="text-muted-foreground mt-3 text-sm/6">
                    {fact.detail}
                  </dd>
                )}
              </div>
            ))}
          </dl>
        </RevealGroup>
      </div>
    </section>
  );
}
