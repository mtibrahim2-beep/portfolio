/*
 * The sample income statement in the hero and the board reporting case study. Inputs are invented, in BDT thousands; subtotals,
 * variances and the outlook are all computed. Nothing here is company data.
 */
export type Inputs = { revenue: number; costOfSales: number; operating: number; depreciation: number };
export type LineId = "revenue" | "costOfSales" | "gross" | "operating" | "depreciation" | "profit";

export const lines: { id: LineId; label: string; total?: boolean }[] = [
  { id: "revenue", label: "Revenue" },
  { id: "costOfSales", label: "Cost of sales" },
  { id: "gross", label: "Gross profit", total: true },
  { id: "operating", label: "Operating costs" },
  { id: "depreciation", label: "Depreciation" },
  { id: "profit", label: "Operating profit", total: true },
];

export const actual: Inputs = { revenue: 12_960, costOfSales: 8_554, operating: 2_610, depreciation: 240 };
export const budget: Inputs = { revenue: 12_000, costOfSales: 8_160, operating: 2_400, depreciation: 240 };
export const prior: Inputs = { revenue: 11_200, costOfSales: 7_616, operating: 2_350, depreciation: 240 };
export const growth = 0.05;

/** Signed values per line: costs are negative, so any column simply adds down. */
export function statement(i: Inputs): Record<LineId, number> {
  const gross = i.revenue - i.costOfSales;
  return {
    revenue: i.revenue,
    costOfSales: -i.costOfSales,
    gross,
    operating: -i.operating,
    depreciation: -i.depreciation,
    profit: gross - i.operating - i.depreciation,
  };
}

/** Favourable is positive on every line, because costs are already negative. */
export function variance(a: Inputs, b: Inputs): Record<LineId, number> {
  const x = statement(a);
  const y = statement(b);
  return Object.fromEntries(lines.map(({ id }) => [id, x[id] - y[id]])) as Record<LineId, number>;
}

/**
 * Why profit differs from budget. Extra sales are valued at the budgeted gross margin; whatever is
 * left of the gross profit change comes from the margin itself. The four drivers sum to the variance.
 */
export function drivers(a: Inputs, b: Inputs) {
  const v = variance(a, b);
  const sales = Math.round(v.revenue * (statement(b).gross / b.revenue));
  return { sales, margin: v.gross - sales, operating: v.operating, depreciation: v.depreciation };
}

/** Next quarter: revenue grows, cost of sales keeps its share of revenue, other costs hold. */
export function outlook(a: Inputs, g: number): Inputs {
  const revenue = Math.round(a.revenue * (1 + g));
  return { ...a, revenue, costOfSales: Math.round((revenue * a.costOfSales) / a.revenue) };
}

/** Start and end of each line's waterfall bar. Totals start from zero. */
export function waterfall(values: Record<LineId, number>): Record<LineId, [number, number]> {
  let running = 0;
  const out = {} as Record<LineId, [number, number]>;
  for (const { id, total } of lines) {
    if (total) {
      out[id] = [0, values[id]];
      running = values[id];
    } else {
      out[id] = [running, running + values[id]];
      running += values[id];
    }
  }
  return out;
}

/* ---------- Problems: a new invented business each time ---------- */

type Rng = () => number;
export type Problem = { business: string; actual: Inputs; budget: Inputs; growth: number; /** Order the choices are shown in. */ order: number[] };
export type Question = { ask: string; choices: string[]; answer: number; why: string };

/** What the server renders, before the browser picks a new one. */
export const referenceProblem: Problem = { business: "A seed and tool shop", actual, budget, growth, order: [0, 1, 2] };

/** Typical share of sales spent on goods, and on running the business. Invented, but plausible for the trade. */
const businesses: { name: string; goods: [number, number]; running: [number, number] }[] = [
  { name: "A seed and tool shop", goods: [0.62, 0.7], running: [0.17, 0.22] },
  { name: "A furniture maker", goods: [0.54, 0.62], running: [0.24, 0.3] },
  { name: "A coffee wholesaler", goods: [0.66, 0.74], running: [0.13, 0.18] },
  { name: "A printing company", goods: [0.5, 0.58], running: [0.27, 0.33] },
  { name: "A bakery chain", goods: [0.42, 0.5], running: [0.35, 0.41] },
  { name: "A bicycle shop", goods: [0.6, 0.68], running: [0.18, 0.24] },
  { name: "A clothing brand", goods: [0.44, 0.52], running: [0.33, 0.39] },
  { name: "A dairy distributor", goods: [0.7, 0.77], running: [0.11, 0.15] },
];

const range = (rng: Rng, [lo, hi]: [number, number]) => lo + (hi - lo) * rng();
const round10 = (n: number) => Math.round(n / 10) * 10;
const sign = (rng: Rng) => (rng() < 0.5 ? -1 : 1);

/** Profit after each step from budget to actual. */
export function bridge(p: Problem) {
  const d = drivers(p.actual, p.budget);
  let running = statement(p.budget).profit;
  return [running, ...[d.sales, d.margin, d.operating, d.depreciation].map((effect) => (running += effect))];
}

