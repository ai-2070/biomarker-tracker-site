"use client";

import { useState } from "react";
import type { Sex } from "@/lib/ages";
import { flagValue, fmt, fromCanonical, type Marker, rangeText, resolveRange, toCanonical, units } from "@/lib/markers";
import { Choice, NumberField, num, SEX_OPTIONS, Urgent, Waiting } from "./fields";

/**
 * One result against the app's usual range for the marker, the way the app
 * judges it when the lab printed no range of its own; and the value in every
 * other unit the app reads.
 */
export function MarkerChecker({ marker: m }: { marker: Marker }) {
  const [value, setValue] = useState("");
  const [unit, setUnit] = useState(m.canonicalUnit);
  const [sex, setSex] = useState<Sex>();
  const [age, setAge] = useState("");
  const ranges = m.defaultRanges ?? [];
  const bySex = ranges.some((r) => r.sex);
  const byAge = ranges.some((r) => r.ageFrom !== undefined || r.ageTo !== undefined);
  const all = units(m);

  const typed = num(value);
  const v = typed === undefined ? undefined : toCanonical(m, typed, unit);
  const a = num(age);
  const range = resolveRange(m, { sex, age: a });
  const flag = v === undefined ? undefined : flagValue(v, range, m.criticalRange);
  const others = all.filter((u) => u !== unit && Math.abs(fromCanonical(m, 1, u) - fromCanonical(m, 1, unit)) > 1e-9);

  return (
    <div className="grid gap-4 rounded-xl border border-line bg-surface p-5 sm:p-6 md:grid-cols-2 md:gap-8">
      <form onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-5">
        <NumberField
          label={`Your ${m.abbreviation ?? m.name.toLowerCase()} result`}
          value={value}
          onChange={setValue}
          unit={
            all.length > 1 ? (
              <select
                aria-label="Unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="min-h-11 min-w-[5.5rem] rounded-lg border border-line-strong bg-surface px-3 pr-8 text-base text-ink focus:border-accent focus:outline-none"
              >
                {all.map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            ) : (
              m.canonicalUnit
            )
          }
        />
        {bySex && <Choice label="Sex" options={SEX_OPTIONS} value={sex} onChange={setSex} />}
        {byAge && <NumberField label="Age" value={age} onChange={setAge} unit="years" />}
      </form>

      <div aria-live="polite" className="flex flex-col gap-4">
        {v === undefined ? (
          <Waiting>
            Type a result to see where it falls{m.defaultRanges ? " against the usual range" : ""}
            {others.length ? ", and what it is in other units" : ""}.
          </Waiting>
        ) : (
          <>
            {(flag === "critical-low" || flag === "critical-high") && <Urgent low={flag === "critical-low"} />}
            <Verdict marker={m} flag={flag} range={range} unit={unit} sexKnown={!bySex || !!sex} ageKnown={!byAge || a !== undefined} />
            {others.length > 0 && (
              <div>
                <p className="label text-ink-2">In other units</p>
                <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
                  {others.map((u) => (
                    <li key={u} className="font-mono text-[15px] tabular-nums">
                      {fmt(fromCanonical(m, v, u))} <span className="text-ink-2">{u}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function Verdict({
  marker: m,
  flag,
  range,
  unit,
  sexKnown,
  ageKnown,
}: {
  marker: Marker;
  flag?: string;
  range?: { low?: number; high?: number; comparisonOnly?: boolean };
  unit: string;
  sexKnown: boolean;
  ageKnown: boolean;
}) {
  if (m.personalRange) return <p className="leading-relaxed text-ink-2">There's no usual range for this one: compare it with your own past results.</p>;
  if (!range) return <p className="leading-relaxed text-ink-2">The app has no usual range for this result{ageKnown ? " at that age" : ""}.</p>;
  const shown = `${rangeText(range, (x) => fromCanonical(m, x, unit))} ${unit}`;
  const note = !sexKnown || !ageKnown ? ` Pick your ${!sexKnown ? "sex" : "age"} for the range that fits you.` : "";
  if (range.comparisonOnly) {
    return (
      <p className="leading-relaxed">
        The reference range is {shown}. For this marker it's a point of comparison, not a line between normal and abnormal.{note}
      </p>
    );
  }
  const head =
    flag === "low" || flag === "critical-low"
      ? "Below the usual range"
      : flag === "high" || flag === "critical-high"
        ? "Above the usual range"
        : flag === "normal"
          ? "Within the usual range"
          : "No range to compare with";
  const meaning = flag === "low" || flag === "critical-low" ? m.low.meaning : flag === "high" || flag === "critical-high" ? m.high.meaning : undefined;
  return (
    <div>
      <p className="label text-ink-2">Against the usual range</p>
      <p className="mt-2 font-serif text-[2rem] leading-tight">{head}</p>
      <p className="mt-1 text-ink-2">
        Usual range: {shown}.{note}
      </p>
      {meaning && <p className="mt-3 leading-relaxed">{meaning}</p>}
      {m.judgeAverageOfDays && <p className="mt-3 text-sm text-ink-2">The app judges this on the average of {m.judgeAverageOfDays} days, not one reading.</p>}
      {m.judgeSumOfDays && <p className="mt-3 text-sm text-ink-2">The range is for the total of {m.judgeSumOfDays} days; one day alone isn't judged.</p>}
      <p className="mt-3 text-sm text-ink-2">If your lab printed its own range, use that: it fits the lab's method.</p>
    </div>
  );
}
