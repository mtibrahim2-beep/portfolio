import assert from "node:assert/strict";
import test from "node:test";
import { actual, budget, drivers, growth, outlook, statement, variance, waterfall } from "./statement.ts";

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
