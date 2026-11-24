import { sexesCombined, testHref, TESTS } from "./tests";

/** Every calculator on the site, for the hub, the landing page, related links and the sitemap. */
export type ToolGroup = "age" | "fitness";

/** The groups on the hub and the landing page, in order. Blood test guides follow them as their own group. */
export const TOOL_GROUPS: { id: ToolGroup; title: string; what: string }[] = [
  { id: "age", title: "Age calculators", what: "Biological age, heart age and fitness age, from published formulas." },
  { id: "fitness", title: "Fitness tests", what: "Your result against people your age, from openly published norms." },
];

export const TOOLS: { href: string; title: string; what: string; meta: string; group: ToolGroup }[] = [
  {
    href: "/phenoage-calculator",
    title: "PhenoAge calculator",
    what: "Biological age from nine routine blood tests and your age (Levine et al., 2018).",
    meta: "Blood test",
    group: "age",
  },
  {
    href: "/heart-age-calculator",
    title: "Heart age calculator",
    what: "Heart age and 10-year cardiovascular risk from blood pressure, BMI, smoking and diabetes (Framingham).",
    meta: "Blood pressure",
    group: "age",
  },
  {
    href: "/fitness-age-calculator",
    title: "Fitness age calculator",
    what: "The age whose average VO₂max matches yours, from 3,816 healthy adults tested on treadmills (HUNT 3).",
    meta: "VO₂max",
    group: "age",
  },
  ...TESTS.map((t) => ({
    href: testHref(t),
    title: t.headline,
    what: `Your result against ${sexesCombined(t) ? "people your age" : "people of your sex and age"}: ${t.norms.map((n) => n.label).join(", ")}.`,
    meta: "Fitness test",
    group: "fitness" as const,
  })),
];
