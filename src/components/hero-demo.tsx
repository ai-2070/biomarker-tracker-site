"use client";

import { useEffect, useRef, useState } from "react";
import { type PhenoAgeInputs, phenoAge } from "@/lib/ages";

/*
 * The hero: the app, drawn in its own style, doing its main job on a loop.
 * A lab report is dropped in, its nine PhenoAge markers are read and checked,
 * Save is pressed, and the timeline draws the new test while biological age
 * counts to the value PhenoAge gives for those results.
 *
 * Everything is the example profile's made-up data. The two newest
 * biological ages are computed here from their marker values; the older
 * points are the example's history. The hero's caption says the results are
 * made up; keep it whenever this is shown.
 */

const BIRTH = 1979.15;
const NOW = 2026.75;
const age = (year: number) => year - BIRTH;
const CALENDAR_NOW = age(NOW);

const PREVIOUS_TEST: Omit<PhenoAgeInputs, "age"> = {
  albumin: 44,
  creatinine: 82,
  glucose: 5.2,
  crp_hs: 1.4,
  lymphocyte_pct: 30,
  mcv: 90,
  rdw: 13.1,
  alp: 68,
  wbc: 6.1,
};
const NEW_TEST: Omit<PhenoAgeInputs, "age"> = {
  albumin: 45,
  creatinine: 81,
  glucose: 5.0,
  crp_hs: 0.9,
  lymphocyte_pct: 32,
  mcv: 89,
  rdw: 12.9,
  alp: 64,
  wbc: 5.6,
};
const PREVIOUS_AT = 2025.76;
const PREVIOUS = phenoAge({ ...PREVIOUS_TEST, age: age(PREVIOUS_AT) });
const NEXT = phenoAge({ ...NEW_TEST, age: CALENDAR_NOW });

const HISTORY: [number, number][] = [
  [2022.2, 42.1],
  [2022.9, 42.6],
  [2023.6, 43.9],
  [2024.3, 41.8],
  [2025.0, 41.2],
  [PREVIOUS_AT, PREVIOUS],
];

const ROWS: [string, string][] = [
  ["Albumin", `${NEW_TEST.albumin} g/L`],
  ["Creatinine", `${NEW_TEST.creatinine} µmol/L`],
  ["Glucose", `${NEW_TEST.glucose.toFixed(1)} mmol/L`],
  ["CRP (hs)", `${NEW_TEST.crp_hs} mg/L`],
  ["Lymphocytes", `${NEW_TEST.lymphocyte_pct} %`],
  ["MCV", `${NEW_TEST.mcv} fL`],
  ["RDW", `${NEW_TEST.rdw} %`],
  ["ALP", `${NEW_TEST.alp} U/L`],
  ["White cells", `${NEW_TEST.wbc} ×10⁹/L`],
];

/* Chart space: years 2022–2027 across, ages 34–50 up. */
const X = (year: number) => 252 + (year - 2022) * 70;
const Y = (years: number) => 356 - (years - 34) * 14;
const pt = ([year, value]: [number, number]) => `${X(year).toFixed(1)} ${Y(value).toFixed(1)}`;
const calendarPt = (year: number) => `${X(year).toFixed(1)} ${Y(age(year)).toFixed(1)}`;

const BIO_PATH = `M${HISTORY.map(pt).join(" L")}`;
const BAND = `M${HISTORY.map(pt).join(" L")} L${[...HISTORY]
  .reverse()
  .map(([year]) => calendarPt(year))
  .join(" L")} Z`;
const NEW_POINT: [number, number] = [NOW, NEXT];
const NEW_SEGMENT = `M${pt([PREVIOUS_AT, PREVIOUS])} L${pt(NEW_POINT)}`;
const NEW_BAND = `M${pt([PREVIOUS_AT, PREVIOUS])} L${pt(NEW_POINT)} L${calendarPt(NOW)} L${calendarPt(PREVIOUS_AT)} Z`;

/*
 * The loop, one step at a time: 0 rest, 1 point at Add, 2 open, 3 drop the
 * report, 4 read it, 5 the values, 6 point at Save, 7 save, 8 the chart
 * updates, 9 the receipt. DURATION is how long each step holds.
 */
