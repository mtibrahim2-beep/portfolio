"use client";

import { useEffect, useState } from "react";
import { roles } from "@/content/experience";

const toIndex = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return y * 12 + (m - 1);
};
const monthOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

const ordered = [...roles].reverse(); // oldest first, reading left to right

/** Months spent in each role, drawn to a shared time axis. */
export function TenureChart({ asOf }: { asOf: string }) {
  // Start from a fixed month so server and client markup match, then move to the visitor's month.
  const [current, setCurrent] = useState(asOf);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrent(monthOf(new Date()));
  }, []);

  const start = toIndex(ordered[0].start);
  const end = Math.max(toIndex(current), toIndex(roles[0].start)) + 1;
  const span = end - start;

  return (
    <figure className="mt-10 max-w-md">
      <figcaption className="text-small font-semibold text-navy">Months in each role</figcaption>
      <ul className="mt-4 space-y-3 text-caption">
        {ordered.map((r) => {
          const from = toIndex(r.start);
          const months = (r.end ? toIndex(r.end) + 1 : end) - from;
          const tone = r.partTime ? "part-time-bar" : r.end === null ? "bg-emerald" : "bg-blue";
          return (
            <li key={r.id}>
              <p className="flex justify-between gap-3">
                <span>
                  {r.title}
                  {r.partTime ? " (part-time)" : ""}
                </span>
                <span className="figure shrink-0 text-navy">
                  {months}
                  {r.end === null ? " so far" : ""}
                </span>
              </p>
              <div aria-hidden="true" className="relative mt-1 h-2.5 bg-tint">
                <span
                  className={`absolute inset-y-0 ${tone}`}
                  style={{ left: `${((from - start) / span) * 100}%`, width: `${(months / span) * 100}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}
