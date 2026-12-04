"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { useMisMonth, type MisMonth } from "@/hooks/useMisMonth";
import { accountName, journals, type Source } from "@/lib/mis";
import { MisFlow, panelButton } from "./MisFlow";
import { MisReports } from "./MisReports";

/*
 * The full reporting system for one sample month: post or change the journals, follow one through the stages, then open
 * any report it produces. Every figure is computed in lib/mis from invented journals.
 */
const sources: { id: Source; label: string; note: string }[] = [
  { id: "exported", label: "Exported", note: "Day-to-day entries, exported from the accounting software." },
  { id: "adjustment", label: "Adjustments", note: "Month-end entries, made in the sheet." },
];

function Journals({ mis }: { mis: MisMonth }) {
  const [source, setSource] = useState<Source>("exported");
  return (
    <div className="min-w-0">
      <h3 className="text-title font-bold">1. Post the month</h3>
      <p className="mt-2 text-small text-white/90">Change any amount, or pick a journal to follow it through the system.</p>
      <div role="group" aria-label="Journal source" className="mt-4 grid grid-cols-2 gap-x-2 border-b border-navy-line">
        {sources.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={s.id === source}
            onClick={() => setSource(s.id)}
            className="-mb-px min-h-11 border-b-2 border-transparent pb-2 text-left text-small font-medium text-mist transition-colors hover:text-white aria-pressed:border-gold aria-pressed:text-white"
          >
            {s.label} <span className="figure">({journals.filter((j) => j.source === s.id).length})</span>
          </button>
        ))}
      </div>
      <p className="mt-3 text-caption text-mist">{sources.find((s) => s.id === source)!.note}</p>
      <ul tabIndex={0} aria-label="Journals" className="relative mt-2 max-h-[24rem] overflow-y-auto border-y border-navy-line lg:max-h-[41rem]">
        {journals
          .filter((j) => j.source === source)
          .map((j) => {
            const amount = mis.amountOf(j.id);
            const active = j.id === mis.active.id;
            return (
              <li key={j.id} className={`flex items-center gap-3 border-b border-navy-line px-2 py-2 last:border-b-0 ${active ? "bg-blue" : ""}`}>
                <button type="button" aria-pressed={active} onClick={() => mis.select(j.id)} className="min-h-11 min-w-0 flex-1 text-left">
                  <span className="block text-small font-medium leading-snug">{j.text}</span>
                  <span className="block text-caption text-mist">
                    Debit {accountName(j.debit)}, credit {accountName(j.credit)}
                  </span>
                </button>
                <input
                  type="text"
                  inputMode="numeric"
                  aria-label={`Amount: ${j.text}`}
                  value={amount.toLocaleString("en-US")}
                  onFocus={() => mis.select(j.id)}
                  onChange={(e) => mis.setAmount(j.id, Number(e.target.value.replace(/\D/g, "")))}
                  className={`figure h-11 w-20 shrink-0 rounded-sm border bg-navy px-2 text-right text-base sm:text-small ${
                    amount === j.amount ? "border-steel text-white" : "border-gold font-semibold text-gold"
                  }`}
                />
              </li>
            );
          })}
      </ul>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" aria-pressed={mis.wrong !== null} onClick={mis.toggleWrong} className={panelButton}>
          {mis.wrong ? "Correct the mistake" : "Enter this one wrong"}
        </button>
        <button type="button" disabled={!mis.touched} onClick={mis.reset} className={panelButton}>
          <RotateCcw size={15} aria-hidden="true" />
          Reset the month
        </button>
      </div>
    </div>
  );
}

export function MisSystem() {
  const mis = useMisMonth("EX-07");
  return (
    <section id="system" aria-labelledby="system-title" className="mt-section border-t-2 border-ink pt-8">
      <h2 id="system-title" className="text-section font-bold tracking-[-0.02em]">
        Run a month-end yourself
      </h2>
      <p className="mt-4 max-w-[62ch]">
        Post the journals, follow one through the system, then read the reports it produces. No figure in the reports is typed in.
      </p>
      <p className="mt-3 max-w-[62ch] text-small text-slate-text">
        This is a smaller working model of the system I built. The company and every figure are invented, and none of them are WeGro&apos;s.
      </p>
      <div className="on-navy mt-8 grid grid-cols-1 gap-x-12 gap-y-10 rounded-lg p-4 sm:p-8 lg:grid-cols-2">
        <Journals mis={mis} />
        <div className="min-w-0">
          <h3 className="text-title font-bold">2. Follow it through</h3>
          <p className="mb-3 mt-2 text-small text-white/90">{mis.active.text}. Sample data, BDT thousands.</p>
          <MisFlow mis={mis} detailed />
        </div>
      </div>
      <MisReports mis={mis} />
    </section>
  );
}
