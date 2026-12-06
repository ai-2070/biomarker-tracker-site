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
 *
 * A test whose app text leans on a table the site can't show gets its own
 * how-to and limits here, and drops that table's paper from its sources.
 * `cutoffs` keeps the app's single-number thresholds (a fact with its
 * citation, not a table).
 */
const CC_BY_4 = { name: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" };
/*
 * Push-ups: the app's table (CSEP) can't be shown here, so the page compares
 * with the only openly licensed table found, the Colorado State Patrol's male
 * troopers (Dawes et al. 2017, CC BY 4.0; Table 5, read from
 * https://www.ebi.ac.uk/europepmc/webservices/rest/PMC5455072/fullTextXML),
 * and with the groups of the firefighter study the app already cites (Yang et
 * al. 2019, CC BY; groups and protocol from PMC6484614).
 */
const PATROL_2017 = {
  label: "US highway patrol officers (men)",
  source: {
    pmid: "28588897",
    doi: "10.1186/s40557-017-0173-0",
    title: "A physical fitness profile of state highway patrol officers by gender and age",
    year: 2017,
    studyType: "observational",
    n: 578,
  },
  population:
    "578 male Colorado State Patrol troopers tested in 2014–2015 (82 aged 20–29, 198 aged 30–39, 246 aged 40–49, 52 aged 50–59). A fit working group, not the general public, so most people will place lower here than among people their age.",
  kind: "percentiles",
  rows: [
      { sex: "m", ageFrom: 20, ageTo: 29, p5: 23.6, p10: 28.9, p20: 35.4, p25: 37.9, p30: 40.1, p40: 44.0, p50: 47.7, p60: 51.4, p70: 55.3, p75: 57.5, p80: 60.0, p90: 66.5, p95: 71.8 },
      { sex: "m", ageFrom: 30, ageTo: 39, p5: 16.0, p10: 21.4, p20: 27.9, p25: 30.5, p30: 32.7, p40: 36.8, p50: 40.5, p60: 44.3, p70: 48.3, p75: 50.5, p80: 53.1, p90: 59.7, p95: 65.0 },
      { sex: "m", ageFrom: 40, ageTo: 49, p5: 11.4, p10: 17.0, p20: 23.8, p25: 26.4, p30: 28.7, p40: 32.9, p50: 36.7, p60: 40.5, p70: 44.7, p75: 47.0, p80: 49.6, p90: 56.4, p95: 62.0 },
      { sex: "m", ageFrom: 50, ageTo: 59, p5: 7.9, p10: 13.1, p20: 19.4, p25: 21.9, p30: 24.1, p40: 27.9, p50: 31.5, p60: 35.1, p70: 39.0, p75: 41.2, p80: 43.6, p90: 50.0, p95: 55.1 },
  ],
  note: "Table 5 of the paper, rounded to one decimal. The authors worked the percentiles out from each age group's average and spread, so they assume a bell-shaped spread rather than counting results. Push-ups as in the officers' test: as many as possible in one minute, chest down to a partner's fist. Women aren't in the table: only 29 female officers had a result.",
  licence: CC_BY_4,
};

type TestConfig = {
  slug: string;
  headline: string;
  norms: Record<string, typeof CC_BY_4>;
  dropLimitsMentioning?: RegExp;
  rewriteLimit?: (limit: string) => string;
  howTo?: string[];
  dropSources?: string[];
  /** Tables the app doesn't use, checked and added here, each with its own licence. */
  extraNorms?: Record<string, unknown>[];
  /** Outcome groups from a study ("41 or more push-ups"), checked next to the tables. */
  groups?: Record<string, unknown>;
  summary?: string;
  /** Keep the app's single-number thresholds, with what to say when a result is above or below one. */
  cutoffs?: { passed: string; failed: string };
};
const TESTS: Record<string, TestConfig> = {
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
  pushups: {
    slug: "push-up-test",
    headline: "Push-up test by age",
    norms: {},
    extraNorms: [PATROL_2017],
    summary:
      "How many push-ups you can do in one minute with good form. It measures the endurance of the chest, shoulder and upper-arm muscles, and depends on body weight, technique and motivation.",
    howTo: [
      "Warm up for a few minutes first.",
      "Do standard push-ups from the toes: the officers' table is for toe push-ups, and knee push-ups can't be compared with it.",
      "Hands slightly wider than shoulder-width apart, fingers pointing forward, body straight and stiff from head to heels, hips neither sagging nor raised.",
      "Ask someone to put a fist on the floor under your chest. Lower yourself until your chest touches it, then push back up until the elbows are straight. That is one push-up.",
      "Do as many as you can in one minute. You may rest only at the top, arms straight and body still straight.",
      "Stop at one minute, or when you can't do another with good form, and write down the number.",
      "For later comparisons, test at a similar time of day, rested, and not right after other upper-body exercise.",
    ],
    rewriteLimit: (l) =>
      l.startsWith("The CSEP norm categories")
        ? "The officers' table is from fit working men in one US state (Colorado State Patrol, 2014–2015), not the general public, and its percentiles were worked out from each age group's average and spread. There is no openly published table for women here yet."
        : l,
    groups: {
      title: "The firefighter study's groups",
      bands: [[0, 10], [11, 20], [21, 30], [31, 40], [41]],
      text: "In male firefighters in Indiana (USA), average age 40, those who did more push-ups had fewer heart and blood vessel events over the next 10 years; 41 or more had far fewer than 10 or fewer. The groups also differed in age, weight, blood pressure and smoking, so the evidence is very low.",
      protocol: "That study counted push-ups in time with a metronome at 80 beats a minute, up to 80, so a one-minute count isn't exactly the same measure.",
      source: {
        pmid: "30768197",
        doi: "10.1001/jamanetworkopen.2018.8341",
        title: "Association Between Push-up Exercise Capacity and Future Cardiovascular Events Among Active Adult Men",
        year: 2019,
        studyType: "observational",
        n: 1104,
      },
    },
  },
  one_leg_stand: {
    slug: "one-leg-stand-test",
    headline: "One-leg stand test",
    // The British 1946 cohort (CC BY); the Iranian table is CC BY-NC-ND.
    norms: { "36699981": CC_BY_4 },
    dropSources: ["36045774"],
    cutoffs: {
      passed:
        "In one Brazilian study of people 51 to 75, those who couldn't stand on one leg for 10 seconds died at a higher rate over the next 7 years or so than those who could.",
      failed:
        "In one Brazilian study of people 51 to 75, those who couldn't stand on one leg for 10 seconds died at a higher rate over the next 7 years or so. Poor balance has many causes; mention it to your doctor, especially if you have fallen or feel unsteady.",
    },
    // The app's steps are written for both tables; these follow the British one.
    howTo: [
      "Stand barefoot on a firm, flat floor, right next to a wall or kitchen counter you could grab, with someone nearby.",
      "Cross your arms over your chest, as in the British study, and use the same position every time.",
      "Keep your eyes open and look at a fixed point ahead. Lift one foot clear of the floor, bending that knee behind you. Start the clock when the foot leaves the floor.",
      "Stop the clock when the lifted foot touches the floor or the standing leg, the standing foot moves, your arms uncross, you touch the wall, or you reach 30 seconds.",
      "If you try more than once, keep the best time, and test the same way next time. Enter your eyes-open time; the British table stops at 30 seconds, so a longer time counts as 30.",
    ],
    dropLimitsMentioning: /left-leg/,
    rewriteLimit: (l) =>
      l.startsWith("Open norms are thin")
        ? "Open norms are thin: the British birth cohort here covers only ages 53 and 60–64, men and women together. Larger norms exist (Springer 2007, ages 18–99; Canadian CLSA 2023, 45–85) but were not open to read, so their numbers aren't here."
        : l,
  },
};
/** Fitness tests without a page here: their guides point at norm tables the site can't show. */
const APP_ONLY = new Set(["gait_speed", "sitting_rising"]);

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
    // Ranges for the app's own calculated values (calculatedOnly) never apply to a lab's result, and the site shows only those.
    ...(d.defaultRanges?.some((r: { calculatedOnly?: boolean }) => !r.calculatedOnly)
      ? { defaultRanges: d.defaultRanges.filter((r: { calculatedOnly?: boolean }) => !r.calculatedOnly) }
      : {}),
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
  norms.push(...(t.extraNorms ?? []));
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
    summary: t.summary ?? f.summary,
    high: d.high.meaning,
    low: d.low.meaning,
    howTo: t.howTo ?? f.howTo,
    safety: f.safety,
    limits: f.limits
      .filter((l: string) => !t.dropLimitsMentioning?.test(l))
      .map((l: string) => (t.rewriteLimit ? t.rewriteLimit(l) : l)),
    ...(t.groups ? { groups: t.groups } : {}),
    ...(t.cutoffs && f.cutoffs?.length ? { cutoffs: f.cutoffs.map((c: object) => ({ ...c, ...t.cutoffs })) } : {}),
    evidence: f.evidence,
    norms,
    ages: {
      from: Math.min(...rows.map((r: siteNorms.NormRow) => r.ageFrom)),
      ...(open ? {} : { to: Math.max(...rows.map((r: siteNorms.NormRow) => r.ageTo ?? r.ageFrom)) }),
    },
    sources: d.sources.filter((c: { pmid?: string }) => !c.pmid || !t.dropSources?.includes(c.pmid)),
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
