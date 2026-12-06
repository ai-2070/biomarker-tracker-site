/**
 * Marker types, units, ranges and flags, as the app works them out: range
 * picking and flags follow the app's `trends.ts` (`resolveRange`, `flagValue`),
 * conversion its `units.ts`, and `bun run sync` checks they agree. No data
 * here, so the calculators can use it without shipping every guide to the
 * browser: the guides are in `marker-data.ts`.
 */
import type { Sex } from "./ages";
import type { Citation } from "./norms";

export type Conversion = number | { factor: number; offset: number };

export interface RangeDef {
  low?: number;
  high?: number;
  sex?: Sex;
  ageFrom?: number;
  /** Exclusive. */
  ageTo?: number;
  fasted?: boolean;
}

export interface Evidence {
  id: string;
  lever: string;
  outcome: string;
  direction: "increase" | "decrease" | "no-effect" | string;
  grade: "high" | "moderate" | "low" | string;
  summary: string;
  helpsWhen?: "high" | "low";
  studies: Citation[];
}

export interface Marker {
  id: string;
  slug: string;
  name: string;
  abbreviation?: string;
  category: string;
  aliases: string[];
  canonicalUnit: string;
  conversions: Record<string, Conversion>;
  defaultRanges?: RangeDef[];
  comparisonOnly?: boolean;
  criticalRange?: { low?: number; high?: number; lowInclusive?: boolean; highInclusive?: boolean };
  rangeNote?: string;
  personalRange?: boolean;
  judgeAverageOfDays?: number;
  judgeSumOfDays?: number;
  summary: string;
  high: { meaning: string; commonCauses: string[] };
  low: { meaning: string; commonCauses: string[] };
  sources: Citation[];
  evidence: Evidence[];
}

/** The URL of a marker's page. */
export const markerHref = (m: Pick<Marker, "slug">) => `/markers/${m.slug}`;

/** Categories in the order the index shows them: blood first, then the rest. */
export const CATEGORY_ORDER = [
  "Blood count",
  "Metabolic",
  "Lipids",
  "Liver",
  "Kidney",
  "Electrolytes",
  "Iron & vitamins",
  "Inflammation",
  "Thyroid",
  "Hormones",
  "Urine",
  "Aging",
  "Body",
];

/** "HbA1c (glycated haemoglobin)" style: the short name people search for, then the full one. */
export const displayName = (m: Marker) => (m.abbreviation && !m.name.includes(m.abbreviation) ? `${m.name} (${m.abbreviation})` : m.name);

/** A blood or urine test, as opposed to a body measurement such as blood pressure or sleep. */
export const isLabTest = (m: Marker) => m.category !== "Body";

/* ——— Units ——— */

function parts(c: Conversion) {
  return typeof c === "number" ? { factor: c, offset: 0 } : c;
}

export function toCanonical(m: Marker, value: number, unit: string): number {
  const { factor, offset } = parts(m.conversions[unit] ?? 1);
  return value * factor + offset;
}

export function fromCanonical(m: Marker, value: number, unit: string): number {
  const { factor, offset } = parts(m.conversions[unit] ?? 1);
  return (value - offset) / factor;
}

/** Units in the order to offer them: the app's own unit first. */
export function units(m: Marker): string[] {
  return [m.canonicalUnit, ...Object.keys(m.conversions).filter((u) => u !== m.canonicalUnit)];
}

/**
 * Units worth printing next to a range: the app's unit and the one other most
 * labs use (mg/dL next to mmol/L, ng/dL next to nmol/L), not every spelling.
 */
export function rangeUnits(m: Marker): string[] {
  const out = [m.canonicalUnit];
  const preferred = ["mg/dL", "ng/dL", "ng/mL", "g/dL", "µg/dL", "pg/mL", "mIU/L", "mg/L", "µmol/L", "pmol/L"];
  const other = preferred.find((u) => u in m.conversions && u !== m.canonicalUnit && Math.abs(parts(m.conversions[u]).factor - 1) > 1e-9);
  if (other) out.push(other);
  return out;
}

/** A number as a lab would print it: about three significant figures, no trailing zeros. */
export function fmt(n: number, digits = 3): string {
  if (!Number.isFinite(n)) return "–";
  if (n === 0) return "0";
  const abs = Math.abs(n);
  const decimals = abs >= 100 ? 0 : Math.max(0, Math.min(4, digits - 1 - Math.floor(Math.log10(abs))));
  return Number(n.toFixed(decimals)).toLocaleString("en-US", { maximumFractionDigits: decimals });
}

