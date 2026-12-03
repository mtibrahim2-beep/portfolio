import assert from "node:assert/strict";
import test from "node:test";
import { checks, journals, MONTHS, opening, periods, statementRows, statements, type Grain } from "./mis.ts";

const all = (Object.keys(periods) as Grain[]).flatMap((g) => periods[g]);

test("the opening position and every journal balance", () => {
  assert.equal(Object.values(opening).reduce((s, v) => s + v, 0), 0);
  for (const j of journals.flat()) assert.equal(j.postings.reduce((s, [, v]) => s + v, 0), 0, j.id);
});

test("every check is nil in every period", () => {
  for (const p of all) assert.deepEqual(Object.values(checks(p)).map(Math.abs), [0, 0, 0, 0], p.label);
});

test("months add up to quarters and years", () => {
  for (const p of [...periods.quarter, ...periods.year]) {
    const months = periods.month.slice(p.from, p.to + 1).map(statements);
    for (const id of ["netRevenue", "profit", "netCash"] as const)
      assert.equal(months.reduce((s, m) => s + m[id], 0), statements(p)[id], `${p.label} ${id}`);
  }
});

test("periods cover all months, and a part year compares like with like", () => {
  for (const list of Object.values(periods)) assert.equal(list.reduce((s, p) => s + p.to - p.from + 1, 0), MONTHS);
  const ytd = periods.year[2];
  assert.equal(ytd.prior!.to - ytd.prior!.from, ytd.to - ytd.from);
  assert.equal(ytd.from - ytd.prior!.from, 12);
});

test("the sample books stay plausible", () => {
  for (const p of periods.month) {
    const v = statements(p);
    for (const id of ["cash", "receivables", "inventories", "ppe", "intangibles", "rightOfUse", "payables", "taxDue", "termLoan", "lease"] as const)
      assert.ok(v[id] > 0, `${p.label} ${id} ${v[id]}`);
  }
});

test("statement rows only use lines that exist", () => {
  const v = statements(periods.year[0]);
  for (const r of Object.values(statementRows).flat()) if (r.id) assert.ok(Number.isInteger(v[r.id]), r.label);
});
