"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { useMisMonth } from "@/hooks/useMisMonth";
import { MisFlow, fmt, panelButton } from "./MisFlow";

/** Journals that each reach the statements in a different way. */
const picks = [
  { id: "EX-07", label: "Sell farm inputs", step: 500 },
  { id: "EX-16", label: "Pay salaries", step: 100 },
  { id: "EX-11", label: "Raise funds", step: 500 },
];
const LIMIT = 20_000;

/** The reporting system in miniature, for the first screen. */
export function MisHero() {
  const mis = useMisMonth(picks[0].id);
  const pick = picks.find((p) => p.id === mis.active.id)!;

  return (
    <figure className="on-navy rounded-lg p-4 shadow-raised sm:p-7">
      <figcaption>
        <span className="block font-display text-title font-bold leading-tight">The reporting system I built from scratch</span>
        <span className="mt-1.5 block text-small text-white/90">Change a transaction and watch it reach the monthly statements.</span>
      </figcaption>

      <div role="group" aria-label="Transaction" className="mt-4 grid grid-cols-3 gap-x-2 border-b border-navy-line">
        {picks.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === pick.id}
            onClick={() => {
              // Start fresh, so only this transaction's effect is marked.
              if (p.id !== pick.id) mis.reset();
              mis.select(p.id);
            }}
            className="-mb-px min-h-11 border-b-2 border-transparent pb-2 text-left text-caption font-medium leading-tight text-mist transition-colors hover:text-white aria-pressed:border-gold aria-pressed:text-white sm:text-small"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <div role="group" aria-label={`Amount: ${mis.active.text}`} className="flex items-center rounded-md border border-steel">
          <button
            type="button"
            aria-label={`Take away ${pick.step}`}
            disabled={mis.amount < pick.step}
            onClick={() => mis.setAmount(pick.id, mis.amount - pick.step)}
            className="grid size-11 place-items-center hover:text-gold disabled:opacity-50"
          >
            <Minus size={16} aria-hidden="true" />
          </button>
          <output className="figure min-w-16 text-center font-semibold">{fmt(mis.amount)}</output>
          <button
            type="button"
            aria-label={`Add ${pick.step}`}
            disabled={mis.amount + pick.step > LIMIT}
            onClick={() => mis.setAmount(pick.id, mis.amount + pick.step)}
            className="grid size-11 place-items-center hover:text-gold disabled:opacity-50"
          >
            <Plus size={16} aria-hidden="true" />
          </button>
        </div>
        <button type="button" aria-pressed={mis.wrong !== null} onClick={mis.toggleWrong} className={panelButton}>
          {mis.wrong ? "Correct it" : "Enter it wrong"}
        </button>
        {mis.touched ? (
          <button type="button" onClick={mis.reset} className="min-h-11 px-2 text-small text-mist underline underline-offset-4 hover:text-white">
            Reset
          </button>
        ) : null}
      </div>

      <div className="mt-3">
        <MisFlow mis={mis} />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <Link
          href="/work/mis-reporting-framework#system"
          className="inline-flex min-h-11 items-center gap-2 rounded-md bg-white px-4 text-small font-semibold text-navy transition-colors hover:bg-mist"
        >
          Open the full system
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <p className="text-caption text-mist">Sample data, BDT thousands</p>
      </div>
    </figure>
  );
}
