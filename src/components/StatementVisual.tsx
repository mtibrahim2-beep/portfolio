"use client";

import { useEffect, useState } from "react";
import { Check, Shuffle, X } from "lucide-react";
import {
  bridge,
  createProblem,
  driverLabels,
  drivers,
  lines,
  outlook,
  question,
  referenceProblem,
  statement,
  variance,
  waterfall,
  type LineId,
  type Problem,
  type ViewId,
} from "@/lib/statement";
import { Term } from "./Term";

/*
 * A sample income statement whose rows carry their own chart, with a question on each view. The three views follow the
 * philosophy statement further down the page: what happened, why, and what is likely next. Every visit and every press
 * of "New problem" brings a different invented business.
 */
const num = (n: number) => Math.abs(n).toLocaleString("en-US");
const fmt = (n: number) => (n < 0 ? `(${num(n)})` : num(n));
const signed = (n: number) => (n > 0 ? `+${num(n)}` : fmt(n));
const whole = (n: number) => Math.round(Math.abs(n) * 100);

type Row = {
  label: string;
  meaning: string;
  total?: boolean;
  cells: [string, string];
  /** Start and end of the bar, as a share of the chart width. */
  bar: [number, number];
  tone: string;
  loss?: boolean;
};
type View = { columns: [string, string]; rows: Row[]; summary: string };

const tabs: { id: ViewId; label: string; /** Shown on phones, where three full labels do not fit. */ short: string }[] = [
  { id: "what", label: "What happened", short: "What" },
  { id: "why", label: "Why it happened", short: "Why" },
  { id: "next", label: "What comes next", short: "What next" },
];

const meanings: Record<LineId, string> = {
  revenue: "Everything the business earned from selling, before any costs. Also called sales.",
  costOfSales: "What it cost to buy or make the goods that were sold. Brackets mean the amount is taken away.",
  gross: "What is left from sales after paying for the goods: revenue less cost of sales.",
  operating: "The cost of running the business whatever it sells, such as salaries, rent and transport.",
  depreciation: "Equipment wears out over several years, so its cost is spread across them. No cash leaves this quarter.",
  profit: "What the business itself earned after all the costs above, before interest and tax.",
};

/** A statement whose rows run down to profit as a waterfall. */
const statementRows = (values: Record<LineId, number>, cells: (id: LineId) => [string, string]): Row[] => {
  const steps = waterfall(values);
  return lines.map(({ id, label, total }) => ({
    label,
    meaning: meanings[id],
    total,
    cells: cells(id),
    bar: [steps[id][0] / values.revenue, steps[id][1] / values.revenue],
    tone: total ? "bg-jade" : id === "revenue" ? "bg-gold" : "bg-steel",
  }));
};

function build(p: Problem, view: ViewId): View {
  const now = statement(p.actual);

  if (view === "what") {
    const goods = whole(now.costOfSales / now.revenue);
    const kept = whole(now.profit / now.revenue);
    return {
      columns: ["Actual", "% of sales"],
      rows: statementRows(now, (id) => [fmt(now[id]), `${whole(now[id] / now.revenue)}%`]),
      summary: `Out of every 100 in sales, ${goods} paid for the goods, ${100 - goods - kept} ran the business and ${kept} was left as profit.`,
    };
  }

  if (view === "why") {
    const plan = statement(p.budget);
    const d = drivers(p.actual, p.budget);
    const names = driverLabels(p);
    const diff = variance(p.actual, p.budget).profit;
    const steps = bridge(p);
    const widest = Math.max(...steps);
    const moves: [string, string, number][] = [
      [names.sales, "The effect of selling more or less than planned, if every sale had earned the planned margin.", d.sales],
      [names.margin, "The effect of keeping more or less of each sale after paying for the goods than planned.", d.margin],
      [names.operating, "The effect of spending more or less than planned on running the business.", d.operating],
      ["Depreciation", "Spread-out equipment costs. They matched the budget, so they explain nothing here.", d.depreciation],
    ];
    return {
      columns: ["Effect", "Profit"],
      rows: [
        { label: "Budget profit", meaning: "The profit the business planned to make this quarter.", total: true, cells: ["", fmt(plan.profit)], bar: [0, plan.profit / widest], tone: "bg-steel" },
        ...moves.map(([label, meaning, effect], i): Row => ({
          label,
          meaning,
          cells: [signed(effect), fmt(steps[i + 1])],
          bar: [steps[i] / widest, steps[i + 1] / widest],
          tone: effect < 0 ? "bg-coral" : "bg-jade",
          loss: effect < 0,
        })),
        { label: "Actual profit", meaning: "The profit it really made. The effects above explain the whole gap from the budget.", total: true, cells: [signed(diff), fmt(now.profit)], bar: [0, now.profit / widest], tone: "bg-jade", loss: diff < 0 },
      ],
      summary: `Profit was ${num(diff)} ${diff > 0 ? "above" : "below"} budget. Read down: each row moves profit from the plan towards what really happened.`,
    };
  }

  const next = statement(outlook(p.actual, p.growth));
  return {
    columns: ["Actual", "Outlook"],
    rows: statementRows(next, (id) => [fmt(now[id]), fmt(next[id])]),
    summary: `The outlook assumes sales ${p.growth > 0 ? "grow" : "fall"} ${whole(p.growth)}% next quarter, goods keep the same share of sales, and running costs hold.`,
  };
}

