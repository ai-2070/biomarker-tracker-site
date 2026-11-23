import { testHref, TESTS } from "./tests";

/** Every calculator on the site, for the hub, the landing page, related links and the sitemap. */
export const TOOLS: { href: string; title: string; what: string; meta: string }[] = [
  {
    href: "/phenoage-calculator",
    title: "PhenoAge calculator",
    what: "Biological age from nine routine blood tests and your age (Levine et al., 2018).",
    meta: "Blood test",
  },
  {
    href: "/heart-age-calculator",
    title: "Heart age calculator",
    what: "Heart age and 10-year cardiovascular risk from blood pressure, BMI, smoking and diabetes (Framingham).",
    meta: "Blood pressure",
  },
  {
    href: "/fitness-age-calculator",
    title: "Fitness age calculator",
    what: "The age whose average VO₂max matches yours, from 3,816 healthy adults tested on treadmills (HUNT 3).",
    meta: "VO₂max",
  },
  ...TESTS.map((t) => ({
    href: testHref(t),
    title: t.headline,
    what: `Your result against people of your sex and age: ${t.norms.map((n) => n.label).join(", ")}.`,
    meta: "Fitness test",
  })),
];
