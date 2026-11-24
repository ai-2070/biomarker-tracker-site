import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NormChecker } from "@/components/calc/norm-checker";
import { NormTable } from "@/components/norm-table";
import { WRAP } from "@/components/sections";
import { AppBand, Block, Bullets, calculatorLd, Intro, MoreTools, NotAdvice, Prose, Sources, Steps, SubPage } from "@/components/subpage";
import type { Sex } from "@/lib/ages";
import { clip, pageMeta } from "@/lib/meta";
import { sexesCombined, testBySlug, testHref, TESTS } from "@/lib/tests";
import { TOOLS } from "@/lib/tools";
import { SITE } from "@/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return TESTS.map((t) => ({ slug: t.slug }));
}

/** A made-up result for "Fill in an example": an ordinary one, near the middle of its table. */
const EXAMPLES: Record<string, { sex: Sex; age: string; value: string }> = {
  grip_strength: { sex: "f", age: "47", value: "30" },
  sit_to_stand_5x: { sex: "m", age: "62", value: "11" },
  chair_stand_30s: { sex: "f", age: "68", value: "14" },
  one_leg_stand: { sex: "f", age: "62", value: "18" },
  pushups: { sex: "m", age: "44", value: "30" },
};

const KEYWORDS: Record<string, string[]> = {
  grip_strength: ["grip strength by age", "grip strength norms", "handgrip strength calculator", "average grip strength", "dynamometer norms"],
  sit_to_stand_5x: ["five times sit to stand test", "5 times sit to stand norms", "sit to stand test by age", "5xSTS", "chair rise test"],
  chair_stand_30s: ["30 second chair stand test", "30 second sit to stand norms", "chair stand test by age", "senior fitness test"],
  pushups: ["push up test", "push up test by age", "how many push ups should I be able to do", "1 minute push up test", "push ups and heart health"],
  one_leg_stand: ["one leg stand test", "single leg stance test norms", "stand on one leg test by age", "10 second one leg test", "balance test"],
};

const covers = (a: { from: number; to?: number }) => (a.to ? `${a.from} to ${a.to}` : `${a.from} and over`);

export async function generateMetadata({ params }: PageProps<"/tests/[slug]">): Promise<Metadata> {
  const t = testBySlug((await params).slug);
  if (!t) return {};
  return pageMeta({
    title: `${t.headline}: calculator and norms`,
    description: clip(`Free ${t.name.toLowerCase()} calculator: compare your result with published norms for your sex and age (${covers(t.ages)}). ${t.summary}`),
    path: testHref(t),
    keywords: KEYWORDS[t.id],
  });
}

export default async function Page({ params }: PageProps<"/tests/[slug]">) {
  const t = testBySlug((await params).slug);
  if (!t) notFound();
  const path = testHref(t);
  const description = `Compare a ${t.name.toLowerCase()} result with published norms by sex and age.`;
  const sources = [...new Map([...t.norms.map((n) => n.source), ...t.sources].map((c) => [c.pmid ?? c.doi ?? c.title, c])).values()];

  return (
    <SubPage
      crumbs={[
        ["Calculators", "/calculators"],
        [t.headline, path],
      ]}
      ld={[calculatorLd(path, `${t.name} calculator`, description, sources[0]?.pmid ? `https://pubmed.ncbi.nlm.nih.gov/${sources[0].pmid}/` : SITE.repo)]}
    >
      <Intro title={t.headline}>
        <p>{t.summary}</p>
        <p>
          Enter your result to see where it falls among {sexesCombined(t) ? "people your age" : "people of your sex and age"}, in published tables for ages{" "}
          {covers(t.ages)}: {t.norms.map((n) => n.label).join(" and ")}.
          {t.groups ? ` It also shows which group of the ${t.groups.source.year} firefighter study your count falls in.` : ""}
          {t.cutoffs?.length ? ` It also shows the ${t.cutoffs.map((c) => `${c.below}-second check for ages ${c.ageFrom}–${c.ageTo}`).join(" and ")}.` : ""}
        </p>
      </Intro>

      <div className={WRAP}>
        <NormChecker test={t} example={EXAMPLES[t.id]} />
        <div className="mt-6 max-w-3xl">
          <NotAdvice />
        </div>
      </div>

      <div className="mt-14">
        <Block id="how" title="How to do the test">
          <Steps items={t.howTo} />
        </Block>

        <Block id="safety" title="Safety">
          <Bullets items={t.safety} />
        </Block>

        <Block id="meaning" title="What a result means">
          <Prose>
            <p>
              <strong>Better than most people your age.</strong> {t.higherIsBetter ? t.high : t.low}
            </p>
            <p>
              <strong>Worse than most people your age.</strong> {t.higherIsBetter ? t.low : t.high}
            </p>
          </Prose>
        </Block>

        <Block id="norms" title={`${t.name} norms by age`}>
          <div className="flex flex-col gap-12">
            {t.norms.map((set) => (
              <NormTable key={set.label} set={set} unit={t.unit} higherIsBetter={t.higherIsBetter} />
            ))}
          </div>
        </Block>

        {t.evidence.length > 0 && (
          <Block id="evidence" title="What the research says">
            <ul className="flex max-w-3xl flex-col gap-6">
              {t.evidence.map((e) => (
                <li key={e.claim}>
                  <p className="label text-accent">{e.grade} evidence</p>
                  <p className="mt-1.5 text-lg leading-snug">{e.claim}</p>
                  <ul className="mt-2 space-y-1 text-[15px] leading-relaxed text-ink-2">
                    {e.whyThisGrade.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </Block>
        )}

        <Block id="limits" title="Limits">
          <Bullets items={t.limits} />
        </Block>

        <Block id="sources" title="Sources">
          <Sources items={sources} />
        </Block>

        <AppBand title={`Track your ${t.name.toLowerCase()} over the years.`}>
          {SITE.name} keeps every result with its date, compares each one with these tables for your age on that day, and draws them next to your blood tests.
          Free, open source, and kept on your own computer.
        </AppBand>

        <MoreTools tools={TOOLS.filter((x) => x.href !== path).slice(0, 3)} />
      </div>
    </SubPage>
  );
}
