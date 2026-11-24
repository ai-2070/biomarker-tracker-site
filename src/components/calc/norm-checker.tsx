"use client";

import { useState } from "react";
import type { Sex } from "@/lib/ages";
import { fmt } from "@/lib/markers";
import { type AgeMatch, ageMatch, type NormPlace, type NormRow, type NormSet, normRow, PERCENTILES, placeInRow } from "@/lib/norms";
import type { FitnessTest } from "@/lib/tests";
import { Choice, NumberField, num, ResultCard, SEX_OPTIONS, TextButton, UnitSelect, Waiting } from "./fields";

/** A fitness-test result against every norm table this site shows for it. */
export function NormChecker({ test, example }: { test: FitnessTest; example: { sex: Sex; age: string; value: string } }) {
  const [sex, setSex] = useState<Sex>();
  const [age, setAge] = useState("");
  const [value, setValue] = useState("");
  const units = [test.unit, ...Object.keys(test.conversions).filter((u) => u !== test.unit)];
  const [unit, setUnit] = useState(test.unit);
  const a = num(age);
  const typed = num(value);
  const v = typed === undefined ? undefined : typed * (test.conversions[unit] ?? 1);

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
      <form className="rounded-xl border border-line bg-surface p-5 sm:p-6 lg:col-span-5" onSubmit={(e) => e.preventDefault()}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-2xl">Your result</h2>
          <div className="-mr-3 flex">
            <TextButton
              onClick={() => {
                setSex(example.sex);
                setAge(example.age);
                setValue(example.value);
                setUnit(test.unit);
              }}
            >
              Fill in an example
            </TextButton>
            <TextButton
              onClick={() => {
                setSex(undefined);
                setAge("");
                setValue("");
              }}
            >
              Clear
            </TextButton>
          </div>
        </div>
        <div className="mt-6 flex flex-col gap-6">
          <Choice label="Sex" options={SEX_OPTIONS} value={sex} onChange={setSex} />
          <NumberField
            label="Age"
            value={age}
            onChange={setAge}
            unit="years"
            hint={`The tables here cover ${test.ages.from}${test.ages.to ? `–${test.ages.to}` : " and over"}.`}
          />
          <NumberField
            label={test.name}
            value={value}
            onChange={setValue}
            unit={<UnitSelect label={`${test.name} unit`} units={units} value={unit} onChange={setUnit} />}
          />
        </div>
      </form>

      <div className="flex flex-col gap-4 lg:col-span-7">
        {!sex || a === undefined || v === undefined ? (
          <ResultCard label="Where you stand">
            <Waiting>Fill in your sex, age and result to compare it with people like you.</Waiting>
          </ResultCard>
        ) : (
          <>
            {test.norms.map((set) => (
              <SetResult key={set.label} test={test} set={set} sex={sex} age={a} value={v} />
            ))}
            {test.groups && <GroupResult groups={test.groups} value={v} />}
            {test.cutoffs
              ?.filter((c) => a >= c.ageFrom && (c.ageTo === undefined || a <= c.ageTo))
              .map((c) => (
                <ResultCard key={c.label} label={`The ${fmt(c.below)}-second check, ages ${c.ageFrom}${c.ageTo ? `–${c.ageTo}` : " and over"}`}>
                  <p className="font-serif text-[2rem] leading-tight">
                    {v < c.below ? `Under ${fmt(c.below)} seconds` : `${fmt(c.below)} seconds or more`}
                  </p>
                  <p className="mt-2 text-lg leading-snug text-ink-2">{v < c.below ? c.failed : c.passed}</p>
                  <p className="mt-4 text-sm leading-relaxed text-ink-2">
                    {c.source.title} ({c.source.year}). A link in one group of people, not a prediction for you.
                  </p>
                </ResultCard>
              ))}
          </>
        )}
        <p className="px-1 text-sm leading-relaxed text-ink-2">
          Worked out in your browser with the app's own code. Nothing you type is sent anywhere, and nothing is saved.
        </p>
      </div>
    </div>
  );
}

function SetResult({ test, set, sex, age, value }: { test: FitnessTest; set: NormSet; sex: Sex; age: number; value: number }) {
  const row = normRow(set, sex, age);
  const rows = set.rows.filter((r) => r.sex === sex || r.sex === "any");
  // A table that mixes the sexes compares you with people, not men or women.
  const noun = rows.every((r) => r.sex === "any") ? "people" : sex === "m" ? "men" : "women";
  const who = `${noun} ${rowAges(row)}`;
  if (rows.length === 0) {
    return (
      <ResultCard label={set.label}>
        <Waiting>This table has {sex === "m" ? "women" : "men"} only, so it can't place your result.</Waiting>
      </ResultCard>
    );
  }
  if (!row) {
    const from = Math.min(...rows.map((r) => r.ageFrom));
    const ranges = [...new Set(rows.map((r) => rowAges(r).replace(/^aged /, "")))];
    return (
      <ResultCard label={set.label}>
        <Waiting>
          {age < from
            ? `This table starts at ${from}, so it can't place a result at ${fmt(age)}.`
            : rows.every((r) => r.ageTo !== undefined && r.ageTo < age)
              ? `This table stops at ${Math.max(...rows.map((r) => r.ageTo ?? r.ageFrom))}, so it can't place a result at ${fmt(age)}.`
              : `This table covers ${ranges.join(" and ")} only, so it can't place a result at ${fmt(age)}.`}
        </Waiting>
      </ResultCard>
    );
  }
  const place = placeInRow(set, row, value);
  // When every age's typical result is the same (all at the time limit), no age can be matched.
  const typical = new Set(rows.map((r) => r.p50 ?? r.mean));
  const match = typical.size > 1 ? ageMatch(set, sex, value, test.higherIsBetter) : undefined;
  return (
    <ResultCard label={set.label}>
      {place && <p className="font-serif text-[2rem] leading-tight text-balance">{standing(place, test.higherIsBetter, who)}</p>}
      {match && <p className="mt-2 text-lg text-ink-2">{matchText(match, noun)}</p>}
      <Scale row={row} value={value} unit={test.unit} higherIsBetter={test.higherIsBetter} />
      <p className="mt-4 text-sm leading-relaxed text-ink-2">{set.population}</p>
    </ResultCard>
  );
}

