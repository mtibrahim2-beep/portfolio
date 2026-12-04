"use client";

import { useState, type ReactNode } from "react";
import { Check, X } from "lucide-react";
import type { MisMonth } from "@/hooks/useMisMonth";
import {
  accountName,
  accounts,
  auditRows,
  noteNames,
  noteNumbers,
  noteOf,
  rates,
  ratios,
  reports,
  roll,
  toUsd,
  type Account,
  type LineId,
  type Month,
  type ReportRow,
} from "@/lib/mis";
import { fmt } from "./MisFlow";

/* Everything the system produces for the month, in seven reports, with the four checks beside them. */
const pct = (n: number) => (Number.isFinite(n) ? `${(n * 100).toFixed(1)}%` : "n/a");

/** A row without cells is a heading. */
type TableRow = { key: string; label: ReactNode; cells?: string[]; kind?: ReportRow["kind"]; changed?: boolean };

/** Shared report table. Rows the visitor's change has moved are tinted. */
function Report({ caption, columns, rows }: { caption: string; columns: string[]; rows: TableRow[] }) {
  return (
    <table className="figure w-full text-caption sm:text-small">
      <caption className="pb-2 text-left text-caption text-slate-text">{caption}</caption>
      <thead>
        <tr className="border-b-2 border-ink text-ink">
          <th scope="col" className="py-2 pl-1.5 text-left font-semibold">
            Line
          </th>
          {columns.map((c) => (
            <th key={c} scope="col" className="py-2 pl-2 pr-1.5 text-right font-semibold leading-tight sm:pl-5">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ key, label, cells, kind, changed }) =>
          cells ? (
            <tr key={key} className={`${kind ? "border-t border-line-strong font-semibold text-ink" : ""} ${changed ? "bg-mint text-ink" : ""}`}>
              <th scope="row" className={`py-2 pl-1.5 text-left leading-snug ${kind ? "font-semibold" : "font-normal"}`}>
                {label}
                {changed ? <span className="sr-only"> (moved by your change)</span> : null}
              </th>
              {cells.map((c, i) => (
                <td key={i} className="whitespace-nowrap py-2 pl-2 pr-1.5 text-right sm:pl-5">
                  {kind === "total" && i === 0 ? <span className="total-rule inline-block py-0.5">{c}</span> : c}
                </td>
              ))}
            </tr>
          ) : (
            <tr key={key}>
              <th scope="colgroup" colSpan={columns.length + 1} className="pb-1 pl-1.5 pt-5 text-left font-display font-bold text-ink">
                {label}
              </th>
            </tr>
          ),
        )}
      </tbody>
    </table>
  );
}

const months = ["This month", "Last month", "Change"];
const compare = (now: number, before: number) => [fmt(now), fmt(before), fmt(now - before)];

function Statement({ caption, rows, mis }: { caption: string; rows: ReportRow[]; mis: MisMonth }) {
  const { month, base, prior } = mis;
  return (
    <Report
      caption={`${caption}, sample data, BDT thousands`}
      columns={months}
      rows={rows.map(({ label, id, note, kind }) => ({
        key: label,
        kind,
        label: note ? (
          <>
            {label} <span className="whitespace-nowrap text-caption font-normal opacity-80">note {note}</span>
          </>
        ) : (
          label
        ),
        changed: id ? month.values[id] !== base.values[id] : false,
        cells: id ? compare(month.values[id], prior.values[id]) : undefined,
      }))}
    />
  );
}

/** Notes keep the sign the statements use: assets as they are, income and what is owed as positive, costs as negative. */
const noteAmount = (m: Month, a: Account) => {
  if (a === "retained") return m.values.retained;
  return noteOf(a) >= 25 && noteOf(a) <= 30 ? m.trial[a] : -m.trial[a];
};

function Notes({ mis }: { mis: MisMonth }) {
  const { month, base, prior } = mis;
  const rows = noteNumbers.flatMap((n): TableRow[] => {
    const lines = accounts.filter((a) => noteOf(a) === n);
    const out: TableRow[] = [{ key: `note-${n}`, label: `Note ${n}. ${noteNames[n]}` }];
    for (const a of lines)
      out.push({
        key: a,
        label: accountName(a),
        changed: noteAmount(month, a) !== noteAmount(base, a),
        cells: compare(noteAmount(month, a), noteAmount(prior, a)),
      });
    if (lines.length > 1)
      out.push({
        key: `total-${n}`,
        label: "Total",
        kind: "subtotal",
        changed: month.notes[n] !== base.notes[n],
        cells: compare(month.notes[n], prior.notes[n]),
      });
    return out;
  });
  return <Report caption="Notes to the accounts, sample data, BDT thousands" columns={months} rows={rows} />;
}

