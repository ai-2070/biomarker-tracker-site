"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";

/*
 * Brain, drawn in the app's own style, answering on a loop. Brain is opened, a
 * question is typed, the four steps it runs appear one by one (worded as the
 * app's TOOL_TEXT, and "Using <server>: <tool>" for an MCP server), the answer
 * streams in with its citations checked, and the pointer opens each study's
 * preview card, as the app's PaperLink does.
 *
 * Each loop is a different conversation on a different kind of model,
 * matching the cards beside it and picked from Brain's model menu in between,
 * over the app page the question comes from. The person is the example
 * profile, so every result is made up: ferritin 9 → 58 µg/L after iron is the
 * app's demo.ts story, the biological ages are what PhenoAge gives for the
 * hero's two blood tests, and the magnesium question starts from the app's
 * evidence map. The six studies are real; their details were checked on
 * Europe PMC.
 */

type Study = { title: string; meta: string; authors: string };
type Line = { text: string; cite?: string };
type Script = {
  model: string;
  kind: number;
  question: string;
  bubble: string[];
  phoneBubble: string[];
  /* What is behind Brain: a marker card on the dashboard, or the evidence map the question came from. */
  page: "ferritin" | "bioage" | "evidence";
  steps: string[];
  answer: Line[];
  phoneAnswer: Line[];
  studies: Record<string, Study>;
};

export const SCRIPTS: Script[] = [
  {
    model: "Mistral (EU) · Mistral Large 4",
    kind: 0,
    question: "My ferritin was low. What does research say about keeping it up with food?",
    bubble: ["My ferritin was low. What does research say", "about keeping it up with food?"],
    phoneBubble: ["My ferritin was low. What does", "research say about keeping it", "up with food?"],
    page: "ferritin",
    steps: ["Read a marker's history and knowledge entry", "Read your protocols", "Searched Europe PMC", "Read a study on Europe PMC"],
    answer: [
      { text: "Your ferritin went from 9 to 58 µg/L after you started iron, and has" },
      { text: "stayed in the usual range since. To help keep it there with food:" },
      { text: "• Iron from meat and fish is taken up best. Vitamin C in the same" },
      { text: "   meal raises how much plant iron you absorb", cite: "PMID:2507689" },
      { text: "• Tea and coffee with a meal lower it, so have them between meals", cite: "PMID:10999016" },
    ],
    phoneAnswer: [
      { text: "Your ferritin went from 9 to 58 µg/L" },
      { text: "after you started iron, and has stayed" },
      { text: "in the usual range since. With food:" },
      { text: "• Iron from meat and fish is taken up" },
      { text: "   best. Vitamin C in the same meal" },
      { text: "   raises plant iron absorbed", cite: "PMID:2507689" },
      { text: "• Tea and coffee with a meal lower it," },
      { text: "   so have them between meals", cite: "PMID:10999016" },
    ],
    studies: {
      "PMID:2507689": {
        title: "The role of vitamin C in iron absorption.",
        meta: "1989 · Int J Vitam Nutr Res Suppl",
        authors: "Hallberg L, Brune M, Rossander L.",
      },
      "PMID:10999016": {
        title: "Inhibition of non-haem iron absorption in man by polyphenolic-containing beverages.",
        meta: "1999 · Clinical trial · Br J Nutr",
        authors: "Hurrell RF, Reddy M, Cook JD.",
      },
    },
  },
  {
    model: "Ollama · gemma3:27b",
    kind: 1,
    question: "Why did my biological age go down this year?",
    bubble: ["Why did my biological age go down this year?"],
    phoneBubble: ["Why did my biological age", "go down this year?"],
    page: "bioage",
    steps: ["Checked your biological age estimate", "Read the app's summary of a blood test", "Followed a skill", "Read a study on Europe PMC"],
    answer: [
      { text: "Your biological age went from 40.6 to 38.4 years, while you got a year" },
      { text: "older (47.6). The app worked it out from your blood tests: lower RDW" },
      { text: "(13.1 → 12.9%), CRP (1.4 → 0.9 mg/L) and glucose did most of it." },
      { text: "• PhenoAge is Levine and colleagues' formula from nine markers", cite: "PMID:29676998" },
      { text: "• It predicted death and disease across groups in NHANES IV", cite: "PMID:30596641" },
    ],
    phoneAnswer: [
      { text: "Your biological age went from 40.6" },
      { text: "to 38.4 years, while you got a year" },
      { text: "older (47.6). Lower RDW, CRP (1.4 →" },
      { text: "0.9 mg/L) and glucose did most of it." },
      { text: "• PhenoAge is Levine and" },
      { text: "   colleagues' formula", cite: "PMID:29676998" },
      { text: "• It predicted death and disease" },
      { text: "   in NHANES IV", cite: "PMID:30596641" },
    ],
    studies: {
      "PMID:29676998": {
        title: "An epigenetic biomarker of aging for lifespan and healthspan.",
        meta: "2018 · Aging (Albany NY)",
        authors: "Levine ME, Lu AT, Quach A, Chen BH, et al.",
      },
      "PMID:30596641": {
        title: "A new aging measure captures morbidity and mortality risk across diverse subpopulations from NHANES IV: A cohort study.",
        meta: "2018 · PLoS Med",
        authors: "Liu Z, Kuo PL, Horvath S, Crimmins E, et al.",
      },
    },
  },
  {
    model: "Claude Code · Claude Sonnet 5.5",
    kind: 2,
    question: "Is magnesium worth trying for sleep? What does the research actually say?",
    bubble: ["Is magnesium worth trying for sleep? What does", "the research actually say?"],
    phoneBubble: ["Is magnesium worth trying for", "sleep? What does the research", "actually say?"],
    page: "evidence",
    steps: [
      "Followed a skill",
      "Read the vitamins and minerals knowledge base",
      "Using PubMed and Europe PMC: pubmed_search_articles",
      "Read a study on Europe PMC",
    ],
    answer: [
      { text: "It may help a little. Trials are small, but several found a benefit:" },
      { text: "• In older adults with insomnia, falling asleep took 17 min less", cite: "PMID:33865376" },
      { text: "• In adults sleeping poorly, insomnia scores improved modestly", cite: "PMID:40918053" },
      { text: "Reviews rate the evidence low, so expect a small effect, if any. It may" },
      { text: "help more if you eat little magnesium. If you try it, log it as a habit." },
    ],
    phoneAnswer: [
      { text: "It may help a little. Trials are" },
      { text: "small, but several found a benefit:" },
      { text: "• Older adults with insomnia fell" },
      { text: "   asleep 17 min faster", cite: "PMID:33865376" },
      { text: "• Adults sleeping poorly improved" },
      { text: "   modestly", cite: "PMID:40918053" },
      { text: "Expect a small effect, if any. If you" },
      { text: "try it, log it as a habit." },
    ],
    studies: {
      "PMID:33865376": {
        title: "Oral magnesium supplementation for insomnia in older adults: a Systematic Review & Meta-Analysis.",
        meta: "2021 · Meta-analysis · BMC Complement Med Ther",
        authors: "Mah J, Pitre T.",
      },
      "PMID:40918053": {
        title: "Magnesium Bisglycinate Supplementation in Healthy Adults Reporting Poor Sleep: A Randomized, Placebo-Controlled Trial.",
        meta: "2025 · Clinical trial · Nat Sci Sleep",
        authors: "Schuster J, Cycelskij I, Lopresti A, Hahn A.",
      },
    },
  },
];

/*
 * The loop, one step at a time. Between conversations the page behind changes,
 * Brain is opened and the next model is picked from the composer's model menu,
 * so the change of model is something you see happen. DURATION is how long
 * each step holds.
 */
