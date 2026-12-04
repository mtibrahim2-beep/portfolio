import assert from "node:assert/strict";
import test from "node:test";
import {
  actual,
  bridge,
  budget,
  createProblem,
  driverLabels,
  drivers,
  growth,
  isClear,
  outlook,
  question,
  referenceProblem,
  statement,
  variance,
  waterfall,
} from "./statement.ts";

test("subtotals add down", () => {
  assert.equal(statement(actual).gross, 4_406);
  assert.equal(statement(actual).profit, 1_556);
  assert.equal(statement(budget).profit, 1_200);
});

test("line variances sum to the profit variance", () => {
  const v = variance(actual, budget);
  assert.equal(v.revenue + v.costOfSales + v.operating + v.depreciation, v.profit);
  assert.equal(v.profit, 356);
});

test("outlook keeps the cost of sales ratio and fixed costs", () => {
  const next = outlook(actual, growth);
  assert.equal(next.revenue, 13_608);
  assert.equal(next.costOfSales, 8_982);
  assert.equal(next.operating, actual.operating);
});

test("waterfall steps land on the subtotals", () => {
  const s = statement(actual);
  const w = waterfall(s);
  assert.equal(w.costOfSales[1], s.gross);
  assert.equal(w.depreciation[1], s.profit);
});

test("profit drivers explain the whole variance", () => {
  const d = drivers(actual, budget);
  assert.deepEqual(d, { sales: 307, margin: 259, operating: -210, depreciation: 0 });
  assert.equal(d.sales + d.margin + d.operating + d.depreciation, variance(actual, budget).profit);
});

// Small deterministic generator so failures can be reproduced.
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

test("the first problem is clear", () => assert.ok(isClear(referenceProblem)));

test("5,000 generated problems add up and have one right answer", () => {
  const seen = new Set<string>();
  let fallbacks = 0;
  for (let seed = 1; seed <= 5_000; seed++) {
    const p = createProblem(seeded(seed));
    if (p === referenceProblem) fallbacks++;
    seen.add(JSON.stringify(p.actual));
    assert.ok(isClear(p), `seed ${seed}`);
    const steps = bridge(p);
    assert.equal(steps[4], statement(p.actual).profit, `seed ${seed}`);

    for (const view of ["what", "why", "next"] as const) {
      const q = question(p, view);
      assert.equal(new Set(q.choices).size, 3, `seed ${seed} ${view}`);
      assert.ok(q.answer >= 0 && q.answer < 3);
    }

    // Work the first two answers out again, a different way.
    const what = question(p, "what");
    const a = p.actual;
    const before = a.revenue - a.costOfSales - a.operating - a.depreciation;
    const after = 0.9 * a.revenue - 0.9 * a.costOfSales - a.operating - a.depreciation;
    assert.equal(what.choices[what.answer], `It falls ${Math.round(((before - after) / before) * 100)}%`, `seed ${seed}`);
    const d = drivers(p.actual, p.budget);
    const why = question(p, "why");
    const biggest = (["sales", "margin", "operating"] as const).reduce((x, y) => (Math.abs(d[y]) > Math.abs(d[x]) ? y : x));
    assert.equal(why.choices[why.answer], driverLabels(p)[biggest], `seed ${seed}`);
  }
  assert.equal(fallbacks, 0);
  assert.ok(seen.size > 4_990, `${seen.size} different problems`);
});

test("asking for another problem changes the business", () => {
  for (let seed = 1; seed <= 200; seed++) assert.notEqual(createProblem(seeded(seed), "A bakery chain").business, "A bakery chain");
});
