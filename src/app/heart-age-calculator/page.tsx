import { HeartAgeCalculator } from "@/components/calc/heart-age-calculator";
import { WRAP } from "@/components/sections";
import { AppBand, Block, Bullets, calculatorLd, FaqList, faqLd, Intro, MoreTools, NotAdvice, Prose, type QA, Sources, SubPage } from "@/components/subpage";
import { LINK } from "@/components/ui";
import { FRAMINGHAM_BMI, HEART_AGE_RANGE, NORMAL } from "@/lib/ages";
import { pageMeta } from "@/lib/meta";
import { TOOLS } from "@/lib/tools";
import { inRepo, SITE } from "@/site";

const PATH = "/heart-age-calculator";
const TITLE = "Heart age calculator: Framingham 10-year risk, no cholesterol needed";
const DESCRIPTION =
  "Free heart age calculator from the Framingham risk model (BMI version). Enter blood pressure, height, weight, smoking and diabetes to see your heart age and 10-year risk.";

export const metadata = pageMeta({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  keywords: ["heart age calculator", "Framingham risk calculator", "10-year cardiovascular risk", "heart age test", "Framingham BMI"],
});

const FAQ: QA[] = [
  {
    q: "What does heart age mean?",
    a: `The age of a person with the same predicted 10-year cardiovascular risk as you, but with normal risk factors: systolic blood pressure ${NORMAL.systolic} without medicine, a BMI of ${NORMAL.bmi}, no smoking and no diabetes. A heart age above your own means your risk factors add risk.`,
  },
  {
    q: "Why doesn't it ask for cholesterol?",
    a: "This is the office-based version of the Framingham model, which uses BMI instead of cholesterol so it works without a blood test. Framingham also published a version with total and HDL cholesterol; the two give similar but not identical results.",
  },
  {
    q: "Which blood pressure should I enter?",
    a: "Your usual systolic (top) number. An average of several readings, taken seated after five minutes of rest, is better than one reading. Home readings tend to run a little lower than ones taken at a clinic.",
  },
  {
    q: "Why only ages 30 to 74?",
    a: `The model was developed in people aged ${HEART_AGE_RANGE.min} to ${HEART_AGE_RANGE.max} without heart disease, so it isn't worked out outside that range. If you've had a heart attack or stroke, this calculator doesn't apply: your doctor will treat your risk as high already.`,
  },
  {
    q: "Is my data sent anywhere?",
    a: "No. The calculator runs in your browser, and this site has no analytics or cookies. Nothing you type is sent or saved.",
  },
];

const COEF: [string, string, string][] = [
  ["ln(age)", String(FRAMINGHAM_BMI.f.lnAge), String(FRAMINGHAM_BMI.m.lnAge)],
  ["ln(systolic), not treated", String(FRAMINGHAM_BMI.f.lnSbpUntreated), String(FRAMINGHAM_BMI.m.lnSbpUntreated)],
  ["ln(systolic), treated", String(FRAMINGHAM_BMI.f.lnSbpTreated), String(FRAMINGHAM_BMI.m.lnSbpTreated)],
  ["ln(BMI)", String(FRAMINGHAM_BMI.f.lnBmi), String(FRAMINGHAM_BMI.m.lnBmi)],
  ["Smoker", String(FRAMINGHAM_BMI.f.smoker), String(FRAMINGHAM_BMI.m.smoker)],
  ["Diabetes", String(FRAMINGHAM_BMI.f.diabetes), String(FRAMINGHAM_BMI.m.diabetes)],
  ["Baseline survival S₀(10)", String(FRAMINGHAM_BMI.f.s0), String(FRAMINGHAM_BMI.m.s0)],
  ["Mean of the sum", String(FRAMINGHAM_BMI.f.mean), String(FRAMINGHAM_BMI.m.mean)],
];

