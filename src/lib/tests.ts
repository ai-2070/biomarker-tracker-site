/**
 * The fitness tests this site can compare a result for. `src/data/tests.json`
 * is written by `bun run sync` from the product's `knowledge/fitness/` and the
 * matching marker guides, keeping only the norm tables whose licence lets
 * this site show them (see scripts/sync-knowledge.ts).
 */
import data from "@/data/tests.json";
import type { Citation, NormSet } from "./norms";

export interface FitnessEvidence {
  claim: string;
  grade: string;
  whyThisGrade: string[];
  studies: Citation[];
}

export interface FitnessTest {
  id: string;
  slug: string;
  name: string;
  /** The page's search phrase, used in its title and heading. */
  headline: string;
  unit: string;
  /** Other units a result can be typed in, with the factor to `unit`. */
  conversions: Record<string, number>;
  higherIsBetter: boolean;
  summary: string;
  high: string;
  low: string;
  howTo: string[];
  safety: string[];
  limits: string[];
  evidence: FitnessEvidence[];
  norms: NormSet[];
  /** Single-number thresholds from a study ("under 10 s at 51–75"), checked next to the tables. */
  cutoffs?: { label: string; ageFrom: number; ageTo?: number; below: number; source: Citation; passed: string; failed: string }[];
  /** A study's outcome groups ("41 or more"), with what it found; `bands` are [min, max], the last open-ended. */
  groups?: { title: string; bands: [number, number?][]; text: string; protocol: string; source: Citation };
  /** The ages the shown tables cover, for the page's copy. */
  ages: { from: number; to?: number };
  sources: Citation[];
}

export const TESTS = data as unknown as FitnessTest[];
export const testBySlug = (slug: string) => TESTS.find((t) => t.slug === slug);
export const testHref = (t: Pick<FitnessTest, "slug">) => `/tests/${t.slug}`;
/** Whether every table shown mixes men and women, so the copy says "people your age". */
export const sexesCombined = (t: Pick<FitnessTest, "norms">) => t.norms.every((n) => n.rows.every((r) => r.sex === "any"));
