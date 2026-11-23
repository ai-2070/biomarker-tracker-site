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
  /** The ages the shown tables cover, for the page's copy. */
  ages: { from: number; to?: number };
  sources: Citation[];
}

export const TESTS = data as unknown as FitnessTest[];
export const testBySlug = (slug: string) => TESTS.find((t) => t.slug === slug);
export const testHref = (t: Pick<FitnessTest, "slug">) => `/tests/${t.slug}`;
