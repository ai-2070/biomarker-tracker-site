"use client";

import { useState } from "react";
import { mortalityFromPhenoAge, PHENOAGE_MARKERS, PHENOAGE_MIN_AGE, type PhenoAgeMarker, phenoAge } from "@/lib/ages";
import { flagValue, fmt, type Marker, markerHref, resolveRange, toCanonical, units } from "@/lib/markers";
import { Figure, NumberField, num, ResultCard, TextButton, UnitSelect, Waiting } from "./fields";

/** Short labels for the form; each links to the marker's guide. */
const LABEL: Record<PhenoAgeMarker, string> = {
  albumin: "Albumin",
  creatinine: "Creatinine",
  glucose: "Glucose (fasting)",
  crp_hs: "CRP (high-sensitivity)",
  lymphocyte_pct: "Lymphocytes (%)",
  mcv: "MCV",
  rdw: "RDW",
  alp: "Alkaline phosphatase (ALP)",
  wbc: "White blood cells",
};

/**
 * Values outside these (in the app's units) are almost always a unit mistake,
 * such as albumin typed in g/dL with g/L selected. Wide on purpose: the field
 * only asks to check the unit.
 */
const PLAUSIBLE: Record<PhenoAgeMarker, [number, number]> = {
  albumin: [15, 65],
  creatinine: [20, 1500],
  glucose: [1.5, 40],
  crp_hs: [0.01, 400],
  lymphocyte_pct: [1, 95],
  mcv: [50, 130],
  rdw: [8, 35],
  alp: [10, 2000],
  wbc: [0.5, 100],
};

/** The example profile's newest test (made up), the same one the landing page's hero reads. */
const EXAMPLE: Record<PhenoAgeMarker | "age", string> = {
  albumin: "45",
  creatinine: "81",
  glucose: "5.0",
  crp_hs: "0.9",
  lymphocyte_pct: "32",
  mcv: "89",
  rdw: "12.9",
  alp: "64",
  wbc: "5.6",
  age: "47",
};
const EMPTY = Object.fromEntries([...PHENOAGE_MARKERS, "age"].map((k) => [k, ""])) as Record<PhenoAgeMarker | "age", string>;

