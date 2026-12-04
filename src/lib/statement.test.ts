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
  const asked = new Set<string>();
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
    const right = what.choices[what.answer];
    const shown = Number(right.match(/\d+/)![0]);
    const a = p.actual;
    const profitAt = (sales: number, goodsPrice = 1) => sales * (a.revenue - a.costOfSales * goodsPrice) - a.operating - a.depreciation;
    const before = profitAt(1);
    const near = (value: number) => assert.ok(Math.abs(value - shown) <= 0.5001, `seed ${seed} ${p.what}: ${value} shown as ${shown}`);
    if (p.what === "sales") {
      const after = profitAt(1 + p.shift / 100);
      assert.ok(after > 0, `seed ${seed}`);
      assert.ok(right.startsWith(after > before ? "It rises" : "It falls"), `seed ${seed}`);
      near((Math.abs(after - before) / before) * 100);
    } else if (p.what === "goods") {
      near(((before - profitAt(1, 1.05)) / before) * 100);
    } else if (p.what === "breakeven") {
      // At the exact fall in sales, profit is zero; find it by bisection.
      let [lo, hi] = [0, 1];
      for (let i = 0; i < 50; i++) {
        const mid = (lo + hi) / 2;
        if (profitAt(1 - mid) > 0) lo = mid;
        else hi = mid;
      }
      near(lo * 100);
    } else {
      near(profitAt(1 + 100 / a.revenue) - before);
    }
    // Numeric choices must differ by enough to tell apart.
    const numbers = what.choices.flatMap((c) => c.match(/\d+/) ?? []).map(Number).sort((x, y) => x - y);
    for (let i = 1; i < numbers.length; i++) assert.ok(numbers[i] - numbers[i - 1] >= 2, `seed ${seed} ${p.what}: ${numbers}`);

    const ahead = outlook(a, p.growth);
    const last = question(p, "next");
    const gained = statement(ahead).profit / ahead.revenue - before / a.revenue;
    const expected = p.next === "share" ? (gained > 0 ? "It rises" : "It falls") : "Running costs stay the same";
    assert.equal(last.choices[last.answer], expected, `seed ${seed}`);
    asked.add(`what ${p.what} ${p.what === "sales" ? p.shift : ""}`).add(`next ${p.next} ${p.growth > 0}`);
    const d = drivers(p.actual, p.budget);
    const why = question(p, "why");
    const biggest = (["sales", "margin", "operating"] as const).reduce((x, y) => (Math.abs(d[y]) > Math.abs(d[x]) ? y : x));
    assert.equal(why.choices[why.answer], driverLabels(p)[biggest], `seed ${seed}`);
  }
  assert.equal(fallbacks, 0);
  assert.equal(asked.size, 8 + 3 + 4, "every question, size and direction comes up");
  assert.ok(seen.size > 4_990, `${seen.size} different problems`);
});

test("asking for another problem changes the business and the questions", () => {
  let previous = referenceProblem;
  for (let seed = 1; seed <= 500; seed++) {
    const p = createProblem(seeded(seed), previous);
    assert.notEqual(p.business, previous.business);
    assert.notEqual(p.what, previous.what);
    assert.notEqual(p.next, previous.next);
    previous = p;
  }
});
