/**
 * Where a fitness-test result falls among people of the same sex and age, by
 * the app's rules: copied from packages/shared/src/core/fitnessTests.ts in the
 * product repository (`rowSpan`, `normRow`, `placeInRow`, `ageMatch`).
 * `bun run sync` checks the two copies agree.
 *
 * A comparison with other people of the same age, never a target or a
 * diagnosis.
 */
import type { Sex } from "./ages";

export type Percentile = "p5" | "p10" | "p20" | "p25" | "p30" | "p40" | "p50" | "p60" | "p70" | "p75" | "p80" | "p90" | "p95";
export const PERCENTILES: readonly Percentile[] = ["p5", "p10", "p20", "p25", "p30", "p40", "p50", "p60", "p70", "p75", "p80", "p90", "p95"];

export interface NormBand {
  label: string;
  min?: number;
  max?: number;
}

export interface NormRow extends Partial<Record<Percentile, number>> {
  sex: Sex | "any";
  /** A row with `ageFrom` equal to `ageTo` gives values at that exact age. */
  ageFrom: number;
  /** Inclusive; missing means "and over". */
  ageTo?: number;
  bands?: NormBand[];
  mean?: number;
  sd?: number;
  n?: number;
}

export interface Citation {
  pmid?: string;
  doi?: string;
  title: string;
  year?: number;
  studyType?: string;
  n?: number;
}

export interface NormSet {
  label: string;
  source: Citation;
  population: string;
  kind: "bands" | "percentiles" | "mean_sd";
  variant?: string;
  labels?: string[];
  ceiling?: number;
  rows: NormRow[];
  note?: string;
  /** The article's licence, which allows this site to show the table (set by the sync script). */
  licence: { name: string; url: string };
}

export type NormPlace =
  | { kind: "band"; label: string; rank: number; of: number }
  | { kind: "between-bands"; lower: string; upper: string }
  | { kind: "percentile"; above?: number; below?: number; median?: number; capped?: boolean }
  | { kind: "mean_sd"; mean: number; sd: number; z: number };

export type AgeMatch =
  | { kind: "age"; age: number }
  | { kind: "best"; age: number }
  | { kind: "youngest"; ageFrom: number; ageTo?: number }
  | { kind: "oldest"; age: number };

/** The ages a row stands for, as [from, to). */
export function rowSpan(rows: readonly NormRow[], r: NormRow): [number, number] {
  if (r.ageTo === undefined) return [r.ageFrom, r.ageFrom + 10];
  if (r.ageTo !== r.ageFrom) return [r.ageFrom, r.ageTo + 1];
  const points = [...new Set(rows.filter((x) => x.sex === r.sex && x.ageTo === x.ageFrom).map((x) => x.ageFrom))].sort((a, b) => a - b);
  const i = points.indexOf(r.ageFrom);
  const before = i > 0 ? (r.ageFrom - points[i - 1]) / 2 : undefined;
  const after = i < points.length - 1 ? (points[i + 1] - r.ageFrom) / 2 : undefined;
  const half = before ?? after ?? 0.5;
  return [r.ageFrom - (before ?? after ?? half), r.ageFrom + (after ?? before ?? half)];
}

/** The table row for a sex and age, or undefined when the table doesn't cover them. */
export function normRow(set: NormSet, sex: Sex | undefined, age: number): NormRow | undefined {
  const fits = (r: NormRow) => {
    const [from, to] = rowSpan(set.rows, r);
    return r.ageTo === undefined ? age >= r.ageFrom : age >= from && age < to;
  };
  return set.rows.find((r) => r.sex === sex && fits(r)) ?? set.rows.find((r) => r.sex === "any" && fits(r));
}

