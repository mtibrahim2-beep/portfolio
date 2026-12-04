"use client";

import type { ReactNode } from "react";
import { Check, TriangleAlert } from "lucide-react";
import type { MisMonth } from "@/hooks/useMisMonth";
import { accountName, noteNames, noteOf, type LineId } from "@/lib/mis";
import { Term } from "./Term";

export const fmt = (n: number) => {
  if (n === 0) return "0";
  const s = Math.abs(n).toLocaleString("en-US");
  return n < 0 ? `(${s})` : s;
};

/** A figure with its old value beside it when the visitor's change has moved it. */
function Figure({ label, now, was }: { label: string; now: number; was: number }) {
  const moved = now !== was;
  return (
    <div className="flex items-baseline justify-between gap-3 py-0.5">
      <dt>{label}</dt>
      <dd className="shrink-0 text-right">
        {moved ? (
          <span className="mr-2 text-caption text-mist">
            <span className="sr-only">was </span>
            <s className="decoration-mist/70">{fmt(was)}</s>
            <span className="sr-only">, now </span>
          </span>
        ) : null}
        <span className={moved ? "font-semibold text-gold" : ""}>{fmt(now)}</span>
      </dd>
    </div>
  );
}

const headline: [string, LineId][] = [
  ["Net profit", "profit"],
  ["Total assets", "assets"],
  ["Closing cash", "cash"],
];

/** One journal followed through the system. `detailed` adds how each stage works and the control that guards it. */
export function MisFlow({ mis, detailed = false }: { mis: MisMonth; detailed?: boolean }) {
  const { month, base, active, amount, credited, wrong } = mis;
  const pair = [active.debit, active.credit] as const;
  const notes = [...new Set(pair.map(noteOf))];
  const off = Math.abs(month.checks.trial);

  const steps: { name: string; meaning: string; how: string; control: string; body: ReactNode }[] = [
    {
      name: "Journal",
      meaning: "The record of one transaction. Every journal has two sides, a debit and a credit, for the same amount.",
      how: "Most journals are exported from the accounting software. Adjustments are entered in the sheet. Each line carries its account code.",
      control: "Debits must equal credits.",
      body: (
        <>
          <div className="flex justify-between gap-3 py-0.5">
            <dt>Debit {accountName(active.debit)}</dt>
            <dd>{fmt(amount)}</dd>
          </div>
          <div className="flex justify-between gap-3 py-0.5">
            <dt>Credit {accountName(active.credit)}</dt>
            <dd className={credited === amount ? "" : "font-semibold text-coral"}>{fmt(credited)}</dd>
          </div>
        </>
      ),
    },
    {
      name: "Trial balance",
      meaning: "A list of every account and its balance. If each journal has two equal sides, the whole list adds up to zero.",
      how: "Journals roll up by account code through a four-level chart of accounts.",
      control: "The whole list must add up to zero.",
      body: pair.map((a) => <Figure key={a} label={accountName(a)} now={month.trial[a]} was={base.trial[a]} />),
    },
    {
      name: "Notes",
      meaning: "Supporting schedules that group related accounts and show what is behind each line of the statements.",
      how: "Each note finds its accounts by name with a SUMIF formula, so nothing is typed in.",
      control: "Note totals must agree with the trial balance.",
      body: notes.map((n) => <Figure key={n} label={`Note ${n}, ${noteNames[n]}`} now={month.notes[n]} was={base.notes[n]} />),
    },
    {
      name: "Statements",
      meaning: "The income statement, balance sheet and cash flow: the reports management actually reads.",
      how: "Statements link straight to the notes. The cash flow is worked out from profit and balance-sheet movements.",
      control: "Assets must equal equity plus liabilities, and the cash flow must end at the cash balance.",
      body: headline.map(([label, id]) => <Figure key={id} label={label} now={month.values[id]} was={base.values[id]} />),
    },
  ];

  return (
    <div>
      <ol>
        {steps.map((s, i) => (
          <li key={s.name} className={`relative pl-8 last:pb-0 ${detailed ? "pb-6" : "pb-3"}`}>
            {i < steps.length - 1 ? <span aria-hidden="true" className="absolute -bottom-2 left-[10px] top-9 w-px bg-steel" /> : null}
            <span
              aria-hidden="true"
              className="figure absolute left-0 top-2.5 grid size-[21px] place-items-center rounded-full border border-gold text-[0.75rem] font-semibold leading-none text-gold"
            >
              {i + 1}
            </span>
            <div className={detailed ? "" : "grid-cols-[7.25rem_1fr] gap-x-3 sm:grid"}>
              <div className="font-display text-small font-bold">
                <Term meaning={s.meaning}>{s.name}</Term>
              </div>
              {detailed ? <p className="mb-2 mt-1 max-w-[58ch] text-small text-white/90">{s.how}</p> : null}
              <dl className={`figure text-caption sm:text-small ${detailed ? "rounded-sm bg-blue px-3 py-2" : "pt-1 sm:pt-2"}`}>{s.body}</dl>
              {detailed ? <p className="mt-1.5 text-caption text-mist">Control: {s.control}</p> : null}
            </div>
          </li>
        ))}
      </ol>

      <p
        role="status"
        className={`mt-4 flex min-h-[4.25rem] items-start gap-2.5 rounded-md border px-3 py-2.5 text-small ${wrong ? "border-coral text-coral" : "border-jade/60 text-jade"}`}
      >
        {wrong ? (
          <TriangleAlert size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
        ) : (
          <Check size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
        )}
        <span>
          {wrong
            ? `Caught. All four checks are out by ${fmt(off)}. It divides by 9, a common sign that two digits were swapped.`
            : "All four checks agree: journals, trial balance, balance sheet and cash."}
        </span>
      </p>
    </div>
  );
}

export const panelButton =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-steel px-3.5 text-small font-medium leading-tight text-white transition-colors hover:border-white aria-pressed:border-coral aria-pressed:text-coral disabled:opacity-50";
