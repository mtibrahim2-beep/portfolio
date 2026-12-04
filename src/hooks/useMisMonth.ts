"use client";

import { useMemo, useState } from "react";
import { finding, journals, lastMonth, post, thisMonth, type Mistake, type MistakeId } from "@/lib/mis";

export const MAX_AMOUNT = 99_999;
const base = thisMonth();

/** The sample month as the visitor has changed it. */
export function useMisMonth(initial: string) {
  const [amounts, setAmounts] = useState<Readonly<Record<string, number>>>({});
  const [activeId, setActiveId] = useState(initial);
  const [mistake, setMistake] = useState<Mistake | null>(null);

  const month = useMemo(() => thisMonth(amounts, mistake), [amounts, mistake]);
  const amountOf = (id: string) => amounts[id] ?? journals.find((j) => j.id === id)!.amount;
  const active = journals.find((j) => j.id === activeId)!;
  const amount = amountOf(activeId);

  const select = (id: string) => {
    setActiveId(id);
    if (mistake?.id !== id) setMistake(null);
  };

  return {
    month,
    base,
    prior: lastMonth,
    active,
    amount,
    /** The active journal as it was posted, including any mistake. */
    posted: post(active, amount, mistake?.kind),
    mistake: mistake?.kind ?? null,
    found: mistake ? finding(month, active, amount, mistake.kind) : null,
    amountOf,
    touched: mistake !== null || journals.some((j) => amountOf(j.id) !== j.amount),
    select,
    setAmount: (id: string, n: number) => {
      select(id);
      // A mistake in an empty entry has no effect to show.
      if (n <= 0) setMistake(null);
      setAmounts((a) => ({ ...a, [id]: Math.min(MAX_AMOUNT, Math.max(0, Math.round(n))) }));
    },
    setMistake: (kind: MistakeId | null) => setMistake(kind && { id: activeId, kind }),
    reset: () => {
      setAmounts({});
      setMistake(null);
    },
  };
}

export type MisMonth = ReturnType<typeof useMisMonth>;
