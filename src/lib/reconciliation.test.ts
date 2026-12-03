import assert from "node:assert/strict";
import test from "node:test";
import {
  balances,
  correctAnswers,
  createScenario,
  formatDuration,
  isComplete,
  isValid,
  levels,
  referenceScenario as ref,
  score,
} from "./reconciliation.ts";

// Small deterministic generator so failures can be reproduced.
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

test("reference scenario opens at the specified balances", () => {
  assert.deepEqual(balances(ref, {}), { bank: 1_284_600, book: 1_452_350, difference: 167_750 });
});

test("reference scenario uses the specified items", () => {
  const got = Object.fromEntries(ref.items.map((i) => [i.id, [i.treatment, i.amount]]));
  assert.deepEqual(got, {
    "deposit-in-transit": ["bank", 250_000],
    "cheque-4471": ["bank", -84_500],
    "bank-charges": ["book", -1_150],
    "direct-debit": ["book", -1_100],
    "cheque-4468": ["none", -62_000],
  });
});

test("reference scenario adjusts to 1,450,100 on both sides", () => {
  assert.deepEqual(balances(ref, correctAnswers(ref)), { bank: 1_450_100, book: 1_450_100, difference: 0 });
});

test("posting the cleared cheque breaks the reconciliation", () => {
  const { bank, difference } = balances(ref, { ...correctAnswers(ref), "cheque-4468": "bank" });
  assert.equal(bank, 1_388_100);
  assert.equal(difference, 62_000);
});

test("a zero difference is not complete until every item has been decided", () => {
  const answers = { ...correctAnswers(ref) };
  delete answers["cheque-4468"];
  assert.equal(balances(ref, answers).difference, 0);
  assert.equal(isComplete(ref, answers), false);
  assert.equal(isComplete(ref, correctAnswers(ref)), true);
});

test("score counts first attempts only", () => {
  assert.deepEqual(score(ref, correctAnswers(ref)), { right: 5, total: 5, percent: 100 });
  assert.deepEqual(score(ref, { ...correctAnswers(ref), "bank-charges": "bank" }), { right: 4, total: 5, percent: 80 });
});

test("generated scenarios always reconcile, at every level", () => {
  const sizes = { intro: 4, standard: 5, advanced: 8 };
  for (const { id } of levels) {
    for (let seed = 0; seed < 5_000; seed++) {
      const s = createScenario(id, seeded(seed));
      assert.ok(isValid(s), `${id} seed ${seed}`);
      assert.equal(s.level, id);
      assert.equal(s.items.length, sizes[id]);
      assert.ok(s.items.some((i) => i.treatment === "none"));
    }
  }
});

test("a transposition error is always divisible by nine", () => {
  for (let seed = 0; seed < 500; seed++) {
    const err = createScenario("advanced", seeded(seed)).items.find((i) => i.id === "recording-error");
    assert.ok(err && err.amount < 0 && err.amount % 9 === 0);
  }
});

test("durations roll over cleanly at a minute", () => {
  assert.equal(formatDuration(7_400), "7.4 s");
  assert.equal(formatDuration(59_960), "1 min 00.0 s");
  assert.equal(formatDuration(65_200), "1 min 05.2 s");
});
