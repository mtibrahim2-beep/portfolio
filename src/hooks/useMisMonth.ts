"use client";

import { useMemo, useState } from "react";
import { journals, lastMonth, mistype, thisMonth } from "@/lib/mis";

export const MAX_AMOUNT = 99_999;
const base = thisMonth();

/** The sample month as the visitor has changed it. */
export function useMisMonth(initial: string) {
  const [amounts, setAmounts] = useState<Readonly<Record<string, number>>>({});
  const [activeId, setActiveId] = useState(initial);
  const [wrong, setWrong] = useState<string | null>(null);

  const month = useMemo(() => thisMonth(amounts, wrong), [amounts, wrong]);
  const amountOf = (id: string) => amounts[id] ?? journals.find((j) => j.id === id)!.amount;
  const active = journals.find((j) => j.id === activeId)!;
  const amount = amountOf(activeId);

  const select = (id: string) => {
    setActiveId(id);
    if (wrong !== id) setWrong(null);
  };

  return {
    month,
    base,
    prior: lastMonth,
    active,
    amount,
    /** What the credit side says when the active journal has been entered wrongly. */
    credited: wrong === activeId ? mistype(amount) : amount,
    wrong,
    amountOf,
    touched: wrong !== null || journals.some((j) => amountOf(j.id) !== j.amount),
    select,
    setAmount: (id: string, n: number) => {
      select(id);
      setAmounts((a) => ({ ...a, [id]: Math.min(MAX_AMOUNT, Math.max(0, Math.round(n))) }));
    },
    toggleWrong: () => setWrong(wrong ? null : activeId),
    reset: () => {
      setAmounts({});
      setWrong(null);
    },
  };
}

export type MisMonth = ReturnType<typeof useMisMonth>;