const S = {
  rest: 0, // the page behind, fading over to the next conversation's
  point: 1, // the pointer goes to Ask Brain
  open: 2, // pressed: Brain opens
  toModel: 3, // the pointer goes to the model chip
  menu: 4, // pressed: the menu opens, the last model ticked
  pick: 5, // the pointer goes to the next model
  type: 6, // picked: the menu closes and the question is typed
  send: 7,
  step0: 8, // 8–11: the four steps
  write: 12,
  done: 13, // the steps fold away; the pointer goes to the first study
  cite1: 14, // its preview
  cite2: 15, // the second study's
  close: 16,
} as const;
const DURATION = [1700, 700, 650, 650, 750, 650, 2000, 500, 800, 800, 900, 800, 2000, 800, 2600, 2600, 700];
const FINAL = S.cite1;
const TYPE_MS = 1700;
const WRITE_MS = 1800;

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const fade = (on: boolean, ms = 300, delay = 0) => ({
  opacity: on ? 1 : 0,
  transition: `opacity ${ms}ms ${EASE} ${on ? delay : 0}ms`,
});

/** Grows from 0 to 1 over `ms` while `on`, and is 1 when the visitor wants no motion. */
function useProgress(on: boolean, ms: number, still: boolean) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (still || !on) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / ms);
      setT(p);
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    // Back to the start for the next loop.
    return () => {
      cancelAnimationFrame(frame);
      setT(0);
    };
  }, [on, ms, still]);
  return still ? 1 : on ? t : 0;
}

/** Which step is showing, which conversation this loop plays, and how far the typing and the answer are. */
export function useBrainLoop() {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [round, setRound] = useState(0);
  const [visible, setVisible] = useState(false);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setStill(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (still || !visible) return;
    const timer = setTimeout(() => {
      if (step === DURATION.length - 1) setRound((r) => (r + 1) % SCRIPTS.length);
      setStep((s) => (s + 1) % DURATION.length);
    }, DURATION[step]);
    return () => clearTimeout(timer);
  }, [step, visible, still]);

  const s = still ? FINAL : step;
  const typed = useProgress(s >= S.type, TYPE_MS, still);
  const written = useProgress(s >= S.write, WRITE_MS, still);
  const index = still ? 0 : round;
  // Until the next model is picked, the composer (and the cards beside the demo) still show the last one.
  const prev = still ? SCRIPTS[index] : SCRIPTS[(index + SCRIPTS.length - 1) % SCRIPTS.length];
  const chosen = s >= S.type ? SCRIPTS[index] : prev;
  return { ref, frame: { s, still, typed, written, script: SCRIPTS[index], index, chosen } };
}

export type BrainFrame = ReturnType<typeof useBrainLoop>["frame"];

/** The app's Brain icon (icons.tsx), drawn at 24 units. */
function BrainGlyph({ x, y, size, color = "var(--accent)" }: { x: number; y: number; size: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 24})`} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 5.5a3 3 0 0 0-5.6-1.4A3 3 0 0 0 4 8.6a3.2 3.2 0 0 0 .3 5.7A3.4 3.4 0 0 0 9 19.6a2.9 2.9 0 0 0 3-1.4Z" />
      <path d="M12 5.5a3 3 0 0 1 5.6-1.4A3 3 0 0 1 20 8.6a3.2 3.2 0 0 1-.3 5.7 3.4 3.4 0 0 1-4.7 5.3 2.9 2.9 0 0 1-3-1.4" />
      <path d="M12 5.5v12.7M8.5 9.5a2.5 2.5 0 0 0 1.5 2.3M15.5 9.5a2.5 2.5 0 0 1-1.5 2.3M7.5 15h1.5M16.5 15H15" />
    </g>
  );
}

/**
 * Where each citation chip sits, measured from its text once the fonts are in
 * (SVG text can't carry a background), and again for each conversation.
 */
function useChipBoxes(svg: React.RefObject<SVGSVGElement | null>, index: number) {
  const [boxes, setBoxes] = useState<Record<string, DOMRect>>({});
  useLayoutEffect(() => {
    const measure = () => {
      const el = svg.current;
      if (!el) return;
      const next: Record<string, DOMRect> = {};
      for (const t of el.querySelectorAll<SVGTSpanElement>("[data-cite]")) {
        next[t.dataset.cite ?? ""] = t.getBBox();
      }
      setBoxes(next);
    };
    measure();
    void document.fonts?.ready.then(measure);
  }, [svg, index]);
  return boxes;
}

/** The answer lines, revealed word by word as `written` runs from 0 to 1, with checked citation chips. */
function Answer({
  lines,
  x,
  y,
  lead,
  size,
  written,
  boxes,
  openCite,
}: {
  lines: Line[];
  x: number;
  y: number;
  lead: number;
  size: number;
  written: number;
  boxes: Record<string, DOMRect>;
  openCite?: string;
}) {
  const words = lines.map((l) => l.text.split(" ").length + (l.cite ? 1 : 0));
  const total = words.reduce((a, b) => a + b, 0);
  const shown = Math.round(written * total);
  const before = words.map((_, i) => words.slice(0, i).reduce((a, b) => a + b, 0));
  return (
    <g className="font-sans">
      {lines.map((l, i) => {
        const take = Math.max(0, Math.min(words[i], shown - before[i]));
        const parts = l.text.split(" ");
        const said = Math.min(take, parts.length);
        const citeShown = !!l.cite && take === words[i];
        const box = l.cite ? boxes[l.cite] : undefined;
        return (
          <Fragment key={`${l.text}-${i}`}>
            {l.cite && box && (
              <rect
                x={box.x - 4}
                y={box.y - 1.5}
                width={box.width + 8}
                height={box.height + 3}
                rx="3.5"
                fill="var(--accent-soft)"
                stroke={openCite === l.cite ? "var(--accent)" : "none"}
                strokeWidth="1"
                style={fade(citeShown, 200)}
              />
            )}
            <text x={x} y={y + i * lead} fontSize={size} fill="var(--ink)" xmlSpace="preserve">
              {/* The whole line is always laid out, the unwritten part invisible, so the measured chip is where it ends up. */}
              <tspan>{parts.slice(0, said).join(" ")}</tspan>
              <tspan fillOpacity="0">
                {said > 0 && said < parts.length ? " " : ""}
                {parts.slice(said).join(" ")}
              </tspan>
              {l.cite && (
                <tspan data-cite={l.cite} dx="8" className="font-mono" fontSize={size - 1.5} fill="var(--accent)" style={fade(citeShown, 200)}>
                  {l.cite}
                </tspan>
              )}
            </text>
          </Fragment>
        );
      })}
    </g>
  );
}

/** The live turn's steps: a dot while running, a tick when done. */
function Steps({ steps, s, x, y, size, lead, max = 99 }: { steps: string[]; s: number; x: number; y: number; size: number; lead: number; max?: number }) {
  return (
    <g className="font-sans" fontSize={size}>
      <line x1={x} x2={x} y1={y - size} y2={y + (steps.length - 1) * lead + 4} stroke="var(--line)" strokeWidth="2" style={fade(s >= S.step0)} />
      {steps.map((label, i) => {
        const at = S.step0 + i;
        const done = s > at;
        return (
          <g key={label} style={fade(s >= at, 260)}>
            {done ? (
              <path
                d={`M${x + 9} ${y + i * lead - 3.5}l2.5 2.5 5-5.5`}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : (
              <circle cx={x + 12} cy={y + i * lead - 3.5} r="2.2" fill="var(--accent)" className={s === at ? "brain-pulse" : undefined} />
            )}
            <text x={x + 22} y={y + i * lead} fill="var(--ink-2)">
              {label.length > max ? `${label.slice(0, max - 1)}…` : label}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/** "Brain is looking things up…" under the steps, then "Writing…" under the answer. */
function Status({ s, x, y, writingY }: { s: number; x: number; y: number; writingY: number }) {
  const dy = s >= S.write ? writingY - y : 0;
  return (
    <g style={{ ...fade(s >= S.step0 && s <= S.write), transform: `translateY(${dy}px)`, transition: `opacity 300ms ${EASE}, transform 300ms ${EASE}` }}>
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={x + 4 + i * 8} cy={y - 3.5} r="2.6" fill="var(--accent)" className="brain-dot" style={{ animationDelay: `${i * 160}ms` }} />
      ))}
      <text x={x + 32} y={y} fontSize="10" fill="var(--ink-2)" className="font-sans">
        {s >= S.write ? "Writing…" : "Brain is looking things up…"}
      </text>
    </g>
  );
}

/** The paper preview card, as PaperLink shows it: title, year and journal, authors, the record's source. */
function Preview({ study, x, y, w, size, lift }: { study: Study; x: number; y: number; w: number; size: number; lift: string }) {
  const perLine = Math.floor((w - 28) / (size * 0.56));
  const title: string[] = [""];
  for (const word of study.title.split(" ")) {
    const last = title[title.length - 1];
    const joined = `${last} ${word}`.trim();
    if (joined.length > perLine) title.push(word);
    else title[title.length - 1] = joined;
  }
  const lead = size + 4;
  const h = 30 + title.length * lead + 58;
  return (
    <g className="font-sans">
      <rect x={x} y={y - h} width={w} height={h} rx="10" fill="var(--surface)" stroke="var(--line)" filter={`url(#${lift})`} />
      {title.map((t, i) => (
        <text key={t} x={x + 14} y={y - h + 26 + i * lead} fontSize={size} fontWeight="600" fill="var(--ink)">
          {t}
        </text>
      ))}
      <text x={x + 14} y={y - h + 34 + title.length * lead} fontSize={size - 1.5} fill="var(--ink-2)">
        {study.meta}
      </text>
      <text x={x + 14} y={y - h + 50 + title.length * lead} fontSize={size - 1.5} fill="var(--ink-2)">
        {study.authors}
      </text>
      <line x1={x + 14} x2={x + w - 14} y1={y - 28} y2={y - 28} stroke="var(--line)" />
      <text x={x + 14} y={y - 12} fontSize={size - 2.5} fill="var(--ink-2)">
        Europe PMC · bibliographic record
      </text>
      <text x={x + w - 14} y={y - 12} textAnchor="end" fontSize={size - 2.5} fontWeight="500" fill="var(--accent)" textDecoration="underline">
        Open source
      </text>
    </g>
  );
}