const DURATION = [1100, 700, 700, 650, 950, 1700, 750, 450, 1400, 3200];
const FINAL = 9;
const CURSOR: [number, number][] = [
  [470, 300],
  [574, 26],
  [574, 26],
  [470, 168],
  [470, 168],
  [520, 260],
  [470, 404],
  [470, 404],
  [440, 330],
  [440, 330],
];

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/** The loop both drawings share: which step is showing, and the biological age at that moment. */
function useDemoLoop() {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);
  const [still, setStill] = useState(false);
  const [counting, setCounting] = useState(PREVIOUS);

  // With reduced motion, show the finished state and never move.
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setStill(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  // Only run while on screen.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.25,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (still || !visible) return;
    const timer = setTimeout(() => {
      // The count starts from the old value, not where the last loop ended.
      if (step === 7) setCounting(PREVIOUS);
      setStep((s) => (s + 1) % DURATION.length);
    }, DURATION[step]);
    return () => clearTimeout(timer);
  }, [step, visible, still]);

  // Biological age counts to its new value as the line draws.
  useEffect(() => {
    if (still || step !== 8) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 1200);
      const eased = 1 - (1 - t) ** 3;
      setCounting(PREVIOUS + (NEXT - PREVIOUS) * eased);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [step, still]);

  const s = still ? FINAL : step;
  const shown = s < 8 ? PREVIOUS : s === 8 ? counting : NEXT;
  return { ref, s, still, shown };
}

type Frame = { s: number; still: boolean; shown: number };

const fade = (on: boolean, ms = 300, delay = 0) => ({
  opacity: on ? 1 : 0,
  transition: `opacity ${ms}ms ${EASE} ${on ? delay : 0}ms`,
});

/*
 * Phones get the app as it looks on a phone (the bottom tab bar, a sheet that
 * slides up) instead of the desktop window shrunk to unreadable text. Wider
 * screens get the desktop window, tilted a little on large ones.
 */
export function HeroDemo() {
  const { ref, ...frame } = useDemoLoop();
  return (
    <div ref={ref}>
      <div className="mx-auto w-full max-w-[19rem] rounded-[2.6rem] bg-ink p-[9px] shadow-[0_30px_60px_-24px_rgb(18_22_27/0.45)] md:hidden">
        <div className="overflow-hidden rounded-[2.05rem]">
          <PhoneDemo {...frame} />
        </div>
      </div>
      <div className="hidden rounded-[14px] shadow-[0_1px_2px_rgb(18_22_27/0.04),0_24px_60px_-20px_rgb(18_22_27/0.22)] md:block lg:[transform:perspective(1800px)_rotateY(-7deg)_rotateX(2deg)] lg:transition-transform lg:duration-700 lg:ease-[cubic-bezier(0.22,1,0.36,1)] lg:hover:[transform:perspective(1800px)_rotateY(0deg)_rotateX(0deg)]">
        <DesktopDemo {...frame} />
      </div>
    </div>
  );
}