export function StatementVisual() {
  const [problem, setProblem] = useState(referenceProblem);
  const [active, setActive] = useState<ViewId>("what");
  const [picked, setPicked] = useState<Partial<Record<ViewId, number>>>({});
  const [announcement, setAnnouncement] = useState("");

  // The page is prerendered with one example. Each visit then gets its own.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProblem(createProblem());
  }, []);

  const view = build(problem, active);
  const q = question(problem, active);
  const choice = picked[active];
  const solved = choice === q.answer;

  const renew = () => {
    const next = createProblem(Math.random, problem.business);
    setProblem(next);
    setPicked({});
    setAnnouncement(`New problem: ${next.business}.`);
  };

  return (
    <figure className="on-navy rounded-lg p-4 shadow-raised sm:p-7">
      <figcaption className="flex items-start justify-between gap-4">
        <span>
          <span className="block font-display text-lg font-bold">Reading an income statement</span>
          <span className="mt-0.5 block text-caption text-mist">{problem.business}, one quarter. Sample figures in BDT thousands.</span>
        </span>
        <button
          type="button"
          onClick={renew}
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md border border-steel px-3 text-caption font-medium transition-colors hover:border-white"
        >
          <Shuffle size={15} aria-hidden="true" />
          <span>
            New<span className="max-sm:sr-only"> problem</span>
          </span>
        </button>
      </figcaption>
      <p role="status" className="sr-only">
        {announcement}
      </p>

      <div role="group" aria-label="Statement view" className="mt-4 grid grid-cols-3 gap-x-2 border-b border-navy-line">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={t.id === active}
            onClick={() => setActive(t.id)}
            className="-mb-px min-h-11 border-b-2 border-transparent pb-2 text-left text-caption font-medium leading-tight text-mist transition-colors hover:text-white aria-pressed:border-gold aria-pressed:text-white sm:text-small"
          >
            <span className="sm:hidden">{t.short}</span>
            <span className="max-sm:hidden">{t.label}</span>
          </button>
        ))}
      </div>

      <p className="mt-4 min-h-[4.1rem] text-small text-white/90 sm:min-h-[2.9rem]">{view.summary}</p>

      <table className="figure mt-2 w-full table-fixed text-caption sm:text-small">
        <caption className="sr-only">{tabs.find((t) => t.id === active)!.label}: sample income statement</caption>
        <colgroup>
          <col className="w-[30%]" />
          <col className="w-[21%] sm:w-[19%]" />
          <col className="w-[23%] sm:w-[20%]" />
          <col />
        </colgroup>
        <thead>
          <tr className="text-mist">
            <th scope="col" className="py-1.5 text-left font-normal">
              <span className="sr-only">Line</span>
            </th>
            {view.columns.map((c) => (
              <th key={c} scope="col" className="py-1.5 text-right font-normal">
                {c}
              </th>
            ))}
            <td />
          </tr>
        </thead>
        <tbody>
          {view.rows.map(({ label, meaning, total, cells, bar: [a, b], tone, loss }, i) => (
            <tr key={i} className={total ? "border-t border-mist/60 font-semibold" : "text-white/90"}>
              <th scope="row" className={`h-10 pr-1 text-left ${total ? "font-semibold" : "font-normal"}`}>
                <Term meaning={meaning}>{label}</Term>
              </th>
              <td className={`text-right ${loss ? "text-coral" : ""}`}>{cells[0]}</td>
              <td className="text-right">{cells[1]}</td>
              <td aria-hidden="true" className="pl-3 sm:pl-5">
                <div className="relative h-5">
                  <span
                    className={`bar absolute inset-0 origin-left ${tone}`}
                    style={{ transform: `translateX(${Math.min(a, b) * 100}%) scaleX(${Math.max(Math.abs(b - a), 0.008)})` }}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-caption text-mist">
        <span className="[@media(hover:none)]:hidden">Point at</span>
        <span className="hidden [@media(hover:none)]:inline">Tap</span> any dotted word to see what it means.
      </p>

      <div className="mt-4 border-t border-navy-line pt-4">
        <p id="statement-question" className="text-small font-semibold">
          {q.ask}
        </p>
        <div role="group" aria-labelledby="statement-question" className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {q.choices.map((c, i) => {
            const on = choice === i;
            const Icon = i === q.answer ? Check : X;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={on}
                aria-disabled={solved}
                onClick={() => {
                  if (!solved) setPicked({ ...picked, [active]: i });
                }}
                className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border px-2 py-1.5 text-caption font-medium leading-tight transition-colors ${
                  on
                    ? i === q.answer
                      ? "border-jade bg-jade text-navy"
                      : "border-coral bg-coral text-navy"
                    : "border-steel hover:border-white aria-disabled:cursor-default aria-disabled:border-navy-line aria-disabled:text-mist"
                }`}
              >
                {on ? <Icon size={14} aria-hidden="true" className="shrink-0" /> : null}
                {c}
              </button>
            );
          })}
        </div>
        <p aria-live="polite" className={choice === undefined ? "" : `mt-3 text-small ${solved ? "text-jade" : "text-coral"}`}>
          {choice === undefined ? "" : solved ? `Correct. ${q.why}` : "Not quite. Look at the figures above and try again."}
        </p>
      </div>
    </figure>
  );
}
