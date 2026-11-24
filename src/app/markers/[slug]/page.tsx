import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MarkerChecker } from "@/components/calc/marker-checker";
import { WRAP } from "@/components/sections";
import { AppBand, at, Block, Bullets, Intro, LinkCard, Prose, Sources, SubPage } from "@/components/subpage";
import { LINK } from "@/components/ui";
import { PHENOAGE_MARKERS } from "@/lib/ages";
import { MARKERS, markerBySlug } from "@/lib/marker-data";
import { citationHref, displayName, fmt, fromCanonical, isLabTest, type Marker, markerHref, rangeText, rangeUnits, rangeWho } from "@/lib/markers";
import { clip, pageMeta } from "@/lib/meta";
import { SITE } from "@/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return MARKERS.map((m) => ({ slug: m.slug }));
}

/** The search phrase first: "Ferritin: normal range, high and low levels". */
/** Search results show about 60 characters, so a long name gives way to its abbreviation ("eGFR"); the page's heading keeps the full name. */
function title(m: Marker): string {
  const full = displayName(m);
  const name = m.abbreviation && full.length > 24 ? m.abbreviation : full;
  if (m.personalRange || !m.defaultRanges) return `${name}: what it measures, high and low results`;
  return isLabTest(m) ? `${name} blood test: normal range, high and low` : `${name}: normal range and what it means`;
}

export async function generateMetadata({ params }: PageProps<"/markers/[slug]">): Promise<Metadata> {
  const m = markerBySlug((await params).slug);
  if (!m) return {};
  return pageMeta({
    title: title(m),
    description: clip(m.summary),
    path: markerHref(m),
    keywords: [m.name, ...(m.abbreviation ? [m.abbreviation] : []), `${m.name} normal range`, `high ${m.name}`, `low ${m.name}`],
  });
}

/** Calculators that use a marker. */
function usedIn(m: Marker): { href: string; title: string; what: string }[] {
  const out = [];
  if ((PHENOAGE_MARKERS as readonly string[]).includes(m.id))
    out.push({ href: "/phenoage-calculator", title: "PhenoAge calculator", what: `${displayName(m)} is one of the nine blood tests in PhenoAge, a biological age.` });
  if (m.id === "bp_systolic") out.push({ href: "/heart-age-calculator", title: "Heart age calculator", what: "Systolic pressure is the main input of Framingham heart age." });
  if (m.id === "vo2max") out.push({ href: "/fitness-age-calculator", title: "Fitness age calculator", what: "The age whose average VO₂max matches yours (HUNT 3)." });
  return out;
}

const GRADE: Record<string, string> = { high: "Strong evidence", moderate: "Moderate evidence", low: "Weak evidence", "very low": "Very weak evidence" };
const MOVE: Record<string, string> = { decrease: "lowers", increase: "raises" };