function DesktopDemo({ s, still, shown }: Frame) {
  const updated = s >= 8;
  const sheetOpen = s >= 2 && s <= 6;
  const [cx, cy] = CURSOR[s];
  return (
    <svg
        viewBox="0 0 640 440"
        role="img"
        aria-labelledby="demo-title"
        className="block h-auto w-full select-none"
      >
        <title id="demo-title">
          {`Example: a lab report is added, its nine PhenoAge markers are checked and saved, and biological age moves from ${PREVIOUS.toFixed(1)} to ${NEXT.toFixed(1)} years against a calendar age of ${CALENDAR_NOW.toFixed(1)}.`}
        </title>
        <defs>
          <clipPath id="demo-window">
            <rect width="640" height="440" rx="14" />
          </clipPath>
          <filter id="demo-lift" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="10" stdDeviation="14" floodColor="#12161b" floodOpacity="0.14" />
          </filter>
        </defs>

        <g clipPath="url(#demo-window)">
          <rect width="640" height="440" fill="var(--canvas)" />

          {/* Top bar */}
          <rect width="640" height="48" fill="var(--surface)" />
          <line x1="0" x2="640" y1="48.5" y2="48.5" stroke="var(--line)" />
          <rect x="18" y="14" width="20" height="20" rx="5" fill="#0f766e" />
          <path
            d="M21 25h3l2-5 3 8.5 2-5h4"
            fill="none"
            stroke="#fff"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text x="46" y="30" className="font-serif" fontSize="16" fill="var(--ink)">
            Sam's health
          </text>
          <rect
            x="526"
            y="12"
            width="98"
            height="26"
            rx="7"
            fill="var(--accent)"
            style={{ filter: s === 2 ? "brightness(0.9)" : "none", transition: "filter 150ms" }}
          />
          <text x="575" y="29" textAnchor="middle" fontSize="11" fontWeight="500" fill="#fff" className="font-sans">
            + Add results
          </text>

          {/* Biological age */}
          <rect x="16" y="64" width="184" height="168" rx="10" fill="var(--surface)" stroke="var(--line)" />
          <text x="32" y="90" className="font-mono" fontSize="8.5" letterSpacing="1.4" fill="var(--ink-2)">
            BIOLOGICAL AGE
          </text>
          <text x="30" y="150" className="font-serif" fontSize="58" fill="var(--ink)" style={{ fontVariantNumeric: "tabular-nums" }}>
            {shown.toFixed(1)}
          </text>
          <text x="132" y="150" fontSize="11" fill="var(--ink-2)" className="font-sans">
            years
          </text>
          <text x="32" y="176" fontSize="10.5" fontWeight="500" fill="var(--ink)" className="font-sans">
            {(CALENDAR_NOW - shown).toFixed(1)} younger than your age ({CALENDAR_NOW.toFixed(1)})
          </text>
          <text x="32" y="212" fontSize="9.5" fill="var(--ink-2)" className="font-sans">
            From {updated ? 7 : 6} blood tests · PhenoAge
          </text>

          {/* Latest test */}
          <rect x="16" y="244" width="184" height="180" rx="10" fill="var(--surface)" stroke="var(--line)" />
          <text x="32" y="270" className="font-mono" fontSize="8.5" letterSpacing="1.4" fill="var(--ink-2)">
            LATEST BLOOD TEST
          </text>
          <text x="32" y="302" className="font-serif" fontSize="22" fill="var(--ink)">
            {updated ? "Sep 29, 2026" : "Oct 4, 2025"}
          </text>
          <text x="32" y="336" className="font-serif" fontSize="30" fill="var(--ink)">
            9
          </text>
          <text x="50" y="336" fontSize="10.5" fill="var(--ink-2)" className="font-sans">
            of 9 markers in range
          </text>
          {Array.from({ length: 9 }, (_, i) => (
            <circle key={i} cx={36 + i * 12} cy="356" r="3.6" fill="var(--chart-line)" opacity="0.85" />
          ))}
          <text x="32" y="400" fontSize="9.5" fill="var(--ink-2)" className="font-sans">
            Albumin, glucose, CRP and 6 more
          </text>

          {/* Timeline */}
          <rect x="212" y="64" width="412" height="360" rx="10" fill="var(--surface)" stroke="var(--line)" />
          <text x="230" y="94" className="font-serif" fontSize="19" fill="var(--ink)">
            Timeline
          </text>
          <text x="230" y="111" fontSize="9.5" fill="var(--ink-2)" className="font-sans">
            Biological age against your age, one point per blood test
          </text>
          {[2023, 2024, 2025, 2026].map((year) => (
            <g key={year}>
              <line x1={X(year)} x2={X(year)} y1="128" y2="362" stroke="var(--line)" />
              <text x={X(year)} y="380" textAnchor="middle" className="font-mono" fontSize="8.5" fill="var(--ink-2)">
                {year}
              </text>
            </g>
          ))}
          {[35, 40, 45, 50].map((v) => (
            <text key={v} x="240" y={Y(v) + 3} textAnchor="end" className="font-mono" fontSize="8" fill="var(--ink-2)">
              {v}
            </text>
          ))}
          <path
            d={`M${calendarPt(2022)} L${calendarPt(2026.95)}`}
            stroke="var(--ink-2)"
            strokeWidth="1.4"
            strokeDasharray="5 5"
            fill="none"
          />
          <text x={X(2026.95) - 2} y={Y(age(2026.95)) - 8} textAnchor="end" className="font-mono" fontSize="8.5" fill="var(--ink-2)">
            {CALENDAR_NOW.toFixed(1)}
          </text>
          <path d={BAND} fill="var(--chart-line)" opacity="0.1" />
          <path d={NEW_BAND} fill="var(--chart-line)" fillOpacity="0.1" style={fade(updated, 600, 500)} />
          <path d={BIO_PATH} stroke="var(--chart-line)" strokeWidth="2.25" strokeLinejoin="round" fill="none" />
          <path
            d={NEW_SEGMENT}
            pathLength={1}
            stroke="var(--chart-line)"
            strokeWidth="2.25"
            strokeLinecap="round"
            fill="none"
            strokeDasharray="1"
            style={{
              strokeDashoffset: updated ? 0 : 1,
              transition: updated ? `stroke-dashoffset 1100ms ${EASE}` : "none",
            }}
          />
          {HISTORY.map((p) => (
            <circle key={p[0]} cx={X(p[0])} cy={Y(p[1])} r="3.4" fill="var(--chart-line)" stroke="var(--surface)" strokeWidth="1.5" />
          ))}
          <circle
            cx={X(NOW)}
            cy={Y(NEXT)}
            r="4.2"
            fill="var(--chart-line)"
            stroke="var(--surface)"
            strokeWidth="1.5"
            style={{
              transformBox: "fill-box",
              transformOrigin: "center",
              transform: `scale(${updated ? 1 : 0})`,
              transition: updated ? `transform 400ms ${EASE} 900ms` : "none",
            }}
          />
          {/* The value at the end of the line */}
          <text
            x={X(updated ? NOW : PREVIOUS_AT) + (updated ? -6 : 8)}
            y={Y(updated ? NEXT : PREVIOUS) + 16}
            textAnchor={updated ? "end" : "start"}
            className="font-mono"
            fontSize="9"
            fontWeight="600"
            fill="var(--accent)"
            style={fade(s !== 8, 250)}
          >
            {(updated ? NEXT : PREVIOUS).toFixed(1)}
          </text>
          <g className="font-sans" fontSize="9" fill="var(--ink-2)">
            <line x1="232" x2="248" y1="404" y2="404" stroke="var(--chart-line)" strokeWidth="2" />
            <text x="254" y="407">Biological age</text>
            <line x1="330" x2="346" y1="404" y2="404" stroke="var(--ink-2)" strokeWidth="1.4" strokeDasharray="4 3" />
            <text x="352" y="407">Your age</text>
          </g>

          {/* Receipt */}
          <g style={fade(s === 9, 350)}>
            <rect x="424" y="392" width="186" height="24" rx="12" fill="var(--accent-soft)" />
            <path d="M436 404l3 3 6-6.5" fill="none" stroke="var(--accent)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            <text x="451" y="407.5" fontSize="9.5" fontWeight="500" fill="var(--accent)" className="font-sans">
              9 results saved · age updated
            </text>
          </g>

          {/* Add results sheet */}
          <g
            style={{
              opacity: sheetOpen ? 1 : 0,
              transform: `translateX(${sheetOpen ? 0 : 28}px)`,
              transition: `opacity 320ms ${EASE}, transform 360ms ${EASE}`,
            }}
          >
            <rect x="316" y="60" width="308" height="368" rx="12" fill="var(--surface)" stroke="var(--line)" filter="url(#demo-lift)" />
            <text x="334" y="90" className="font-serif" fontSize="18" fill="var(--ink)">
              Add results
            </text>
            <text x="334" y="106" fontSize="9.5" fill="var(--ink-2)" className="font-sans">
              Read on this computer. You check every value.
            </text>

            {/* Drop zone, then the report being read */}
            <rect x="334" y="120" width="272" height="72" rx="9" fill="var(--sunken)" stroke="var(--line-strong)" strokeDasharray="4 4" />
            <text x="470" y="160" textAnchor="middle" fontSize="10" fill="var(--ink-2)" className="font-sans" style={fade(s < 3, 200)}>
              Drop a lab report PDF or photo
            </text>
            <g
              style={{
                transform: `translateX(${s >= 3 ? 0 : 320}px)`,
                transition: s >= 3 ? `transform 600ms ${EASE}` : "none",
              }}
            >
              <rect x="346" y="132" width="248" height="48" rx="8" fill="var(--surface)" stroke="var(--line)" />
              <path d="M358 142h11l5 5v19h-16z" fill="var(--surface)" stroke="var(--ink-2)" strokeWidth="1.2" strokeLinejoin="round" />
              <path d="M369 142v5h5" fill="none" stroke="var(--ink-2)" strokeWidth="1.2" strokeLinejoin="round" />
              <text x="384" y="152" fontSize="10" fontWeight="500" fill="var(--ink)" className="font-sans">
                lab-report-2026-09.pdf
              </text>
              <rect x="384" y="160" width="196" height="4" rx="2" fill="var(--line)" />
              <rect
                x="384"
                y="160"
                width="196"
                height="4"
                rx="2"
                fill="var(--accent)"
                style={{
                  transformBox: "fill-box",
                  transformOrigin: "left",
                  transform: `scaleX(${s >= 4 ? 1 : 0})`,
                  transition: s >= 4 ? `transform 850ms ${EASE}` : "none",
                }}
              />
              <text x="384" y="175" fontSize="8.5" fill="var(--ink-2)" className="font-sans">
                {s >= 5 ? "9 PhenoAge markers found" : "Reading…"}
              </text>
            </g>

            <text x="334" y="214" className="font-mono" fontSize="8" letterSpacing="1.2" fill="var(--ink-2)" style={fade(s >= 5, 250)}>
              SEP 29, 2026 · FASTING: YES
            </text>
            {ROWS.map(([name, value], i) => {
              const y = 232 + i * 16.5;
              return (
                <g key={name} style={fade(s >= 5, 260, i * 90)}>
                  <text x="334" y={y} fontSize="10.5" fill="var(--ink)" className="font-sans">
                    {name}
                  </text>
                  <text x="580" y={y} textAnchor="end" fontSize="10.5" fill="var(--ink)" className="font-sans" style={{ fontVariantNumeric: "tabular-nums" }}>
                    {value}
                  </text>
                  <path d={`M589 ${y - 4}l3 3 6-6.5`} fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  {i < ROWS.length - 1 && <line x1="334" x2="606" y1={y + 6} y2={y + 6} stroke="var(--line)" />}
                </g>
              );
            })}
            <rect
              x="334"
              y="390"
              width="272"
              height="28"
              rx="7"
              fill="var(--accent)"
              style={{ filter: s === 7 ? "brightness(0.9)" : "none", transition: "filter 150ms" }}
            />
            <text x="470" y="408" textAnchor="middle" fontSize="11" fontWeight="500" fill="#fff" className="font-sans">
              Save 9 results
            </text>
          </g>

          {/* Pointer, with a ring on each press */}
          {!still && (
            <g
              style={{
                transform: `translate(${cx}px, ${cy}px)`,
                transition: `transform 650ms ${EASE}`,
              }}
            >
              {(s === 2 || s === 7) && (
                <circle key={s} r="14" fill="var(--accent)" className="demo-press" />
              )}
              <path
                d="M0 0 L0 15 L4 11.5 L7 18 L9.6 16.8 L6.7 10.5 L12 10.5 Z"
                fill="var(--ink)"
                stroke="#fff"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </g>
          )}
        </g>
        <rect x="0.5" y="0.5" width="639" height="439" rx="13.5" fill="none" stroke="var(--line)" />
    </svg>
  );
}

