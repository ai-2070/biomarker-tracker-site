/**
 * Copies the app's marker guides and fitness tests into this site, then checks
 * that the formulas copied into src/lib give the same answers as the app's own.
 *
 *   bun run sync                      # product repo cloned next to this one
 *   BT_REPO=/path/to/biomarker-tracker bun run sync
 *
 * Writes src/data/markers.json, src/data/tests.json and src/data/source.json
 * (the product commit they came from). Exits non-zero if any check fails.
 */
import { execSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as site from "../src/lib/ages";
import type { Marker } from "../src/lib/markers";
import * as siteNorms from "../src/lib/norms";

const here = fileURLToPath(new URL("..", import.meta.url));
const repo = resolve(process.env.BT_REPO ?? join(here, "../biomarker-tracker"));
const knowledge = join(repo, "knowledge");
const read = (path: string) => JSON.parse(readFileSync(path, "utf8"));
const out = (name: string, value: unknown) => writeFileSync(join(here, "src/data", name), `${JSON.stringify(value, null, 2)}\n`);

/* ——— What this site may show ——— */

/**
 * Fitness tests with their own page, and the norm tables each may show. A table
 * is listed only when its article's licence allows republishing it with credit
 * (CC BY), as recorded in the product's DATA-LICENSES.md. Push-ups (CSEP),
 * gait speed (NIH Toolbox, all rights reserved), the sitting-rising test (ESC),
 * the Colombian chair-stand and Iranian one-leg norms (non-commercial /
 * no-derivatives) stay in the app only.
 */
const CC_BY_4 = { name: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" };
const TESTS: Record<string, { slug: string; headline: string; norms: Record<string, typeof CC_BY_4>; dropLimitsMentioning?: RegExp }> = {
  grip_strength: { slug: "grip-strength", headline: "Grip strength by age", norms: { "25474696": CC_BY_4 } },
  sit_to_stand_5x: {
    slug: "five-times-sit-to-stand",
    headline: "Five-times sit-to-stand test",
    norms: { "40875134": CC_BY_4, "41674016": CC_BY_4 },
  },
  chair_stand_30s: {
    slug: "30-second-chair-stand",
    headline: "30-second chair stand test",
    norms: { "33023485": CC_BY_4 },
    // About the Colombian table, which this site doesn't show.
    dropLimitsMentioning: /Colombia|under 60/,
  },
};
/** Fitness tests without a page here: their guides point at norm tables the site can't show. */
const APP_ONLY = new Set(["pushups", "gait_speed", "sitting_rising", "one_leg_stand"]);

/* ——— Markers ——— */

const evidence = new Map<string, Record<string, unknown> & { markers?: { biomarkerId: string; helpsWhen?: string }[] }>();
for (const f of readdirSync(join(knowledge, "evidence"))) {
  const e = read(join(knowledge, "evidence", f));
  evidence.set(e.id, e);
}

const defs = readdirSync(join(knowledge, "biomarkers"))
  .filter((f) => f.endsWith(".json"))
  .map((f) => read(join(knowledge, "biomarkers", f)))
  .sort((a, b) => a.name.localeCompare(b.name));

const markers: Marker[] = [];
for (const d of defs) {
  if (d.id in TESTS || APP_ONLY.has(d.id)) continue;
  const aliases = [...new Set<string>(d.aliases)].filter((a) => a.toLowerCase() !== d.name.toLowerCase()).slice(0, 8);
  markers.push({
    id: d.id,
    slug: d.id.replace(/_/g, "-"),
    name: d.name,
    ...(d.abbreviation ? { abbreviation: d.abbreviation } : {}),
    category: d.category,
    aliases,
    canonicalUnit: d.canonicalUnit,
    conversions: d.conversions,
    ...(d.defaultRanges ? { defaultRanges: d.defaultRanges } : {}),
    ...(d.comparisonOnly ? { comparisonOnly: true } : {}),
    ...(d.criticalRange ? { criticalRange: d.criticalRange } : {}),
    ...(d.rangeNote ? { rangeNote: d.rangeNote } : {}),
    ...(d.personalRange ? { personalRange: true } : {}),
    ...(d.judgeAverageOfDays ? { judgeAverageOfDays: d.judgeAverageOfDays } : {}),
    ...(d.judgeSumOfDays ? { judgeSumOfDays: d.judgeSumOfDays } : {}),
    summary: d.summary,
    high: d.high,
    low: d.low,
    sources: d.sources,
    evidence: d.affectedBy.flatMap(({ evidenceId }: { evidenceId: string }) => {
      const e = evidence.get(evidenceId);
      if (!e) throw new Error(`${d.id}: no evidence file for ${evidenceId}`);
      const helpsWhen = e.markers?.find((m) => m.biomarkerId === d.id)?.helpsWhen;
      return [
        {
          id: e.id,
          lever: e.lever,
          outcome: e.outcome,
          direction: e.direction,
          grade: e.grade,
          summary: e.summary,
          ...(helpsWhen ? { helpsWhen } : {}),
          studies: e.studies,
        },
      ];
    }),
  } as Marker);
}

/* ——— Fitness tests ——— */

const tests = Object.entries(TESTS).map(([id, t]) => {
  const f = read(join(knowledge, "fitness", `${id}.json`));
  const d = read(join(knowledge, "biomarkers", `${id}.json`));
  const norms = f.norms
    .filter((n: { source: { pmid?: string } }) => n.source.pmid && n.source.pmid in t.norms)
    .map((n: Record<string, unknown> & { source: { pmid: string } }) => {
      const { verifiedFrom: _verifiedFrom, ...rest } = n;
      return { ...rest, licence: t.norms[n.source.pmid] };
    });
  if (norms.length !== Object.keys(t.norms).length) throw new Error(`${id}: expected ${Object.keys(t.norms).length} norm tables, found ${norms.length}`);
  const rows = norms.flatMap((n: siteNorms.NormSet) => n.rows);
  const open = rows.some((r: siteNorms.NormRow) => r.ageTo === undefined);
  return {
    id,
    slug: t.slug,
    name: f.name,
    headline: t.headline,
    unit: f.unit,
    conversions: d.conversions,
    higherIsBetter: f.higherIsBetter,
    summary: f.summary,
    high: d.high.meaning,
    low: d.low.meaning,
    howTo: f.howTo,
    safety: f.safety,
    limits: t.dropLimitsMentioning ? f.limits.filter((l: string) => !t.dropLimitsMentioning?.test(l)) : f.limits,
    evidence: f.evidence,
    norms,
    ages: {
      from: Math.min(...rows.map((r: siteNorms.NormRow) => r.ageFrom)),
      ...(open ? {} : { to: Math.max(...rows.map((r: siteNorms.NormRow) => r.ageTo ?? r.ageFrom)) }),
    },
    sources: d.sources,
  };
});

const commit = execSync("git rev-parse --short HEAD", { cwd: repo }).toString().trim();
const dirty = execSync("git status --porcelain -- knowledge packages/shared/src/core", { cwd: repo }).toString().trim() !== "";

out("markers.json", markers);
out("tests.json", tests);
out("source.json", { repository: "https://github.com/ai-2070/biomarker-tracker", commit, uncommittedChanges: dirty });
console.log(`Wrote ${markers.length} markers and ${tests.length} fitness tests from ${repo} at ${commit}${dirty ? " (with uncommitted changes)" : ""}.`);

/* ——— The copied formulas must give the app's answers ——— */

const core = join(repo, "packages/shared/src/core");
const app = {
  pheno: await import(join(core, "phenoage.ts")),
  heart: await import(join(core, "heartAge.ts")),
  fitness: await import(join(core, "fitnessAge.ts")),
  tests: await import(join(core, "fitnessTests.ts")),
  trends: await import(join(core, "trends.ts")),
  units: await import(join(core, "units.ts")),
  draws: await import(join(core, "phenoageDraws.ts")),
};

let failures = 0;
let checks = 0;
const same = (what: string, a: unknown, b: unknown) => {
  checks++;
  const ok =
    typeof a === "number" && typeof b === "number" ? Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a)) : JSON.stringify(a) === JSON.stringify(b);
  if (!ok && failures++ < 10) console.error(`MISMATCH ${what}: app ${JSON.stringify(a)}, site ${JSON.stringify(b)}`);
};