const typedText = (script: Script, t: number) => script.question.slice(0, Math.round(t * script.question.length));

const SUGGESTIONS = [
  "Which of my results are outside the usual range?",
  "Explain my biological age estimate.",
  "What does research say about raising low ferritin with food?",
];

/* Where a press happens: Ask Brain, the model chip, the picked model, Send. */
const PRESSES = new Set<number>([S.open, S.menu, S.type, S.send]);

type Spots = Record<"rest" | "brain" | "model" | "item" | "send" | "working" | "cite1" | "cite2" | "close", [number, number]>;

/** Where the pointer (or finger) is at each step. */
function pointerAt(s: number, at: Spots): [number, number] {
  if (s === S.rest) return at.rest;
  if (s <= S.open) return at.brain;
  if (s <= S.menu) return at.model;
  if (s <= S.type) return at.item;
  if (s === S.send) return at.send;
  if (s <= S.write) return at.working;
  if (s <= S.cite1) return at.cite1;
  if (s === S.cite2) return at.cite2;
  return at.close;
}

const MENU_HINTS = ["Zero retention", "On this computer", "Your own login"];
const MENU_ROW = 28;
const MENU_HEAD = 26;
const menuTop = (bottom: number) => bottom - (MENU_HEAD + SCRIPTS.length * MENU_ROW + 8);
const menuRow = (bottom: number, kind: number) => menuTop(bottom) + MENU_HEAD + kind * MENU_ROW;

/**
 * The composer's model menu: the three models, the one in use ticked. It opens
 * on the press, the pointer moves to the next model, and it closes as that one
 * is picked.
 */
