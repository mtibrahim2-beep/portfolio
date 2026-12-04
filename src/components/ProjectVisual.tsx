import { Check, Minus } from "lucide-react";
import type { ReactNode } from "react";
import type { ProjectId } from "@/content/projects";
import { lastMonth, thisMonth, type LineId } from "@/lib/mis";
import { actual, budget, lines, prior, statement, variance } from "@/lib/statement";

/*
 * Original illustrations for the case studies. They show the shape of the work, not its data:
 * every amount is invented and labelled as a sample.
 */
const fmt = (n: number) => {
  const s = Math.abs(n).toLocaleString("en-US");
  return n < 0 ? `(${s})` : s;
};

function Heading({ title, note }: { title: string; note: string }) {
  return (
    <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4">
      <p className="font-display text-small font-bold">{title}</p>
      <p className="text-caption opacity-80">{note}</p>
    </div>
  );
}

const misMonth = thisMonth();
const misRows: [string, LineId, boolean?][] = [
  ["Net financing revenue", "financing"],
  ["Net trading revenue", "trading"],
  ["Net input revenue", "inputs"],
  ["Gross profit", "gross", true],
  ["Operating costs", "running"],
  ["EBITDA", "ebitda", true],
  ["Net profit", "profit", true],
];

/** A page the system produces, computed by the same model as the full version. */
function Mis() {
  return (
    <div className="text-ink">
      <Heading title="Monthly income statement" note="Sample, BDT thousands" />
      <table className="figure w-full text-caption sm:text-small">
        <thead>
          <tr className="border-b border-ink text-slate-text">
            <th scope="col" className="py-1.5 text-left font-normal">Line</th>
            <th scope="col" className="py-1.5 text-right font-normal">This month</th>
            <th scope="col" className="py-1.5 text-right font-normal">Last month</th>
          </tr>
        </thead>
        <tbody>
          {misRows.map(([label, id, total]) => (
            <tr key={id} className={total ? "border-t border-line-strong font-semibold" : ""}>
              <th scope="row" className={`py-1.5 text-left ${total ? "font-semibold" : "font-normal"}`}>{label}</th>
              <td className="py-1.5 text-right">{fmt(misMonth.values[id])}</td>
              <td className="py-1.5 text-right">{fmt(lastMonth.values[id])}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 flex items-center gap-2 text-caption font-medium sm:text-small">
        <Check size={16} aria-hidden="true" className="shrink-0 text-emerald" />
        All four checks agree
      </p>
    </div>
  );
}

function Board() {
  const now = statement(actual);
  const vsBudget = variance(actual, budget);
  const vsPrior = variance(actual, prior);
  const max = Math.max(...lines.flatMap(({ id }) => [Math.abs(vsBudget[id]), Math.abs(vsPrior[id])]));

  const bar = (v: number) => (
    <div className="flex flex-col items-end gap-1 py-1.5">
      <span className={`leading-none ${v < 0 ? "text-coral" : v > 0 ? "text-jade" : "text-mist"}`}>{v === 0 ? "0" : fmt(v)}</span>
      <span aria-hidden="true" className="relative h-1 w-full bg-navy-line">
        <span
          className={`absolute inset-y-0 ${v < 0 ? "right-1/2 bg-coral" : "left-1/2 bg-jade"}`}
          style={{ width: `${(Math.abs(v) / max) * 50}%` }}
        />
      </span>
    </div>
  );

  return (
    <>
      <Heading title="Variance page" note="Sample quarter, BDT thousands" />
      <table className="figure w-full table-fixed text-caption">
        <thead className="text-mist">
          <tr>
            <th scope="col" className="w-[31%] pb-1 text-left font-normal">
              Line
            </th>
            <th scope="col" className="pb-1 text-right font-normal">
              Actual
            </th>
            <th scope="col" className="pb-1 pl-3 text-right font-normal">
              Vs budget
            </th>
            <th scope="col" className="pb-1 pl-3 text-right font-normal">
              Vs prior
            </th>
          </tr>
        </thead>
        <tbody>
          {lines.map(({ id, label, total }) => (
            <tr key={id} className={total ? "border-t border-mist/60 font-semibold" : ""}>
              <th scope="row" className={`py-1.5 text-left leading-tight ${total ? "" : "font-normal"}`}>
                {label}
              </th>
              <td className="text-right">{fmt(now[id])}</td>
              <td className="pl-3">{bar(vsBudget[id])}</td>
              <td className="pl-3">{bar(vsPrior[id])}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

/** Sample project profit per 100 invested. The split is invented and is not the pilot's. */
const INVESTOR_SHARE = 0.6;
const tenures = [
  { months: 6, profit: 8 },
  { months: 9, profit: 13 },
  { months: 12, profit: 18 },
].map((t) => {
  const investor = t.profit * INVESTOR_SHARE;
  return { ...t, investor, business: t.profit - investor, yearly: (investor / t.months) * 12 };
});

function Tenure() {
  const max = Math.max(...tenures.map((t) => t.profit));
  return (
    <>
      <Heading title="Profit shared, per 100 invested" note="Sample terms" />
      <div className="figure grid grid-cols-3 gap-4 text-caption sm:gap-8">
        {tenures.map((t) => (
          <div key={t.months}>
            <div className="flex h-32 flex-col justify-end border-b border-mist">
              <div className="flex items-center justify-center bg-steel text-navy" style={{ height: `${(t.business / max) * 100}%` }}>
                {t.business.toFixed(1)}
              </div>
              <div
                className="flex items-center justify-center bg-jade font-semibold text-navy"
                style={{ height: `${(t.investor / max) * 100}%` }}
              >
                {t.investor.toFixed(1)}
              </div>
            </div>
            <p className="mt-2 font-semibold">{t.months} months</p>
            <p className="text-mist">{t.yearly.toFixed(1)}%</p>
          </div>
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 text-caption text-mist">
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="size-2.5 bg-jade" />
          Investor share
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="size-2.5 bg-steel" />
          Business share
        </li>
      </ul>
      <p className="mt-3 border-t border-navy-line pt-3 text-caption text-mist">
        Percentages are the investor&apos;s expected return, annualised. It depends on actual profit and is not guaranteed.
      </p>
    </>
  );
}

const receipts = [
  { ref: "Receipt 1", bank: 50_000, record: 50_000 },
  { ref: "Receipt 2", bank: 25_000, record: 25_000 },
  { ref: "Receipt 3", bank: 40_000, record: 40_000 },
  { ref: "Receipt 4", bank: 30_000, record: null },
];

function Matching() {
  const bank = receipts.reduce((t, r) => t + r.bank, 0);
  const record = receipts.reduce((t, r) => t + (r.record ?? 0), 0);
  return (
    <div className="text-ink">
      <Heading title="Receipts against investor records" note="Sample, BDT" />
      <table className="figure w-full text-caption">
        <thead className="text-slate-text">
          <tr>
            <th scope="col" className="pb-2 text-left font-normal">
              Entry
            </th>
            <th scope="col" className="pb-2 text-right font-normal">
              Bank
            </th>
            <th scope="col" className="pb-2 text-right font-normal">
              Records
            </th>
            <th scope="col" className="pb-2 pl-4 text-left font-normal">
              Match
            </th>
          </tr>
        </thead>
        <tbody>
          {receipts.map((r) => (
            <tr key={r.ref} className={`border-t border-line ${r.record === null ? "bg-gold/25" : ""}`}>
              <th scope="row" className="py-2 pl-1 text-left font-normal">
                {r.ref}
              </th>
              <td className="text-right">{fmt(r.bank)}</td>
              <td className="text-right">{r.record === null ? "None" : fmt(r.record)}</td>
              <td className="pl-4">
                <span className="inline-flex items-center gap-1">
                  {r.record === null ? <Minus size={14} aria-hidden="true" /> : <Check size={14} aria-hidden="true" className="text-emerald" />}
                  {r.record === null ? "Query" : "Agreed"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot className="font-semibold">
          <tr className="border-t border-ink">
            <th scope="row" className="py-2 pl-1 text-left">
              Total
            </th>
            <td className="text-right">{fmt(bank)}</td>
            <td className="text-right">{fmt(record)}</td>
            <td className="pl-4">{fmt(bank - record)} open</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

const workflow = [
  { step: "Request", control: "Supporting documents attached" },
  { step: "Check", control: "Agreed to the ledger" },
  { step: "Approve", control: "A second person signs off" },
  { step: "Record", control: "Entry links to its documents" },
  { step: "Review", control: "Exceptions reported" },
];

function Workflow() {
  return (
    <div className="text-ink">
      <Heading title="A control at every step" note="Generic example" />
      <ol className="text-caption">
        {workflow.map((w, i) => (
          <li key={w.step} className="relative grid grid-cols-[1.5rem_5rem_1fr] items-center gap-2 pb-3.5 last:pb-0 sm:grid-cols-[1.5rem_7rem_1fr]">
            {i < workflow.length - 1 ? <span aria-hidden="true" className="absolute bottom-0 left-[11px] top-5 w-0.5 bg-line-strong" /> : null}
            <span className="figure relative flex size-6 items-center justify-center rounded-full bg-primary text-[0.75rem] font-semibold text-on-primary">
              {i + 1}
            </span>
            <span className="font-semibold">{w.step}</span>
            <span className="flex items-center gap-2">
              <Check size={14} aria-hidden="true" className="shrink-0 text-emerald" />
              {w.control}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

const ageing = [
  { band: "Not yet due", share: 46 },
  { band: "1 to 30 days", share: 24 },
  { band: "31 to 60 days", share: 14 },
  { band: "61 to 90 days", share: 9, chase: true },
  { band: "Over 90 days", share: 7, chase: true },
];

function Ageing() {
  const max = Math.max(...ageing.map((a) => a.share));
  const chase = ageing.filter((a) => a.chase).reduce((t, a) => t + a.share, 0);
  return (
    <>
      <Heading title="Receivables by age" note="Sample, % of balance" />
      <ul className="figure space-y-2.5 text-caption">
        {ageing.map((a) => (
          <li key={a.band} className="grid grid-cols-[6rem_1fr_2.5rem] items-center gap-3">
            <span>{a.band}</span>
            <span aria-hidden="true" className="h-5">
              <span className={`block h-full ${a.chase ? "bg-gold" : "bg-steel"}`} style={{ width: `${(a.share / max) * 100}%` }} />
            </span>
            <span className="text-right">{a.share}%</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 border-t border-navy-line pt-3 text-caption text-gold">
        Follow up first: {chase}% of the balance is more than 60 days late.
      </p>
    </>
  );
}

const visuals: Record<ProjectId, { dark: boolean; render: () => ReactNode }> = {
  "mis-reporting-framework": { dark: false, render: Mis },
  "board-and-iix-reporting": { dark: true, render: Board },
  "shariah-financing-pilot": { dark: true, render: Tenure },
  "investor-reconciliation": { dark: false, render: Matching },
  "workflow-and-controls": { dark: false, render: Workflow },
  "input-business-reporting": { dark: true, render: Ageing },
};

export function ProjectVisual({ id, className = "" }: { id: ProjectId; className?: string }) {
  const { dark, render: Render } = visuals[id];
  return (
    <div className={`flex flex-col justify-center ${dark ? "on-navy" : "bg-tint"} ${className}`}>
      <div className="mx-auto w-full max-w-xl">
        <Render />
      </div>
    </div>
  );
}
