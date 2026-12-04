"use client";

import { useState, type ReactNode } from "react";
import { Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import { checks, journals, moved, periods, statementRows, statements, type Account, type Grain, type StatementId } from "@/lib/mis";

/*
 * A working model of the month-end reporting system: the five stages with one figure followed through them, then the
 * statements for any period. Every amount comes from the invented journals in lib/mis.
 */
const fmt = (n: number) => {
  if (n === 0) return "–";
  const s = Math.abs(n).toLocaleString("en-US");
  return n < 0 ? `(${s})` : s;
};
const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

const sample = periods.month[periods.month.length - 1];
const v = statements(sample);
const credit = (a: Account) => -moved(a, sample);
const revenueJournal = journals[sample.from].find((j) => j.category === "Project revenue")!;
const accountNames: Partial<Record<Account, string>> = {
  receivables: "Receivables",
  revCrops: "Crops project revenue",
  revLivestock: "Livestock project revenue",
  revFisheries: "Fisheries project revenue",
};

/** `follow` marks the figure traced from the journals to the statement. */
type Row = { cells: string[]; follow?: boolean; total?: boolean };
type Stage = { name: string; title: string; text: string; formula: string; controls: string[]; columns: string[]; rows: Row[]; note: string };

const stages: Stage[] = [
  {
    name: "Journals",
    title: "One row per posting",
    text: "Every transaction is recorded once, with its account code and the business tags the notes rely on later.",
    formula: "Difference per journal ID = sum of amounts = 0",
    controls: ["Debits equal credits for every journal", "Preparer and approver recorded on each line", "Bank reference kept for every cash line"],
    columns: ["Journal", "Account", "Amount"],
    rows: revenueJournal.postings.map(([a, n]) => ({ cells: [revenueJournal.id, accountNames[a] ?? a, fmt(n)], follow: n < 0 })),
    note: "One journal. Credits are in brackets, and the marked lines are the revenue to follow.",
  },
  {
    name: "Trial balance",
    title: "A coded chart of accounts",
    text: "Journals roll up into one balance per account per month. Each account sits in a four-level hierarchy, so any statement line can be built at the level it needs.",
    formula: "GL code → Head → Segment 1 → Segment 2 → Segment 3",
    controls: ["The trial balance sums to zero every month", "Every code used in a journal exists in the chart", "Months sit side by side"],
    columns: ["Segment 2", "Segment 3", "Movement"],
    rows: (
      [
        ["Own finance", "Crops projects", "revCrops"],
        ["Own finance", "Livestock projects", "revLivestock"],
        ["Own finance", "Fisheries projects", "revFisheries"],
        ["Penalties", "Late payment", "revPenalty"],
        ["Bank finance", "Commission", "revBank"],
      ] as [string, string, Account][]
    ).map(([group, name, a], i) => ({ cells: [group, name, fmt(-credit(a))], follow: i < 3 })),
    note: "The revenue accounts for the same month.",
  },
  {
    name: "Notes",
    title: "52 schedules, none typed in",
    text: "Each note line finds its amount in the trial balance by account name. Adding a month means extending one column.",
    formula: "=-ROUND(SUMIF(TrialBalance!H:H, B8, TrialBalance!K:K), 0)",
    controls: ["Note totals agree to the trial balance", "The sign is set once, inside the formula", "Notes 3 to 24 cover revenue and costs, 25 to 54 the balance sheet"],
    columns: ["Note", "Line", "Amount"],
    rows: [
      { cells: ["3.1", "Crops projects", fmt(credit("revCrops"))] },
      { cells: ["3.2", "Livestock projects", fmt(credit("revLivestock"))] },
      { cells: ["3.3", "Fisheries projects", fmt(credit("revFisheries"))] },
      { cells: ["3", "Own-finance revenue", fmt(v.ownRevenue)], follow: true, total: true },
    ],
    note: "The three accounts now add up to one note.",
  },
  {
    name: "Statements",
    title: "Linked, then checked",
    text: "The balance sheet and income statement link straight to the note totals. The cash flow is built from profit and balance-sheet movements.",
    formula: "Closing cash = opening cash + cash flow = cash on the balance sheet",
    controls: ["Assets equal equity plus liabilities", "Retained earnings move only by profit", "Cash flow ends at balance-sheet cash"],
    columns: ["Line", "Source", "Amount"],
    rows: [
      { cells: ["Own-finance revenue", "Note 3", fmt(v.ownRevenue)], follow: true },
      { cells: ["Penalty revenue", "Note 4", fmt(v.penalty)] },
      { cells: ["Bank-finance revenue", "Note 5", fmt(v.bank)] },
      { cells: ["Net financing revenue", "Subtotal", fmt(v.financing)], total: true },
    ],
    note: "The note total arrives in the income statement. The full statements are below.",
  },
  {
    name: "Analysis",
    title: "The same cells, read again",
    text: "Ratios, margins, the debt schedule and the US dollar versions all read the statement cells, so they cannot drift from the reported numbers.",
    formula: "Contribution = net revenue of the line − its investor cost of funds",
    controls: ["Contribution for financing, trading and inputs", "Ratio and period-on-period analysis", "Internal and audit-format versions side by side"],
    columns: ["Business line", "Net revenue", "Contribution"],
    rows: [
      { cells: ["Financing", fmt(v.financing), fmt(v.financing + v.fundsFinancing)], follow: true },
      { cells: ["Trading", fmt(v.trading), fmt(v.trading + v.fundsTrading)] },
      { cells: ["Inputs", fmt(v.inputs), fmt(v.inputs + v.fundsInputs)] },
      { cells: ["Total", fmt(v.netRevenue), fmt(v.gross)], total: true },
    ],
    note: "The followed revenue is now part of the financing line. Total contribution equals gross profit.",
  },
];

function Stages() {
  const [active, setActive] = useState(0);
  const s = stages[active];
  return (
    <div className="on-navy mt-8 rounded-lg p-4 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="text-title font-bold">Follow one figure from journal to report</h3>
        <p className="text-caption text-mist">Sample data, {sample.label}, BDT thousands</p>
      </div>
      <ol className="mt-5 grid grid-cols-2 gap-x-3 sm:grid-cols-5">
        {stages.map((x, i) => (
          <li key={x.name}>
            <button
              type="button"
              aria-pressed={i === active}
              onClick={() => setActive(i)}
              className="min-h-11 w-full border-b-2 border-navy-line py-2 text-left text-small font-medium text-mist transition-colors hover:text-white aria-pressed:border-gold aria-pressed:text-white"
            >
              <span className="figure">{i + 1}.</span> {x.name}
            </button>
          </li>
        ))}
      </ol>

      <div className="mt-7 grid grid-cols-1 gap-x-12 gap-y-7 lg:min-h-[25rem] lg:grid-cols-2">
        <div aria-live="polite">
          <h4 className="font-display text-lg font-bold">{s.title}</h4>
          <p className="mt-2 max-w-[58ch] text-white/90">{s.text}</p>
          <p className="mt-4 rounded-sm bg-blue px-3 py-2.5 font-mono text-caption [overflow-wrap:anywhere]">{s.formula}</p>
          <p className="mt-5 text-small font-semibold">{active === stages.length - 1 ? "What it produces" : "Controls"}</p>
          <ul className="mt-2 space-y-1.5 text-small text-white/90">
            {s.controls.map((c) => (
              <li key={c} className="flex gap-2.5">
                <Check size={16} aria-hidden="true" className="mt-1 shrink-0 text-jade" />
                {c}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <table className="figure w-full text-caption sm:text-small">
            <caption className="sr-only">{s.name}: sample rows</caption>
            <thead>
              <tr className="border-b border-mist/60 text-mist">
                {s.columns.map((c, i) => (
                  <th key={c} scope="col" className={`py-2 font-normal ${i === 2 || c === "Net revenue" ? "text-right" : "pr-3 text-left"}`}>
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {s.rows.map((r) => (
                <tr key={r.cells.join()} className={`border-b border-navy-line ${r.total ? "font-semibold" : ""}`}>
                  {r.cells.map((c, i) => (
                    <td key={i} className={`py-2.5 ${i === 2 || s.columns[i] === "Net revenue" ? "text-right" : "pr-3"} ${r.follow && i === 2 ? "font-semibold text-gold" : ""}`}>
                      {c}
                      {r.follow && i === 2 ? <span className="sr-only"> (followed figure)</span> : null}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-caption text-mist">{s.note}</p>
        </div>
      </div>
    </div>
  );
}

function Choice<T extends string>({ label, options, value, onChange }: { label: string; options: [T, string][]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex rounded-md border border-line-strong bg-surface p-0.5 max-sm:w-full">
      {options.map(([id, name]) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === value}
          onClick={() => onChange(id)}
          className="min-h-11 rounded-sm px-3 text-small font-medium leading-tight text-ink transition-colors hover:bg-tint aria-pressed:bg-primary aria-pressed:text-on-primary max-sm:flex-1 max-sm:px-1.5 sm:px-4"
        >
          {name}
        </button>
      ))}
    </div>
  );
}

const statementNames: [StatementId, string][] = [
  ["profit", "Income statement"],
  ["balance", "Balance sheet"],
  ["cashflow", "Cash flow"],
];

function Cell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <td className={`whitespace-nowrap py-2 pl-2 text-right sm:pl-5 ${className}`}>{children}</td>;
}

function Statements() {
  const [grain, setGrain] = useState<Grain>("month");
  const [index, setIndex] = useState(periods.month.length - 1);
  const [tab, setTab] = useState<StatementId>("profit");
  const [every, setEvery] = useState(false);

  const list = periods[grain];
  const period = list[index];
  const now = statements(period);
  const before = period.prior ? statements(period.prior) : null;
  const diff = checks(period);
  const shown = every ? list.map(statements) : [];
  const name = statementNames.find(([id]) => id === tab)![1];

  const changeGrain = (g: Grain) => {
    setGrain(g);
    setIndex(periods[g].findIndex((p) => p.from <= period.to && period.to <= p.to));
  };

  const results = [
    { label: "Every journal balances", off: diff.journals },
    { label: "Balance sheet balances", off: diff.balanceSheet },
    { label: "Retained earnings move only by profit", off: diff.retained },
    { label: "Cash flow ends at balance-sheet cash", off: diff.cash },
  ];

  return (
    <div className="mt-section-minor">
      <h3 className="text-title font-bold">The statements, for any period</h3>
      <p className="mt-2 max-w-[62ch] text-slate-text">
        Pick a month, quarter or year. The income statement and cash flow add up across the period, and the balance sheet is taken at its end.
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Choice label="Period length" options={[["month", "Month"], ["quarter", "Quarter"], ["year", "Year"]]} value={grain} onChange={changeGrain} />
        <div className="flex items-center gap-1.5 max-sm:w-full">
          <button type="button" aria-label="Previous period" disabled={index === 0} onClick={() => setIndex(index - 1)} className="btn btn-secondary size-12 p-0 disabled:opacity-40">
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <select
            aria-label="Period"
            value={index}
            onChange={(e) => setIndex(Number(e.target.value))}
            className="figure h-12 min-w-0 rounded-md border border-line-strong bg-surface px-3 text-small font-medium text-ink max-sm:flex-1 sm:w-52"
          >
            {list.map((p, i) => (
              <option key={p.label} value={i}>
                {p.label}
              </option>
            ))}
          </select>
          <button type="button" aria-label="Next period" disabled={index === list.length - 1} onClick={() => setIndex(index + 1)} className="btn btn-secondary size-12 p-0 disabled:opacity-40">
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 items-start gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="min-w-0 rounded-lg border border-line bg-surface p-3 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Choice label="Statement" options={statementNames} value={tab} onChange={setTab} />
            <button type="button" aria-pressed={every} onClick={() => setEvery(!every)} className="btn btn-secondary max-sm:w-full">
              {every ? "Back to comparison" : "Show all periods"}
            </button>
          </div>
          <div
            data-scroll={every ? "" : undefined}
            {...(every ? { role: "region", "aria-label": `${name}, all periods`, tabIndex: 0 } : {})}
            className={`mt-4 ${every ? "overflow-x-auto" : ""}`}
          >
            <table className="figure w-full text-caption sm:text-small">
              <caption className="pb-2 text-left text-caption text-slate-text">{name}, sample data, BDT thousands</caption>
              <thead>
                <tr className="border-b-2 border-ink text-ink">
                  <th scope="col" className="sticky left-0 bg-surface py-2 text-left font-semibold">
                    Line
                  </th>
                  {every
                    ? list.map((p, i) => (
                        <th key={p.short} scope="col" className={`whitespace-nowrap py-2 pl-5 text-right font-semibold ${i === index ? "bg-mint pr-2" : ""}`}>
                          {p.short}
                        </th>
                      ))
                    : [period.short, period.prior?.short ?? "No prior", "Change"].map((h) => (
                        <th key={h} scope="col" className="py-2 pl-2 text-right font-semibold sm:pl-5">
                          {h}
                        </th>
                      ))}
                </tr>
              </thead>
              <tbody>
                {statementRows[tab].map(({ label, id, kind }) =>
                  id ? (
                    <tr key={label} className={kind ? "border-t border-line-strong font-semibold text-ink" : ""}>
                      <th scope="row" className={`sticky left-0 bg-surface py-2 text-left leading-snug ${kind ? "font-semibold" : "font-normal"} ${every ? "min-w-36 pr-2" : ""}`}>
                        {label}
                      </th>
                      {every ? (
                        shown.map((s, i) => (
                          <Cell key={list[i].short} className={i === index ? "bg-mint pr-2" : ""}>
                            {fmt(s[id])}
                          </Cell>
                        ))
                      ) : (
                        <>
                          <Cell>{kind === "total" ? <span className="total-rule inline-block py-0.5">{fmt(now[id])}</span> : fmt(now[id])}</Cell>
                          <Cell className="text-slate-text">{before ? fmt(before[id]) : "–"}</Cell>
                          <Cell className="text-slate-text">{before ? fmt(now[id] - before[id]) : "–"}</Cell>
                        </>
                      )}
                    </tr>
                  ) : (
                    <tr key={label}>
                      <th scope="colgroup" colSpan={every ? list.length + 1 : 4} className="pb-1 pt-5 text-left font-display font-bold text-ink">
                        <span className="sticky left-0">{label}</span>
                      </th>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-8 lg:sticky lg:top-8">
          <section aria-labelledby="mis-checks">
            <h4 id="mis-checks" className="font-display text-lg font-bold text-ink">
              Checks, {period.short}
            </h4>
            <ul className="mt-3 space-y-3 text-small">
              {results.map(({ label, off }) => (
                <li key={label} className="flex gap-2.5">
                  {off === 0 ? (
                    <Check size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-emerald" />
                  ) : (
                    <X size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-loss" />
                  )}
                  <span>
                    {label}
                    <span className="block text-caption text-slate-text">Difference: {off === 0 ? "nil" : fmt(off)}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="mis-ratios">
            <h4 id="mis-ratios" className="font-display text-lg font-bold text-ink">
              Ratios, {period.short}
            </h4>
            <dl className="figure mt-3 text-small">
              {[
                ["Gross margin", pct(now.gross / now.netRevenue)],
                ["EBITDA margin", pct(now.ebitda / now.netRevenue)],
                ["Operating costs to net revenue", pct(-now.running / now.netRevenue)],
                ["Liabilities to assets", pct(now.liabilities / now.assets)],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 border-t border-line py-2">
                  <dt>{label}</dt>
                  <dd className="font-semibold text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}

export function MisSystem() {
  return (
    <section id="system" aria-labelledby="system-title" className="mt-section border-t-2 border-ink pt-8">
      <h2 id="system-title" className="text-section font-bold tracking-[-0.02em]">
        Inside the system
      </h2>
      <p className="mt-4 max-w-[62ch]">
        A working model of the month-end system. Journals feed a trial balance, the trial balance feeds the notes, and the notes feed the
        statements, so no figure in the statements is typed in.
      </p>
      <p className="mt-3 max-w-[62ch] text-small text-slate-text">
        The structure follows the system I built. The company and all 27 months of figures are invented, and none of them are WeGro&apos;s.
      </p>
      <Stages />
      <Statements />
    </section>
  );
}