/** Share of operating profit lost if sales fall by a tenth while running costs stay. */
const squeeze = (i: Inputs) => (0.1 * statement(i).gross) / statement(i).profit;
const shareOf = (n: number, of: number) => Math.round((n / of) * 100);

/** Clear enough to read: always profitable, one driver plainly the largest, and no answer that rounds to another. */
export function isClear(p: Problem) {
  const now = statement(p.actual);
  const d = drivers(p.actual, p.budget);
  const [first, second, third] = [d.sales, d.margin, d.operating].map(Math.abs).sort((a, b) => b - a);
  const next = statement(outlook(p.actual, p.growth)).profit;
  return (
    now.profit > 0.06 * p.actual.revenue &&
    now.profit < 0.25 * p.actual.revenue &&
    bridge(p).every((v) => v > 0) &&
    Math.abs(variance(p.actual, p.budget).profit) >= 40 &&
    first > second * 1.15 &&
    third >= 10 &&
    squeeze(p.actual) >= 0.15 &&
    squeeze(p.actual) <= 0.8 &&
    next > 0 &&
    Math.abs(shareOf(next - now.profit, now.profit)) > Math.abs(Math.round(p.growth * 100))
  );
}

export function createProblem(rng: Rng = Math.random, except?: string): Problem {
  const pool = businesses.filter((b) => b.name !== except);
  for (let attempt = 0; attempt < 200; attempt++) {
    const b = pool[Math.floor(rng() * pool.length)];
    const planned = round10(range(rng, [6_000, 30_000]));
    const goods = range(rng, b.goods);
    const budgeted: Inputs = {
      revenue: planned,
      costOfSales: round10(planned * goods),
      operating: round10(planned * range(rng, b.running)),
      depreciation: round10(planned * range(rng, [0.01, 0.025])),
    };
    const revenue = round10(planned * (1 + sign(rng) * range(rng, [0.03, 0.12])));
    const problem: Problem = {
      business: b.name,
      budget: budgeted,
      actual: {
        revenue,
        costOfSales: round10(revenue * (goods + sign(rng) * range(rng, [0.005, 0.03]))),
        operating: round10(budgeted.operating * (1 + sign(rng) * range(rng, [0.02, 0.12]))),
        depreciation: budgeted.depreciation,
      },
      growth: (sign(rng) * Math.round(range(rng, [3, 8]))) / 100,
      order: [0, 1, 2].map((i) => [rng(), i]).sort((x, y) => x[0] - y[0]).map(([, i]) => i),
    };
    if (isClear(problem)) return problem;
  }
  return referenceProblem;
}

export type ViewId = "what" | "why" | "next";

export const driverLabels = (p: Problem) => {
  const d = drivers(p.actual, p.budget);
  return {
    sales: d.sales < 0 ? "Lower sales" : "Higher sales",
    margin: d.margin < 0 ? "Weaker margin" : "Better margin",
    operating: d.operating < 0 ? "Higher running costs" : "Lower running costs",
  };
};

/** One question per view, answered from the statement itself. The first choice written here is the right one. */
export function question(p: Problem, view: ViewId): Question {
  const now = statement(p.actual);
  const arrange = (ask: string, choices: string[], why: string): Question => ({
    ask,
    choices: p.order.map((i) => choices[i]),
    answer: p.order.indexOf(0),
    why,
  });

  if (view === "what") {
    const drop = Math.round(squeeze(p.actual) * 100);
    const lost = Math.round(0.1 * now.gross);
    return arrange(
      "Sales fall by 10%, and cost of sales falls with them. Running costs and depreciation stay the same. What happens to operating profit?",
      [`It falls ${drop}%`, "It falls 10%", "It stays the same"],
      `Gross profit drops by ${lost.toLocaleString("en-US")}, but the other costs do not move, so all of that comes out of the ${now.profit.toLocaleString("en-US")} operating profit.`,
    );
  }
  if (view === "why") {
    const d = drivers(p.actual, p.budget);
    const labels = driverLabels(p);
    const ranked = (["sales", "margin", "operating"] as const).map((k) => ({ k, size: Math.abs(d[k]) })).sort((a, b) => b.size - a.size);
    const top = d[ranked[0].k];
    return arrange(
      "Which of these moved profit the most, up or down?",
      ranked.map(({ k }) => labels[k]),
      `${labels[ranked[0].k]} ${top < 0 ? "took away" : "added"} ${Math.abs(top).toLocaleString("en-US")}, the largest single effect.`,
    );
  }
  const next = statement(outlook(p.actual, p.growth)).profit;
  const change = Math.abs(shareOf(next - now.profit, now.profit));
  const moves = Math.abs(Math.round(p.growth * 100));
  const up = p.growth > 0;
  return arrange(
    `Sales ${up ? "grow" : "fall"} ${moves}%, but operating profit ${up ? "grows" : "falls"} ${change}%. Why so much more?`,
    ["Running costs stay the same", up ? "Goods get cheaper" : "Goods cost more", "Depreciation changes"],
    `Cost of sales keeps the same share of sales. Running costs and depreciation do not move, so the whole change in gross profit reaches operating profit.`,
  );
}