const businessLines: [string, LineId, LineId, LineId][] = [
  ["Financing", "financing", "fundsFinancing", "contributionFinancing"],
  ["Trading", "trading", "fundsTrading", "contributionTrading"],
  ["Farm inputs", "inputs", "fundsInputs", "contributionInputs"],
  ["Total", "netRevenue", "funds", "gross"],
];

function Margins({ mis }: { mis: MisMonth }) {
  const { month, base, prior } = mis;
  return (
    <div className="space-y-10">
      <Report
        caption="Contribution by business line, sample data, BDT thousands"
        columns={["Net revenue", "Cost of funds", "Contribution"]}
        rows={businessLines.map(([label, ...ids]) => ({
          key: label,
          label,
          kind: label === "Total" ? "subtotal" : undefined,
          changed: ids.some((id) => month.values[id] !== base.values[id]),
          cells: ids.map((id) => fmt(month.values[id])),
        }))}
      />
      <Report
        caption="Key ratios, sample data"
        columns={["This month", "Last month"]}
        rows={ratios.map(({ label, of, percent }) => {
          const show = (m: Month) => (percent ? pct(of(m.values)) : of(m.values).toFixed(2));
          return { key: label, label, changed: show(month) !== show(base), cells: [show(month), show(prior)] };
        })}
      />
    </div>
  );
}

/** Opening, movement and closing for what is owed, as positive figures. */
const owed = (m: Month, of: Account[]) =>
  of.map((a) => roll(m, a)).reduce((sum, r) => [sum[0] - r.opening, sum[1] - r.moved, sum[2] - r.closing], [0, 0, 0]);

const registerRows = ["Opening cost", "Additions", "Closing cost", "Written off before", "Written off this month", "Written off to date", "Book value"];

function register(m: Month) {
  const one = (cost: Account, worn: Account) => {
    const c = roll(m, cost);
    const w = roll(m, worn);
    return [c.opening, c.moved, c.closing, w.opening, w.moved, w.closing, c.closing + w.closing];
  };
  const software = one("software", "softwareWorn");
  return one("equipment", "equipmentWorn").map((e, i) => [e, software[i], e + software[i]]);
}

function DebtAndAssets({ mis }: { mis: MisMonth }) {
  const { month, base } = mis;
  const debt: [string, Account[]][] = [
    ["Term loan", ["termLoan"]],
    ["Bank overdraft", ["overdraft"]],
    ["Total borrowings", ["termLoan", "overdraft"]],
  ];
  const before = register(base);
  return (
    <div className="space-y-10">
      <Report
        caption="Debt schedule, sample data, BDT thousands"
        columns={["Opening", "Movement", "Closing"]}
        rows={debt.map(([label, of]) => ({
          key: label,
          label,
          kind: of.length > 1 ? "subtotal" : undefined,
          changed: owed(month, of).join() !== owed(base, of).join(),
          cells: owed(month, of).map(fmt),
        }))}
      />
      <Report
        caption="Fixed-asset register, sample data, BDT thousands"
        columns={["Equipment", "Software", "Total"]}
        rows={register(month).map((cells, i) => ({
          key: registerRows[i],
          label: registerRows[i],
          kind: i === 6 ? "total" : i % 3 === 2 ? "subtotal" : undefined,
          changed: cells.join() !== before[i].join(),
          cells: cells.map(fmt),
        }))}
      />
    </div>
  );
}

