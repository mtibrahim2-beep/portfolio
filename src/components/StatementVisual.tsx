"use client";

import { useState } from "react";
import { actual, budget, drivers, growth, lines, outlook, statement, variance, waterfall, type LineId } from "@/lib/statement";

/*
 * A sample income statement whose rows carry their own chart. The three views follow the
 * philosophy statement further down the page: what happened, why, and what is likely next.
 */
const now = statement(actual);
const plan = statement(budget);
const diff = variance(actual, budget);
const drive = drivers(actual, budget);
const next = statement(outlook(actual, growth));

const fmt = (n: number) => {
  const s = Math.abs(n).toLocaleString("en-US");
  return n < 0 ? `(${s})` : s;
};
const pct = (n: number) => `${Math.round(n * 100)}%`;

type Row = {
  label: string;
  total?: boolean;
  cells: [string, string];
  /** Start and end of the bar, as a share of the chart width. */
  bar: [number, number];
  tone: string;
  loss?: boolean;
};
type View = { label: string; /** Shown on phones, where three full labels do not fit. */ short: string; columns: [string, string]; rows: Row[]; note: string };

/** A statement whose rows run down to profit as a waterfall. */
const statementRows = (values: Record<LineId, number>, cells: (id: LineId) => [string, string]): Row[] => {
  const steps = waterfall(values);
  return lines.map(({ id, label, total }) => ({
    label,
    total,
    cells: cells(id),
    bar: [steps[id][0] / values.revenue, steps[id][1] / values.revenue],
    tone: total ? "bg-jade" : id === "revenue" ? "bg-gold" : "bg-steel",
  }));
};

/** Budgeted profit, what moved it, and where it ended. */
const bridgeRows = (): Row[] => {
  const moves = [
    { label: "Higher sales", effect: drive.sales },
    { label: "Better margin", effect: drive.margin },
    { label: "Operating costs", effect: drive.operating },
    { label: "Depreciation", effect: drive.depreciation },
  ];
  const widest = plan.profit + drive.sales + drive.margin;
  let running = plan.profit;
  return [
    { label: "Budget profit", total: true, cells: ["", fmt(plan.profit)], bar: [0, plan.profit / widest], tone: "bg-steel" },
    ...moves.map(({ label, effect }): Row => {
      const from = running;
      running += effect;
      return {
        label,
        cells: [fmt(effect), fmt(running)],
        bar: [from / widest, running / widest],
        tone: effect < 0 ? "bg-coral" : "bg-jade",
        loss: effect < 0,
      };
    }),
    { label: "Actual profit", total: true, cells: [fmt(diff.profit), fmt(now.profit)], bar: [0, now.profit / widest], tone: "bg-jade" },
  ];
};

const margin = (s: Record<LineId, number>) => pct(s.gross / s.revenue);

const views: View[] = [
  {
    label: "What happened",
    short: "What",
    columns: ["Actual", "Of sales"],
    rows: statementRows(now, (id) => [fmt(now[id]), pct(Math.abs(now[id] / now.revenue))]),
    note: `Of every 100 earned, ${Math.round((now.gross / now.revenue) * 100)} is left after cost of sales and ${Math.round((now.profit / now.revenue) * 100)} after running costs.`,
  },
  {
    label: "Why it happened",
    short: "Why",
    columns: ["Effect", "Profit"],
    rows: bridgeRows(),
    note: `Profit beat budget by ${fmt(diff.profit)}. Higher sales added ${fmt(drive.sales)} and a better gross margin, ${margin(now)} against ${margin(plan)}, added ${fmt(drive.margin)}. Operating costs took back ${fmt(Math.abs(drive.operating))}.`,
  },
  {
    label: "What comes next",
    short: "What next",
    columns: ["Actual", "Outlook"],
    rows: statementRows(next, (id) => [fmt(now[id]), fmt(next[id])]),
    note: `If revenue grows ${pct(growth)} next quarter and running costs hold, operating profit rises to ${fmt(next.profit)}.`,
  },
];

export function StatementVisual() {
  const [active, setActive] = useState(0);
  const view = views[active];

  return (
    <figure className="on-navy rounded-lg p-4 shadow-raised sm:p-7">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="font-display text-lg font-bold">Reading an income statement</span>
        <span className="text-caption text-mist">Sample quarter, BDT thousands</span>
      </figcaption>

      <div role="group" aria-label="Statement view" className="mt-5 grid grid-cols-3 gap-x-2 border-b border-navy-line">
        {views.map((v, i) => (
          <button
            key={v.label}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className="-mb-px min-h-11 border-b-2 border-transparent pb-2 text-left text-caption font-medium leading-tight text-mist transition-colors hover:text-white aria-pressed:border-gold aria-pressed:text-white sm:text-small"
          >
            <span className="sm:hidden">{v.short}</span>
            <span className="max-sm:hidden">{v.label}</span>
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
          {view.rows.map(({ label, total, cells, bar: [a, b], tone, loss }, i) => (
            <tr key={i} className={total ? "border-t border-mist/60 font-semibold" : "text-white/90"}>
              <th scope="row" className={`h-11 pr-1 text-left leading-tight ${total ? "font-semibold" : "font-normal"}`}>
                {label}
              </th>
              <td className={`text-right ${loss ? "text-coral" : ""}`}>{cells[0]}</td>
              <td className="text-right">{cells[1]}</td>
              <td aria-hidden="true" className="pl-3 sm:pl-5">
                <div className="relative h-5">
                  <span
                    className={`bar absolute inset-y-0 min-w-px ${tone}`}
                    style={{ left: `${Math.min(a, b) * 100}%`, width: `${Math.abs(b - a) * 100}%` }}
                  />
                </div>
              </td>
            </tr>
          ))}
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
