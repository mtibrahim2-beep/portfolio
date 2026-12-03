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
