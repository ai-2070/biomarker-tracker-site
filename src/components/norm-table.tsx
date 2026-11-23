import { citationHref, fmt } from "@/lib/markers";
import { type NormRow, type NormSet, PERCENTILES, type Percentile } from "@/lib/norms";
import { LINK } from "./ui";

/** The percentiles a table shows, when its source has them: enough to read, few enough for a phone. */
const SHOWN: Percentile[] = ["p5", "p10", "p25", "p50", "p75", "p90", "p95"];

const ages = (r: NormRow) => (r.ageTo === undefined ? `${r.ageFrom}+` : r.ageTo === r.ageFrom ? String(r.ageFrom) : `${r.ageFrom}–${r.ageTo}`);
const nth = (p: Percentile) => {
  const n = Number(p.slice(1));
  return `${n}${n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th"}`;
};

/** One published norm table, by sex, with its credit and licence. */
export function NormTable({ set, unit, higherIsBetter }: { set: NormSet; unit: string; higherIsBetter: boolean }) {
  const cols = SHOWN.filter((p) => set.rows.some((r) => r[p] !== undefined));
  const allCols = PERCENTILES.filter((p) => set.rows.some((r) => r[p] !== undefined));
  const sexes = (["f", "m", "any"] as const).filter((s) => set.rows.some((r) => r.sex === s));
  const href = citationHref(set.source);
  return (
    <figure className="max-w-4xl">
      <figcaption className="mb-3">
        <span className="font-serif text-2xl">{set.label}</span>
        <span className="mt-1 block text-[15px] leading-relaxed text-ink-2">{set.population}</span>
      </figcaption>
      <div className="grid gap-4 xl:grid-cols-2">
        {sexes.map((sex) => (
          <div key={sex} className="overflow-x-auto rounded-xl border border-line bg-surface">
            <table className="w-full min-w-[20rem] text-left text-[14px]">
              <caption className="bg-sunken px-4 pt-2.5 text-left font-medium">
                {sex === "f" ? "Women" : sex === "m" ? "Men" : "Women and men"}, {unit}
              </caption>
              <thead className="bg-sunken text-ink-2">
                <tr>
                  <th scope="col" className="px-3 py-2 font-medium">
                    Age
                  </th>
                  {cols.map((p) => (
                    <th key={p} scope="col" className={`px-3 py-2 text-right font-medium ${p === "p50" ? "text-ink" : ""}`}>
                      {nth(p)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {set.rows
                  .filter((r) => r.sex === sex)
                  .sort((a, b) => a.ageFrom - b.ageFrom)
                  .map((r) => (
                    <tr key={`${r.ageFrom}-${r.ageTo}`} className="border-t border-line">
                      <th scope="row" className="px-3 py-1.5 font-normal">
                        {ages(r)}
                      </th>
                      {cols.map((p) => (
                        <td key={p} className={`px-3 py-1.5 text-right font-mono tabular-nums ${p === "p50" ? "text-ink" : "text-ink-2"}`}>
                          {r[p] === undefined ? "–" : fmt(r[p] as number)}
                        </td>
                      ))}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm leading-relaxed text-ink-2">
        {!higherIsBetter && "Percentiles of the time, so the 95th is the slowest. "}
        {cols.length < allCols.length && `The source also gives the ${allCols.filter((p) => !cols.includes(p)).map(nth).join(", ")} percentiles, used by the calculator. `}
        From{" "}
        {href ? (
          <a href={href} className={LINK}>
            {set.source.title}
          </a>
        ) : (
          set.source.title
        )}{" "}
        ({set.source.year}), under{" "}
        <a href={set.licence.url} className={LINK}>
          {set.licence.name}
        </a>
        ; reformatted for this page{set.note ? ", as noted below" : ""}.
      </p>
      {set.note && (
        <details className="mt-2 text-sm text-ink-2">
          <summary className="inline-flex min-h-11 cursor-pointer items-center font-medium text-ink">About this table</summary>
          <p className="max-w-3xl leading-relaxed">{set.note}</p>
        </details>
      )}
    </figure>
  );
}