/* The phone: 300 × 620. The timeline sits inside the biological-age card, years 2022–2027 across. */
const PX = (year: number) => 40 + (year - 2022) * 44;
const PY = (years: number) => 318 - (years - 34) * 8;
const ppt = ([year, value]: [number, number]) => `${PX(year).toFixed(1)} ${PY(value).toFixed(1)}`;
const pcal = (year: number) => `${PX(year).toFixed(1)} ${PY(age(year)).toFixed(1)}`;
const P_BIO = `M${HISTORY.map(ppt).join(" L")}`;
const P_BAND = `M${HISTORY.map(ppt).join(" L")} L${[...HISTORY]
  .reverse()
  .map(([year]) => pcal(year))
  .join(" L")} Z`;
const P_NEW_SEGMENT = `M${ppt([PREVIOUS_AT, PREVIOUS])} L${ppt(NEW_POINT)}`;
const P_NEW_BAND = `M${ppt([PREVIOUS_AT, PREVIOUS])} L${ppt(NEW_POINT)} L${pcal(NOW)} L${pcal(PREVIOUS_AT)} Z`;

/* Where the finger is at each step, and whether it is on the glass. */
const TOUCH: [number, number][] = [
  [150, 430],
  [266, 26],
  [266, 26],
  [150, 222],
  [150, 222],
  [170, 380],
  [150, 566],
  [150, 566],
  [150, 260],
  [150, 260],
];
const TOUCHING = new Set([1, 2, 3, 6, 7]);
const TABS = ["Dashboard", "Blood", "Habits", "Brain", "More"];

