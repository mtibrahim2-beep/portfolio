"use client";

import { useEffect, useState } from "react";
import { formatPeriod, roles } from "@/content/experience";

const toIndex = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return y * 12 + (m - 1);
};
const monthOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

const ordered = [...roles].reverse(); // oldest first, reading left to right

/** Gantt chart of the roles on one time axis. */
export function CareerChart({ asOf }: { asOf: string }) {
  // Start from a fixed month so server and client markup match, then move to the visitor's month.
  const [current, setCurrent] = useState(asOf);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrent(monthOf(new Date()));
  }, []);

  const start = toIndex(ordered[0].start);
  const end = Math.max(toIndex(current), toIndex(roles[0].start)) + 1;
  const span = end - start;
  const at = (month: number) => `${((month - start) / span) * 100}%`;
  const years = Array.from({ length: Math.floor((end - 1) / 12) - Math.floor(start / 12) }, (_, i) => Math.floor(start / 12) + 1 + i);

  return (
    <figure className="mt-8 max-w-md">
      <figcaption className="text-small font-semibold text-ink">Career timeline, months in each role</figcaption>
      <div className="relative mt-3 pb-6">
        {years.map((y) => (
          <span key={y} aria-hidden="true" className="absolute inset-y-0 border-l border-dashed border-line-strong" style={{ left: at(y * 12) }}>
            <span className="figure absolute bottom-0 left-1.5 text-[0.75rem] leading-none text-slate-text">{y}</span>
          </span>
        ))}
        <ul className="relative space-y-3 text-caption">
          {ordered.map((r) => {
            const from = toIndex(r.start);
            const months = (r.end ? toIndex(r.end) + 1 : end) - from;
            const tone = r.end === null ? "bg-emerald" : r.partTime ? "part-time-bar" : "bg-ink";
            return (
              <li key={r.id}>
                <p className="flex justify-between gap-3">
                  <span className="bg-surface pr-1.5">
                    {r.title}
                    {r.partTime ? " (part-time)" : ""}
                  </span>
                  <span className="figure shrink-0 bg-surface pl-1.5 font-semibold text-ink">
                    {months}
                    {r.end === null ? " so far" : ""}
                    <span className="sr-only"> months, {formatPeriod(r.start, r.end)}</span>
                  </span>
                </p>
                <div aria-hidden="true" className="relative mt-1 h-3.5">
                  <span className={`absolute inset-y-0 rounded-sm ${tone}`} style={{ left: at(from), width: `${(months / span) * 100}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </figure>
  );
}