export default function Page() {
  return (
    <SubPage
      crumbs={[
        ["Calculators", "/calculators"],
        ["Heart age calculator", PATH],
      ]}
      ld={[calculatorLd(PATH, "Heart age calculator", DESCRIPTION, "https://pubmed.ncbi.nlm.nih.gov/18212285/"), faqLd(PATH, FAQ)]}
    >
      <Intro title="Heart age calculator">
        <p>
          Your heart age is the age of someone with the same risk of a heart attack or stroke as you, but with healthy blood pressure and weight, who doesn't
          smoke and doesn't have diabetes. It comes from the Framingham Heart Study's general cardiovascular risk model, and needs no blood test.
        </p>
      </Intro>

      <div className={WRAP}>
        <HeartAgeCalculator />
        <div className="mt-6 max-w-3xl">
          <NotAdvice />
        </div>
      </div>

      <div className="mt-14">
        <Block id="how" title="How it's worked out">
          <Prose>
            <p>
              The model adds up your risk factors, each with a weight for women or men, and turns the sum into a 10-year risk: risk = 1 − S₀<sup>exp(sum − mean)</sup>.
              Heart age is then the age that gives the same sum with the normal values: systolic {NORMAL.systolic} untreated and BMI {NORMAL.bmi}, no smoking,
              no diabetes.
            </p>
          </Prose>
          <div className="mt-6 max-w-xl overflow-hidden rounded-xl border border-line bg-surface">
            <table className="w-full text-left text-[15px]">
              <caption className="sr-only">Framingham BMI model coefficients</caption>
              <thead className="bg-sunken text-ink-2">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Term</th>
                  <th className="px-4 py-2.5 text-right font-medium">Women</th>
                  <th className="px-4 py-2.5 text-right font-medium">Men</th>
                </tr>
              </thead>
              <tbody>
                {COEF.map(([term, f, m]) => (
                  <tr key={term} className="border-t border-line">
                    <td className="px-4 py-2">{term}</td>
                    <td className="px-4 py-2 text-right font-mono tabular-nums">{f}</td>
                    <td className="px-4 py-2 text-right font-mono tabular-nums">{m}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Prose>
            <p className="mt-6">
              The coefficients are the ones the Framingham Heart Study publishes for its BMI-based model, and the calculator uses the app's own code:{" "}
              <a href={inRepo("packages/shared/src/core/heartAge.ts")} className={`${LINK} font-mono text-[15px]`}>
                heartAge.ts
              </a>
              .
            </p>
          </Prose>
        </Block>

        <Block id="limits" title="What it can and can't tell you">
          <Bullets
            items={[
              `It was developed in people aged ${HEART_AGE_RANGE.min}–${HEART_AGE_RANGE.max} without heart disease, from the Framingham Heart Study in the United States.`,
              "It predicts risk for groups of people like you. Family history, cholesterol, kidney disease and ethnicity aren't in it and can change your real risk.",
              "Risk models built in one country often over- or under-estimate risk in another. Your doctor may use a model made for where you live.",
              "Heart age is a way to show risk, not an age your heart actually has.",
            ]}
          />
          <p className="mt-6 max-w-3xl text-sm leading-relaxed text-ink-2">
            This calculator is not made or endorsed by the Framingham Heart Study.
          </p>
        </Block>

        <Block id="faq" title="Questions">
          <FaqList items={FAQ} />
        </Block>

        <Block id="sources" title="Sources">
          <Sources
            items={[
              {
                pmid: "18212285",
                doi: "10.1161/CIRCULATIONAHA.107.699579",
                title: "General cardiovascular risk profile for use in primary care: the Framingham Heart Study",
                year: 2008,
                studyType: "observational",
              },
            ]}
          />
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-ink-2">
            D'Agostino RB Sr, Vasan RS, Pencina MJ, et al. Circulation 2008;117(6):743–753. Coefficients from the Framingham Heart Study's{" "}
            <a href="https://www.framinghamheartstudy.org/fhs-risk-functions/cardiovascular-disease-10-year-risk/" className={LINK}>
              cardiovascular disease 10-year risk
            </a>{" "}
            page (BMI version).
          </p>
        </Block>

        <AppBand title="Watch your heart age as your numbers change.">
          {SITE.name} works it out from your own blood pressure readings and weight, averaging the readings of the last 30 days, and shows it next to your
          biological age and fitness age. Free, open source, and kept on your own computer.
        </AppBand>

        <MoreTools tools={TOOLS.filter((t) => t.href !== PATH).slice(0, 3)} />
      </div>
    </SubPage>
  );
}
