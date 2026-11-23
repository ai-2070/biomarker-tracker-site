import { FitnessAgeCalculator } from "@/components/calc/fitness-age-calculator";
import { WRAP } from "@/components/sections";
import { AppBand, Block, Bullets, calculatorLd, FaqList, faqLd, Intro, MoreTools, NotAdvice, Prose, type QA, Sources, SubPage } from "@/components/subpage";
import { LINK } from "@/components/ui";
import { HUNT_VO2MAX } from "@/lib/ages";
import { pageMeta } from "@/lib/meta";
import { TOOLS } from "@/lib/tools";
import { inRepo, SITE } from "@/site";

const PATH = "/fitness-age-calculator";
const TITLE = "Fitness age calculator: VO₂max by age and sex";
const DESCRIPTION =
  "Free fitness age calculator. Enter your VO₂max from a lab test or your watch and see the age at which healthy adults averaged it, from 3,816 treadmill tests (HUNT 3).";

export const metadata = pageMeta({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  keywords: ["fitness age calculator", "VO2max by age", "VO2max norms", "VO2 max calculator", "HUNT fitness study"],
});

const FAQ: QA[] = [
  {
    q: "What is a good VO₂max for my age?",
    a: "The table on this page gives the average and spread for healthy Norwegian adults by sex and age group. Above the average for your group is better than most people your age; one standard deviation above is better than about five in six of them.",
  },
  {
    q: "Is my watch's VO₂max accurate enough?",
    a: "Close enough to follow a trend, not exact. Watches estimate VO₂max from heart rate and pace and can be several points off, more so for very fit or very unfit people. A lab test on a treadmill or bike, measuring the air you breathe, is the reference.",
  },
  {
    q: "Can I raise my VO₂max?",
    a: "Usually, yes: regular endurance exercise, and especially intervals, raise VO₂max in most people, even late in life. How much depends on age, starting fitness and genes.",
  },
  {
    q: "Why does it stop at 25 and 75?",
    a: "The study's age groups run from 20–29 to 70 and over, so their averages sit at about 25 and 75. Rather than guess beyond them, the calculator says “25 or under” or “75 or over”.",
  },
  {
    q: "Is my data sent anywhere?",
    a: "No. The calculator runs in your browser, and this site has no analytics or cookies. Nothing you type is sent or saved.",
  },
];

const group = (age: number) => (age === 75 ? "70+" : `${age - 5}–${age + 4}`);

export default function Page() {
  return (
    <SubPage
      crumbs={[
        ["Calculators", "/calculators"],
        ["Fitness age calculator", PATH],
      ]}
      ld={[calculatorLd(PATH, "Fitness age calculator", DESCRIPTION, "https://pubmed.ncbi.nlm.nih.gov/23691196/"), faqLd(PATH, FAQ)]}
    >
      <Intro title="Fitness age calculator">
        <p>
          VO₂max, the most oxygen your body can use in hard exercise, falls with age, and it is one of the strongest predictors of long-term health. Your
          fitness age is the age at which healthy people of your sex averaged your VO₂max. Get it from a lab test, or from the estimate your watch shows.
        </p>
      </Intro>

      <div className={WRAP}>
        <FitnessAgeCalculator />
        <div className="mt-6 max-w-3xl">
          <NotAdvice />
        </div>
      </div>

      <div className="mt-14">
        <Block id="table" title="VO₂max by age and sex">
          <Prose>
            <p>
              Average VO₂max (mL/kg/min) and its standard deviation in the HUNT 3 Fitness Study: 3,816 healthy adults in Norway, free of heart and lung
              disease, measured on a treadmill. The calculator joins the group averages with straight lines.
            </p>
          </Prose>
          <div className="mt-6 max-w-xl overflow-x-auto rounded-xl border border-line bg-surface">
            <table className="w-full text-left text-[15px]">
              <caption className="sr-only">Mean VO₂max by age group and sex, HUNT 3 Fitness Study</caption>
              <thead className="bg-sunken text-ink-2">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Age</th>
                  <th className="px-4 py-2.5 text-right font-medium">Women</th>
                  <th className="px-4 py-2.5 text-right font-medium">Men</th>
                </tr>
              </thead>
              <tbody>
                {HUNT_VO2MAX.f.map((f, i) => {
                  const m = HUNT_VO2MAX.m[i];
                  return (
                    <tr key={f.age} className="border-t border-line">
                      <td className="px-4 py-2">{group(f.age)}</td>
                      <td className="px-4 py-2 text-right font-mono tabular-nums">
                        {f.mean.toFixed(1)} <span className="text-ink-2">± {f.sd.toFixed(1)}</span>
                      </td>
                      <td className="px-4 py-2 text-right font-mono tabular-nums">
                        {m.mean.toFixed(1)} <span className="text-ink-2">± {m.sd.toFixed(1)}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-ink-2">
            From Table 2 of Loe et al. 2013 (CC BY), as used in the app's{" "}
            <a href={inRepo("packages/shared/src/core/fitnessAge.ts")} className={`${LINK} font-mono text-[13px]`}>
              fitnessAge.ts
            </a>
            .
          </p>
        </Block>

        <Block id="limits" title="What it can and can't tell you">
          <Bullets
            items={[
              "It compares you with healthy Norwegian adults who volunteered for a treadmill test. Fitness varies between countries, and volunteers tend to be fitter than average.",
              "A watch estimate is less exact than a lab test; compare your watch with itself over time.",
              "Fitness age is a comparison with other people, not a measure of how your body is aging.",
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
                pmid: "23691196",
                doi: "10.1371/journal.pone.0064319",
                title: "Aerobic capacity reference data in 3816 healthy men and women 20–90 years",
                year: 2013,
                studyType: "observational",
                n: 3816,
              },
            ]}
          />
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-ink-2">Loe H, Rognmo Ø, Saltin B, Wisløff U. PLoS One 2013;8(5):e64319.</p>
        </Block>

        <AppBand title="See your fitness age next to your other two.">
          {SITE.name} reads VO₂max from Apple Health, Garmin and Fitbit exports, and draws fitness age next to your biological and heart age, kept apart and
          never averaged. Free, open source, and on your own computer.
        </AppBand>

        <MoreTools tools={TOOLS.filter((t) => t.href !== PATH).slice(0, 3)} />
      </div>
    </SubPage>
  );
}