// A small seeded generator, so a failure can be reproduced.
let seed = 20261123;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) % 2 ** 32;
  return seed / 2 ** 32;
};
const between = (lo: number, hi: number) => lo + rand() * (hi - lo);
const pick = <T>(xs: readonly T[]) => xs[Math.floor(rand() * xs.length)];

for (let i = 0; i < 5000; i++) {
  const input = {
    albumin: between(25, 55),
    creatinine: between(40, 200),
    glucose: between(3, 15),
    crp_hs: between(0.05, 40),
    lymphocyte_pct: between(5, 60),
    mcv: between(70, 110),
    rdw: between(10, 20),
    alp: between(20, 250),
    wbc: between(2, 15),
    age: between(20, 95),
  };
  same("phenoAge", app.pheno.phenoAge(input), site.phenoAge(input));
  same("mortalityScore", app.pheno.mortalityScore(app.pheno.phenoAgeLogHazard(input)), site.mortalityScore(site.phenoAgeLogHazard(input)));
  const years = between(10, 120);
  same("mortalityFromPhenoAge", app.pheno.mortalityFromPhenoAge(years), site.mortalityFromPhenoAge(years));

  const h = {
    sex: pick(["m", "f"] as const),
    age: between(30, 75),
    systolic: between(90, 200),
    treatedBp: rand() < 0.5,
    smoker: rand() < 0.5,
    diabetes: rand() < 0.5,
    bmi: between(16, 45),
  };
  same("heartAge", app.heart.heartAge(h), site.heartAge(h));
  same("framinghamRisk", app.heart.framinghamRisk(h), site.framinghamRisk(h));

  const vo2 = between(15, 70);
  same("fitnessAge", app.fitness.fitnessAge(vo2, h.sex), site.fitnessAge(vo2, h.sex));
  same("vo2maxForAge", app.fitness.vo2maxForAge(vo2, h.age, h.sex), site.vo2maxForAge(vo2, h.age, h.sex));
}

