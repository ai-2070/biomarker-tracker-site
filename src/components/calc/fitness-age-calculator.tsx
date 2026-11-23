"use client";

import { useState } from "react";
import { fitnessAge, type Sex, vo2maxForAge } from "@/lib/ages";
import { fmt } from "@/lib/markers";
import { Choice, Figure, NumberField, num, ResultCard, SEX_OPTIONS, TextButton, Waiting } from "./fields";

export function FitnessAgeCalculator() {
  const [sex, setSex] = useState<Sex>();
  const [age, setAge] = useState("");
  const [vo2, setVo2] = useState("");
  const a = num(age);
  const v = num(vo2);

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
      <form className="rounded-xl border border-line bg-surface p-5 sm:p-6 lg:col-span-7" onSubmit={(e) => e.preventDefault()}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-2xl">About you</h2>
          <div className="-mr-3 flex">
            <TextButton
              onClick={() => {
                setSex("f");
                setAge("47");
                setVo2("41");
              }}
            >
              Fill in an example
            </TextButton>
            <TextButton
              onClick={() => {
                setSex(undefined);
                setAge("");
                setVo2("");
              }}
            >
              Clear
            </TextButton>
          </div>
        </div>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <Choice label="Sex" options={SEX_OPTIONS} value={sex} onChange={setSex} />
          <NumberField label="Age" value={age} onChange={setAge} unit="years" />
          <div className="sm:col-span-2">
            <NumberField
              label="VO₂max"
              value={vo2}
              onChange={setVo2}
              unit="mL/kg/min"
              hint="From a lab treadmill or bike test, or the estimate your watch shows (Garmin, Apple Watch, Polar, Fitbit). Watch estimates can be several points off."
              warn={v !== undefined && (v < 10 || v > 95) ? "That's unusual for VO₂max: check the number." : undefined}
            />
          </div>
        </div>
      </form>

      <div className="lg:col-span-5">
        <div className="flex flex-col gap-4 lg:sticky lg:top-24">
          <ResultCard label="Fitness age · HUNT 3">
            <Result sex={sex} age={a} vo2={v} />
          </ResultCard>
          <p className="px-1 text-sm leading-relaxed text-ink-2">
            Worked out in your browser with the app's own code. Nothing you type is sent anywhere, and nothing is saved.
          </p>
        </div>
      </div>
    </div>
  );
}

function Result({ sex, age, vo2 }: { sex?: Sex; age?: number; vo2?: number }) {
  if (!sex || vo2 === undefined) return <Waiting>Fill in your sex and VO₂max to see your fitness age.</Waiting>;
  const f = fitnessAge(vo2, sex);
  const who = sex === "m" ? "men" : "women";
  const group = age !== undefined && age >= 20 ? vo2maxForAge(vo2, age, sex) : undefined;
  return (
    <>
      <Figure value={f.bound === "younger" ? `${f.age} or under` : f.bound === "older" ? `${f.age} or over` : f.age.toFixed(0)} unit={f.bound ? undefined : "years"} />
      <p className="mt-3 text-lg leading-snug">
        {f.bound === "younger"
          ? `At or above the average of healthy ${who} aged 20–29, the fittest age group measured.`
          : f.bound === "older"
            ? `At or below the average of healthy ${who} aged 70 and over, the oldest age group measured.`
            : `The age at which healthy ${who} in the study averaged ${fmt(vo2)} mL/kg/min.`}
        {age !== undefined && !f.bound && Math.abs(f.age - age) >= 0.5 && (
          <>
            {" "}
            <span className="font-medium text-accent">
              {Math.abs(f.age - age).toFixed(0)} years {f.age < age ? "younger" : "older"}
            </span>{" "}
            than your age.
          </>
        )}
      </p>
      {group && (
        <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-5 text-sm">
          <div>
            <dt className="text-ink-2">
              Average, {who} {group.group}
            </dt>
            <dd className="figure mt-1 text-3xl">{fmt(group.mean)}</dd>
          </div>
          <div>
            <dt className="text-ink-2">You, against that group</dt>
            <dd className="figure mt-1 text-3xl">
              {group.z >= 0 ? "+" : "−"}
              {Math.abs(group.z).toFixed(1)} SD
            </dd>
          </div>
        </dl>
      )}
      <p className="mt-4 text-sm leading-relaxed text-ink-2">
        Compared with 3,816 healthy Norwegian adults whose VO₂max was measured on a treadmill. A comparison with other people, not a measure of how your body is
        aging.
      </p>
    </>
  );
}
