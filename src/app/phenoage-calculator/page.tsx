import { PhenoAgeCalculator } from "@/components/calc/phenoage-calculator";
import { AppBand, Block, Bullets, calculatorLd, FaqList, faqLd, Intro, MoreTools, NotAdvice, Prose, type QA, Sources, SubPage } from "@/components/subpage";
import { WRAP } from "@/components/sections";
import { LINK } from "@/components/ui";
import { PHENOAGE_MARKERS } from "@/lib/ages";
import { markerById } from "@/lib/marker-data";
import { displayName, type Marker, markerHref } from "@/lib/markers";
import { pageMeta } from "@/lib/meta";
import { TOOLS } from "@/lib/tools";
import { inRepo, SITE } from "@/site";

const PATH = "/phenoage-calculator";
const TITLE = "PhenoAge calculator: biological age from a blood test";
const DESCRIPTION =
  "Free PhenoAge calculator (Levine 2018). Enter nine routine blood test results in any unit and see your biological age and mortality score. Runs in your browser.";

export const metadata = pageMeta({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  keywords: ["PhenoAge calculator", "biological age calculator", "phenotypic age", "Levine PhenoAge", "blood test biological age"],
});

const MARKERS = PHENOAGE_MARKERS.map((id) => markerById(id) as Marker);

/** Why each marker is in the model, in a line. Plain facts about what each test measures. */
const WHY: Record<string, string> = {
  albumin: "the main blood protein, made by the liver; lower with inflammation and poor nutrition",
  creatinine: "a waste product the kidneys clear; higher when kidneys filter less",
  glucose: "blood sugar; higher with insulin resistance and diabetes",
  crp_hs: "a marker of inflammation, taken as its logarithm",
  lymphocyte_pct: "the share of white cells that are lymphocytes; often lower with age",
  mcv: "the average size of red blood cells",
  rdw: "how much red blood cells vary in size",
  alp: "an enzyme from liver and bone",
  wbc: "the white blood cell count; higher with inflammation",
};

const WEIGHTS: [string, string, string][] = [
  ["Albumin", "g/L", "−0.0336"],
  ["Creatinine", "µmol/L", "+0.0095"],
  ["Glucose", "mmol/L", "+0.1953"],
  ["CRP", "ln(mg/dL)", "+0.0954"],
  ["Lymphocytes", "%", "−0.0120"],
  ["MCV", "fL", "+0.0268"],
  ["RDW", "%", "+0.3306"],
  ["Alkaline phosphatase", "U/L", "+0.00188"],
  ["White blood cells", "10⁹/L", "+0.0554"],
  ["Age", "years", "+0.0804"],
];

const FAQ: QA[] = [
  {
    q: "What is a good PhenoAge?",
    a: "One below your calendar age: the model then sees the risk profile of someone younger. The difference between the two (PhenoAge minus your age) is what most people track. A single result moves with infections, a hard workout or a lab's method, so look at the trend over several tests.",
  },
  {
    q: "Can I lower my PhenoAge?",
    a: "The markers can change: glucose, CRP and white cells respond to weight, exercise, smoking and illness. Whether lowering PhenoAge itself adds healthy years hasn't been shown in trials. Treat it as a summary of nine results, not a goal of its own.",
  },
  {
    q: "Is this the same as an epigenetic (DNA methylation) clock?",
    a: "No. This is the blood-test PhenoAge from Levine et al. (2018). The same paper then trained a DNA methylation clock, DNAm PhenoAge, to predict it; that needs a methylation test, not routine blood work.",
  },
  {
    q: "My CRP result is “< 0.3”. What do I enter?",
    a: "Enter the limit, 0.3. PhenoAge takes the logarithm of CRP, so it can't be zero. Use a high-sensitivity CRP (hs-CRP) if you can: standard CRP tests often can't measure the low values most healthy people have.",
  },
  {
    q: "Which units can I use?",
    a: "Whichever your lab report uses: g/L or g/dL for albumin, µmol/L or mg/dL for creatinine, mmol/L or mg/dL for glucose, mg/L or mg/dL for CRP. The calculator converts them to the units of the model.",
  },
  {
    q: "Is my data sent anywhere?",
    a: "No. The calculator runs in your browser, and this site has no analytics or cookies. Nothing you type is sent or saved.",
  },
];

