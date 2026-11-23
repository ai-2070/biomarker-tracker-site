import { WRAP } from "@/components/sections";
import { AppBand, at, Intro, LinkCard, SubPage } from "@/components/subpage";
import { MARKERS } from "@/lib/marker-data";
import { pageMeta } from "@/lib/meta";
import { TOOLS } from "@/lib/tools";
import { SITE } from "@/site";

export const metadata = pageMeta({
  title: "Free biological age, heart age and fitness calculators",
  description:
    "Free calculators from published research: PhenoAge biological age from a blood test, Framingham heart age, VO₂max fitness age, grip strength and chair-rise norms by age.",
  path: "/calculators",
  keywords: ["biological age calculator", "health calculators", "heart age calculator", "fitness age calculator", "grip strength by age"],
});

export default function Page() {
  return (
    <SubPage
      crumbs={[["Calculators", "/calculators"]]}
      ld={[
        {
          "@type": "ItemList",
          "@id": at("/calculators#list"),
          name: "Calculators",
          itemListElement: TOOLS.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.title, url: at(t.href) })),
        },
      ]}
    >
      <Intro title="Calculators">
        <p>
          The formulas inside {SITE.name}, free to use without installing anything. Each one is a published model or table, runs in your browser, and says
          where it comes from and what it can't tell you. Nothing you type is sent anywhere.
        </p>
      </Intro>

      <div className={WRAP}>
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {TOOLS.map((t) => (
            <li key={t.href}>
              <LinkCard href={t.href} title={t.title} meta={t.meta}>
                {t.what}
              </LinkCard>
            </li>
          ))}
          <li>
            <LinkCard href="/markers" title="Blood test results, explained" meta="Guides">
              {MARKERS.length} marker guides with usual ranges, what high and low results mean, and a unit converter.
            </LinkCard>
          </li>
        </ul>
      </div>

      <AppBand title="All of these, worked out from your own records.">
        {SITE.name} keeps your blood tests, measurements and fitness results over the years and works out every one of these each time something new comes in.
        Free, open source, and kept on your own computer.
      </AppBand>
    </SubPage>
  );
}