export default async function Page({ params }: PageProps<"/markers/[slug]">) {
  const m = markerBySlug((await params).slug);
  if (!m) notFound();
  const path = markerHref(m);
  const name = displayName(m);
  const ranges = m.defaultRanges ?? [];
  const shownUnits = rangeUnits(m);
  const related = MARKERS.filter((x) => x.category === m.category && x.id !== m.id).slice(0, 8);
  const tools = usedIn(m);

  return (
    <SubPage
      crumbs={[
        ["Markers", "/markers"],
        [m.abbreviation ?? m.name, path],
      ]}
      ld={[
        {
          "@type": "MedicalWebPage",
          "@id": at(`${path}#page`),
          name: title(m),
          url: at(path),
          description: m.summary,
          inLanguage: "en",
          isPartOf: { "@id": at("/#website") },
          publisher: { "@id": `${SITE.maker.url}/#organization` },
          medicalAudience: { "@type": "MedicalAudience", audienceType: "Patient" },
          about: isLabTest(m)
            ? { "@type": "MedicalTest", name: m.name, ...(m.aliases.length ? { alternateName: [m.abbreviation, ...m.aliases].filter(Boolean) } : {}) }
            : { "@type": "Thing", name: m.name },
          citation: m.sources.map(citationHref).filter(Boolean),
        },
      ]}
    >
      <Intro
        title={name}
        aside={
          <dl className="grid grid-cols-2 gap-4 rounded-xl border border-line bg-surface p-5 text-[15px] lg:grid-cols-1">
            <div>
              <dt className="label text-ink-2">Group</dt>
              <dd className="mt-1">{m.category === "Body" ? "Body measurement" : m.category}</dd>
            </div>
            <div>
              <dt className="label text-ink-2">Unit</dt>
              <dd className="mt-1">
                {m.canonicalUnit}
                {shownUnits.length > 1 && <span className="text-ink-2"> or {shownUnits.slice(1).join(", ")}</span>}
              </dd>
            </div>
            {m.aliases.length > 0 && (
              <div className="col-span-2 lg:col-span-1">
                <dt className="label text-ink-2">On lab reports also</dt>
                <dd className="mt-1 text-ink-2">{m.aliases.join(", ")}</dd>
              </div>
            )}
          </dl>
        }
      >
        <p>{m.summary}</p>
      </Intro>

      <div className={WRAP}>
        <h2 className="sr-only">Check your result</h2>
        <MarkerChecker marker={m} />
      </div>

      <div className="mt-14">
        <Block id="range" title={ranges.length ? "Usual range" : "Is there a normal range?"}>
          {ranges.length > 0 && (
            <div className="mb-6 max-w-2xl overflow-x-auto rounded-xl border border-line bg-surface">
              <table className="w-full text-left text-[15px]">
                <caption className="sr-only">Usual range for {name}</caption>
                <thead className="bg-sunken text-ink-2">
                  <tr>
                    <th scope="col" className="px-4 py-2.5 font-medium">
                      For
                    </th>
                    {shownUnits.map((u) => (
                      <th key={u} scope="col" className="px-4 py-2.5 text-right font-medium">
                        {u}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ranges.map((r, i) => (
                    <tr key={i} className="border-t border-line">
                      <th scope="row" className="px-4 py-2 font-normal">
                        {rangeWho(r)}
                      </th>
                      {shownUnits.map((u) => (
                        <td key={u} className="px-4 py-2 text-right font-mono tabular-nums">
                          {rangeText(r, (v) => fromCanonical(m, v, u))}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Prose>
            {m.rangeNote && <p>{m.rangeNote}</p>}
            {ranges.length > 0 && (
              <p>
                {m.comparisonOnly
                  ? "This range is a point of comparison: the app shows where a result sits, without calling it high or low."
                  : "This is the typical adult range the app uses when a lab prints none. Labs use different methods, so the range on your own report comes first."}
              </p>
            )}
            {m.criticalRange && (
              <p>
                The app shows an urgent “contact a doctor” message for results{" "}
                {[
                  m.criticalRange.low !== undefined && `${m.criticalRange.lowInclusive ? "at or " : ""}below ${fmt(m.criticalRange.low)} ${m.canonicalUnit}`,
                  m.criticalRange.high !== undefined && `${m.criticalRange.highInclusive ? "at or " : ""}above ${fmt(m.criticalRange.high)} ${m.canonicalUnit}`,
                ]
                  .filter(Boolean)
                  .join(" or ")}
                .
              </p>
            )}
          </Prose>
        </Block>

        <Block id="high-low" title="High and low results">
          <div className="grid max-w-4xl gap-8 md:grid-cols-2">
            {(
              [
                ["When it's high", m.high],
                ["When it's low", m.low],
              ] as const
            ).map(([h, part]) => (
              <div key={h}>
                <h3 className="text-xl font-medium">{h}</h3>
                <p className="mt-2 mb-4 text-[17px] leading-relaxed text-ink-2">{part.meaning}</p>
                {part.commonCauses.length > 0 && (
                  <>
                    <p className="label mb-3 text-ink-2">Common causes</p>
                    <Bullets items={part.commonCauses} />
                  </>
                )}
              </div>
            ))}
          </div>
        </Block>

        {m.evidence.length > 0 && (
          <Block id="evidence" title="What can change it">
            <ul className="flex max-w-3xl flex-col gap-7">
              {m.evidence.map((e) => (
                <li key={e.id}>
                  <p className="label text-accent">{GRADE[e.grade] ?? e.grade}</p>
                  <h3 className="mt-1.5 text-lg font-medium">
                    {e.lever} {MOVE[e.direction] ?? "and"} {e.outcome.charAt(0).toLowerCase() + e.outcome.slice(1)}
                  </h3>
                  <p className="mt-1.5 text-[17px] leading-relaxed text-ink-2">{e.summary}</p>
                  <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    {e.studies.map((s) => {
                      const href = citationHref(s);
                      return href ? (
                        <a key={href} href={href} className={LINK}>
                          {s.studyType === "meta-analysis" ? "Meta-analysis" : s.studyType === "rct" ? "Trial" : "Study"}, {s.year}
                        </a>
                      ) : null;
                    })}
                  </p>
                </li>
              ))}
            </ul>
          </Block>
        )}

        {tools.length > 0 && (
          <Block id="used-in" title="Used in">
            <ul className="grid max-w-3xl gap-3 sm:grid-cols-2">
              {tools.map((t) => (
                <li key={t.href}>
                  <LinkCard href={t.href} title={t.title}>
                    {t.what}
                  </LinkCard>
                </li>
              ))}
            </ul>
          </Block>
        )}

        <Block id="sources" title="Sources">
          <Sources items={m.sources} />
        </Block>

        {related.length > 0 && (
          <Block id="related" title={m.category === "Body" ? "Other body measurements" : `More in ${m.category.toLowerCase()}`}>
            <ul className="grid max-w-3xl gap-x-8 sm:grid-cols-2">
              {related.map((r) => (
                <li key={r.id} className="border-b border-line">
                  <a href={markerHref(r)} className="flex min-h-11 items-center py-2 font-medium hover:text-accent">
                    {displayName(r)}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-5">
              <a href="/markers" className={`${LINK} font-medium`}>
                All marker guides
              </a>
            </p>
          </Block>
        )}

        <AppBand title={`See your ${m.abbreviation ?? m.name.toLowerCase()} over the years.`}>
          {SITE.name} {isLabTest(m) ? "reads it from your lab reports in any unit" : "imports it from your devices' exports or takes it as you type it in"},
          draws every result on one chart, and keeps this guide next to it. Free, open source, and kept on your own computer.
        </AppBand>
      </div>
    </SubPage>
  );
}