for (const t of tests) {
  for (const set of t.norms as siteNorms.NormSet[]) {
    for (let i = 0; i < 2000; i++) {
      const sex = pick(["m", "f"] as const);
      const age = Math.floor(between(15, 100));
      const value = Math.round(between(0, 80) * 2) / 2;
      const appRow = app.tests.normRow(set, sex, age);
      const siteRow = siteNorms.normRow(set, sex, age);
      same(`${t.id} normRow`, appRow, siteRow);
      if (appRow && siteRow) same(`${t.id} placeInRow`, app.tests.placeInRow(set, appRow, value), siteNorms.placeInRow(set, siteRow, value));
      same(`${t.id} ageMatch`, app.tests.ageMatch(set, sex, value, t.higherIsBetter), siteNorms.ageMatch(set, sex, value, t.higherIsBetter));
    }
  }
}

const { resolveRange, flagValue, toCanonical } = await import("../src/lib/markers");
const appDefs = new Map(defs.map((d) => [d.id, d]));
for (const m of markers) {
  const def = appDefs.get(m.id);
  for (const unit of Object.keys(m.conversions)) {
    const v = between(0.1, 500);
    same(`${m.id} toCanonical ${unit}`, app.units.toCanonical(def, v, unit), toCanonical(m, v, unit));
  }
  for (let i = 0; i < 200; i++) {
    const sex = pick(["m", "f", undefined] as const);
    const birthMonth = `${1930 + Math.floor(rand() * 75)}-${String(1 + Math.floor(rand() * 12)).padStart(2, "0")}`;
    const date = "2026-11-23";
    const age = app.draws.ageAt(birthMonth, date);
    const profile = { ...(sex ? { sex } : {}), birthMonth };
    const appRange = app.trends.resolveRange(def, { date }, profile);
    const siteRange = resolveRange(m, { sex, age });
    same(`${m.id} range`, appRange && { low: appRange.low, high: appRange.high, comparisonOnly: appRange.comparisonOnly }, siteRange && { low: siteRange.low, high: siteRange.high, comparisonOnly: siteRange.comparisonOnly });
    const lo = siteRange?.low ?? m.criticalRange?.low ?? 1;
    const hi = siteRange?.high ?? m.criticalRange?.high ?? lo * 3;
    const value = pick([lo, hi, between(lo * 0.5, hi * 1.5), between(0, hi * 3)]);
    same(`${m.id} flag`, app.trends.flagValue(value, appRange, def.criticalRange), flagValue(value, siteRange, m.criticalRange));
  }
}

if (failures) {
  console.error(`${failures} of ${checks} checks failed: the site's copies no longer match the app.`);
  process.exit(1);
}
console.log(`All ${checks} checks passed: the site's formulas, norms, ranges and units match the app's.`);