/** Where a value falls in one row. */
export function placeInRow(set: NormSet, row: NormRow, result: number): NormPlace | undefined {
  const value = set.ceiling !== undefined ? Math.min(result, set.ceiling) : result;
  if (set.kind === "bands" && row.bands?.length) {
    const bands = row.bands;
    const i = bands.findIndex((b) => (b.min === undefined || value >= b.min) && (b.max === undefined || value <= b.max));
    const labels = set.labels ?? bands.map((b) => b.label);
    const rank = (label: string) => Math.max(0, labels.indexOf(label));
    if (i >= 0) return { kind: "band", label: bands[i].label, rank: rank(bands[i].label), of: labels.length };
    const below = bands.filter((b) => b.max !== undefined && b.max < value).sort((a, b) => (b.max ?? 0) - (a.max ?? 0))[0];
    const above = bands.filter((b) => b.min !== undefined && b.min > value).sort((a, b) => (a.min ?? 0) - (b.min ?? 0))[0];
    if (below && above) return { kind: "between-bands", lower: below.label, upper: above.label };
    if (below) return { kind: "band", label: below.label, rank: rank(below.label), of: labels.length };
    if (above) return { kind: "band", label: above.label, rank: rank(above.label), of: labels.length };
    return undefined;
  }
  if (set.kind === "percentiles") {
    const ps = PERCENTILES.filter((p) => row[p] !== undefined).map((p) => ({ n: Number(p.slice(1)), v: row[p] as number }));
    if (ps.length === 0) return undefined;
    if (set.ceiling !== undefined && value === set.ceiling && ps.some((p) => p.v === set.ceiling)) {
      return { kind: "percentile", capped: true, ...(row.p50 !== undefined ? { median: row.p50 } : {}) };
    }
    let above: number | undefined;
    let below: number | undefined;
    for (const p of ps) {
      if (value >= p.v) above = p.n;
      else if (below === undefined) below = p.n;
    }
    return {
      kind: "percentile",
      ...(above !== undefined ? { above } : {}),
      ...(below !== undefined ? { below } : {}),
      ...(row.p50 !== undefined ? { median: row.p50 } : {}),
    };
  }
  if (set.kind === "mean_sd" && row.mean !== undefined && row.sd !== undefined && row.sd > 0) {
    return { kind: "mean_sd", mean: row.mean, sd: row.sd, z: (value - row.mean) / row.sd };
  }
  return undefined;
}

/** The age whose typical result (median, or mean) matches yours, in one table. Nothing past the table is guessed. */
export function ageMatch(set: NormSet, sex: Sex, value: number, higherIsBetter: boolean): AgeMatch | undefined {
  if (set.kind === "bands") return undefined;
  const result = set.ceiling !== undefined ? Math.min(value, set.ceiling) : value;
  const rows = set.rows
    .filter((r) => r.sex === sex || r.sex === "any")
    .map((r) => ({ r, typical: r.p50 ?? r.mean }))
    .filter((x): x is { r: NormRow; typical: number } => x.typical !== undefined)
    .sort((a, b) => a.r.ageFrom - b.r.ageFrom);
  if (rows.length < 2) return undefined;
  const mid = (r: NormRow) => (r.ageTo === undefined ? r.ageFrom : r.ageTo === r.ageFrom ? r.ageFrom : (r.ageFrom + r.ageTo + 1) / 2);
  const better = (a: number, b: number) => (higherIsBetter ? a >= b : a <= b);
  let best = 0;
  rows.forEach((x, i) => {
    if (higherIsBetter ? x.typical > rows[best].typical : x.typical < rows[best].typical) best = i;
  });
  if (better(result, rows[best].typical)) {
    const r = rows[best].r;
    return best === 0
      ? { kind: "youngest", ageFrom: r.ageFrom, ...(r.ageTo !== undefined && r.ageTo !== r.ageFrom ? { ageTo: r.ageTo } : {}) }
      : { kind: "best", age: Math.round(mid(r)) };
  }
  for (let i = best; i < rows.length - 1; i++) {
    const a = rows[i];
    const b = rows[i + 1];
    if (!better(result, b.typical)) continue;
    if (b.r.ageTo === undefined) return result === b.typical ? { kind: "oldest", age: b.r.ageFrom } : undefined;
    const span = a.typical - b.typical;
    const f = span === 0 ? 0 : (a.typical - result) / span;
    return { kind: "age", age: Math.round(mid(a.r) + f * (mid(b.r) - mid(a.r))) };
  }
  const last = rows[rows.length - 1].r;
  return { kind: "oldest", age: last.ageTo === undefined || last.ageTo === last.ageFrom ? last.ageFrom : last.ageTo };
}
