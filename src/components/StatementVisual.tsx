"use client";

import { useState } from "react";
import { actual, budget, growth, lines, outlook, statement, variance, waterfall, type LineId } from "@/lib/statement";

/*
 * A sample income statement whose rows carry their own chart. The three views follow the
 * philosophy statement further down the page: what happened, why, and what is likely next.
 */
const now = statement(actual);
const plan = statement(budget);
const diff = variance(actual, budget);
const next = statement(outlook(actual, growth));
const steps = waterfall(now);
const nextSteps = waterfall(next);
const widest = Math.max(...lines.map(({ id }) => Math.abs(diff[id])));

const fmt = (n: number) => {
  const s = Math.abs(n).toLocaleString("en-US");
  return n < 0 ? `(${s})` : s;
};
const pct = (n: number) => `${Math.round(n * 100)}%`;

type View = {
  id: "what" | "why" | "next";
  label: string;
  columns: [string, string];
  cells: (id: LineId) => [string, string];
  /** Start and end of the bar, as a share of the chart width. */
  bar: (id: LineId) => [number, number];
  note: string;
};

const views: View[] = [
  {
    id: "what",
    label: "What happened",
    columns: ["Actual", "Of sales"],
    cells: (id) => [fmt(now[id]), pct(Math.abs(now[id] / now.revenue))],
    bar: (id) => [steps[id][0] / now.revenue, steps[id][1] / now.revenue],
    note: `Of every 100 earned, ${Math.round((now.gross / now.revenue) * 100)} is left after cost of sales and ${Math.round((now.profit / now.revenue) * 100)} after running costs.`,
  },
  {
    id: "why",
    label: "Why it happened",
    columns: ["Budget", "Variance"],
    cells: (id) => [fmt(plan[id]), fmt(diff[id])],
    bar: (id) => [0.5, 0.5 + (diff[id] / widest) * 0.5],
    note: `Profit beat budget by ${fmt(diff.profit)}. Sales added ${fmt(diff.revenue)}, and higher costs took back ${fmt(diff.revenue - diff.profit)} of it.`,
  },
  {
    id: "next",
    label: "What comes next",
    columns: ["Actual", "Outlook"],
    cells: (id) => [fmt(now[id]), fmt(next[id])],
    bar: (id) => [nextSteps[id][0] / next.revenue, nextSteps[id][1] / next.revenue],
    note: `If revenue grows ${pct(growth)} and running costs hold, operating profit rises to ${fmt(next.profit)}.`,
  },
];

function tone(view: View["id"], id: LineId, total?: boolean) {
  if (view === "why") return diff[id] < 0 ? "bg-coral" : "bg-jade";
  if (total) return "bg-jade";
  return id === "revenue" ? "bg-gold" : "bg-steel";
}

export function StatementVisual() {
  const [active, setActive] = useState(0);
  const view = views[active];

  return (
    <figure className="on-navy rounded-lg p-4 shadow-raised sm:p-7">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="font-display text-lg font-bold">Reading an income statement</span>
        <span className="text-caption text-mist">Sample figures, BDT thousands</span>
      </figcaption>

      <div role="group" aria-label="Statement view" className="mt-5 grid grid-cols-3 gap-x-2 border-b border-navy-line">
        {views.map((v, i) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className="-mb-px min-h-11 border-b-2 border-transparent pb-2 text-left text-caption font-medium leading-tight text-mist transition-colors hover:text-white aria-pressed:border-gold aria-pressed:text-white sm:text-small"
          >
            {v.label}
          </button>
        ))}
      </div>

      <table className="figure mt-4 w-full table-fixed text-caption sm:text-small">
        <caption className="sr-only">{view.label}: sample income statement</caption>
        <colgroup>
          <col className="w-[32%] sm:w-[28%]" />
          <col className="w-[19%] sm:w-[17%]" />
          <col className="w-[21%] sm:w-[18%]" />
          <col />
        </colgroup>
        <thead>
          <tr className="text-mist">
            <th scope="col" className="py-2 text-left font-normal">
              <span className="sr-only">Line</span>
            </th>
            {view.columns.map((c) => (
              <th key={c} scope="col" className="py-2 text-right font-normal">
                {c}
              </th>
            ))}
            <td />
          </tr>
        </thead>
        <tbody>
          {lines.map(({ id, label, total }) => {
            const [a, b] = view.bar(id);
            const [first, second] = view.cells(id);
            const loss = view.id === "why" && diff[id] < 0;
            return (
              <tr key={id} className={total ? "border-t border-mist/60 font-semibold" : "text-white/90"}>
                <th scope="row" className={`h-11 pr-1 text-left leading-tight ${total ? "font-semibold" : "font-normal"}`}>
                  {label}
                </th>
                <td className="text-right">{first}</td>
                <td className={`text-right ${loss ? "text-coral" : ""}`}>{second}</td>
                <td aria-hidden="true" className="pl-3 sm:pl-5">
                  <div className="relative h-5">
                    {view.id === "why" ? <span className="absolute -inset-y-3 left-1/2 w-px bg-navy-line" /> : null}
                    <span
                      className={`bar absolute inset-y-0 min-w-px ${tone(view.id, id, total)}`}
                      style={{ left: `${Math.min(a, b) * 100}%`, width: `${Math.abs(b - a) * 100}%` }}
                    />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <p
        aria-live="polite"
        className="mt-4 min-h-[5.65rem] border-t border-navy-line pt-4 text-small text-white/90 sm:min-h-[4.1rem]"
      >
        {view.note}
      </p>
    </figure>
  );
}
