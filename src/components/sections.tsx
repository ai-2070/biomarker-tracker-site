import type { ReactNode } from "react";
import { ANDROID_APK, DOWNLOADS, inRepo, RELEASE, RELEASE_PAGE, SITE } from "@/site";
import { BrainShowcase } from "./brain-demo";
import { DownloadButton } from "./download-button";
import { ToolGroups } from "./tool-groups";
import { HeroDemo } from "./hero-demo";
import { Check, GitHubIcon, Heading, LINK, Logo, PRIMARY, PrimaryButton, SecondaryButton, Shot } from "./ui";

/* Every claim on this page comes from the product's README, CLAUDE.md,
   PRODUCT.md or PRIVACY.md, or from its code. There are no users, testimonials
   or press yet, and none may be implied; every figure below is a count of
   something that ships. */

// The column of the other ai2070.net pages: 1440px, 48px sides from lg.
export const WRAP = "mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-12";

/* Absolute, so the header works on every page, not only the landing page. The
   last item shows only from xl, where there is room for it. */
const NAV: [string, string][] = [
  ["Features", "/#features"],
  ["AI assistant", "/#brain"],
  ["Android", "/#android"],
  ["Calculators", "/calculators"],
  ["Markers", "/markers"],
  ["FAQ", "/#faq"],
  ["Methods", "/#methods"],
];

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur-sm">
      <div className={`${WRAP} flex h-16 items-center justify-between gap-3`}>
        <a href="/" aria-label={`${SITE.name}, home`} className="rounded-lg">
          <Logo />
        </a>
        <nav aria-label="Sections" className="flex items-center gap-1 text-[15px] text-ink-2">
          {NAV.map(([label, href], i) => (
            <a
              key={href}
              href={href}
              className={`hidden min-h-11 items-center rounded-lg px-3 transition-colors hover:bg-sunken hover:text-ink ${i === NAV.length - 1 ? "xl:inline-flex" : "lg:inline-flex"}`}
            >
              {label}
            </a>
          ))}
          <a
            href={SITE.repo}
            aria-label="Biomarker Tracker on GitHub"
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-2.5 transition-colors hover:bg-sunken hover:text-ink sm:px-3"
          >
            <GitHubIcon />
            <span className="hidden sm:inline">GitHub</span>
          </a>
          <a
            href="/#download"
            className="ml-1 hidden min-h-11 items-center whitespace-nowrap rounded-lg bg-accent px-4 font-medium text-white transition-[filter] hover:brightness-110 min-[390px]:inline-flex"
          >
            Download
          </a>
        </nav>
      </div>
    </header>
  );
}

const PROMISES = ["Free and open source", "No account", "No cloud", "No telemetry"];

