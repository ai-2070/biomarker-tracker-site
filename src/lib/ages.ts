/**
 * The app's three ages, copied from the product repository so the calculators
 * on this site give the same answers as the app:
 *
 *  - PhenoAge:     packages/shared/src/core/phenoage.ts
 *  - Heart age:    packages/shared/src/core/heartAge.ts
 *  - Fitness age:  packages/shared/src/core/fitnessAge.ts
 *
 * `bun run sync` (scripts/sync-knowledge.ts) runs both copies on thousands of
 * random inputs and fails if they differ, so change the product first and
 * copy the change here.
 */

/* ——— PhenoAge (Levine et al. 2018, Aging 10(4):573–591, PMID 29676998) ——— */

/** The nine blood markers, as knowledge-base ids, in the paper's order. */
export const PHENOAGE_MARKERS = ["albumin", "creatinine", "glucose", "crp_hs", "lymphocyte_pct", "mcv", "rdw", "alp", "wbc"] as const;
export type PhenoAgeMarker = (typeof PHENOAGE_MARKERS)[number];

/** Inputs in the app's canonical units. CRP is converted to mg/dL inside. */
export type PhenoAgeInputs = Record<PhenoAgeMarker, number> & { age: number };

const INTERCEPT = -19.907;
const WEIGHTS: Record<keyof PhenoAgeInputs, number> = {
  albumin: -0.0336, // g/L
  creatinine: 0.0095, // µmol/L
  glucose: 0.1953, // mmol/L
  crp_hs: 0.0954, // applied to ln(CRP in mg/dL)
  lymphocyte_pct: -0.012, // %
  mcv: 0.0268, // fL
  rdw: 0.3306, // %
  alp: 0.00188, // U/L
  wbc: 0.0554, // 10^9/L
  age: 0.0804, // years
};
const GAMMA = 0.0076927;
const AGE_INTERCEPT = 141.50225;
const AGE_SCALE = 0.00553;
const AGE_RATE = 0.090165;

/** The model was trained on adults; the app shows no result below this age. */
export const PHENOAGE_MIN_AGE = 20;

export function phenoAgeLogHazard(i: PhenoAgeInputs): number {
  if (!(i.crp_hs > 0)) throw new RangeError("CRP must be above 0 to take its logarithm");
  return (
    INTERCEPT +
    WEIGHTS.albumin * i.albumin +
    WEIGHTS.creatinine * i.creatinine +
    WEIGHTS.glucose * i.glucose +
    WEIGHTS.crp_hs * Math.log(i.crp_hs / 10) +
    WEIGHTS.lymphocyte_pct * i.lymphocyte_pct +
    WEIGHTS.mcv * i.mcv +
    WEIGHTS.rdw * i.rdw +
    WEIGHTS.alp * i.alp +
    WEIGHTS.wbc * i.wbc +
    WEIGHTS.age * i.age
  );
}

/** 10-year (120-month) mortality score from the Gompertz model. */
export function mortalityScore(xb: number): number {
  return -Math.expm1((-Math.exp(xb) * Math.expm1(120 * GAMMA)) / GAMMA);
}

/** The paper's 141.50225 + ln(−0.00553 ln(1 − M)) / 0.090165, without going through M. */
export function phenoAgeFromLogHazard(xb: number): number {
  return AGE_INTERCEPT + (xb + Math.log((AGE_SCALE * Math.expm1(120 * GAMMA)) / GAMMA)) / AGE_RATE;
}

export function phenoAge(i: PhenoAgeInputs): number {
  return phenoAgeFromLogHazard(phenoAgeLogHazard(i));
}

/** The 10-year risk of dying that a PhenoAge stands for, in the same model. */
export function mortalityFromPhenoAge(years: number): number {
  const xb = (years - AGE_INTERCEPT) * AGE_RATE - Math.log((AGE_SCALE * Math.expm1(120 * GAMMA)) / GAMMA);
  return mortalityScore(xb);
}

/** What one marker adds to the log hazard: the calculator shows which ones push the result up. */
export function phenoAgeTerm(marker: PhenoAgeMarker, value: number): number {
  return WEIGHTS[marker] * (marker === "crp_hs" ? Math.log(value / 10) : value);
}

/** Years of PhenoAge per unit of log hazard: a term of x moves the result by x / AGE_RATE years. */
export const PHENOAGE_YEARS_PER_LOG_HAZARD = 1 / AGE_RATE;

/* ——— Heart age (Framingham, D'Agostino et al. 2008, Circulation, PMID 18212285) ——— */