/** Which of a study's outcome groups a result falls in, and what the study found. */
function GroupResult({ groups, value }: { groups: NonNullable<FitnessTest["groups"]>; value: number }) {
  const n = Math.floor(value);
  const band = groups.bands.find(([min, max]) => n >= min && (max === undefined || n <= max));
  if (!band) return null;
  return (
    <ResultCard label={groups.title}>
      <p className="font-serif text-[2rem] leading-tight">{band[1] === undefined ? `In the ${band[0]} or more group` : `In the ${band[0]}–${band[1]} group`}</p>
      <p className="mt-2 text-lg leading-snug text-ink-2">{groups.text}</p>
      <p className="mt-4 text-sm leading-relaxed text-ink-2">
        {groups.protocol} {groups.source.title} ({groups.source.year}).
      </p>
    </ResultCard>
  );
}

const rowAges = (r?: NormRow) => (!r ? "" : r.ageTo === undefined ? `${r.ageFrom} and over` : r.ageTo === r.ageFrom ? `aged ${r.ageFrom}` : `${r.ageFrom}–${r.ageTo}`);

/** "Better than 50–75% of women 55–59": percentiles of the result turned into percentiles of performance. */
function standing(place: NormPlace, higherIsBetter: boolean, who: string): string {
  if (place.kind !== "percentile") return place.kind === "band" ? place.label : place.kind === "between-bands" ? `Between ${place.lower} and ${place.upper}` : "";
  if (place.capped) return `At the test's time limit, like many ${who}`;
  const lo = higherIsBetter ? (place.above ?? 0) : 100 - (place.below ?? 100);
  const hi = higherIsBetter ? (place.below ?? 100) : 100 - (place.above ?? 0);
  if (hi >= 100) return `Better than at least ${lo}% of ${who}`;
  if (lo <= 0) return `Better than fewer than ${hi}% of ${who}`;
  return `Better than ${lo}–${hi}% of ${who}`;
}

function matchText(m: AgeMatch, who: string): string {
  switch (m.kind) {
    case "age":
      return `Typical of ${who} about ${m.age} in this table.`;
    case "best":
      return `At or better than typical for ${who} at their best age in this table, around ${m.age}.`;
    case "youngest":
      return `At or better than typical for the youngest ${who} measured (${m.ageTo ? `${m.ageFrom}–${m.ageTo}` : m.ageFrom}).`;
    case "oldest":
      return `Below typical even for the oldest ${who} in this table.`;
  }
}

/** The row's percentiles on a line, with the result marked: better results to the right. */
function Scale({ row, value, unit, higherIsBetter }: { row: NormRow; value: number; unit: string; higherIsBetter: boolean }) {
  const ticks = PERCENTILES.filter((p) => row[p] !== undefined && ["p5", "p10", "p25", "p50", "p75", "p90", "p95"].includes(p)).map((p) => ({
    p: Number(p.slice(1)),
    v: row[p] as number,
  }))
    // Tied percentiles (5th and 10th both 6 s) would print on top of each other: keep the middle-most one.
    .filter((t, i, all) => !all.some((o, j) => j !== i && o.v === t.v && Math.abs(o.p - 50) < Math.abs(t.p - 50)));
  if (ticks.length < 2) return null;
  const values = [...ticks.map((t) => t.v), value];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = (max - min) * 0.08 || 1;
  // Better to the right, whichever way the test counts.
  const x = (v: number) => {
    const f = (v - (min - pad)) / (max - min + 2 * pad);
    return `${(higherIsBetter ? f : 1 - f) * 100}%`;
  };
  return (
    <div className="mt-6" aria-hidden="true">
      <div className="relative h-14">
        <div className="absolute top-6 right-0 left-0 h-px bg-line-strong" />
        {ticks.map((t) => (
          <div key={t.p} className="absolute top-4 -translate-x-1/2 text-center" style={{ left: x(t.v) }}>
            <div className={`mx-auto w-px bg-line-strong ${t.p === 50 ? "h-5" : "h-4"}`} />
            <div className="mt-1 font-mono text-[11px] text-ink-2 tabular-nums">{fmt(t.v)}</div>
          </div>
        ))}
        <div className="absolute top-[17px] -translate-x-1/2" style={{ left: x(value) }}>
          <div className="mx-auto size-3.5 rounded-full border-2 border-surface bg-accent shadow-[0_0_0_1px_var(--accent)]" />
        </div>
      </div>
      <div className="mt-1 flex justify-between font-mono text-[11px] text-ink-2">
        <span>{higherIsBetter ? "Lower" : "Slower"}</span>
        <span className="hidden sm:inline">
          Percentiles {ticks.map((t) => t.p).join(" · ")}, {unit}
        </span>
        <span>{higherIsBetter ? "Higher" : "Faster"}</span>
      </div>
    </div>
  );
}
