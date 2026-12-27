import { PersonCard } from "@/components/shared/person-card";
import { keepTogether } from "@/lib/typography";
import { Eyebrow } from "@/components/ui/eyebrow";
import { firmPeople as content } from "@/content/firm";
import { advisoryGroups, getPerson, type Person } from "@/content/people";

export function FirmPeopleSection({
  people,
}: {
  people?: (Person & { profileAvailable: boolean })[];
}) {
  const findPerson = (id: string) =>
    people ? people.find((person) => person.id === id) : getPerson(id);
  const founder = findPerson(content.founderId);
  const groups = advisoryGroups
    .map((group) => ({
      ...group,
      members: group.personIds.flatMap((id) => findPerson(id) ?? []),
    }))
    .filter(({ members }) => members.length > 0);
  if (!founder && !groups.length) return null;
  return (
    <section
      id="firm-people"
      aria-labelledby="firm-people-heading"
      className="bg-slate-50 py-12 lg:py-24"
    >
      <div className="mx-auto w-full max-w-360 px-4 sm:px-8 xl:px-20">
        <div className="grid gap-10 lg:grid-cols-[.85fr_1.4fr] lg:gap-24">
          {founder && (
            <div className="max-w-md">
              <PersonCard
                person={founder}
                role={founder.role}
                sizes="(min-width: 1440px) 440px, (min-width: 1024px) 35vw, (min-width: 640px) 448px, calc(100vw - 32px)"
                imageHoverOnly
                portraitClassName="aspect-square transition-colors duration-500 ease-editorial motion-reduce:transition-none"
              />
            </div>
          )}
          <div>
            <Eyebrow>{content.eyebrow}</Eyebrow>
            <h2
              id="firm-people-heading"
              className="type-section mt-6 font-serif"
            >
              {content.heading.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h2>
            {founder?.biography && (
              <p className="text-muted-foreground mt-8 text-base/7">
                {keepTogether(founder.biography)}
              </p>
            )}
            {founder?.milestones?.length ? (
              <dl className="border-border my-6 grid grid-cols-2 gap-6 border-y py-6">
                {founder.milestones.map((milestone) => (
                  <div key={milestone.year}>
                    <dt className="text-primary font-serif text-4xl/10">
                      {milestone.year}
                    </dt>
                    <dd className="text-muted-foreground mt-3 text-sm/6">
                      {milestone.description}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <p className="text-muted-foreground text-sm/6 sm:text-base/7">
              {content.closing}
            </p>
          </div>
        </div>
        {groups.length > 0 && (
          <div className="mt-12 space-y-12">
            {groups.map((group) => (
              <div key={group.id}>
                <h3 className="type-subsection font-serif">{group.name}</h3>
                <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-3 lg:gap-x-10">
                  {group.members.map((person) => (
                    <li key={person.id} className="min-w-0">
                      <PersonCard
                        person={person}
                        imageHoverOnly
                        portraitClassName="aspect-square transition-colors duration-500 ease-editorial motion-reduce:transition-none"
                        sizes="(min-width: 1440px) 400px, (min-width: 1024px) 30vw, 46vw"
                      />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