/** Office-based model with BMI instead of cholesterol, as the Framingham Heart Study publishes it. */
export const FRAMINGHAM_BMI = {
  f: { lnAge: 2.72107, lnBmi: 0.51125, lnSbpUntreated: 2.81291, lnSbpTreated: 2.88267, smoker: 0.61868, diabetes: 0.77763, s0: 0.94833, mean: 26.0145 },
  m: { lnAge: 3.11296, lnBmi: 0.79277, lnSbpUntreated: 1.85508, lnSbpTreated: 1.92672, smoker: 0.70953, diabetes: 0.5316, s0: 0.88431, mean: 23.9388 },
} as const;

/** The "normal" risk factors that define heart age: systolic 125 untreated, BMI 22.5, no smoking or diabetes. */
export const NORMAL = { systolic: 125, bmi: 22.5 } as const;
/** The ages the model was developed for, without heart disease. */
export const HEART_AGE_RANGE = { min: 30, max: 74 } as const;

export type Sex = "m" | "f";

export interface HeartAgeInput {
  sex: Sex;
  age: number;
  systolic: number;
  treatedBp: boolean;
  smoker: boolean;
  diabetes: boolean;
  bmi: number;
}

function framinghamSum(i: HeartAgeInput): number {
  const c = FRAMINGHAM_BMI[i.sex];
  return (
    c.lnAge * Math.log(i.age) +
    (i.treatedBp ? c.lnSbpTreated : c.lnSbpUntreated) * Math.log(i.systolic) +
    c.lnBmi * Math.log(i.bmi) +
    (i.smoker ? c.smoker : 0) +
    (i.diabetes ? c.diabetes : 0)
  );
}

/** Predicted 10-year risk of a heart attack, stroke or other cardiovascular event (0–1). */
export function framinghamRisk(i: HeartAgeInput): number {
  const c = FRAMINGHAM_BMI[i.sex];
  return 1 - c.s0 ** Math.exp(framinghamSum(i) - c.mean);
}

/** The age at which a person with normal risk factors has the same predicted risk. */
export function heartAge(i: HeartAgeInput): number {
  const c = FRAMINGHAM_BMI[i.sex];
  const rest = c.lnSbpUntreated * Math.log(NORMAL.systolic) + c.lnBmi * Math.log(NORMAL.bmi);
  return Math.exp((framinghamSum(i) - rest) / c.lnAge);
}

export const bmi = (weightKg: number, heightCm: number) => weightKg / (heightCm / 100) ** 2;

/* ——— Fitness age (HUNT 3 Fitness Study, Loe et al. 2013, PLoS One, PMID 23691196, Table 2) ——— */

/** Mean VO₂max (mL/kg/min) of 3,816 healthy Norwegian adults, by sex and age group (mid-points). */
export const HUNT_VO2MAX: Record<Sex, readonly { age: number; mean: number; sd: number }[]> = {
  m: [
    { age: 25, mean: 54.4, sd: 8.4 },
    { age: 35, mean: 49.1, sd: 7.5 },
    { age: 45, mean: 47.2, sd: 7.7 },
    { age: 55, mean: 42.6, sd: 7.4 },
    { age: 65, mean: 39.2, sd: 6.7 },
    { age: 75, mean: 35.3, sd: 6.5 },
  ],
  f: [
    { age: 25, mean: 43.0, sd: 7.7 },
    { age: 35, mean: 40.0, sd: 6.8 },
    { age: 45, mean: 38.4, sd: 6.9 },
    { age: 55, mean: 34.4, sd: 5.7 },
    { age: 65, mean: 31.1, sd: 5.1 },
    { age: 75, mean: 28.3, sd: 5.2 },
  ],
};

export type FitnessAge = { age: number; bound?: undefined } | { age: number; bound: "younger" | "older" };

/** The age at which healthy people averaged this VO₂max; past the table's ends, a bound instead of a guess. */
export function fitnessAge(vo2max: number, sex: Sex): FitnessAge {
  const t = HUNT_VO2MAX[sex];
  const first = t[0];
  const last = t[t.length - 1];
  if (vo2max >= first.mean) return { age: first.age, bound: "younger" };
  if (vo2max <= last.mean) return { age: last.age, bound: "older" };
  for (let i = 1; i < t.length; i++) {
    const a = t[i - 1];
    const b = t[i];
    if (vo2max <= a.mean && vo2max >= b.mean) return { age: a.age + ((a.mean - vo2max) / (a.mean - b.mean)) * (b.age - a.age) };
  }
  return { age: last.age, bound: "older" };
}

/** The reference group for an age: its mean and SD, and how many SDs this VO₂max is from the mean. */
export function vo2maxForAge(vo2max: number, age: number, sex: Sex): { group: string; mean: number; sd: number; z: number } {
  const t = HUNT_VO2MAX[sex];
  const row = t.find((r) => age < r.age + 5) ?? t[t.length - 1];
  const group = row.age === 75 ? "70 and over" : `${row.age - 5}–${row.age + 4}`;
  return { group, mean: row.mean, sd: row.sd, z: (vo2max - row.mean) / row.sd };
}
