import { MARKERS } from "@/lib/marker-data";
import { TOOL_GROUPS, TOOLS } from "@/lib/tools";
import { LinkCard, PrimaryButton } from "./ui";

/**
 * Every calculator in groups, each under its own heading and rule: the age
 * calculators and the fitness tests as cards, then a short section with a
 * button to the blood test guides. Used by the calculators hub and the
 * landing page.
 */
export function ToolGroups({ rise = false, level = "h3" }: { rise?: boolean; level?: "h2" | "h3" }) {
  const Heading = level;
  const group = `border-t border-line-strong pt-8 ${rise ? "rise" : ""}`;
  const title = "font-serif text-[1.75rem] leading-tight sm:text-[2rem]";
  return (
    <div className="flex flex-col gap-14 sm:gap-16">
      {TOOL_GROUPS.map((g) => (
        <section key={g.id} aria-labelledby={`tools-${g.id}`} className={group}>
          <div className="flex flex-col gap-2 md:flex-row md:items-baseline md:justify-between md:gap-8">
            <Heading id={`tools-${g.id}`} className={title}>
              {g.title}
            </Heading>
            <p className="max-w-xl text-ink-2 md:text-right">{g.what}</p>
          </div>
          <ul className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {TOOLS.filter((t) => t.group === g.id).map((t) => (
              <li key={t.href}>
                <LinkCard href={t.href} title={t.title} meta={t.meta}>
                  {t.what}
                </LinkCard>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section aria-labelledby="tools-blood" className={group}>
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between md:gap-8">
          <div className="max-w-2xl">
            <Heading id="tools-blood" className={title}>
              Blood test results
            </Heading>
            <p className="mt-2 text-ink-2">
              {MARKERS.length} plain-language guides: what each test measures, its usual range, what high and low results can mean, and a unit converter.
            </p>
          </div>
          <div className="shrink-0">
            <PrimaryButton href="/markers">Browse the marker guides</PrimaryButton>
          </div>
        </div>
      </section>
    </div>
  );
}
