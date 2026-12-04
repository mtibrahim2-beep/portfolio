import assert from "node:assert/strict";
import test from "node:test";
import {
  accounts,
  auditRows,
  firstOpening,
  finding,
  focusOf,
  journals,
  lastMonth,
  mistakes,
  mistype,
  noteNumbers,
  openingBalances,
  reports,
  thisMonth,
  type LineId,
} from "./mis.ts";

const total = (b: Record<string, number>) => Object.values(b).reduce((s, v) => s + v, 0);
const nil = { journals: 0, trial: 0, balance: 0, cash: 0 };
// -0 and 0 are the same here.
const tidy = (c: Record<string, number>) => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v + 0]));

test("both months balance from the opening position on", () => {
  assert.equal(total(firstOpening), 0);
  assert.equal(total(openingBalances), 0);
  assert.deepEqual(tidy(lastMonth.checks), nil);
  assert.deepEqual(tidy(thisMonth().checks), nil);
});

test("headline figures", () => {
  const v = thisMonth().values;
  assert.deepEqual([v.netRevenue, v.gross, v.ebitda, v.beforeTax, v.profit], [3_930, 3_050, 1_330, 1_000, 750]);
});

test("any change to any journal keeps every check at nil", () => {
  for (const j of journals)
    for (const amount of [0, 1, j.amount + 500, 99_999]) assert.deepEqual(tidy(thisMonth({ [j.id]: amount }).checks), nil, `${j.id} ${amount}`);
});

test("a mistyped journal is caught by every check, for the same amount", () => {
  for (const j of journals) {
    const error = j.amount - mistype(j.amount);
    assert.notEqual(error, 0);
    assert.equal(Math.abs(error) % 9, 0, j.id);
    assert.deepEqual(Object.values(thisMonth({}, { id: j.id, kind: "swapped" }).checks).map(Math.abs), Array(4).fill(Math.abs(error)), j.id);
  }
  assert.deepEqual([4_200, 110, 777, 5, 0].map(mistype), [2_400, 101, 786, 14, 9]);
});

test("the audit format reaches the same profit", () => {
  const v = thisMonth({ "EX-05": 4_000 }).values;
  assert.equal(v.auditRevenue + v.auditCost, v.gross);
  assert.equal(v.auditOperating + v.interest, v.beforeTax);
});

test("contribution by business line adds up to gross profit", () => {
  const v = thisMonth().values;
  assert.equal(v.contributionFinancing + v.contributionTrading + v.contributionInputs, v.gross);
});

test("report lines that cite a note show that note's total", () => {
  const m = thisMonth();
  for (const r of Object.values(reports).flat() as { label: string; id?: LineId; note?: number }[])
    if (r.id && r.note) assert.equal(m.values[r.id], m.notes[r.note], r.label);
  for (const r of auditRows) assert.ok(r.id && Number.isInteger(m.values[r.id]));
  assert.equal(noteNumbers.length, Object.keys(m.notes).length);
});

test("the sample month stays plausible", () => {
  const { trial, values } = thisMonth();
  for (const a of ["cash", "receivables", "inventories", "projects", "equipment"] as const) assert.ok(trial[a] > 0, a);
  for (const a of ["payables", "accrued", "taxDue", "termLoan", "advances"] as const) assert.ok(trial[a] < 0, a);
  assert.ok(values.assets > 0 && accounts.length > 30);
});

test("every mistake on every journal is caught by all four checks, or shows up in a comparison", () => {
  const size = { zero: 9, missing: 1, sameSide: 2 } as const;
  const right = thisMonth();
  for (const j of journals)
    for (const { id: kind } of mistakes) {
      const m = thisMonth({}, { id: j.id, kind });
      const off = Object.values(m.checks).map(Math.abs);
      const found = finding(m, j, j.amount, kind);
      if (kind === "twice" || kind === "account") {
        assert.deepEqual(off, [0, 0, 0, 0], `${j.id} ${kind}`);
        assert.equal(found.caught, false);
        const a = focusOf(j);
        assert.equal(Math.abs(m.trial[a] - right.trial[a]), j.amount, `${j.id} ${kind}`);
      } else {
        assert.equal(found.caught, true);
        assert.equal(new Set(off).size, 1, `${j.id} ${kind}`);
        assert.ok(off[0] > 0);
        if (kind !== "swapped") assert.equal(off[0], j.amount * size[kind], `${j.id} ${kind}`);
      }
    }
});