function PhoneDemo({ s, still, shown }: Frame) {
  const updated = s >= 8;
  const sheetOpen = s >= 2 && s <= 6;
  const [tx, ty] = TOUCH[s];
  return (
    <svg viewBox="0 0 300 620" role="img" aria-labelledby="phone-demo-title" className="block h-auto w-full select-none">
      <title id="phone-demo-title">
        {`Example on a phone: a lab report is added, its nine PhenoAge markers are checked and saved, and biological age moves from ${PREVIOUS.toFixed(1)} to ${NEXT.toFixed(1)} years against a calendar age of ${CALENDAR_NOW.toFixed(1)}.`}
      </title>
      <defs>
        <clipPath id="phone-screen">
          <rect width="300" height="620" />
        </clipPath>
        <filter id="phone-lift" x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="-6" stdDeviation="12" floodColor="#12161b" floodOpacity="0.16" />
        </filter>
      </defs>
      <g clipPath="url(#phone-screen)">
        <rect width="300" height="620" fill="var(--canvas)" />

        {/* Top bar */}
        <rect width="300" height="50" fill="var(--surface)" />
        <line x1="0" x2="300" y1="50.5" y2="50.5" stroke="var(--line)" />
        <rect x="14" y="15" width="20" height="20" rx="5" fill="#0f766e" />
        <path d="M17 26h3l2-5 3 8.5 2-5h4" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <text x="42" y="31" className="font-serif" fontSize="16" fill="var(--ink)">
          Biomarker Tracker
        </text>
        <circle cx="266" cy="25" r="15" fill={s === 2 ? "var(--accent-soft)" : "transparent"} style={{ transition: "fill 150ms" }} />
        <path d="M266 18v14M259 25h14" stroke="var(--accent)" strokeWidth="1.8" strokeLinecap="round" />

        <text x="16" y="84" className="font-serif" fontSize="24" fill="var(--ink)">
          Sam's health
        </text>

        {/* Biological age, with its timeline */}
        <rect x="12" y="98" width="276" height="290" rx="12" fill="var(--surface)" stroke="var(--line)" />
        <text x="28" y="122" className="font-mono" fontSize="8.5" letterSpacing="1.4" fill="var(--ink-2)">
          BIOLOGICAL AGE
        </text>
        <text x="26" y="178" className="font-serif" fontSize="56" fill="var(--ink)" style={{ fontVariantNumeric: "tabular-nums" }}>
          {shown.toFixed(1)}
        </text>
        <text x="128" y="178" fontSize="11" fill="var(--ink-2)" className="font-sans">
          years
        </text>
        <text x="28" y="202" fontSize="11" fontWeight="500" fill="var(--ink)" className="font-sans">
          {(CALENDAR_NOW - shown).toFixed(1)} younger than your age ({CALENDAR_NOW.toFixed(1)})
        </text>
        {[2023, 2024, 2025, 2026].map((year) => (
          <g key={year}>
            <line x1={PX(year)} x2={PX(year)} y1="222" y2="326" stroke="var(--line)" />
            <text x={PX(year)} y="342" textAnchor="middle" className="font-mono" fontSize="8" fill="var(--ink-2)">
              {year}
            </text>
          </g>
        ))}
        <path d={`M${pcal(2022)} L${pcal(2026.95)}`} stroke="var(--ink-2)" strokeWidth="1.3" strokeDasharray="4 4" fill="none" />
        <path d={P_BAND} fill="var(--chart-line)" opacity="0.1" />
        <path d={P_NEW_BAND} fill="var(--chart-line)" fillOpacity="0.1" style={fade(updated, 600, 500)} />
        <path d={P_BIO} stroke="var(--chart-line)" strokeWidth="2.25" strokeLinejoin="round" fill="none" />
        <path
          d={P_NEW_SEGMENT}
          pathLength={1}
          stroke="var(--chart-line)"
          strokeWidth="2.25"
          strokeLinecap="round"
          fill="none"
          strokeDasharray="1"
          style={{ strokeDashoffset: updated ? 0 : 1, transition: updated ? `stroke-dashoffset 1100ms ${EASE}` : "none" }}
        />
        {HISTORY.map((p) => (
          <circle key={p[0]} cx={PX(p[0])} cy={PY(p[1])} r="3.2" fill="var(--chart-line)" stroke="var(--surface)" strokeWidth="1.4" />
        ))}
        <circle
          cx={PX(NOW)}
          cy={PY(NEXT)}
          r="4"
          fill="var(--chart-line)"
          stroke="var(--surface)"
          strokeWidth="1.4"
          style={{
            transformBox: "fill-box",
            transformOrigin: "center",
            transform: `scale(${updated ? 1 : 0})`,
            transition: updated ? `transform 400ms ${EASE} 900ms` : "none",
          }}
        />
        <text x="28" y="372" fontSize="9.5" fill="var(--ink-2)" className="font-sans">
          From {updated ? 7 : 6} blood tests · PhenoAge
        </text>

        {/* Latest test */}
        <rect x="12" y="400" width="276" height="112" rx="12" fill="var(--surface)" stroke="var(--line)" />
        <text x="28" y="424" className="font-mono" fontSize="8.5" letterSpacing="1.4" fill="var(--ink-2)">
          LATEST BLOOD TEST
        </text>
        <text x="28" y="452" className="font-serif" fontSize="21" fill="var(--ink)">
          {updated ? "Sep 29, 2026" : "Oct 4, 2025"}
        </text>
        <text x="28" y="476" fontSize="10.5" fill="var(--ink-2)" className="font-sans">
          9 of 9 markers in range
        </text>
        {Array.from({ length: 9 }, (_, i) => (
          <circle key={i} cx={32 + i * 12} cy="494" r="3.6" fill="var(--chart-line)" opacity="0.85" />
        ))}

        {/* Receipt */}
        <g style={fade(s === 9, 350)}>
          <rect x="57" y="522" width="186" height="24" rx="12" fill="var(--accent-soft)" />
          <path d="M69 534l3 3 6-6.5" fill="none" stroke="var(--accent)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <text x="84" y="537.5" fontSize="9.5" fontWeight="500" fill="var(--accent)" className="font-sans">
            9 results saved · age updated
          </text>
        </g>

        {/* Tab bar */}
        <rect y="560" width="300" height="60" fill="var(--surface)" />
        <line x1="0" x2="300" y1="560.5" y2="560.5" stroke="var(--line)" />
        {TABS.map((t, i) => (
          <g key={t}>
            <rect
              x={18 + i * 60}
              y="574"
              width="24"
              height="16"
              rx="5"
              fill={i === 0 ? "var(--accent-soft)" : "none"}
              stroke={i === 0 ? "none" : "var(--line-strong)"}
            />
            <text x={30 + i * 60} y="604" textAnchor="middle" fontSize="8.5" fill={i === 0 ? "var(--accent)" : "var(--ink-2)"} className="font-sans">
              {t}
            </text>
          </g>
        ))}

        {/* Add results sheet, sliding up */}
        <rect width="300" height="620" fill="#12161b" style={{ opacity: sheetOpen ? 0.18 : 0, transition: `opacity 320ms ${EASE}` }} />
        <g style={{ transform: `translateY(${sheetOpen ? 0 : 500}px)`, transition: `transform 420ms ${EASE}` }}>
          <rect x="0" y="130" width="300" height="510" rx="18" fill="var(--surface)" filter="url(#phone-lift)" />
          <rect x="134" y="140" width="32" height="4" rx="2" fill="var(--line-strong)" />
          <text x="18" y="174" className="font-serif" fontSize="20" fill="var(--ink)">
            Add results
          </text>
          <text x="18" y="191" fontSize="9.5" fill="var(--ink-2)" className="font-sans">
            Read on this device. You check every value.
          </text>
          <rect x="18" y="202" width="264" height="44" rx="9" fill="var(--sunken)" stroke="var(--line-strong)" strokeDasharray="4 4" />
          <text x="150" y="228" textAnchor="middle" fontSize="10" fill="var(--ink-2)" className="font-sans" style={fade(s < 3, 200)}>
            Choose a lab report PDF or photo
          </text>
          <g style={{ transform: `translateX(${s >= 3 ? 0 : 300}px)`, transition: s >= 3 ? `transform 600ms ${EASE}` : "none" }}>
            <rect x="26" y="207" width="248" height="34" rx="7" fill="var(--surface)" stroke="var(--line)" />
            <path d="M36 213h9l4 4v16h-13z" fill="var(--surface)" stroke="var(--ink-2)" strokeWidth="1.1" strokeLinejoin="round" />
            <text x="58" y="222" fontSize="9.5" fontWeight="500" fill="var(--ink)" className="font-sans">
              lab-report-2026-09.pdf
            </text>
            <rect x="58" y="229" width="200" height="3.5" rx="1.75" fill="var(--line)" />
            <rect
              x="58"
              y="229"
              width="200"
              height="3.5"
              rx="1.75"
              fill="var(--accent)"
              style={{
                transformBox: "fill-box",
                transformOrigin: "left",
                transform: `scaleX(${s >= 4 ? 1 : 0})`,
                transition: s >= 4 ? `transform 850ms ${EASE}` : "none",
              }}
            />
          </g>
          <text x="18" y="268" className="font-mono" fontSize="8" letterSpacing="1.2" fill="var(--ink-2)" style={fade(s >= 5, 250)}>
            SEP 29, 2026 · 9 PHENOAGE MARKERS
          </text>
          {ROWS.map(([name, value], i) => {
            const y = 290 + i * 26;
            return (
              <g key={name} style={fade(s >= 5, 260, i * 90)}>
                <text x="18" y={y} fontSize="11" fill="var(--ink)" className="font-sans">
                  {name}
                </text>
                <text x="258" y={y} textAnchor="end" fontSize="11" fill="var(--ink)" className="font-sans" style={{ fontVariantNumeric: "tabular-nums" }}>
                  {value}
                </text>
                <path d={`M266 ${y - 4}l3 3 6-6.5`} fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                {i < ROWS.length - 1 && <line x1="18" x2="282" y1={y + 9} y2={y + 9} stroke="var(--line)" />}
              </g>
            );
          })}
          <rect
            x="18"
            y="548"
            width="264"
            height="36"
            rx="9"
            fill="var(--accent)"
            style={{ filter: s === 7 ? "brightness(0.9)" : "none", transition: "filter 150ms" }}
          />
          <text x="150" y="570.5" textAnchor="middle" fontSize="12" fontWeight="500" fill="#fff" className="font-sans">
            Save 9 results
          </text>
        </g>

        {/* A fingertip, shown while it touches the glass */}
        {!still && (
          <g style={{ transform: `translate(${tx}px, ${ty}px)`, transition: `transform 650ms ${EASE}` }}>
            {(s === 2 || s === 7) && <circle key={s} r="18" fill="var(--accent)" className="demo-press" />}
            <circle r="11" fill="#12161b" fillOpacity="0.16" stroke="#fff" strokeWidth="1.5" style={fade(TOUCHING.has(s), 200)} />
          </g>
        )}
      </g>
    </svg>
  );
}