export function PhenoAgeCalculator({ markers }: { markers: Marker[] }) {
  const byId = Object.fromEntries(markers.map((m) => [m.id, m])) as Record<PhenoAgeMarker, Marker>;
  const [text, setText] = useState(EMPTY);
  const [unit, setUnit] = useState(() => Object.fromEntries(markers.map((m) => [m.id, m.canonicalUnit])) as Record<PhenoAgeMarker, string>);
  const set = (k: PhenoAgeMarker | "age") => (v: string) => setText((t) => ({ ...t, [k]: v }));

  const canonical = {} as Partial<Record<PhenoAgeMarker, number>>;
  for (const id of PHENOAGE_MARKERS) {
    const v = num(text[id]);
    if (v !== undefined) canonical[id] = toCanonical(byId[id], v, unit[id]);
  }
  const age = num(text.age);
  const missing = PHENOAGE_MARKERS.filter((id) => canonical[id] === undefined);
  const odd = PHENOAGE_MARKERS.filter((id) => {
    const v = canonical[id];
    return v !== undefined && (v < PLAUSIBLE[id][0] || v > PLAUSIBLE[id][1]);
  });

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
      <form className="rounded-xl border border-line bg-surface p-5 sm:p-6 lg:col-span-7" onSubmit={(e) => e.preventDefault()}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-2xl">Your results</h2>
          <div className="-mr-3 flex">
            <TextButton onClick={() => setText(EXAMPLE)}>Fill in an example</TextButton>
            <TextButton onClick={() => setText(EMPTY)}>Clear</TextButton>
          </div>
        </div>
        <p className="mt-1 text-sm leading-relaxed text-ink-2">All nine from the same blood draw. Pick the unit your lab report uses.</p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {PHENOAGE_MARKERS.map((id) => {
            const m = byId[id];
            const v = canonical[id];
            const [lo, hi] = PLAUSIBLE[id];
            const flag = v !== undefined ? flagValue(v, resolveRange(m, {}), m.criticalRange) : undefined;
            const warn =
              v !== undefined && (v < lo || v > hi)
                ? "That's unusual for this test: check the unit."
                : id === "crp_hs" && v !== undefined && v <= 0
                  ? "CRP has to be above 0. If your report says “< 0.3”, enter 0.3."
                  : undefined;
            return (
              <NumberField
                key={id}
                label={
                  <a href={markerHref(m)} className="underline decoration-line-strong underline-offset-4 hover:text-accent hover:decoration-accent">
                    {LABEL[id]}
                  </a>
                }
                value={text[id]}
                onChange={set(id)}
                unit={<UnitSelect label={`${LABEL[id]} unit`} units={units(m)} value={unit[id]} onChange={(u) => setUnit((s) => ({ ...s, [id]: u }))} />}
                warn={warn}
                hint={
                  flag === "low" || flag === "critical-low"
                    ? "Below the usual range"
                    : flag === "high" || flag === "critical-high"
                      ? "Above the usual range"
                      : id === "crp_hs"
                        ? "If the report says “< 0.3”, enter 0.3"
                        : undefined
                }
              />
            );
          })}
          <NumberField label="Your age" value={text.age} onChange={set("age")} unit="years" hint="On the day of the blood test" />
        </div>
      </form>

      <div className="lg:col-span-5">
        <div className="flex flex-col gap-4 lg:sticky lg:top-24">
          <ResultCard label="Biological age · PhenoAge">
            {odd.length > 0 ? (
              <Waiting>
                Check the unit of {odd.map((id) => LABEL[id].replace(/ \(.*\)$/, "")).join(" and ")}: the value is unusual for that test, so there's no result
                yet.
              </Waiting>
            ) : (
              <Result canonical={canonical} age={age} missing={missing.length} />
            )}
          </ResultCard>
          <p className="px-1 text-sm leading-relaxed text-ink-2">
            Worked out in your browser with the app's own code. Nothing you type is sent anywhere, and nothing is saved.
          </p>
        </div>
      </div>
    </div>
  );
}

function Result({ canonical, age, missing }: { canonical: Partial<Record<PhenoAgeMarker, number>>; age?: number; missing: number }) {
  if (missing > 0 || age === undefined) {
    const parts = [missing > 0 ? `${missing} of the nine results` : "", age === undefined ? "your age" : ""].filter(Boolean);
    return <Waiting>Fill in {parts.join(" and ")} to see your PhenoAge.</Waiting>;
  }
  if (age < PHENOAGE_MIN_AGE) return <Waiting>PhenoAge was built from adults' data, so it isn't worked out under {PHENOAGE_MIN_AGE}.</Waiting>;
  if (!((canonical.crp_hs ?? 0) > 0)) return <Waiting>CRP has to be above 0 to work out PhenoAge.</Waiting>;

  const years = phenoAge({ ...(canonical as Record<PhenoAgeMarker, number>), age });
  const gap = years - age;
  const risk = mortalityFromPhenoAge(years);
  const typical = mortalityFromPhenoAge(age);
  return (
    <>
      <Figure value={years.toFixed(1)} unit="years" />
      <p className="mt-3 text-lg leading-snug">
        {Math.abs(gap) < 0.05 ? (
          "The same as your age."
        ) : (
          <>
            <span className="font-medium text-accent">
              {Math.abs(gap).toFixed(1)} years {gap < 0 ? "younger" : "older"}
            </span>{" "}
            than your age, {fmt(age)}.
          </>
        )}
      </p>
      <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-5 text-sm">
        <div>
          <dt className="text-ink-2">10-year mortality score</dt>
          <dd className="figure mt-1 text-3xl">{(risk * 100).toFixed(1)}%</dd>
        </div>
        <div>
          <dt className="text-ink-2">If PhenoAge matched your age</dt>
          <dd className="figure mt-1 text-3xl">{(typical * 100).toFixed(1)}%</dd>
        </div>
      </dl>
      <p className="mt-4 text-sm leading-relaxed text-ink-2">
        The mortality score is the model's 10-year risk of dying for people with these results in the US survey it was built on. It's what PhenoAge is made
        from, not a prediction for you.
      </p>
    </>
  );
}
