"use client";

import { useState } from "react";
import { bmi as bmiOf, framinghamRisk, HEART_AGE_RANGE, heartAge, NORMAL, type Sex } from "@/lib/ages";
import { fmt } from "@/lib/markers";
import { Choice, Figure, NumberField, num, ResultCard, SEX_OPTIONS, TextButton, Waiting, YES_NO } from "./fields";

type System = "metric" | "us";
type YesNo = "yes" | "no";

interface State {
  sex?: Sex;
  age: string;
  systolic: string;
  treated: YesNo;
  smoker: YesNo;
  diabetes: YesNo;
  system: System;
  height: string;
  heightIn: string;
  weight: string;
}

const EMPTY: State = { age: "", systolic: "", treated: "no", smoker: "no", diabetes: "no", system: "metric", height: "", heightIn: "", weight: "" };
/** The example profile's figures (made up). */
const EXAMPLE: State = { ...EMPTY, sex: "m", age: "47", systolic: "128", height: "180", weight: "79" };

export function HeartAgeCalculator() {
  const [s, setS] = useState<State>(EMPTY);
  const set =
    <K extends keyof State>(k: K) =>
    (v: State[K]) =>
      setS((x) => ({ ...x, [k]: v }));

  const age = num(s.age);
  const systolic = num(s.systolic);
  const heightCm = s.system === "metric" ? num(s.height) : ftIn(num(s.height), num(s.heightIn));
  const weightKg = s.system === "metric" ? num(s.weight) : mul(num(s.weight), 0.45359237);
  const bmi = heightCm && weightKg ? bmiOf(weightKg, heightCm) : undefined;

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
      <form className="rounded-xl border border-line bg-surface p-5 sm:p-6 lg:col-span-7" onSubmit={(e) => e.preventDefault()}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-2xl">About you</h2>
          <div className="-mr-3 flex">
            <TextButton onClick={() => setS(EXAMPLE)}>Fill in an example</TextButton>
            <TextButton onClick={() => setS(EMPTY)}>Clear</TextButton>
          </div>
        </div>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <Choice label="Sex" options={SEX_OPTIONS} value={s.sex} onChange={set("sex")} />
          <NumberField label="Age" value={s.age} onChange={set("age")} unit="years" hint={`The model covers ${HEART_AGE_RANGE.min}–${HEART_AGE_RANGE.max}`} />
          <NumberField
            label="Systolic blood pressure"
            value={s.systolic}
            onChange={set("systolic")}
            unit="mmHg"
            hint="The top number. An average of a few readings is best."
            warn={systolic !== undefined && (systolic < 70 || systolic > 260) ? "That's unusual: check the reading." : undefined}
          />
          <Choice label="Taking blood pressure medicine?" options={YES_NO} value={s.treated} onChange={set("treated")} />
          <Choice label="Do you smoke?" options={YES_NO} value={s.smoker} onChange={set("smoker")} />
          <Choice label="Diabetes?" options={YES_NO} value={s.diabetes} onChange={set("diabetes")} />
        </div>

        <div className="mt-8 border-t border-line pt-6">
          <Choice
            label="Height and weight"
            options={[
              ["metric", "cm · kg"],
              ["us", "ft · lb"],
            ]}
            value={s.system}
            onChange={(v) => setS((x) => ({ ...x, system: v, height: "", heightIn: "", weight: "" }))}
          />
          <div className="mt-4 grid gap-5 sm:grid-cols-3">
            {s.system === "metric" ? (
              <NumberField label="Height" value={s.height} onChange={set("height")} unit="cm" />
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:col-span-2">
                <NumberField label="Height" value={s.height} onChange={set("height")} unit="ft" />
                <NumberField label={<span className="sr-only sm:not-sr-only sm:invisible">Inches</span>} value={s.heightIn} onChange={set("heightIn")} unit="in" />
              </div>
            )}
            <NumberField label="Weight" value={s.weight} onChange={set("weight")} unit={s.system === "metric" ? "kg" : "lb"} />
            {bmi !== undefined && (
              <p className="self-end pb-2.5 text-ink-2">
                BMI <span className="font-mono text-ink tabular-nums">{fmt(bmi)}</span>
              </p>
            )}
          </div>
        </div>
      </form>

      <div className="lg:col-span-5">
        <div className="flex flex-col gap-4 lg:sticky lg:top-24">
          <ResultCard label="Heart age · Framingham">
            <Result s={s} age={age} systolic={systolic} bmi={bmi} />
          </ResultCard>
          <p className="px-1 text-sm leading-relaxed text-ink-2">
            Worked out in your browser with the app's own code. Nothing you type is sent anywhere, and nothing is saved.
          </p>
        </div>
      </div>
    </div>
  );
}