export function Hero() {
  return (
    <section id="top" className="overflow-hidden pt-12 pb-20 sm:pt-20 sm:pb-24">
      <div className={`${WRAP} grid items-center gap-12 lg:grid-cols-12 lg:gap-10`}>
        <div className="lg:col-span-5">
          <h1 className="font-serif text-[3.25rem] leading-[0.98] tracking-[-0.025em] text-balance sm:text-7xl lg:text-[4.5rem] xl:text-[5rem]">
            Your bloodwork, over the years,{" "}
            <span className="relative whitespace-nowrap">
              explained.
              <AgeLine />
            </span>
          </h1>
          <p className="mt-9 max-w-2xl text-lg leading-relaxed text-ink-2 sm:text-xl">
            {SITE.name} is a free, open-source blood test tracker. Keep years of lab results and body
            measurements in one chart, see your biological age, and read what the research says about
            every marker, in plain words. It all stays on your computer or phone.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <DownloadButton className={PRIMARY} />
            <SecondaryButton href={SITE.demo}>Try it in your browser</SecondaryButton>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-ink-2">
            Free for Windows, macOS and Linux, version {RELEASE.version}.{" "}
            <a href="#download" className={LINK}>
              All downloads
            </a>{" "}
            ·{" "}
            <a href={SITE.repo} className={LINK}>
              Source on GitHub
            </a>
          </p>
          <ul className="mt-8 flex flex-wrap gap-2" aria-label="Promises">
            {PROMISES.map((p) => (
              <li key={p} className="label rounded-full bg-accent-soft px-3 py-1.5 text-accent">
                {p}
              </li>
            ))}
          </ul>
        </div>

        <figure className="lg:col-span-7">
          <HeroDemo />
          <figcaption className="mx-auto mt-5 max-w-[19rem] text-sm leading-relaxed text-ink-2 md:max-w-none lg:pl-4">
            The example profile: every result is made up. Biological age is worked out live on
            this page with PhenoAge (Levine et al., 2018), the formula the app uses.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

/** The app's signature, drawn small: the person's line in green under a
    dashed grey calendar line, underlining the headline's last word. */
function AgeLine() {
  return (
    <svg
      viewBox="0 0 300 28"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="absolute -bottom-3 left-0 h-5 w-full sm:-bottom-4 sm:h-6"
    >
      <path d="M2 6 L298 2" stroke="var(--ink-2)" strokeWidth="1.5" strokeDasharray="5 5" fill="none" vectorEffect="non-scaling-stroke" />
      <path
        className="draw"
        pathLength={1}
        d="M2 22 C40 22 60 18 90 12 S140 20 170 18 S230 16 260 19 S290 17 298 16"
        stroke="var(--chart-line)"
        strokeWidth="2.25"
        strokeLinecap="round"
        fill="none"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

const WHY = [
  {
    title: "One chart for every lab.",
    body: "Lab portals show one test at a time, and every lab prints the same marker differently. Results are converted to one unit, so years of tests from different labs line up.",
  },
  {
    title: "Plain words, with sources.",
    body: "No medical training assumed. Every marker is explained, and every claim links to Europe PMC, EFSA or the original paper.",
  },
  {
    title: "Yours, on your computer or phone.",
    body: "Each person is a folder on your computer, or in the Android app's own storage. No account, no cloud, no analytics. Back a profile up and move it anywhere.",
  },
];

export function Why() {
  return (
    <section aria-label="Why it exists" className="border-y border-line bg-surface">
      <div className={`${WRAP} grid gap-10 py-16 sm:py-20 md:grid-cols-3 md:gap-8`}>
        {WHY.map((w) => (
          <div key={w.title} className="rise">
            <h2 className="font-serif text-[1.75rem] leading-tight">{w.title}</h2>
            <p className="mt-3 leading-relaxed text-ink-2">{w.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const FIGURES: { value: string; label: string; note: string }[] = [
  { value: "81", label: "Markers", note: "blood and urine, each explained with sources" },
  { value: "138", label: "Research pages", note: "60 foods, 64 supplements and 14 lifestyle topics, with graded findings" },
  { value: "11", label: "Device exports", note: "Apple Health, Garmin, Oura, Whoop and more" },
  { value: "0", label: "Trackers", note: "no analytics, tracking or error reporting" },
];

export function Figures() {
  return (
    <section aria-label="In numbers" className={`${WRAP} py-16 sm:py-20`}>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {FIGURES.map((f) => (
          <div key={f.label} className="rise rounded-xl border border-line bg-surface p-4 sm:p-5">
            <dt className="label text-ink-2">{f.label}</dt>
            <dd className="mt-3">
              <span className="figure block text-5xl sm:text-6xl">{f.value}</span>
              <span className="mt-2 block text-sm leading-snug text-ink-2">{f.note}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* ——— Features ——— */

type Feature = {
  title: string;
  body: ReactNode;
  points: string[];
  visual: ReactNode;
};

/** A big feature: words on one side, the app on the other, sides alternating. */
function Spread({ f, flip, id, level = "h3" }: { f: Feature; flip: boolean; id?: string; level?: "h2" | "h3" }) {
  const Title = level;
  return (
    <article className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
      <div className={`rise lg:col-span-5 ${flip ? "lg:order-2" : ""}`}>
        <Title id={id} className="font-serif text-[2rem] leading-[1.05] tracking-[-0.02em] text-balance sm:text-[2.5rem]">
          {f.title}
        </Title>
        <div className="mt-4 text-[17px] leading-relaxed text-ink-2">{f.body}</div>
        <ul className="mt-6 flex flex-col gap-3">
          {f.points.map((p) => (
            <li key={p} className="flex gap-3 leading-snug">
              <Check />
              <span>{p}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className={`rise lg:col-span-7 ${flip ? "lg:order-1" : ""}`}>{f.visual}</div>
    </article>
  );
}

const SPREADS: Feature[] = [
  {
    title: "Every result, from every lab, on one chart.",
    body: "Type results in, drop in a lab report PDF, or take a photo of one. Or choose years of reports at once: one review per blood test, oldest first. You check every value before anything is saved.",
    points: [
      "Markers recognised in English, German, Hungarian, French, Spanish and Italian",
      "Zoom, drag across a period to see its average and change, and overlay your habits",
      "Flags against your lab's own range; critical values say “contact a doctor” first",
    ],
    visual: (
      <Shot
        name="marker"
        ratio={750 / 1200}
        alt="Ferritin chart from 2022 to 2026 with the reference range shaded, two low results marked, and range, zoom and habit controls"
      />
    ),
  },
  {
    title: "Three ages, never averaged into one.",
    body: "Biological age, heart age and fitness age, each drawn against your calendar age. They estimate different things, so the app keeps them apart.",
    points: [
      "PhenoAge (Levine et al., 2018) from nine blood markers, checked against the paper",
      "Heart age from the Framingham risk model, fitness age from VO₂max",
      "Pace of aging test to test, with its likely range, and DunedinPACE as your lab reports it",
    ],
    visual: (
      <Shot
        name="biological-age"
        ratio={750 / 1200}
        alt="Biological age page: PhenoAge, heart age and fitness age over time, drawn against calendar age"
      />
    ),
  },
  {
    title: "Your day, ticked off in one tap.",
    body: "The dashboard opens on Today: everything you planned, from your protocols and habits, by morning, midday, evening and bedtime. Beside it, the re-tests coming up and how often you kept to each habit.",
    points: [
      "Every day, some weekdays or every other day, and a switch to catch up on yesterday",
      "Counted from your first tick, so days you didn't track are never called missed",
      "No streaks, no scores and no guilt",
    ],
    visual: (
      <Shot
        name="today"
        ratio={750 / 1200}
        alt="Today on the dashboard: 3 of 7 done, with vitamin D3, collagen and vitamin C ticked in the morning, omega-3, an evening meal, red light therapy and a walk still to do, the next re-test, and how many days each habit was kept to"
      />
    ),
  },
  {
    title: "Find out whether a change did anything.",
    body: "Log supplements, diet changes, medicines and routines, then watch the markers you care about. “What changed” compares before and after against normal test-to-test variation, so a real change can be told from noise.",
    points: [
      "Twelve common markers use variation published in open studies, so one test before and one after can be judged",
      "With three tests on each side, your own results count too, and the more cautious of the two is used",
      "Says how often you kept to it, and what happened in you, never as evidence for anyone else",
    ],
    visual: (
      <Shot
        name="habit-experiment"
        ratio={932 / 1200}
        alt="A habit, oats and beans every day for more fibre: LDL cholesterol fell 17%, more than its shaded band of normal variation from a published study, while total cholesterol's 11% fall is within its band"
      />
    ),
  },
];

export function Features() {
  return (
    <section id="features" aria-labelledby="features-title" className="pb-8">
      <div className={WRAP}>
        <h2 id="features-title" className="sr-only">
          Features
        </h2>
        <div className="flex flex-col gap-20 sm:gap-28">
          {SPREADS.map((f, i) => (
            <Spread key={f.title} f={f} flip={i % 2 === 1} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ——— Then and now ——— */

const DRAWINGS: [string, string][] = [
  ["figs", "Figs"],
  ["pomegranate", "Pomegranate"],
  ["evoo", "Olive oil"],
  ["honey", "Honey"],
  ["grapes", "Grapes"],
  ["garlic", "Garlic"],
  ["ginger", "Ginger"],
  ["blueberries", "Blueberries"],
  ["beetroot", "Beetroot"],
  ["walnuts", "Walnuts"],
  ["green_tea", "Green tea"],
  ["salmon", "Salmon"],
  ["strawberries", "Strawberries"],
  ["kiwi", "Kiwifruit"],
];

/** One food drawing from the app, ink in the accent green. */
function Drawing({ id, size }: { id: string; size: number }) {
  return (
    // biome-ignore lint/performance/noImgElement: a static SVG copied from the app; there is nothing to optimise
    <img src={`/art/${id}.svg`} width={size} height={size} alt="" loading="lazy" decoding="async" />
  );
}

/* The figs page's first two entries, word for word from the app's
   knowledge/wholefoods/figs.json, with the same sources. */
const LORE = [
  {
    who: "Ancient Greece (Diogenes Laertius, about 200 AD)",
    belief:
      "Diogenes Laertius reports that athletes in earlier times trained on dried figs, soft cheese and wheatmeal, until a diet of meat replaced it.",
    text: {
      title: "Lives of Eminent Philosophers, Book 8, section 12, translated by R. D. Hicks",
      url: "https://www.perseus.tufts.edu/hopper/text?doc=Perseus:text:1999.01.0258:book=8:chapter=1",
    },
    source: { title: "Grivetti and Applegate, 1997", url: "https://pubmed.ncbi.nlm.nih.gov/9164253/" },
  },
  {
    who: "Ancient Rome (Pliny the Elder, about 77 AD)",
    belief:
      "Pliny says dried figs are nourishing and invigorating, which is why athletes in former times used them as their food.",
    text: {
      title: "Natural History, Book 23, chapter 63, translated by Bostock and Riley",
      url: "https://www.perseus.tufts.edu/hopper/text?doc=Perseus:text:1999.02.0137:book=23:chapter=63",
    },
  },
];

export function ThenAndNow() {
  return (
    <section aria-labelledby="then-title" className="py-20 sm:py-28">
      <div className={WRAP}>
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="rise lg:order-2 lg:col-span-5">
            <h2 id="then-title" className="font-serif text-[2rem] leading-[1.05] tracking-[-0.02em] text-balance sm:text-[2.5rem]">
              What people ate for health 2,000 years ago, and what studies say now.
            </h2>
            <p className="mt-4 text-[17px] leading-relaxed text-ink-2">
              Every one of the 60 foods has <span className="text-ink">Then and now</span>: what
              Hippocrates, Aristotle, Dioscorides, Galen, Pliny and others believed it did for the body,
              each belief with the passage it comes from, read in open translations. Then what's in it,
              what changes it, who should be careful and what isn't known yet.
            </p>
            <ul className="mt-6 flex flex-col gap-3">
              {[
                "A belief is listed only after its passage was opened or a scholarly paper confirmed it",
                "Graded findings for today, with the people each study was done in",
                "Nutrients from the UK food table, and a note on what food tables leave out",
              ].map((p) => (
                <li key={p} className="flex gap-3 leading-snug">
                  <Check />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rise lg:order-1 lg:col-span-7">
            <article
              aria-label="Figs, Then and now, as the app shows it"
              className="relative rounded-xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgb(18_22_27/0.04),0_12px_32px_-12px_rgb(18_22_27/0.14)] sm:p-8"
            >
              <div className="absolute top-4 right-4 opacity-90 sm:top-6 sm:right-6">
                <Drawing id="figs" size={88} />
              </div>
              <p className="label text-ink-2">Fruit</p>
              <p className="mt-1 font-serif text-4xl leading-none">Figs</p>
              <p className="mt-6 font-serif text-2xl">Then and now</p>
              <p className="mt-1 max-w-md text-ink-2">
                What people believed figs did for the body, and where it is written.
              </p>
              <div className="mt-2 divide-y divide-line">
                {LORE.map((l) => (
                  <div key={l.who} className="py-5">
                    <p className="label text-ink-2">{l.who}</p>
                    <p className="mt-2 text-[17px] leading-relaxed">{l.belief}</p>
                    <p className="mt-2 text-sm leading-relaxed text-ink-2">
                      Text:{" "}
                      <a href={l.text.url} className={LINK}>
                        {l.text.title}
                      </a>
                    </p>
                    {l.source && (
                      <p className="mt-1 text-sm leading-relaxed text-ink-2">
                        Source:{" "}
                        <a href={l.source.url} className={LINK}>
                          {l.source.title}
                        </a>
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </article>
          </div>
        </div>

        <figure className="rise mt-16 sm:mt-20">
          <ul className="grid grid-cols-4 gap-x-2 gap-y-6 sm:grid-cols-7">
            {DRAWINGS.map(([id, name], i) => (
              // Phones show twelve, three full rows of four.
              <li key={id} className={`flex flex-col items-center gap-2 text-center ${i >= 12 ? "max-sm:hidden" : ""}`}>
                <Drawing id={id} size={72} />
                <span className="text-sm text-ink-2">{name}</span>
              </li>
            ))}
          </ul>
          <figcaption className="mt-6 text-center text-sm text-ink-2">
            A few of the 60 pen-and-ink drawings, one for every food.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

/* ——— For your doctor ——— */

export function Doctor() {
  return (
    <section aria-labelledby="doctor-title" className="pb-20 sm:pb-28">
      <div className={WRAP}>
        <Spread
          flip={false}
          id="doctor-title"
          level="h2"
          f={{
            title: "Walk into the appointment with the right questions.",
            body: "Every blood test gets a summary in plain words: what's outside its range and what that can mean, what moved since the last test, and what's worth knowing, like whether you fasted. Then questions for your doctor, written from your own numbers.",
            points: [
              "Copy the questions, or add them to a printed report with your charts",
              "The report works offline, with no AI and no outside PDF service",
              "It explains; it never diagnoses or says what to take",
            ],
            visual: (
              <div className="relative sm:pb-16">
                <Shot
                  name="doctor-report"
                  ratio={750 / 1200}
                  alt="Report preview: Health report for your doctor with the selected period, the app logo and a QR code, a fictional-example notice, and profile information"
                />
                <aside
                  aria-label="Questions for your doctor, from the example profile"
                  className="relative mx-3 -mt-10 rounded-xl border border-line bg-surface p-5 shadow-[0_20px_50px_-20px_rgb(18_22_27/0.35)] sm:absolute sm:right-3 sm:bottom-0 sm:mx-0 sm:mt-0 sm:w-[23rem] lg:-right-6"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="font-serif text-2xl">Questions for your doctor</p>
                    <span className="label shrink-0 text-ink-2">Example</span>
                  </div>
                  <ol className="mt-3 list-decimal space-y-2 pl-5 leading-snug">
                    <li>
                      My LDL cholesterol has been high on 13 tests in a row, since Apr 30, 2022. What
                      could explain it, and does it need follow-up?
                    </li>
                    <li>Which of these results matter most for me, and when should I have the next test?</li>
                  </ol>
                </aside>
              </div>
            ),
          }}
        />
      </div>
    </section>
  );
}

/* ——— The rest, smaller ——— */

const MORE: { title: string; body: string; shot: { name: string; alt: string } }[] = [
  {
    title: "Try one change, and test it on yourself.",
    body: "Pick a result you'd like to improve and one change, from research graded by evidence or your own. The app plans the tests you need before and after, then shows what happened. Options to discuss with your doctor, not instructions.",
    shot: {
      name: "try",
      alt: "Try one change for LDL cholesterol: oats and barley and swapping saturated fats, both with high evidence and a Try this button, and other foods and diets researched for it",
    },
  },
  {
    title: "A calendar of what you did, and when.",
    body: "A month coloured by how much of each day you ticked, for all habits or one, with blood test days marked. Tap any past day to see or fix its ticks, and what was measured that day.",
    shot: {
      name: "calendar",
      alt: "Habits calendar for November 2026, each day coloured by how much was ticked, with November 26 open: all supplements, the evening meal and the walk done, and what was measured that day",
    },
  },
  {
    title: "Your watch and scale, without made-up scores.",
    body: "On Android, read Health Connect; on the computer, import Apple Health, Fitbit, Google Fit, Samsung Health, Garmin, Oura, Whoop, Withings, Polar, Zepp or Huawei Health exports, or any CSV. Weight, blood pressure, HRV, sleep and VO₂max, with no “readiness” scores.",
    shot: {
      name: "body",
      alt: "Body dashboard: weight, waist, waist-to-height ratio, BMI, blood pressure, resting heart rate, heart rate variability, sleep and blood oxygen",
    },
  },
  {
    title: "Protocols, with interaction warnings.",
    body: "Write down a supplement stack, diet or routine as a daily schedule. The app checks the items against each other and your medicines, shows EU intakes and upper limits, and links what research says about each one.",
    shot: {
      name: "protocol",
      alt: "A protocol, Standard Routine: morning and midday items with EU intakes and upper limits, and Check before you start warnings such as calcium reducing iron absorption and vitamin E working against vitamin K",
    },
  },
  {
    title: "A day of food, against EU reference values.",
    body: "The intake analyzer adds up meals, foods and supplements from 2,887 foods in the UK food table and compares them with EFSA reference values. No calorie targets, no weight-loss plans.",
    shot: {
      name: "intake",
      alt: "Intake analyzer: a day of meals and foods compared with EFSA reference intakes for energy, protein, carbohydrate, sugars and fibre",
    },
  },
  {
    title: "What the research says, and how sure it is.",
    body: "Pages for 60 foods, 64 supplements and 14 lifestyle topics, with graded findings. Evidence maps show how the studies were found: every PubMed record searched, not papers picked by hand.",
    shot: {
      name: "evidence-map",
      alt: "Evidence map for vitamin D and fractures: counts from 100,400 records down to the reviews marked as answering the question, and the question each review was checked against",
    },
  },
];

export function More() {
  return (
    <section aria-labelledby="more-title" className="border-t border-line bg-surface py-20 sm:py-28">
      <div className={WRAP}>
        <div className="rise max-w-3xl">
          <Heading id="more-title">Habits, body, food and the research behind them.</Heading>
        </div>
        <div className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-2">
          {MORE.map((m) => (
            <article key={m.title} className="rise">
              <Shot
                name={m.shot.name}
                alt={m.shot.alt}
                ratio={750 / 1200}
                sizes="(min-width: 1440px) 660px, (min-width: 768px) 46vw, 100vw"
              />
              <h3 className="mt-6 font-serif text-[1.75rem] leading-tight">{m.title}</h3>
              <p className="mt-2 max-w-xl leading-relaxed text-ink-2">{m.body}</p>
            </article>
          ))}
        </div>
        <p className="mt-14 text-sm text-ink-2">
          Screenshots use the built-in example profile. Every result in them is made up.
        </p>
      </div>
    </section>
  );
}

/* ——— Android ——— */

/** What the app reads from Health Connect (apps/mobile's Health Connect plugin), in the app's own words. */
const HEALTH_CONNECT_READS = [
  "Steps",
  "Heart rate",
  "Resting heart rate",
  "Heart rate variability",
  "Blood oxygen",
  "Weight",
  "Body fat",
  "Blood pressure",
  "Blood glucose",
  "VO₂max",
  "Sleep and its stages",
  "Exercise sessions",
];

/*
 * The phone app. Built to grow: syncing with the desktop app is the next thing that
 * goes here (the "Coming next" card), once it ships.
 */
export function Android() {
  return (
    <section id="android" aria-labelledby="android-title" className="border-t border-line py-20 sm:py-28">
      <div className={`${WRAP} grid items-center gap-12 lg:grid-cols-12 lg:gap-16`}>
        <div className="rise order-2 flex justify-center lg:order-1 lg:col-span-5">
          {/* A phone's outline around a real screenshot of the app, on the example profile. */}
          <div className="w-full max-w-[300px] rounded-[2.4rem] border border-line-strong bg-ink p-2.5 shadow-xl">
            {/* biome-ignore lint/performance/noImgElement: a static export; the two sizes are already made. */}
            <img
              src="/android/phone-dashboard-540.webp"
              srcSet="/android/phone-dashboard-540.webp 540w, /android/phone-dashboard-1080.webp 1080w"
              sizes="300px"
              width={540}
              height={1125}
              loading="lazy"
              alt="The Android app's dashboard on the example profile: today's supplements, meal and walk to tick off, with Dashboard, Blood, Body, Habits and More along the bottom"
              className="block w-full rounded-[1.9rem]"
            />
          </div>
        </div>

        <div className="order-1 lg:order-2 lg:col-span-7">
          <div className="rise">
            <Heading id="android-title">On your phone, too.</Heading>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-2">
              The Android app is the same app as on your computer: results, charts, biological age, habits and the research pages. Each person's profile
              stays in the phone's own storage, with no account and no cloud.
            </p>
          </div>

          <div className="rise mt-10 rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="flex items-center gap-4">
              {/* Google's own Health Connect icon, unaltered, on a white background as its guidelines ask. */}
              {/* biome-ignore lint/performance/noImgElement: a static export; next/image has nothing to optimise here. */}
              <img src="/android/health-connect-logo.png" alt="" width={48} height={48} className="size-12 shrink-0" />
              <div>
                <h3 className="text-lg font-medium text-ink">Works with Health Connect</h3>
                <p className="text-[15px] leading-relaxed text-ink-2">
                  Android's own place for health data, which apps like Samsung Health, Fitbit, Garmin Connect, Oura and Withings write to.
                </p>
              </div>
            </div>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="What the app can read">
              {HEALTH_CONNECT_READS.map((r) => (
                <li key={r} className="rounded-full border border-line bg-sunken px-3 py-1 text-sm text-ink">
                  {r}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[15px] leading-relaxed text-ink-2">
              Read only, only what you allow, one value a day, and only when you press Read my data. When your watch's app doesn't share resting heart rate or
              active time, the app works out your heart rate while asleep and an estimate of active minutes, and says so.
            </p>
          </div>

          <ul className="rise mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            <li>
              <h3 className="font-medium text-ink">Brain on the phone</h3>
              <p className="mt-1 text-[15px] leading-relaxed text-ink-2">
                With your own key for Anthropic, OpenAI or Mistral, or by signing in to OpenRouter. Keys stay in Android's keystore. The research servers run on
                the phone too.
              </p>
            </li>
            <li>
              <h3 className="font-medium text-ink">Coming next: sync with your computer</h3>
              <p className="mt-1 text-[15px] leading-relaxed text-ink-2">
                Pair the phone with the desktop app on your home network, so both have the same profiles, and use your computer's Claude Code, Codex or local
                models from the phone.
              </p>
            </li>
          </ul>

          <div className="rise mt-10 flex flex-wrap items-center gap-5">
            <a href={ANDROID_APK} className={PRIMARY}>
              Download for Android
            </a>
            <div className="hidden items-center gap-3 md:flex">
              {/* biome-ignore lint/performance/noImgElement: a static export; next/image has nothing to optimise in an SVG. */}
              <img src="/android-apk-qr.svg" alt="QR code for the Android app download" width="72" height="72" className="rounded-md border border-line bg-white p-1" />
              <p className="max-w-48 text-sm leading-relaxed text-ink-2">Or scan with your phone's camera.</p>
            </div>
          </div>
          <p className="mt-4 text-sm text-ink-2">
            Android 9 or newer, 64-bit. From GitHub, not Google Play. Health Connect is a trademark of Google LLC.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ——— Try it ——— */

export function TryIt() {
  return (
    <section aria-labelledby="try-title" className="bg-accent-soft">
      <div className={`${WRAP} grid items-center gap-8 py-16 sm:py-20 lg:grid-cols-12`}>
        <div className="rise lg:col-span-7">
          <Heading id="try-title">Try it now, with five years of example results.</Heading>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-2">
            The online demo is the app itself, running in your browser with the example profile.
            Everything works except Brain, the assistant, which needs the desktop or Android app. Anything you add
            stays in your browser.
          </p>
        </div>
        <div className="rise flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
          <PrimaryButton href={SITE.demo}>Open the demo</PrimaryButton>
          <SecondaryButton href={SITE.repo}>
            <GitHubIcon />
            Read the code
          </SecondaryButton>
        </div>
      </div>
    </section>
  );
}

/* ——— Brain ——— */

const MODELS = [
  {
    label: "Cloud, zero retention",
    names: "Anthropic, OpenAI, Mistral or your own endpoint, in the EU or US. OpenRouter with zero-retention routing forced on.",
  },
  {
    label: "On your computer",
    names: "Local models through Ollama or LM Studio. Nothing leaves the machine.",
  },
  {
    label: "Agents you use",
    names: "Claude Code, Codex, Hermes or OpenClaw, labelled “depends on your login”, because the app can't check what they keep.",
  },
];

const SAFEGUARDS = [
  {
    title: "Numbers from code",
    body: "Every figure in an answer comes from the app's tested calculations. The model explains them; it doesn't do the maths.",
  },
  {
    title: "Checked citations",
    body: "A study counts only if Brain's search returned it in that conversation. Anything else is struck through, never linked.",
  },
  {
    title: "Nothing without you",
    body: "Its own ideas arrive as review cards you confirm. It changes your data only when your message asks, and every change shows a receipt with Undo.",
  },
  {
    title: "Safety rules",
    body: "It never diagnoses and never gives medicine or supplement doses. A result far outside the usual range gets a warning first, and blocks drafts.",
  },
  {
    title: "Your name stays home",
    body: "Your name and private notes are never sent. Research searches send search terms, not your profile.",
  },
];

/* The app's skills/ folder and mcpPresets.ts. */
const SKILLS = [
  "Biological age",
  "Clinical trials finder",
  "Evidence review",
  "Lab results explainer",
  "Literature search",
  "Medicine and supplement interactions",
  "Nutrition analysis",
  "Self-experiment design",
];
const MCP_SERVERS = [
  "PubMed and Europe PMC",
  "ClinicalTrials.gov",
  "openFDA",
  "BioMCP",
  "Medical terminologies",
  "Food and nutrition lookup",
];

function ToolBox({ title, body, items, more }: { title: string; body: ReactNode; items: string[]; more: string }) {
  return (
    <div className="rise rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-7">
      <h3 className="font-serif text-[1.75rem] leading-tight">{title}</h3>
      <p className="mt-3 leading-relaxed text-white/70">{body}</p>
      <ul className="mt-5 flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item} className="rounded-full border border-white/15 px-3 py-1.5 text-sm text-white/85">
            {item}
          </li>
        ))}
        <li className="rounded-full border border-dashed border-brain-accent/60 px-3 py-1.5 text-sm text-brain-accent">{more}</li>
      </ul>
    </div>
  );
}

/* A dark band: the one section that isn't on the page's light ground, so the assistant stands apart. */
export function Brain() {
  return (
    <section id="brain" aria-labelledby="brain-title" className="overflow-hidden bg-ink py-20 text-white sm:py-28">
      <div className={WRAP}>
        <div className="rise grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <Heading id="brain-title">An optional AI assistant that shows its work, on the model you choose.</Heading>
          </div>
          <p className="text-lg leading-relaxed text-white/70 lg:col-span-5">
            Brain answers everyday questions about food, supplements, sleep, exercise and your own
            results. You see every step it takes and every study it cites. Ask it to, and it also adds a
            result, starts a habit or ticks off your omega-3.
          </p>
        </div>

        <div className="mt-12 sm:mt-14">
          <BrainShowcase models={MODELS} />
        </div>

        <ul className="mt-16 grid gap-x-8 gap-y-8 border-t border-white/10 pt-10 sm:grid-cols-2 lg:grid-cols-5">
          {SAFEGUARDS.map((g) => (
            <li key={g.title} className="rise">
              <h3 className="flex items-center gap-2 font-medium text-white">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-brain-accent" />
                {g.title}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-white/60">{g.body}</p>
            </li>
          ))}
        </ul>

        <div className="mt-12 grid gap-4 lg:grid-cols-2">
          <ToolBox
            title="Skills"
            body="Eight built in, each a written method Brain follows for one kind of question. Add your own in the SKILL.md format; the safety rules still apply."
            items={SKILLS}
            more="+ your own skill"
          />
          <ToolBox
            title="Research servers (MCP)"
            body={
              <>
                Six ready-made medical and nutrition servers, on when Node.js is installed, and any other MCP
                server you trust. They run on your computer, and{" "}
                <a href={inRepo("PRIVACY.md")} className="underline decoration-white/40 underline-offset-2 hover:decoration-white">
                  PRIVACY.md
                </a>{" "}
                lists where each one connects.
              </>
            }
            items={MCP_SERVERS}
            more="+ any MCP server"
          />
        </div>
      </div>
    </section>
  );
}

/* ——— Privacy ——— */

const FLOWS: { what: string; where: string; nothing?: boolean }[] = [
  { what: "Your results, profiles and notes", where: "Nothing. A folder per person on this computer.", nothing: true },
  { what: "Lab PDFs with text, device exports", where: "Nothing. Read on your computer.", nothing: true },
  { what: "Usage, crashes, analytics", where: "Nothing. There is no telemetry at all.", nothing: true },
  {
    what: "Photos and scanned lab reports",
    where: "The AI model you set up, only after you confirm, with location data removed.",
  },
  {
    what: "Research searches",
    where: "Europe PMC and PubMed, with public search terms, never your profile.",
  },
  {
    what: "Questions to Brain (optional)",
    where: "Only the provider you chose. Your name and private notes are never sent.",
  },
];

export function Privacy() {
  return (
    <section id="privacy" aria-labelledby="privacy-title" className="border-y border-line bg-surface">
      <div className={`${WRAP} grid gap-12 py-20 sm:py-28 lg:grid-cols-12`}>
        <div className="rise lg:col-span-5">
          <Heading id="privacy-title">What leaves your computer.</Heading>
          <p className="mt-5 text-lg leading-relaxed text-ink-2">
            Health apps want an account and upload everything. This one is a folder on your
            computer. The app's security policy only lets the page talk to itself and two research
            databases.
          </p>
          <p className="mt-4 leading-relaxed text-ink-2">
            Don't take our word for it:{" "}
            <a href={inRepo("PRIVACY.md")} className={LINK}>
              PRIVACY.md
            </a>{" "}
            lists every destination, and the code is open. This website doesn't track you either: no
            analytics, no cookies, and fonts served from here.
          </p>
        </div>
        <div className="rise lg:col-span-7">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">What is sent where</caption>
            <thead>
              <tr className="border-b border-line-strong">
                <th scope="col" className="label pb-3 pr-4 font-medium text-ink-2">
                  Your data
                </th>
                <th scope="col" className="label pb-3 font-medium text-ink-2">
                  Sent to
                </th>
              </tr>
            </thead>
            <tbody>
              {FLOWS.map((f) => (
                <tr key={f.what} className="border-b border-line align-top">
                  <th scope="row" className="py-4 pr-4 font-medium sm:w-[42%]">
                    {f.what}
                  </th>
                  <td className="py-4 leading-snug text-ink-2">
                    {f.nothing ? (
                      <>
                        <span className="font-medium text-accent">Nothing.</span>
                        {f.where.slice("Nothing.".length)}
                      </>
                    ) : (
                      f.where
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

/* ——— Methods and sources ——— */

const METHODS: { name: string; use: string; cite: string; paper?: string; code?: string }[] = [
  {
    name: "PhenoAge",
    use: "Biological age from nine routine blood markers, checked against the paper and the BioAge R package",
    cite: "Levine et al., Aging, 2018",
    paper: "https://pubmed.ncbi.nlm.nih.gov/29676998/",
    code: "packages/shared/src/core/phenoage.ts",
  },
  {
    name: "Framingham",
    use: "Heart age, from the general cardiovascular risk model, with the 10-year risk it is based on",
    cite: "D'Agostino et al., Circulation, 2008",
    paper: "https://pubmed.ncbi.nlm.nih.gov/18212285/",
    code: "packages/shared/src/core/heartAge.ts",
  },
  {
    name: "HUNT 3 Fitness Study",
    use: "Fitness age, from the VO₂max of 3,816 healthy adults measured on treadmills",
    cite: "Loe et al., PLoS One, 2013",
    paper: "https://pubmed.ncbi.nlm.nih.gov/23691196/",
    code: "packages/shared/src/core/fitnessAge.ts",
  },
  {
    name: "Test-to-test variation",
    use: "Whether a change is bigger than normal: published variation for 12 blood markers from four original open studies, and with three tests on each side the spread of your own results. The wider of the two is used",
    cite: "Lacher et al., 2010, and three others",
    paper: "https://pubmed.ncbi.nlm.nih.gov/20540274/",
    code: "packages/shared/src/core/experiments.ts",
  },
  {
    name: "EFSA and CoFID",
    use: "EU reference intakes and upper limits; nutrients of 2,887 foods from the UK food table",
    cite: "European Food Safety Authority; UK Composition of Foods Integrated Dataset 2021",
    paper: "https://www.efsa.europa.eu/en/topics/topic/dietary-reference-values",
  },
  {
    name: "Europe PMC and PubMed",
    use: "Every citation in the app checked against the record, and live research search on every marker",
    cite: "EMBL-EBI; US National Library of Medicine",
    paper: "https://europepmc.org/",
  },
];

export function Methods() {
  return (
    <section id="methods" aria-labelledby="methods-title" className="py-20 sm:py-28">
      <div className={WRAP}>
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="rise lg:col-span-5">
            <Heading id="methods-title">What the numbers rest on.</Heading>
          </div>
          <div className="rise lg:col-span-7">
            <p className="text-lg leading-relaxed text-ink-2">
              There are no testimonials here, and no invented numbers. Every estimate is a published
              model, written in open code you can read, and the app has more than 2,000 automated
              tests. Where an estimate has limits, the app says so next to it.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <SecondaryButton href={SITE.repo}>
                <GitHubIcon />
                Read the code on GitHub
              </SecondaryButton>
            </div>
          </div>
        </div>

        <ul className="mt-12 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {METHODS.map((m) => (
            <li key={m.name} className="rise flex flex-col rounded-xl border border-line bg-surface p-5">
              <h3 className="font-serif text-2xl leading-tight">{m.name}</h3>
              <p className="mt-2 leading-relaxed text-ink-2">{m.use}</p>
              <p className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-4 text-sm">
                {m.paper ? (
                  <a href={m.paper} className={LINK}>
                    {m.cite}
                  </a>
                ) : (
                  <span className="text-ink-2">{m.cite}</span>
                )}
                {m.code && (
                  <a href={inRepo(m.code)} className={`${LINK} font-mono text-[13px]`}>
                    {m.code.split("/").pop()}
                  </a>
                )}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ——— Calculators ——— */

/** The app's formulas as free pages of their own: the way most people will find the project. */
export function Calculators() {
  return (
    <section id="calculators" aria-labelledby="calculators-title" className="border-t border-line py-20 sm:py-28">
      <div className={WRAP}>
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="rise lg:col-span-5">
            <Heading id="calculators-title">Try the formulas on your own numbers.</Heading>
          </div>
          <div className="rise lg:col-span-7">
            <p className="text-lg leading-relaxed text-ink-2">
              The calculators inside the app, as free pages: type in a blood test, a blood pressure, a VO₂max or a grip strength and see what the published
              models say. They run in your browser and send nothing anywhere.
            </p>
          </div>
        </div>
        <div className="mt-12">
          <ToolGroups rise />
        </div>
      </div>
    </section>
  );
}

/* ——— Download ——— */

const OS_ICON: Record<string, ReactNode> = {
  android: (
    <>
      <rect x="6.5" y="2.5" width="11" height="19" rx="2.2" />
      <path d="M10.5 18.5h3" />
    </>
  ),
  windows: <path d="M3 5.5l7-1v7H3zM11 4.3L21 3v8.5H11zM3 12.5h7v7l-7-1zM11 12.5h10V21l-10-1.3z" fill="currentColor" stroke="none" />,
  mac: (
    <path
      d="M16.4 12.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9s-1.8-.9-3-.8c-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.8-2.3.9-1.3 1.3-2.6 1.3-2.6s-2.5-1-2.5-3.8zM14.1 5.8c.6-.8 1.1-1.9 1-3-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-1 2.9 1 .1 2.1-.5 2.7-1.3z"
      fill="currentColor"
      stroke="none"
    />
  ),
  linux: (
    <>
      <path d="M12 3c-2.2 0-3.4 1.8-3.4 4.2 0 1.4-.6 2.6-1.6 4.1C5.6 13.3 5 15 5.6 17c.6 2 2.8 3.5 6.4 3.5s5.8-1.5 6.4-3.5c.6-2-.1-3.7-1.4-5.7-1-1.5-1.6-2.7-1.6-4.1C15.4 4.8 14.2 3 12 3z" />
      <path d="M10.3 8.2h.01M13.7 8.2h.01" strokeWidth="2.2" />
    </>
  ),
};

const RELEASED = new Date(`${RELEASE.date}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function Download() {
  return (
    <section id="download" aria-labelledby="download-title" className="border-t border-line py-20 sm:py-28">
      <div className={WRAP}>
        <div className="rise grid gap-6 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <Heading id="download-title">Get {SITE.name}.</Heading>
          </div>
          <div className="lg:col-span-6">
            <p className="text-lg leading-relaxed text-ink-2">
              Free, for Windows, macOS, Linux and Android. The desktop app brings its own local server, so there's nothing else to install for tracking,
              imports, backups or AI models. It checks for new versions and asks before installing one; nothing about you is sent when it checks. The
              Android app keeps everything on the phone, reads Health Connect, and runs Brain with your own API key or OpenRouter.
            </p>
            <p className="mt-3 text-sm text-ink-2">
              Version {RELEASE.version}, released {RELEASED}.{" "}
              <a href={RELEASE_PAGE} className={LINK}>
                Release notes and all files
              </a>
            </p>
          </div>
        </div>

        <ul className="mt-10 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {DOWNLOADS.map((d) => (
            <li key={d.os} className="rise flex flex-col rounded-xl border border-line bg-surface p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <svg
                  viewBox="0 0 24 24"
                  width="26"
                  height="26"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="shrink-0 text-ink"
                >
                  {OS_ICON[d.os]}
                </svg>
                <h3 className="font-serif text-3xl leading-none">{d.name}</h3>
              </div>
              <p className="mt-2 text-sm text-ink-2">{d.needs}</p>
              <div className="mt-5 flex flex-col gap-2">
                {d.files.map((f, i) => (
                  <a
                    key={f.href}
                    href={f.href}
                    className={`flex min-h-14 items-center justify-between gap-3 rounded-lg px-4 py-2.5 transition-[filter,background-color] duration-150 ${
                      i === 0 ? "bg-accent text-white hover:brightness-110" : "border border-line-strong text-ink hover:bg-sunken"
                    }`}
                  >
                    <span className="flex flex-col">
                      <span className="font-medium">{f.label}</span>
                      <span className={`text-sm ${i === 0 ? "text-white/80" : "text-ink-2"}`}>{f.detail}</span>
                    </span>
                    <svg
                      viewBox="0 0 24 24"
                      width="18"
                      height="18"
                      aria-hidden="true"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="shrink-0"
                    >
                      <path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19.5h14" />
                    </svg>
                  </a>
                ))}
              </div>
              {d.os === "android" && (
                // On a computer: scan it with the phone. A phone already has the button above.
                <div className="mt-4 hidden items-center gap-3 md:flex">
                  {/* biome-ignore lint/performance/noImgElement: a static export; next/image has nothing to optimise in an SVG. */}
                  <img src="/android-apk-qr.svg" alt="QR code for the Android app download" width="96" height="96" className="rounded-md border border-line bg-white p-1" />
                  <p className="text-sm leading-relaxed text-ink-2">Scan with your phone's camera.</p>
                </div>
              )}
              {d.tip && <p className="mt-4 text-sm leading-relaxed text-ink-2">{d.tip}</p>}
            </li>
          ))}
        </ul>

        <div className="rise mt-12 grid gap-10 lg:grid-cols-2">
          <div className="min-w-0 max-w-2xl">
            <h3 className="text-lg font-medium">The first time you open it</h3>
            <p className="mt-2 leading-relaxed text-ink-2">
              The app isn't signed with a paid Microsoft or Apple certificate yet, so your computer warns you once.
            </p>
            <ul className="mt-3 space-y-3 leading-relaxed text-ink-2">
              <li>
                <span className="font-medium text-ink">Windows:</span> if “Windows protected your PC” appears, click More info, then Run anyway.
              </li>
              <li>
                <span className="font-medium text-ink">Mac:</span> drag the app into Applications and open it. If macOS says it can't check the app, open System
                Settings → Privacy &amp; Security and click Open Anyway next to {SITE.name}. If it says the app “is damaged”, run this once in Terminal, then
                open it again:
                <code className="mt-2 block overflow-x-auto whitespace-pre rounded-lg border border-line bg-surface px-3 py-2 font-mono text-[13px] text-ink">
                  xattr -dr com.apple.quarantine "/Applications/Biomarker Tracker.app"
                </code>
              </li>
            </ul>
          </div>
          <div className="min-w-0 max-w-2xl">
            <h3 className="text-lg font-medium">Or run it from source</h3>
            <p className="mt-2 leading-relaxed text-ink-2">
              With{" "}
              <a href="https://bun.sh" className={LINK}>
                Bun
              </a>
              , on any computer:
            </p>
            <pre className="mt-3 overflow-x-auto rounded-xl border border-line bg-surface p-4 font-mono text-sm leading-relaxed">
              <code>{`git clone ${SITE.repo}.git
cd biomarker-tracker
bun install
bun run start   # http://localhost:4820`}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ——— FAQ ——— */

/** Also the page's FAQPage structured data, so keep every answer plain text. */
export const FAQ: { q: string; a: string }[] = [
  {
    q: "Is it free?",
    a: "Yes. Biomarker Tracker is free and open source, with no paid tier, no account and no ads. If you set up a cloud AI model for the assistant, that provider's own pricing applies; local models and everything else cost nothing.",
  },
  {
    q: "Is it open source?",
    a: "Yes, under the MIT licence. The app, its formulas, the knowledge base and the tests are all on GitHub. The data sets it ships with keep their own licences, listed in DATA-LICENSES.md.",
  },
  {
    q: "Can I try it without installing anything?",
    a: "Yes. The online demo runs the app in your browser with an example profile: five years of made-up results, habits and protocols. Everything works except Brain, the assistant, and anything you add stays in your browser.",
  },
  {
    q: "Why does Windows or macOS warn me when I open it?",
    a: "The app isn't signed with a paid Microsoft or Apple certificate yet, so the system can't vouch for it and warns you once. On Windows, click More info, then Run anyway. On a Mac, open System Settings, then Privacy & Security, and click Open Anyway. All of the code is on GitHub.",
  },
  {
    q: "Does it update itself?",
    a: "It checks for new versions and asks before installing one. Nothing about you is sent when it checks.",
  },
  {
    q: "Is this medical advice?",
    a: "No. It is not medical advice and not a medical device. It explains what your results mean and what the evidence says, but it never diagnoses, and never tells you to start or stop a medicine or how much to take. Talk to your doctor about any result that worries you.",
  },
  {
    q: "How is biological age worked out?",
    a: "With PhenoAge (Levine et al., 2018), which combines nine routine blood markers from the same blood draw (albumin, creatinine, glucose, CRP, lymphocytes, mean cell volume, red cell distribution width, alkaline phosphatase and white cell count) with your age. The app's version is checked against the paper and the BioAge R package. It is an estimate, and lowering it hasn't been shown to add years.",
  },
  {
    q: "Which labs and units does it read?",
    a: "Any lab. Every marker is converted to one unit, so tests from different labs line up on one chart. Lab report PDFs with text are read on your computer in English, German, Hungarian, French, Spanish and Italian. Photos and scanned reports are read by the AI model you set up. Either way, you check every value before it is saved.",
  },
  {
    q: "Can I import years of old lab reports at once?",
    a: "Yes. Choose all your PDFs and photos together. You get one review per blood test, oldest first; repeats are folded together, and where two reports disagree the app leaves the choice to you. PDFs with text are read on your computer; photos and scans are read by the AI model you set up, after you confirm.",
  },
  {
    q: "Does it help me keep to a routine?",
    a: "Yes. Write down a protocol or a habit and the dashboard lists what is planned for today, to tick off. A calendar shows what you did on which day, and a before-and-after result says how often you kept to the change. There are no streaks, and days before your first tick are never counted as missed.",
  },
  {
    q: "Can I import from Apple Health, Garmin, Oura or Whoop?",
    a: "Yes, from the exports of Apple Health, Fitbit, Google Fit, Samsung Health, Garmin, Oura, Whoop, Withings, Polar, Zepp and Huawei Health, or from any CSV. Files are read on your computer and never uploaded.",
  },
  {
    q: "Do I need an AI model?",
    a: "No. Tracking, charts, biological age, the doctor report and the knowledge pages all work with no model set up. The assistant, and reading photos of lab reports, are optional.",
  },
  {
    q: "Where is my data kept?",
    a: "In a folder per person on your own computer. Back one up as a .zip and load it on another computer. API keys stay in a separate file and are never put in backups.",
  },
  {
    q: "Does it work on a phone?",
    a: "Yes, on Android (9 or newer): the same app, with profiles kept on the phone, Health Connect for your watch's data and Brain with your own API key or OpenRouter. It's downloaded from GitHub, not Google Play. Syncing with the desktop app comes later. On an iPhone, the online demo works in the browser.",
  },
  {
    q: "Can I track my family too?",
    a: "Yes. One computer can hold several profiles, for a partner or parents, and you switch between them from the menu.",
  },
  {
    q: "Has a doctor reviewed it?",
    a: "Not yet. Evidence grades and wording are a developer's first draft, and the app says so. A clinician's review is on the roadmap.",
  },
];

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="border-t border-line bg-surface">
      <div className={`${WRAP} grid gap-10 py-20 sm:py-28 lg:grid-cols-12`}>
        <div className="lg:col-span-4">
          <Heading id="faq-title">Questions.</Heading>
        </div>
        <div className="lg:col-span-8">
          {FAQ.map((f) => (
            <details key={f.q} className="group border-b border-line first:border-t">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-medium [&::-webkit-details-marker]:hidden">
                <h3>{f.q}</h3>
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  aria-hidden="true"
                  className="shrink-0 text-ink-2 transition-transform duration-150 group-open:rotate-45"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </summary>
              <p className="max-w-2xl pb-5 leading-relaxed text-ink-2">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ——— Footer ——— */

const FOOTER_LINKS: [string, string][] = [
  ["Download", "/#download"],
  ["Online demo", SITE.demo],
  ["Calculators", "/calculators"],
  ["Marker guides", "/markers"],
  ["GitHub", SITE.repo],
  ["MIT licence", inRepo("LICENSE")],
  ["Privacy", inRepo("PRIVACY.md")],
  ["Medical disclosure", inRepo("MEDICAL-DISCLOSURE.md")],
  ["Data licences", inRepo("DATA-LICENSES.md")],
];

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className={`${WRAP} py-12`}>
        <p className="font-medium">Not medical advice. Not a medical device.</p>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-2">
          For information and personal record-keeping, not for diagnosis or treatment. Not yet
          reviewed by a clinician. Reference ranges, evidence grades and estimates such as
          biological age are general and may not apply to you. Talk to your doctor about any result
          that worries you, and before changing medicines or supplements.
        </p>
        <nav aria-label="Links" className="mt-8">
          <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
            {FOOTER_LINKS.map(([label, href]) => (
              <li key={label}>
                <a href={href} className={`${LINK} inline-flex min-h-11 items-center`}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-sm text-ink-2">
          <Logo />
          <p>
            Made by{" "}
            <a href={SITE.maker.url} className={LINK}>
              {SITE.maker.name}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