export default function Page() {
  const others = TOOLS.filter((t) => t.href !== PATH).slice(0, 3);
  return (
    <SubPage
      crumbs={[
        ["Calculators", "/calculators"],
        ["PhenoAge calculator", PATH],
      ]}
      ld={[calculatorLd(PATH, "PhenoAge calculator", DESCRIPTION, "https://pubmed.ncbi.nlm.nih.gov/29676998/"), faqLd(PATH, FAQ)]}
    >
      <Intro title="PhenoAge calculator">
        <p>
          PhenoAge is a biological age worked out from nine routine blood tests and your age. It was published by Morgan Levine and colleagues in 2018, from
          the blood results and later deaths of thousands of adults in a US health survey. Type in your results, in the units on your lab report, to see
          yours.
        </p>
      </Intro>

      <div className={WRAP}>
        <PhenoAgeCalculator markers={MARKERS} />
        <div className="mt-6 max-w-3xl">
          <NotAdvice />
        </div>
      </div>

      <div className="mt-14">
        <Block id="markers" title="The nine blood tests">
          <Prose>
            <p>
              All nine come from routine tests: a full blood count, a comprehensive metabolic panel and a CRP test. They should be from the same blood
              draw, ideally fasting, since glucose is part of it.
            </p>
          </Prose>
          <ul className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {MARKERS.map((m) => (
              <li key={m.id} className="leading-relaxed">
                <a href={markerHref(m)} className={`${LINK} font-medium`}>
                  {displayName(m)}
                </a>
                <span className="block text-ink-2">{WHY[m.id]}</span>
              </li>
            ))}
          </ul>
        </Block>

        <Block id="how" title="How it's worked out">
          <Prose>
            <p>
              Each result is multiplied by a weight from the paper and the products are added up, with your age. That sum feeds a mortality model, which gives
              the chance of dying within 10 years for people with those results. PhenoAge is the age at which an average person in the survey had that same
              risk.
            </p>
          </Prose>
          <div className="mt-6 max-w-xl overflow-hidden rounded-xl border border-line bg-surface">
            <table className="w-full text-left text-[15px]">
              <caption className="sr-only">PhenoAge weights from Levine et al. 2018</caption>
              <thead className="bg-sunken text-ink-2">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Input</th>
                  <th className="px-4 py-2.5 font-medium">Unit</th>
                  <th className="px-4 py-2.5 text-right font-medium">Weight</th>
                </tr>
              </thead>
              <tbody>
                {WEIGHTS.map(([name, unit, w]) => (
                  <tr key={name} className="border-t border-line">
                    <td className="px-4 py-2">{name}</td>
                    <td className="px-4 py-2 text-ink-2">{unit}</td>
                    <td className="px-4 py-2 text-right font-mono tabular-nums">{w}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Prose>
            <p className="mt-6">
              The sum (with an intercept of −19.907) is a log hazard <em>xb</em>. The 10-year mortality score is 1 − exp(−e<sup>xb</sup> (e<sup>120γ</sup> − 1) / γ),
              with γ = 0.0076927, and PhenoAge = 141.50225 + ln(−0.00553 × ln(1 − mortality score)) / 0.090165. The calculator works this out without rounding
              the mortality score, so very high values stay exact.
            </p>
            <p>
              It's the same code as the app's, which was checked against the paper's table and the BioAge R package:{" "}
              <a href={inRepo("packages/shared/src/core/phenoage.ts")} className={`${LINK} font-mono text-[15px]`}>
                phenoage.ts
              </a>
              .
            </p>
          </Prose>
        </Block>

        <Block id="limits" title="What it can and can't tell you">
          <Bullets
            items={[
              "It is a population estimate. It ranks risk well across thousands of people, and says much less about one person.",
              "A cold, an infection or a hard workout in the days before the test can raise CRP and white cells, and with them PhenoAge. Compare tests taken in similar conditions.",
              "The model was built from US adults in the 1990s. Labs, methods and populations differ.",
              "It wasn't built for people under 20, during pregnancy or with acute illness.",
              "Lowering it hasn't been shown to add years. The markers matter for their own reasons; talk to your doctor about any that are out of range.",
            ]}
          />
        </Block>

        <Block id="faq" title="Questions">
          <FaqList items={FAQ} />
        </Block>

        <Block id="sources" title="Sources">
          <Sources
            items={[
              {
                pmid: "29676998",
                doi: "10.18632/aging.101414",
                title: "An epigenetic biomarker of aging for lifespan and healthspan",
                year: 2018,
                studyType: "observational",
              },
            ]}
          />
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-ink-2">
            Levine ME, Lu AT, Quach A, et al. Aging (Albany NY) 2018;10(4):573–591. Open access under CC BY 3.0; the weights are from its Table 1.
          </p>
        </Block>

        <AppBand title="Track your PhenoAge over the years.">
          {SITE.name} works it out from every blood test you add, draws it against your calendar age, and shows which markers moved it. Free, open source,
          and kept on your own computer.
        </AppBand>

        <MoreTools tools={others} />
      </div>
    </SubPage>
  );
}