const mul = (a: number | undefined, f: number) => (a === undefined ? undefined : a * f);
const ftIn = (ft: number | undefined, inch: number | undefined) => (ft === undefined ? undefined : (ft * 12 + (inch ?? 0)) * 2.54);

function Result({ s, age, systolic, bmi }: { s: State; age?: number; systolic?: number; bmi?: number }) {
  const missing = [!s.sex && "your sex", age === undefined && "your age", systolic === undefined && "your blood pressure", bmi === undefined && "your height and weight"].filter(
    Boolean,
  ) as string[];
  if (missing.length || !s.sex || age === undefined || systolic === undefined || bmi === undefined) {
    return <Waiting>Fill in {list(missing)} to see your heart age.</Waiting>;
  }
  if (age < HEART_AGE_RANGE.min || age >= HEART_AGE_RANGE.max + 1) {
    return (
      <Waiting>
        The Framingham model was built for people aged {HEART_AGE_RANGE.min} to {HEART_AGE_RANGE.max}, so it isn't worked out at {fmt(age)}.
      </Waiting>
    );
  }
  if (systolic < 60 || bmi < 12 || bmi > 70) return <Waiting>Check your blood pressure, height and weight: one of them looks mistyped.</Waiting>;

  const input = { sex: s.sex, age, systolic, bmi, treatedBp: s.treated === "yes", smoker: s.smoker === "yes", diabetes: s.diabetes === "yes" };
  const years = heartAge(input);
  const risk = framinghamRisk(input);
  const normal = framinghamRisk({ sex: s.sex, age, systolic: NORMAL.systolic, bmi: NORMAL.bmi, treatedBp: false, smoker: false, diabetes: false });
  const gap = years - age;
  return (
    <>
      <Figure value={years < 30 ? "under 30" : years > 100 ? "over 100" : years.toFixed(0)} unit={years < 30 || years > 100 ? undefined : "years"} />
      <p className="mt-3 text-lg leading-snug">
        {Math.abs(gap) < 0.5 ? (
          "About the same as your age."
        ) : (
          <>
            <span className="font-medium text-accent">
              {Math.abs(gap).toFixed(0)} {Math.abs(gap) < 1.5 ? "year" : "years"} {gap < 0 ? "younger" : "older"}
            </span>{" "}
            than your age, {fmt(age)}.
          </>
        )}
      </p>
      <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-5 text-sm">
        <div>
          <dt className="text-ink-2">Your 10-year risk</dt>
          <dd className="figure mt-1 text-3xl">{(risk * 100).toFixed(1)}%</dd>
        </div>
        <div>
          <dt className="text-ink-2">Same age, normal risk factors</dt>
          <dd className="figure mt-1 text-3xl">{(normal * 100).toFixed(1)}%</dd>
        </div>
      </dl>
      <p className="mt-4 text-sm leading-relaxed text-ink-2">
        The risk of a heart attack, stroke or other cardiovascular event in the next 10 years, as the model predicts for people like you. Heart age is the age
        at which someone with normal risk factors (blood pressure {NORMAL.systolic}, BMI {NORMAL.bmi}, no smoking or diabetes) has your risk.
      </p>
    </>
  );
}

const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