/* ——— Ranges and flags ——— */

export interface ResolvedRange {
  low?: number;
  high?: number;
  comparisonOnly?: boolean;
}

/** The app's default range for a person, as `resolveRange` picks it when there is no lab range. */
export function resolveRange(m: Marker, person: { sex?: Sex; age?: number; fasted?: boolean }): ResolvedRange | undefined {
  const all = m.defaultRanges ?? [];
  const forState = typeof person.fasted === "boolean" ? all.filter((r) => r.fasted === person.fasted) : [];
  const forAnyState = forState.length ? forState : all.filter((r) => r.fasted === undefined);
  const aged = forAnyState.some((r) => r.ageFrom !== undefined || r.ageTo !== undefined);
  const age = aged ? person.age : undefined;
  const ranges = age === undefined ? forAnyState : forAnyState.filter((r) => (r.ageFrom ?? 0) <= age && age < (r.ageTo ?? Number.POSITIVE_INFINITY));
  if (ranges.length === 0) return undefined;
  const bySex = person.sex ? ranges.filter((r) => r.sex === person.sex) : [];
  const general = ranges.filter((r) => r.sex === undefined);
  // As the app: never another sex's range (a woman's testosterone against men's). Without a known sex, ranges for
  // both sexes are combined; a range written for one sex only isn't used.
  const sexes = new Set(ranges.map((r) => r.sex).filter((s) => s !== undefined));
  const pick = bySex.length ? bySex : general.length ? general : !person.sex && sexes.size > 1 ? ranges : [];
  if (pick.length === 0) return undefined;
  const comparison = m.comparisonOnly ? { comparisonOnly: true } : undefined;
  if (pick.length === 1) return { low: pick[0].low, high: pick[0].high, ...comparison };
  const lows = pick.map((r) => r.low).filter((v): v is number => v !== undefined);
  const highs = pick.map((r) => r.high).filter((v): v is number => v !== undefined);
  return {
    low: lows.length ? Math.min(...lows) : undefined,
    high: highs.length ? Math.max(...highs) : undefined,
    ...comparison,
  };
}

export type Flag = "normal" | "low" | "high" | "critical-low" | "critical-high" | "unknown";

/** The app's `flagValue` for an exact result (no "<" or ">"). */
export function flagValue(value: number, range: ResolvedRange | undefined, critical?: Marker["criticalRange"]): Flag {
  if (!Number.isFinite(value)) return "unknown";
  const r = range?.comparisonOnly ? undefined : range;
  if (critical?.low !== undefined && (value < critical.low || (critical.lowInclusive && value === critical.low))) return "critical-low";
  if (critical?.high !== undefined && (value > critical.high || (critical.highInclusive && value === critical.high))) return "critical-high";
  if (!r || (r.low === undefined && r.high === undefined)) return "unknown";
  if (r.low !== undefined && value < r.low) return "low";
  if (r.high !== undefined && value > r.high) return "high";
  return "normal";
}

/** "3.9–5.5", "below 3", "above 60". */
export function rangeText(r: { low?: number; high?: number }, convert: (v: number) => number = (v) => v): string {
  if (r.low !== undefined && r.high !== undefined) return `${fmt(convert(r.low))}–${fmt(convert(r.high))}`;
  if (r.high !== undefined) return `up to ${fmt(convert(r.high))}`;
  if (r.low !== undefined) return `${fmt(convert(r.low))} or more`;
  return "";
}

/** Who a range row is for: "Men 20–39", "Women", "Everyone". */
export function rangeWho(r: RangeDef): string {
  const sex = r.sex === "m" ? "Men" : r.sex === "f" ? "Women" : "Adults";
  const age =
    r.ageFrom !== undefined && r.ageTo !== undefined
      ? ` ${r.ageFrom}–${r.ageTo - 1}`
      : r.ageFrom !== undefined
        ? ` ${r.ageFrom} and over`
        : r.ageTo !== undefined
          ? ` under ${r.ageTo}`
          : "";
  const state = r.fasted === true ? ", fasting" : r.fasted === false ? ", not fasting" : "";
  return `${sex}${age}${state}`;
}

/** A citation's link: PubMed when there is a PMID, else the DOI. */
export function citationHref(c: Citation): string | undefined {
  if (c.pmid) return `https://pubmed.ncbi.nlm.nih.gov/${c.pmid}/`;
  if (c.doi) return `https://doi.org/${c.doi}`;
  return undefined;
}
