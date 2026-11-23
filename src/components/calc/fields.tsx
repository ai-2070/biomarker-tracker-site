"use client";

import { type ReactNode, useId } from "react";
import type { Sex } from "@/lib/ages";

/*
 * The calculators' form parts. Values are kept as the text typed, so "4," or
 * "" never jumps; `num` reads them, taking a comma as a decimal point as many
 * lab reports print it.
 */

export const num = (s: string): number | undefined => {
  const n = Number.parseFloat(s.trim().replace(",", "."));
  return Number.isFinite(n) ? n : undefined;
};

const BOX =
  "min-h-11 rounded-lg border border-line-strong bg-surface px-3 text-base text-ink transition-colors hover:border-ink-2/50 focus:border-accent focus:outline-none focus-visible:outline-2 focus-visible:outline-accent";

export function NumberField({
  label,
  value,
  onChange,
  unit,
  hint,
  warn,
  placeholder,
  wide = false,
}: {
  label: ReactNode;
  value: string;
  onChange: (v: string) => void;
  /** A unit to the right: text, or a UnitSelect. */
  unit?: ReactNode;
  hint?: ReactNode;
  /** Shown under the field, for a value that is probably a unit mistake. */
  warn?: ReactNode;
  placeholder?: string;
  wide?: boolean;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[15px] font-medium">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          aria-describedby={hint || warn ? `${id}-hint` : undefined}
          className={`${BOX} w-full font-mono tabular-nums ${wide ? "" : "max-w-[9rem]"}`}
        />
        {unit && <span className="shrink-0 text-ink-2">{unit}</span>}
      </div>
      {(hint || warn) && (
        <p id={`${id}-hint`} className="text-sm leading-snug text-ink-2">
          {warn ? <span className="font-medium text-ink">{warn}</span> : hint}
        </p>
      )}
    </div>
  );
}

export function UnitSelect({ units, value, onChange, label }: { units: string[]; value: string; onChange: (u: string) => void; label: string }) {
  if (units.length === 1) return <span className="inline-block min-w-[5.5rem] text-ink-2">{units[0]}</span>;
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={`${BOX} min-w-[5.5rem] pr-8`}>
      {units.map((u) => (
        <option key={u} value={u}>
          {u}
        </option>
      ))}
    </select>
  );
}

/** Two or three options in a row, as radio buttons. */
export function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: ReactNode;
  options: readonly (readonly [T, string])[];
  value: T | undefined;
  onChange: (v: T) => void;
}) {
  const name = useId();
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-[15px] font-medium">{label}</legend>
      <div className="inline-flex w-fit rounded-lg border border-line-strong bg-sunken p-1">
        {options.map(([v, text]) => (
          <label
            key={v}
            className="relative inline-flex min-h-10 cursor-pointer items-center rounded-md px-3.5 text-[15px] text-ink-2 transition-colors has-checked:bg-accent has-checked:font-medium has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-accent"
          >
            <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} className="sr-only" />
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export const SEX_OPTIONS = [
  ["f", "Female"],
  ["m", "Male"],
] as const satisfies readonly (readonly [Sex, string])[];

export const YES_NO = [
  ["no", "No"],
  ["yes", "Yes"],
] as const;

/** A quiet text button: "Fill in an example", "Clear". */
export function TextButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-11 items-center rounded-lg px-3 text-[15px] font-medium text-accent transition-colors hover:bg-accent-soft"
    >
      {children}
    </button>
  );
}

/** The card a result sits in, with its name as a mono label. */
export function ResultCard({ label, children, live = true }: { label: string; children: ReactNode; live?: boolean }) {
  return (
    <section aria-label={label} aria-live={live ? "polite" : undefined} className="rounded-xl border border-line bg-surface p-5 sm:p-6">
      <p className="label text-ink-2">{label}</p>
      <div className="mt-3">{children}</div>
    </section>
  );
}

/** Nothing typed yet, or not enough: what's missing, in one calm line. */
export function Waiting({ children }: { children: ReactNode }) {
  return <p className="leading-relaxed text-ink-2">{children}</p>;
}

/** A big serif figure with its unit. */
export function Figure({ value, unit }: { value: string; unit?: string }) {
  return (
    <p className="flex items-baseline gap-2">
      <span className="figure text-[4.5rem] tracking-[-0.03em] text-ink">{value}</span>
      {unit && <span className="text-lg text-ink-2">{unit}</span>}
    </p>
  );
}

/** For a result far outside the usual range: the app's urgent message, in ink, not red. */
export function Urgent({ low }: { low: boolean }) {
  return (
    <div role="alert" className="rounded-lg border-2 border-ink p-4">
      <p className="flex items-center gap-2 font-semibold">
        <span aria-hidden="true" className="flex size-6 items-center justify-center rounded-full bg-ink text-sm font-bold text-white">
          !
        </span>
        Please contact a doctor soon
      </p>
      <p className="mt-2 leading-relaxed">
        This result is {low ? "very low" : "very high"}, far outside the usual range. Contact your doctor, or the lab that did the test. If you feel unwell,
        call your local emergency number.
      </p>
      <p className="mt-2 text-sm text-ink-2">A wrong unit or a damaged sample can also cause this, so check the value against your report.</p>
    </div>
  );
}