function AuditAndUsd({ mis }: { mis: MisMonth }) {
  const { month, base } = mis;
  const both = (id: LineId, rate: number) => ({
    changed: month.values[id] !== base.values[id],
    cells: [fmt(month.values[id]), fmt(toUsd(month.values[id], rate))],
  });
  const balances: [string, LineId][] = [
    ["Total assets", "assets"],
    ["Total liabilities", "liabilities"],
    ["Total equity", "equity"],
  ];
  return (
    <div className="space-y-10">
      <Report
        caption="Income statement in audit format, sample data"
        columns={["BDT thousands", "US dollars"]}
        rows={auditRows.map(({ label, id, kind }) => ({ key: label, label, kind, ...both(id!, rates.average) }))}
      />
      <Report
        caption="Balance sheet totals, sample data"
        columns={["BDT thousands", "US dollars"]}
        rows={balances.map(([label, id]) => ({ key: label, label, ...both(id, rates.closing) }))}
      />
      <p className="max-w-[62ch] text-small text-slate-text">
        The internal version shows trading and farm inputs net of their costs. This one shows full sales first, then costs by type. Both end
        at the same profit. Sample rates: {rates.average} BDT to the dollar for the month, {rates.closing} at month end.
      </p>
    </div>
  );
}

const outputs: { id: string; label: string; question: string; render: (mis: MisMonth) => ReactNode }[] = [
  {
    id: "profit",
    label: "Income statement",
    question: "Did we make money this month, and where?",
    render: (mis) => <Statement caption="Income statement" rows={reports.profit} mis={mis} />,
  },
  {
    id: "balance",
    label: "Balance sheet",
    question: "What do we own, and what do we owe?",
    render: (mis) => <Statement caption="Balance sheet" rows={reports.balance} mis={mis} />,
  },
  {
    id: "cashflow",
    label: "Cash flow",
    question: "Where did the cash come from, and where did it go?",
    render: (mis) => <Statement caption="Cash flow" rows={reports.cashflow} mis={mis} />,
  },
  { id: "notes", label: "Notes", question: "What is behind each line?", render: (mis) => <Notes mis={mis} /> },
  { id: "margins", label: "Margins and ratios", question: "Which business line contributes most?", render: (mis) => <Margins mis={mis} /> },
  {
    id: "debt",
    label: "Debt and assets",
    question: "What do we still owe, and what is our equipment worth?",
    render: (mis) => <DebtAndAssets mis={mis} />,
  },
  {
    id: "audit",
    label: "Audit format and USD",
    question: "How does the month look to auditors and overseas readers?",
    render: (mis) => <AuditAndUsd mis={mis} />,
  },
];

export function MisReports({ mis }: { mis: MisMonth }) {
  const [tab, setTab] = useState(outputs[0].id);
  const output = outputs.find((o) => o.id === tab)!;
  const { checks } = mis.month;
  const results: [string, number][] = [
    ["Journals: debits equal credits", checks.journals],
    ["Trial balance adds up to zero", checks.trial],
    ["Balance sheet balances", checks.balance],
    ["Cash flow ends at the cash balance", checks.cash],
  ];
  return (
    <div className="mt-section-minor">
      <h3 className="text-title font-bold">3. Read the reports</h3>
      <p className="mt-2 max-w-[62ch]">The same journals produce all seven. Lines moved by your change are tinted, so you can see how far one entry reaches.</p>
      <div className="mt-6 grid grid-cols-1 items-start gap-x-10 gap-y-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
        <div role="group" aria-label="Report" className="grid grid-cols-2 gap-1.5 lg:grid-cols-1">
          {outputs.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={o.id === tab}
              onClick={() => setTab(o.id)}
              className="min-h-11 rounded-md border border-line-strong bg-surface px-3 py-2 text-left text-small font-medium leading-tight text-ink transition-colors hover:border-ink aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-on-primary"
            >
              {o.label}
            </button>
          ))}
        </div>
        <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 rounded-lg border border-line bg-surface p-3 sm:p-6">
          <h4 className="mb-4 font-display text-lg font-bold text-ink">{output.question}</h4>
          {output.render(mis)}
        </div>
        <div>
          <h4 className="font-display text-lg font-bold text-ink">Checks</h4>
          <ul className="mt-2 grid gap-x-6 gap-y-2 text-small sm:grid-cols-2 lg:grid-cols-1">
            {results.map(([label, off]) => (
              <li key={label} className="flex gap-2.5">
                {off === 0 ? (
                  <Check size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-emerald" />
                ) : (
                  <X size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-loss" />
                )}
                <span>
                  {label}
                  <span className={`block text-caption ${off === 0 ? "text-slate-text" : "font-semibold text-loss"}`}>
                    {off === 0 ? "Difference: nil" : `Out by ${fmt(Math.abs(off))}`}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
