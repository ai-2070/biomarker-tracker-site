import { WRAP } from "@/components/sections";
import { AppBand, at, Intro, SubPage } from "@/components/subpage";
import { MARKERS } from "@/lib/marker-data";
import { CATEGORY_ORDER, displayName, isLabTest, markerHref } from "@/lib/markers";
import { pageMeta } from "@/lib/meta";
import { SITE } from "@/site";

const lab = MARKERS.filter(isLabTest).length;
const body = MARKERS.length - lab;

export const metadata = pageMeta({
  title: "Blood test results explained: normal ranges, high and low",
  description: `Plain-language guides to ${lab} blood and urine tests and ${body} body measurements: what each one measures, its usual range, what high and low results can mean, with sources.`,
  path: "/markers",
  keywords: ["blood test results explained", "blood test normal ranges", "what does my blood test mean", "lab results explained", "biomarker guide"],
});

/** The first sentence of a summary, for the index. */
const lead = (s: string) => s.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? s;

export default function Page() {
  const groups = CATEGORY_ORDER.map((c) => [c, MARKERS.filter((m) => m.category === c)] as const).filter(([, ms]) => ms.length);
  return (
    <SubPage
      crumbs={[["Markers", "/markers"]]}
      ld={[
        {
          "@type": "CollectionPage",
          "@id": at("/markers#page"),
          name: "Marker guides",
          url: at("/markers"),
          isPartOf: { "@id": at("/#website") },
          hasPart: MARKERS.map((m) => ({ "@type": "MedicalWebPage", name: displayName(m), url: at(markerHref(m)) })),
        },
      ]}
    >
      <Intro title="Your blood test results, explained">
        <p>
          {lab} blood and urine tests and {body} body measurements, each in plain words: what it measures, the usual range, what a high or low result can
          mean, and what research says changes it, with sources. Type in your own result on any page to see where it falls, in any unit.
        </p>
        <p className="text-base">
          These are the guides built into {SITE.name}. They are written for understanding your results, not for diagnosis.
        </p>
      </Intro>

      <div className={`${WRAP} pb-6`}>
        <nav aria-label="Categories" className="mb-10 flex flex-wrap gap-2">
          {groups.map(([c]) => (
            <a key={c} href={`#${slug(c)}`} className="label rounded-full bg-accent-soft px-3 py-2 text-accent transition-colors hover:bg-accent hover:text-white">
              {c}
            </a>
          ))}
        </nav>
        <div className="flex flex-col gap-12">
          {groups.map(([c, ms]) => (
            <section key={c} id={slug(c)} aria-labelledby={`${slug(c)}-title`} className="scroll-mt-24">
              <h2 id={`${slug(c)}-title`} className="border-b border-line pb-3 font-serif text-3xl">
                {c === "Body" ? "Body measurements" : c}
              </h2>
              <ul className="mt-2 grid gap-x-8 md:grid-cols-2 xl:grid-cols-3">
                {ms.map((m) => (
                  <li key={m.id} className="border-b border-line">
                    <a href={markerHref(m)} className="group flex min-h-11 flex-col py-3.5">
                      <span className="font-medium group-hover:text-accent">{displayName(m)}</span>
                      <span className="mt-0.5 line-clamp-2 text-[15px] leading-snug text-ink-2">{lead(m.summary)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>

      <AppBand title="Keep all your results in one chart.">
        {SITE.name} reads your lab reports, converts every result to one unit, and shows each marker over the years with these guides next to it. Free, open
        source, and kept on your own computer.
      </AppBand>
    </SubPage>
  );
}

const slug = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-");