function ModelMenu({
  s,
  still,
  chosen,
  x,
  bottom,
  w,
  size,
  lift = "brain-lift",
}: {
  s: number;
  still: boolean;
  chosen: Script;
  x: number;
  bottom: number;
  w: number;
  size: number;
  lift?: string;
}) {
  if (still) return null;
  const open = s === S.menu || s === S.pick;
  const top = menuTop(bottom);
  const next = (chosen.kind + (s >= S.type ? 0 : 1)) % SCRIPTS.length;
  const hover = s === S.pick || s === S.type;
  const delay = open ? 0 : 280;
  return (
    <g
      style={{
        opacity: open ? 1 : 0,
        transform: `translateY(${open ? 0 : 6}px)`,
        transition: `opacity 220ms ${EASE} ${delay}ms, transform 220ms ${EASE} ${delay}ms`,
        pointerEvents: "none",
      }}
      className="font-sans"
    >
      <rect x={x} y={top} width={w} height={bottom - top} rx="10" fill="var(--surface)" stroke="var(--line)" filter={`url(#${lift})`} />
      <text x={x + 12} y={top + 17} className="font-mono" fontSize="7.5" letterSpacing="1.2" fill="var(--ink-2)">
        MODEL
      </text>
      {SCRIPTS.map((m, i) => {
        const y = menuRow(bottom, i);
        return (
          <g key={m.model}>
            <rect
              x={x + 5}
              y={y}
              width={w - 10}
              height={MENU_ROW - 2}
              rx="6"
              fill={hover && i === next ? "var(--sunken)" : "transparent"}
              style={{ transition: "fill 150ms" }}
            />
            {i === chosen.kind && (
              <path
                d={`M${x + 12} ${y + 13}l2.5 2.5 5-5.5`}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            <text x={x + 26} y={y + 17} className="font-mono" fontSize={size} fill="var(--ink)">
              {m.model}
            </text>
            <text x={x + w - 12} y={y + 17} textAnchor="end" fontSize={size - 0.5} fill="var(--ink-2)">
              {MENU_HINTS[i]}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/* ——— The pages behind Brain ——— */

/*
 * The ferritin marker page: the latest result, the change since the last
 * test, and every result against the reference range (15–150 µg/L for a
 * typical adult), the two below it in red. The values are the example
 * profile's (demo.ts), one test every six months to Sep 29, 2026.
 */
const FERRITIN = [24, 18, 13, 9, 21, 38, 49, 55, 52, 58];
const FERRITIN_RANGE: [number, number] = [15, 150];
const RED = "#b93a26";

function FerritinChart({ x, w, base, scale }: { x: number; w: number; base: number; scale: number }) {
  const px = (i: number) => x + (i / (FERRITIN.length - 1)) * w;
  const py = (v: number) => base - v * scale;
  return (
    <g>
      {[0, 50, 100, 150, 200].map((v) => (
        <g key={v}>
          <line x1={x - 6} x2={x + w + 6} y1={py(v)} y2={py(v)} stroke="var(--line)" />
          <text x={x - 12} y={py(v) + 3} textAnchor="end" className="font-mono" fontSize="7.5" fill="var(--ink-2)">
            {v}
          </text>
        </g>
      ))}
      <rect x={x} y={py(FERRITIN_RANGE[1])} width={w} height={(FERRITIN_RANGE[1] - FERRITIN_RANGE[0]) * scale} fill="var(--accent)" opacity="0.08" />
      <path
        d={FERRITIN.map((v, i) => `${i ? "L" : "M"}${px(i).toFixed(1)} ${py(v).toFixed(1)}`).join(" ")}
        fill="none"
        stroke="var(--chart-line)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {FERRITIN.map((v, i) => (
        <circle key={i} cx={px(i)} cy={py(v)} r={v < FERRITIN_RANGE[0] ? 3.6 : 2.8} fill={v < FERRITIN_RANGE[0] ? RED : "var(--chart-line)"} />
      ))}
      {[2023, 2024, 2025, 2026].map((year, i) => (
        <text key={year} x={px(1.6 + i * 2)} y={base + 14} textAnchor="middle" className="font-mono" fontSize="7.5" fill="var(--ink-2)">
          {year}
        </text>
      ))}
    </g>
  );
}

function InRange({ x, y }: { x: number; y: number }) {
  return (
    <g className="font-sans">
      <rect x={x} y={y} width="66" height="20" rx="10" fill="var(--accent-soft)" />
      <path d={`M${x + 10} ${y + 10}l2.5 2.5 5-5.5`} fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <text x={x + 23} y={y + 13.5} fontSize="9" fontWeight="500" fill="var(--accent)">
        In range
      </text>
    </g>
  );
}

function FerritinDesktop() {
  return (
    <g className="font-sans">
      <text x="24" y="70" fontSize="9.5" fill="var(--ink-2)">
        ← All results
      </text>
      <text x="24" y="100" className="font-serif" fontSize="26" fill="var(--ink)">
        Ferritin
      </text>
      <rect x="16" y="112" width="608" height="312" rx="10" fill="var(--surface)" stroke="var(--line)" />
      <text x="34" y="136" fontSize="9.5" fill="var(--ink-2)">
        Latest result, Sep 29, 2026
      </text>
      <text x="32" y="174" fill="var(--ink)">
        <tspan className="font-serif" fontSize="40">
          58
        </tspan>
        <tspan dx="6" className="font-serif" fontSize="13" fill="var(--ink-2)">
          µg/L
        </tspan>
      </text>
      <InRange x={540} y={126} />
      <text x="34" y="198" fontSize="10" fill="var(--ink)">
        <tspan fontWeight="600">+6 µg/L (+11.5 %)</tspan> since the previous result on Mar 31, 2026.
      </text>
      <text x="34" y="213" fontSize="9" fill="var(--ink-2)">
        Across all 10 results, the average change is about +10.8 µg/L per year.
      </text>
      <FerritinChart x={62} w={540} base={398} scale={0.8} />
    </g>
  );
}

function FerritinPhone() {
  return (
    <g className="font-sans">
      <text x="16" y="70" fontSize="9.5" fill="var(--ink-2)">
        ← All results
      </text>
      <text x="16" y="100" className="font-serif" fontSize="24" fill="var(--ink)">
        Ferritin
      </text>
      <rect x="12" y="112" width="276" height="436" rx="12" fill="var(--surface)" stroke="var(--line)" />
      <text x="26" y="136" fontSize="9.5" fill="var(--ink-2)">
        Latest result, Sep 29, 2026
      </text>
      <text x="24" y="176" fill="var(--ink)">
        <tspan className="font-serif" fontSize="40">
          58
        </tspan>
        <tspan dx="6" className="font-serif" fontSize="13" fill="var(--ink-2)">
          µg/L
        </tspan>
      </text>
      <InRange x={208} y={124} />
      <text x="26" y="202" fontSize="9.5" fill="var(--ink)">
        <tspan fontWeight="600">+6 µg/L (+11.5 %)</tspan> since Mar 31, 2026.
      </text>
      <text x="26" y="217" fontSize="8.5" fill="var(--ink-2)">
        Average change about +10.8 µg/L per year.
      </text>
      <FerritinChart x={46} w={222} base={510} scale={1.25} />
    </g>
  );
}

/*
 * The biological age page: all three estimates, and their lines against
 * calendar age. PhenoAge is the hero's (worked out from its blood tests);
 * heart and fitness age are the example profile's.
 */
const HEART = "#2f6bd6";
const FITNESS = "#c2417a";
const AGES: { label: string; value: string; vs: string; color: string; shape: "dot" | "square" | "diamond" }[] = [
  { label: "PHENOAGE (BLOOD TESTS)", value: "38.4", vs: "−9.2 vs calendar age 47.6", color: "var(--chart-line)", shape: "dot" },
  { label: "HEART AGE", value: "46.9", vs: "−0.7 vs calendar age 47.6", color: HEART, shape: "square" },
  { label: "FITNESS AGE", value: "51.0", vs: "+3.4 vs calendar age 47.6", color: FITNESS, shape: "diamond" },
];
const BLOOD_AGES: [number, number][] = [
  [2022.2, 42.1],
  [2022.9, 42.6],
  [2023.6, 43.9],
  [2024.3, 41.8],
  [2025.0, 41.2],
  [2025.76, 40.6],
  [2026.75, 38.4],
];
const HEART_AGES: [number, number][] = [
  [2025.0, 48.6],
  [2025.3, 49.6],
  [2025.6, 48.4],
  [2025.9, 48.1],
  [2026.2, 47.9],
  [2026.5, 47.6],
  [2026.8, 46.9],
];
const FITNESS_AGES: [number, number][] = [
  [2025.0, 54.4],
  [2025.2, 56.6],
  [2025.45, 55.1],
  [2025.7, 55.9],
  [2025.95, 53.8],
  [2026.2, 52.4],
  [2026.45, 51.5],
  [2026.6, 52.9],
  [2026.8, 51.0],
];
const BIRTH_YEAR = 1979.15;

function Shape({ shape, x, y, r, color }: { shape: "dot" | "square" | "diamond"; x: number; y: number; r: number; color: string }) {
  if (shape === "dot") return <circle cx={x} cy={y} r={r} fill={color} />;
  if (shape === "square") return <rect x={x - r} y={y - r} width={r * 2} height={r * 2} fill={color} />;
  return <path d={`M${x} ${y - r * 1.3}L${x + r * 1.3} ${y}L${x} ${y + r * 1.3}L${x - r * 1.3} ${y}Z`} fill={color} />;
}

function AgesChart({ x, w, base, scale, labels }: { x: number; w: number; base: number; scale: number; labels: boolean }) {
  const px = (year: number) => x + ((year - 2022) / 5) * w;
  const py = (years: number) => base - (years - 30) * scale;
  const line = (pts: [number, number][]) => pts.map(([a, b], i) => `${i ? "L" : "M"}${px(a).toFixed(1)} ${py(b).toFixed(1)}`).join(" ");
  const series: [string, [number, number][], string, "dot" | "square" | "diamond"][] = [
    ["Blood", BLOOD_AGES, "var(--chart-line)", "dot"],
    ["Heart", HEART_AGES, HEART, "square"],
    ["Fitness", FITNESS_AGES, FITNESS, "diamond"],
  ];
  return (
    <g>
      {[30, 40, 50, 60].map((v) => (
        <g key={v}>
          <line x1={x - 6} x2={x + w} y1={py(v)} y2={py(v)} stroke="var(--line)" />
          <text x={x - 12} y={py(v) + 3} textAnchor="end" className="font-mono" fontSize="7.5" fill="var(--ink-2)">
            {v}
          </text>
        </g>
      ))}
      <path d={`M${px(2022)} ${py(2022 - BIRTH_YEAR)} L${px(2026.95)} ${py(2026.95 - BIRTH_YEAR)}`} stroke="var(--ink-2)" strokeWidth="1.1" strokeDasharray="4 4" fill="none" />
      {series.map(([name, pts, color, shape]) => (
        <g key={name}>
          <path d={line(pts)} fill="none" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
          {pts.map(([a, b]) => (
            <Shape key={a} shape={shape} x={px(a)} y={py(b)} r={2.3} color={color} />
          ))}
          {labels && (
            <text x={px(pts[pts.length - 1][0]) + 8} y={py(pts[pts.length - 1][1]) + 3} fontSize="8.5" fill={color} className="font-sans">
              {name} {pts[pts.length - 1][1].toFixed(1)}
            </text>
          )}
        </g>
      ))}
      {[2023, 2024, 2025, 2026].map((year) => (
        <text key={year} x={px(year)} y={base + 14} textAnchor="middle" className="font-mono" fontSize="7.5" fill="var(--ink-2)">
          {year}
        </text>
      ))}
    </g>
  );
}

function BioAgeDesktop() {
  return (
    <g className="font-sans">
      <text x="24" y="84" className="font-serif" fontSize="26" fill="var(--ink)">
        Biological age
      </text>
      <text x="24" y="102" fontSize="9.5" fill="var(--ink-2)">
        Three estimates: PhenoAge from 9 blood markers, heart age and fitness age. All are estimates, not verdicts.
      </text>
      <rect x="16" y="112" width="608" height="312" rx="10" fill="var(--surface)" stroke="var(--line)" />
      {AGES.map((a, i) => (
        <g key={a.label}>
          <Shape shape={a.shape} x={38 + i * 196} y={133} r={2.6} color={a.color} />
          <text x={46 + i * 196} y="136" className="font-mono" fontSize="7.5" letterSpacing="1.2" fill="var(--ink-2)">
            {a.label}
          </text>
          <text x={33 + i * 196} y="168" fill="var(--ink)">
            <tspan className="font-serif" fontSize="30">
              {a.value}
            </tspan>
            <tspan dx="5" fontSize="10" fill="var(--ink-2)">
              years
            </tspan>
          </text>
          <text x={34 + i * 196} y="185" fontSize="9" fill="var(--ink-2)">
            {a.vs}
          </text>
        </g>
      ))}
      <AgesChart x={62} w={480} base={398} scale={6.4} labels />
    </g>
  );
}

function BioAgePhone() {
  return (
    <g className="font-sans">
      <text x="16" y="84" className="font-serif" fontSize="24" fill="var(--ink)">
        Biological age
      </text>
      <rect x="12" y="98" width="276" height="450" rx="12" fill="var(--surface)" stroke="var(--line)" />
      {AGES.map((a, i) => {
        const y = 128 + i * 50;
        return (
          <g key={a.label}>
            <Shape shape={a.shape} x={30} y={y - 3} r={2.5} color={a.color} />
            <text x="38" y={y} className="font-mono" fontSize="7.5" letterSpacing="1.2" fill="var(--ink-2)">
              {a.label}
            </text>
            <text x="25" y={y + 28} fill="var(--ink)">
              <tspan className="font-serif" fontSize="26">
                {a.value}
              </tspan>
              <tspan dx="5" fontSize="9.5" fill="var(--ink-2)">
                years
              </tspan>
            </text>
            <text x="160" y={y + 26} fontSize="8.5" fill="var(--ink-2)">
              {a.vs}
            </text>
          </g>
        );
      })}
      <AgesChart x={42} w={200} base={520} scale={7.6} labels={false} />
    </g>
  );
}

function PageDesktop({ page }: { page: Script["page"] }) {
  if (page === "ferritin") return <FerritinDesktop />;
  if (page === "bioage") return <BioAgeDesktop />;
  return <EvidenceDesktop />;
}

function PagePhone({ page }: { page: Script["page"] }) {
  if (page === "ferritin") return <FerritinPhone />;
  if (page === "bioage") return <BioAgePhone />;
  return <EvidencePhone />;
}

/*
 * The magnesium page's "How the evidence was found", from the app's evidence
 * map (knowledge/evidence-maps/magnesium.json, built Oct 29, 2026): the search
 * counts, the outcome tabs with Sleep open, and its reviews and trials by
 * year. Its chosen review for sleep is Mah 2021, which Brain cites.
 */
const MG_TILES: [string, string, string][] = [
  ["13,811", "records mention", "magnesium"],
  ["1,327", "reviews, trials or", "guidelines, all read"],
  ["429 · 800", "reviews · trials", "in people"],
  ["70 · 4", "animal studies · retracted", "papers left out"],
];
const MG_TABS = ["Blood pressure", "Night-time leg cramps", "Sleep", "Migraine prevention", "Blood sugar"];
/* Each tab's label, left edge and width, laid out in a row. */
const MG_TAB_X = MG_TABS.map((t, i): [string, number, number] => [
  t,
  34 + MG_TABS.slice(0, i).reduce((x, u) => x + u.length * 5.3 + 24, 0),
  t.length * 5.3 + 20,
]);
const MG_SLEEP: [number, number, number][] = [
  [2010, 0, 1],
  [2011, 0, 1],
  [2017, 0, 1],
  [2020, 0, 1],
  [2021, 1, 0],
  [2022, 1, 0],
  [2023, 1, 1],
  [2024, 2, 3],
  [2025, 0, 2],
  [2026, 1, 1],
];

/** Reviews (dark) stacked on trials (light), one bar per year from 2010 to 2026. */
function YearBars({ x, w, base, unit, bar }: { x: number; w: number; base: number; unit: number; bar: number }) {
  const step = w / 16;
  return (
    <g>
      <line x1={x - 4} x2={x + w + bar + 4} y1={base + 0.5} y2={base + 0.5} stroke="var(--line-strong)" />
      {MG_SLEEP.map(([year, reviews, trials]) => {
        const bx = x + (year - 2010) * step;
        return (
          <g key={year}>
            <rect x={bx} y={base - trials * unit} width={bar} height={trials * unit} rx="1.5" fill="var(--chart-line)" opacity="0.35" />
            <rect x={bx} y={base - (trials + reviews) * unit} width={bar} height={reviews * unit} rx="1.5" fill="var(--accent)" />
          </g>
        );
      })}
      {[2010, 2014, 2018, 2022, 2026].map((year) => (
        <text key={year} x={x + (year - 2010) * step + bar / 2} y={base + 13} textAnchor="middle" className="font-mono" fontSize="7.5" fill="var(--ink-2)">
          {year}
        </text>
      ))}
    </g>
  );
}

function EvidenceDesktop() {
  return (
    <g className="font-sans">
      <rect x="16" y="64" width="608" height="360" rx="10" fill="var(--surface)" stroke="var(--line)" />
      <text x="34" y="94" className="font-serif" fontSize="19" fill="var(--ink)">
        How the evidence was found
      </text>
      <text x="34" y="112" fontSize="9.5" fill="var(--ink-2)">
        Every PubMed record was searched, and the studies for each finding chosen by written rules.
      </text>
      {MG_TILES.map(([value, a, b], i) => (
        <g key={value}>
          <rect x={34 + i * 145} y="124" width="137" height="70" rx="8" fill="var(--sunken)" />
          <text x={46 + i * 145} y="150" className="font-serif" fontSize="19" fill="var(--ink)">
            {value}
          </text>
          <text x={46 + i * 145} y="167" fontSize="8.5" fill="var(--ink-2)">
            {a}
          </text>
          <text x={46 + i * 145} y="179" fontSize="8.5" fill="var(--ink-2)">
            {b}
          </text>
        </g>
      ))}
      <rect x="34" y="206" width="572" height="30" rx="8" fill="var(--sunken)" stroke="var(--line)" />
      {MG_TAB_X.map(([t, x, w]) => (
        <g key={t}>
          {t === "Sleep" && <rect x={x + 3} y="209" width={w} height="24" rx="6" fill="var(--surface)" stroke="var(--line)" />}
          <text x={x + 3 + w / 2} y="225" textAnchor="middle" fontSize="9.5" fill={t === "Sleep" ? "var(--ink)" : "var(--ink-2)"}>
            {t}
          </text>
        </g>
      ))}
      <text x="34" y="258" fontSize="10" fill="var(--ink)">
        6 reviews and 11 randomised trials in people have this outcome in their title; 6 are reviews of
      </text>
      <text x="34" y="272" fontSize="10" fill="var(--ink)">
        trials, and no trial had 1,000 people or more.
      </text>
      <text x="34" y="298" fontSize="9.5" fontWeight="500" fill="var(--ink)">
        Reviews and trials on this outcome, by year
      </text>
      <YearBars x={44} w={520} base={398} unit={16} bar={14} />
    </g>
  );
}

function EvidencePhone() {
  return (
    <g className="font-sans">
      <text x="16" y="84" className="font-serif" fontSize="24" fill="var(--ink)">
        Magnesium
      </text>
      <rect x="12" y="98" width="276" height="450" rx="12" fill="var(--surface)" stroke="var(--line)" />
      <text x="26" y="124" className="font-serif" fontSize="17" fill="var(--ink)">
        How the evidence was found
      </text>
      {MG_TILES.map(([value, a, b], i) => {
        const x = 26 + (i % 2) * 128;
        const y = 136 + Math.floor(i / 2) * 64;
        return (
          <g key={value}>
            <rect x={x} y={y} width="120" height="56" rx="8" fill="var(--sunken)" />
            <text x={x + 10} y={y + 22} className="font-serif" fontSize="17" fill="var(--ink)">
              {value}
            </text>
            <text x={x + 10} y={y + 37} fontSize="7.5" fill="var(--ink-2)">
              {a}
            </text>
            <text x={x + 10} y={y + 48} fontSize="7.5" fill="var(--ink-2)">
              {b}
            </text>
          </g>
        );
      })}
      {[
        ["Blood pressure", 26, 274],
        ["Leg cramps", 110, 274],
        ["Sleep", 180, 274],
        ["Migraine", 26, 302],
        ["Blood sugar", 86, 302],
      ].map(([t, x, y]) => {
        const label = t as string;
        const w = label.length * 5.1 + 18;
        return (
          <g key={label}>
            <rect
              x={x as number}
              y={(y as number) - 16}
              width={w}
              height="23"
              rx="6"
              fill={label === "Sleep" ? "var(--surface)" : "var(--sunken)"}
              stroke={label === "Sleep" ? "var(--line-strong)" : "none"}
            />
            <text x={(x as number) + w / 2} y={(y as number) - 1} textAnchor="middle" fontSize="9" fill={label === "Sleep" ? "var(--ink)" : "var(--ink-2)"}>
              {label}
            </text>
          </g>
        );
      })}
      <text x="26" y="334" fontSize="9.5" fill="var(--ink)">
        6 reviews and 11 randomised trials in
      </text>
      <text x="26" y="348" fontSize="9.5" fill="var(--ink)">
        people have this outcome in their title.
      </text>
      <text x="26" y="374" fontSize="9" fontWeight="500" fill="var(--ink)">
        Reviews and trials on this outcome, by year
      </text>
      <YearBars x={30} w={224} base={508} unit={20} bar={10} />
    </g>
  );
}

/* ——— Desktop: the page behind, Brain's window over its lower part ——— */

/* Brain's window sits below the app's top bar; everything in it is drawn DROP lower than its numbers say. */
const DROP = 40;
/* The model menu, above the composer's model chip. */
const MENU = { x: 92, bottom: 366, w: 300 };

export function BrainDesktop({ s, still, typed, written, script, index, chosen }: BrainFrame) {
  const svg = useRef<SVGSVGElement>(null);
  const boxes = useChipBoxes(svg, index);
  const cites = Object.keys(script.studies);
  const open = s >= S.open && s <= S.cite2;
  const asked = s >= S.step0;
  const cite = s === S.cite1 ? cites[0] : s === S.cite2 ? cites[1] : undefined;
  const chip = (c: string): [number, number] => {
    const b = boxes[c];
    return b ? [b.x + b.width / 2, b.y + b.height / 2 + 2 + DROP] : [470, 330];
  };
  const [cx, cy] = pointerAt(s, {
    rest: [470, 300],
    brain: [330, 410],
    model: [150, 405],
    item: [230, menuRow(MENU.bottom, script.kind) + 14],
    send: [532, 396],
    working: [470, 340],
    cite1: chip(cites[0]),
    cite2: chip(cites[1]),
    close: [600, 160],
  });
  const draft = s === S.type || s === S.send ? typedText(script, typed) : "";
  const top = 92; // the conversation's first line, before DROP
  const bubbleW = Math.max(...script.bubble.map((l) => l.length)) * 5.6 + 26;
  const bubbleH = 26 + (script.bubble.length - 1) * 14;
  return (
    <svg ref={svg} viewBox="0 0 640 440" role="img" aria-labelledby="brain-demo-title" className="block h-auto w-full select-none">
      <title id="brain-demo-title">
        {`Example: Brain on ${script.model} is asked "${script.question}" It runs four steps, then answers with two citations checked against the studies its search returned, whose details open as preview cards.`}
      </title>
      <defs>
        <clipPath id="brain-window">
          <rect width="640" height="440" rx="14" />
        </clipPath>
        <filter id="brain-lift" x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="10" stdDeviation="14" floodColor="#12161b" floodOpacity="0.16" />
        </filter>
      </defs>

      <g clipPath="url(#brain-window)">
        <rect width="640" height="440" fill="var(--canvas)" />

        {/* The dashboard behind */}
        <rect width="640" height="48" fill="var(--surface)" />
        <line x1="0" x2="640" y1="48.5" y2="48.5" stroke="var(--line)" />
        <rect x="18" y="14" width="20" height="20" rx="5" fill="#0f766e" />
        <path d="M21 25h3l2-5 3 8.5 2-5h4" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <text x="46" y="30" className="font-serif" fontSize="16" fill="var(--ink)">
          Sam's health
        </text>
        <rect x="526" y="12" width="98" height="26" rx="7" fill="var(--accent)" />
        <text x="575" y="29" textAnchor="middle" fontSize="11" fontWeight="500" fill="#fff" className="font-sans">
          + Add results
        </text>
        <g key={script.page} className="brain-swap">
          <PageDesktop page={script.page} />
        </g>

        {/* The Ask Brain pill */}
        <g style={fade(!open, 250)}>
          <rect x="250" y="394" width="140" height="32" rx="16" fill="var(--surface)" stroke="var(--line)" filter="url(#brain-lift)" />
          <BrainGlyph x={264} y={402} size={16} />
          <text x="286" y="414" fontSize="11" fill="var(--ink)" className="font-sans">
            Ask Brain…
          </text>
          <rect x="346" y="402" width="34" height="16" rx="4" fill="var(--sunken)" stroke="var(--line)" />
          <text x="363" y="413.5" textAnchor="middle" fontSize="8" fill="var(--ink-2)" className="font-mono">
            Space
          </text>
        </g>

        {/* Brain's window, growing out of the pill */}
        <rect width="640" height="440" fill="#12161b" style={{ opacity: open ? 0.08 : 0, transition: `opacity 300ms ${EASE}` }} />
        <g
          style={{
            transformBox: "view-box",
            transformOrigin: "320px 420px",
            transform: open ? "scale(1)" : "scale(0.3, 0.1)",
            opacity: open ? 1 : 0,
            transition: `transform 420ms ${EASE}, opacity 260ms ${EASE}`,
          }}
        >
          <rect x="70" y={20 + DROP} width="500" height={410 - DROP} rx="14" fill="var(--surface)" stroke="var(--line)" filter="url(#brain-lift)" />
          <g transform={`translate(0 ${DROP})`}>
            <circle cx="94" cy="44" r="12" fill="var(--accent-soft)" />
            <BrainGlyph x={86} y={36} size={16} />
            <text x="114" y="50" className="font-serif" fontSize="17" fill="var(--ink)">
              Brain
            </text>
            <path d="M538 39l10 10M548 39l-10 10" stroke="var(--ink-2)" strokeWidth="1.4" strokeLinecap="round" />
            <line x1="70" x2="570" y1="68.5" y2="68.5" stroke="var(--line)" />

            {/* Before asking: the suggestions */}
            <g style={fade(!asked, 220)} className="font-sans">
              <text x="92" y="108" className="font-serif" fontSize="22" fill="var(--ink)">
                Ask Brain
              </text>
              <text x="92" y="127" fontSize="10.5" fill="var(--ink-2)">
                Ask about your results, habits and research.
              </text>
              {SUGGESTIONS.map((q, i) => (
                <g key={q}>
                  <rect x="92" y={142 + i * 36} width="456" height="28" rx="9" fill="var(--surface)" stroke="var(--line)" />
                  <text x="104" y={160 + i * 36} fontSize="10.5" fill="var(--ink)">
                    {q}
                  </text>
                </g>
              ))}
            </g>

            {/* The conversation */}
            <g style={fade(asked, 260)} className="font-sans">
              <rect x={548 - bubbleW} y={top - 18} width={bubbleW} height={bubbleH} rx="12" fill="var(--sunken)" />
              {script.bubble.map((t, i) => (
                <text key={t} x={548 - bubbleW + 13} y={top - 1 + i * 14} fontSize="10.5" fill="var(--ink)">
                  {t}
                </text>
              ))}

              <circle cx="102" cy={top + 44} r="9" fill="var(--accent-soft)" />
              <BrainGlyph x={96} y={top + 38} size={12} />
              <text x="118" y={top + 48} fontSize="10.5" fontWeight="500" fill="var(--ink)">
                Brain
              </text>
              <text x="150" y={top + 48} className="font-mono" fontSize="8.5" fill="var(--ink-2)">
                {script.model}
              </text>

              {/* While working: the steps. Once writing starts they fold into "4 steps" under the answer. */}
              <g style={fade(s < S.write && !still, 250)}>
                <Steps steps={script.steps} s={s} x={94} y={top + 76} size={10} lead={18} />
              </g>
              {!still && <Status s={s} x={94} y={top + 150} writingY={top + 176} />}
              <g style={fade(s >= S.write, 200)}>
                <Answer lines={script.answer} x={94} y={top + 72} lead={19} size={10.5} written={written} boxes={boxes} openCite={cite} />
              </g>
              <text x="94" y={top + 176} className="font-mono" fontSize="8.5" letterSpacing="1.2" fill="var(--ink-2)" style={fade(s >= S.done, 300, 200)}>
                ▸ 4 STEPS
              </text>
            </g>
          </g>

          {/* The composer */}
          <rect x="88" y="372" width="464" height="44" rx="12" fill="var(--surface)" stroke={s === S.type || s === S.send ? "var(--accent)" : "var(--line-strong)"} />
          <text x="102" y="390" fontSize="10.5" fill={draft ? "var(--ink)" : "var(--ink-2)"} className="font-sans">
            {draft || (s >= S.step0 && s <= S.write ? "Brain is working…" : "Ask about your results, or drop a lab report")}
            {(s === S.type || s === S.send) && <tspan className="brain-caret">|</tspan>}
          </text>
          <text x="102" y="407" className="font-mono" fontSize="8" fill="var(--ink-2)">
            {chosen.model} ▾
          </text>
          <circle
            cx="532"
            cy="394"
            r="12"
            fill={draft.length === script.question.length ? "var(--accent)" : "var(--line-strong)"}
            style={{ transition: "fill 200ms" }}
          />
          <path d="M532 400v-12M527 393l5-5 5 5" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />

          <ModelMenu s={s} still={still} chosen={chosen} x={MENU.x} bottom={MENU.bottom} w={MENU.w} size={9} />

          {/* A study, pulled up from its citation */}
          <g transform={`translate(0 ${DROP})`}>
            {cites.map((c) => {
              const b = boxes[c];
              if (!b) return null;
              const w = 300;
              const x = Math.min(Math.max(b.x - 20, 84), 556 - w);
              return (
                <g key={c} style={{ ...fade(cite === c, 260), pointerEvents: "none" }}>
                  <Preview study={script.studies[c]} x={x} y={b.y - 8} w={w} size={11} lift="brain-lift" />
                </g>
              );
            })}
          </g>
        </g>

        {!still && (
          <g style={{ transform: `translate(${cx}px, ${cy}px)`, transition: `transform 650ms ${EASE}` }}>
            {PRESSES.has(s) && <circle key={s} r="14" fill="var(--accent)" className="demo-press" />}
            <path d="M0 0 L0 15 L4 11.5 L7 18 L9.6 16.8 L6.7 10.5 L12 10.5 Z" fill="var(--ink)" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
          </g>
        )}
      </g>
      <rect x="0.5" y="0.5" width="639" height="439" rx="13.5" fill="none" stroke="var(--line)" />
    </svg>
  );
}

/* ——— Phone: the Brain tab opens Brain as a full sheet ——— */

/* The finger is on the glass for these steps, and lifted while it waits. */
const TOUCHING = new Set<number>([S.point, S.open, S.toModel, S.menu, S.pick, S.type, S.send, S.done, S.cite1, S.cite2]);
const PHONE_MENU = { x: 12, bottom: 542, w: 276 };
const TABS = ["Dashboard", "Blood", "Habits", "Brain", "More"];

export function BrainPhone({ s, still, typed, written, script, index, chosen }: BrainFrame) {
  const svg = useRef<SVGSVGElement>(null);
  const boxes = useChipBoxes(svg, index);
  const cites = Object.keys(script.studies);
  const open = s >= S.open && s <= S.cite2;
  const asked = s >= S.step0;
  const cite = s === S.cite1 ? cites[0] : s === S.cite2 ? cites[1] : undefined;
  const chip = (c: string): [number, number] => {
    const b = boxes[c];
    return b ? [b.x + b.width / 2, b.y + b.height / 2] : [150, 400];
  };
  const [tx, ty] = pointerAt(s, {
    rest: [150, 430],
    brain: [210, 586],
    model: [64, 586],
    item: [150, menuRow(PHONE_MENU.bottom, script.kind) + 14],
    send: [266, 574],
    working: [150, 400],
    cite1: chip(cites[0]),
    cite2: chip(cites[1]),
    close: [150, 400],
  });
  const draft = s === S.type || s === S.send ? typedText(script, typed) : "";
  // The composer shows the end of a long question, as a one-line field does.
  const draftShown = draft.length > 38 ? `…${draft.slice(-37)}` : draft;
  const top = 96;
  const bubbleW = Math.max(...script.phoneBubble.map((l) => l.length)) * 5.6 + 26;
  const bubbleH = 26 + (script.phoneBubble.length - 1) * 14;
  return (
    <svg ref={svg} viewBox="0 0 300 620" role="img" aria-labelledby="brain-phone-title" className="block h-auto w-full select-none">
      <title id="brain-phone-title">
        {`Example on a phone: Brain on ${script.model} is asked "${script.question}" It runs four steps and answers with two checked citations, whose details open as preview cards.`}
      </title>
      <defs>
        <clipPath id="brain-phone-screen">
          <rect width="300" height="620" />
        </clipPath>
        <filter id="brain-phone-lift" x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#12161b" floodOpacity="0.16" />
        </filter>
      </defs>
      <g clipPath="url(#brain-phone-screen)">
        <rect width="300" height="620" fill="var(--canvas)" />
        <rect width="300" height="50" fill="var(--surface)" />
        <line x1="0" x2="300" y1="50.5" y2="50.5" stroke="var(--line)" />
        <rect x="14" y="15" width="20" height="20" rx="5" fill="#0f766e" />
        <path d="M17 26h3l2-5 3 8.5 2-5h4" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <text x="42" y="31" className="font-serif" fontSize="16" fill="var(--ink)">
          Biomarker Tracker
        </text>
        <g key={script.page} className="brain-swap">
          <PagePhone page={script.page} />
        </g>

        {/* Tab bar */}
        <rect y="560" width="300" height="60" fill="var(--surface)" />
        <line x1="0" x2="300" y1="560.5" y2="560.5" stroke="var(--line)" />
        {TABS.map((t, i) => {
          const on = i === 3 ? open : i === 0 && !open;
          return (
            <g key={t}>
              {i === 3 ? (
                <>
                  <rect x={18 + i * 60} y="574" width="24" height="16" rx="5" fill={on ? "var(--accent-soft)" : "none"} />
                  <BrainGlyph x={24 + i * 60} y={576} size={12} color={on ? "var(--accent)" : "var(--ink-2)"} />
                </>
              ) : (
                <rect
                  x={18 + i * 60}
                  y="574"
                  width="24"
                  height="16"
                  rx="5"
                  fill={on ? "var(--accent-soft)" : "none"}
                  stroke={on ? "none" : "var(--line-strong)"}
                />
              )}
              <text x={30 + i * 60} y="604" textAnchor="middle" fontSize="8.5" fill={on ? "var(--accent)" : "var(--ink-2)"} className="font-sans">
                {t}
              </text>
            </g>
          );
        })}

        {/* Brain, as a full sheet */}
        <g style={{ transform: `translateY(${open ? 0 : 620}px)`, transition: `transform 440ms ${EASE}` }}>
          <rect width="300" height="620" fill="var(--surface)" />
          <circle cx="28" cy="27" r="12" fill="var(--accent-soft)" />
          <BrainGlyph x={20} y={19} size={16} />
          <text x="48" y="33" className="font-serif" fontSize="18" fill="var(--ink)">
            Brain
          </text>
          <path d="M268 22l10 10M278 22l-10 10" stroke="var(--ink-2)" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="0" x2="300" y1="52.5" y2="52.5" stroke="var(--line)" />

          <g style={fade(!asked, 220)} className="font-sans">
            <text x="16" y="300" className="font-serif" fontSize="26" fill="var(--ink)">
              Ask Brain
            </text>
            <text x="16" y="320" fontSize="10.5" fill="var(--ink-2)">
              Ask about your results, habits and research.
            </text>
            {["Which of my results are outside the usual…", "Explain my biological age estimate.", "What does research say about raising low…"].map((q, i) => (
              <g key={q}>
                <rect x="16" y={338 + i * 40} width="268" height="32" rx="9" fill="var(--surface)" stroke="var(--line)" />
                <text x="28" y={358 + i * 40} fontSize="10.5" fill="var(--ink)">
                  {q}
                </text>
              </g>
            ))}
          </g>

          <g style={fade(asked, 260)} className="font-sans">
            <rect x={286 - bubbleW} y={top - 22} width={bubbleW} height={bubbleH} rx="12" fill="var(--sunken)" />
            {script.phoneBubble.map((t, i) => (
              <text key={t} x={286 - bubbleW + 13} y={top - 5 + i * 14} fontSize="10.5" fill="var(--ink)">
                {t}
              </text>
            ))}
            <circle cx="24" cy={top + 50} r="9" fill="var(--accent-soft)" />
            <BrainGlyph x={18} y={top + 44} size={12} />
            <text x="40" y={top + 54} fontSize="10.5" fontWeight="500" fill="var(--ink)">
              Brain
            </text>
            <text x="72" y={top + 54} className="font-mono" fontSize="8" fill="var(--ink-2)">
              {script.model}
            </text>

            <g style={fade(s < S.write && !still, 250)}>
              <Steps steps={script.steps} s={s} x={16} y={top + 82} size={9.5} lead={18} max={44} />
            </g>
            {!still && <Status s={s} x={16} y={top + 156} writingY={top + 236} />}
            <g style={fade(s >= S.write, 200)}>
              <Answer lines={script.phoneAnswer} x={16} y={top + 80} lead={19} size={10.5} written={written} boxes={boxes} openCite={cite} />
            </g>
            <text x="16" y={top + 236} className="font-mono" fontSize="8.5" letterSpacing="1.2" fill="var(--ink-2)" style={fade(s >= S.done, 300, 200)}>
              ▸ 4 STEPS
            </text>
          </g>

          <rect x="12" y="550" width="276" height="48" rx="12" fill="var(--surface)" stroke={s === S.type || s === S.send ? "var(--accent)" : "var(--line-strong)"} />
          <text x="24" y="569" fontSize="10.5" fill={draft ? "var(--ink)" : "var(--ink-2)"} className="font-sans">
            {draftShown || (s >= S.step0 && s <= S.write ? "Brain is working…" : "Ask about your results")}
            {(s === S.type || s === S.send) && <tspan className="brain-caret">|</tspan>}
          </text>
          <text x="24" y="587" className="font-mono" fontSize="7.5" fill="var(--ink-2)">
            {chosen.model} ▾
          </text>
          <circle
            cx="266"
            cy="574"
            r="12"
            fill={draft.length === script.question.length ? "var(--accent)" : "var(--line-strong)"}
            style={{ transition: "fill 200ms" }}
          />
          <path d="M266 580v-12M261 573l5-5 5 5" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />

          <ModelMenu s={s} still={still} chosen={chosen} x={PHONE_MENU.x} bottom={PHONE_MENU.bottom} w={PHONE_MENU.w} size={8.5} lift="brain-phone-lift" />

          {cites.map((c) => {
            const b = boxes[c];
            if (!b) return null;
            return (
              <g key={c} style={{ ...fade(cite === c, 260), pointerEvents: "none" }}>
                <Preview study={script.studies[c]} x={12} y={b.y - 8} w={276} size={10.5} lift="brain-phone-lift" />
              </g>
            );
          })}
        </g>

        {!still && (
          <g style={{ transform: `translate(${tx}px, ${ty}px)`, transition: `transform 650ms ${EASE}` }}>
            {PRESSES.has(s) && <circle key={s} r="18" fill="var(--accent)" className="demo-press" />}
            <circle r="11" fill="#12161b" fillOpacity="0.16" stroke="#fff" strokeWidth="1.5" style={fade(TOUCHING.has(s), 200)} />
          </g>
        )}
      </g>
    </svg>
  );
}

/*
 * The Brain section's moving parts: the demo (a phone below md, the desktop
 * window from md), and the three kinds of model, with the one this loop runs
 * on marked. Drawn on the section's dark band.
 */
export function BrainShowcase({ models }: { models: { label: string; names: string }[] }) {
  const { ref, frame } = useBrainLoop();
  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      <div ref={ref} className="lg:col-span-8">
        <div className="mx-auto w-full max-w-[19rem] rounded-[2.6rem] bg-black p-[9px] shadow-[0_30px_60px_-24px_rgb(0_0_0/0.7)] ring-1 ring-white/15 md:hidden">
          <div className="overflow-hidden rounded-[2.05rem]">
            <BrainPhone {...frame} />
          </div>
        </div>
        <div className="hidden rounded-[14px] shadow-[0_30px_80px_-24px_rgb(0_0_0/0.75)] ring-1 ring-white/10 md:block">
          <BrainDesktop {...frame} />
        </div>
      </div>
      <div className="flex flex-col gap-3 lg:col-span-4 lg:justify-center">
        <p className="label text-white/60">Runs on</p>
        <ul className="grid gap-3 md:grid-cols-3 lg:grid-cols-1">
          {models.map((m, i) => {
            const on = !frame.still && i === frame.chosen.kind;
            return (
              <li
                key={m.label}
                className={`rounded-xl border p-4 transition-colors duration-500 sm:p-5 ${on ? "border-brain-accent/70 bg-white/[0.07]" : "border-white/10 bg-white/[0.03]"}`}
              >
                <p className="label flex items-center gap-2 text-brain-accent">
                  {m.label}
                  <span aria-hidden="true" className={`size-1.5 rounded-full bg-brain-accent transition-opacity duration-500 ${on ? "opacity-100" : "opacity-0"}`} />
                </p>
                <p className="mt-2.5 leading-relaxed text-white/70">{m.names}</p>
              </li>
            );
          })}
        </ul>
        <p className="text-sm leading-relaxed text-white/50">
          Example profile: every result is made up. The studies are real.
        </p>
      </div>
    </div>
  );
}
