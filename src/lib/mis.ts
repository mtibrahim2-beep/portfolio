/*
 * Sample books for the reporting system in the MIS case study. The company and every amount are invented, in BDT
 * thousands. Only the journals below are made up: the trial balance, notes, statements and checks are all computed from
 * them, the way the real system works. Debits are positive and credits are negative.
 */
export type Account =
  | "ppe" | "intangibles" | "rightOfUse" | "projects" | "receivables" | "inventories" | "cash"
  | "capital" | "premium" | "retained"
  | "overdraft" | "termLoan" | "lease" | "advances" | "payables" | "accrued" | "taxDue"
  | "revCrops" | "revLivestock" | "revFisheries" | "revPenalty" | "revBank"
  | "tradeSales" | "tradeCost" | "inputSales" | "inputCost"
  | "fundsFinancing" | "fundsTrading" | "fundsInputs"
  | "salaries" | "general" | "selling" | "depreciation" | "interest" | "tax";

type Posting = [Account, number];
export type Journal = { id: string; category: string; postings: Posting[] };

export const MONTHS = 27;
const monthNames = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun"];

export const opening: Partial<Record<Account, number>> = {
  ppe: 8_400, intangibles: 3_600, rightOfUse: 2_400, projects: 42_000, receivables: 9_500, inventories: 4_100, cash: 12_000,
  capital: -20_000, premium: -10_000, retained: -6_200,
  overdraft: -5_000, termLoan: -9_000, lease: -2_300, advances: -24_000, payables: -3_900, accrued: -1_100, taxDue: -500,
};

// Share of a normal month, July to June. Invented: planting and harvest months are busier.
const season = [0.92, 0.96, 1.04, 1.1, 1.16, 1.08, 0.94, 0.9, 0.98, 1.06, 1.02, 0.84];

function journalsFor(i: number): Journal[] {
  const level = season[i % 12] * (1 + 0.011 * i);
  const at = (base: number, wobble = 0) => Math.round(base * level * (1 + wobble * Math.sin(i * 1.7 + base)));
  const flat = (base: number, growth = 0.006) => Math.round(base * (1 + growth * i));

  const crops = at(940, 0.05), livestock = at(610, 0.06), fisheries = at(370, 0.08);
  const penalty = at(130, 0.2), bank = at(260, 0.1);
  const trade = at(2_900, 0.09), tradeCost = Math.round(trade * 0.89);
  const inputs = at(3_400, 0.07), inputCost = Math.round(inputs * 0.83);
  const bought = Math.round(inputCost * 1.02);
  const income = crops + livestock + fisheries + penalty + bank + trade + inputs;
  const funds: [number, number, number] = [at(520), at(90), at(110)];
  const fundsTotal = funds[0] + funds[1] + funds[2];
  const pay = flat(980), general = flat(390), selling = at(150);
  const collected = Math.round(income * (0.97 + 0.03 * Math.sin(i * 0.9)));
  const supplied = Math.round((tradeCost + bought + general + selling) * 0.985);
  const raised = at(3_600, 0.12), repaid = at(3_150, 0.1);
  const funded = at(5_200, 0.08), returned = at(4_800, 0.08);
  const capex = i % 6 === 2 ? 620 : 70;
  const interest = Math.round(150 - i * 1.5);
  const before = crops + livestock + fisheries + penalty + bank + trade - tradeCost + inputs - inputCost - fundsTotal - pay - general - selling - 215 - interest;
  const tax = Math.max(0, Math.round(before * 0.25));

  const list: [string, Posting[]][] = [
    ["Project revenue", [["receivables", crops + livestock + fisheries], ["revCrops", -crops], ["revLivestock", -livestock], ["revFisheries", -fisheries]]],
    ["Late-payment charges", [["receivables", penalty], ["revPenalty", -penalty]]],
    ["Bank-finance commission", [["receivables", bank], ["revBank", -bank]]],
    ["Trading sales", [["receivables", trade], ["tradeSales", -trade]]],
    ["Goods bought for trading", [["tradeCost", tradeCost], ["payables", -tradeCost]]],
    ["Input sales", [["receivables", inputs], ["inputSales", -inputs]]],
    ["Inputs bought", [["inventories", bought], ["payables", -bought]]],
    ["Cost of inputs sold", [["inputCost", inputCost], ["inventories", -inputCost]]],
    ["Customer collections", [["cash", collected], ["receivables", -collected]]],
    ["Supplier payments", [["payables", supplied], ["cash", -supplied]]],
    ["Investor money received", [["cash", raised], ["advances", -raised]]],
    ["Investor principal repaid", [["advances", repaid], ["cash", -repaid]]],
    ["Projects funded", [["projects", funded], ["cash", -funded]]],
    ["Project principal returned", [["cash", returned], ["projects", -returned]]],
    ["Investor returns accrued", [["fundsFinancing", funds[0]], ["fundsTrading", funds[1]], ["fundsInputs", funds[2]], ["accrued", -fundsTotal]]],
    ["Investor returns paid", [["accrued", Math.round(fundsTotal * 0.98)], ["cash", -Math.round(fundsTotal * 0.98)]]],
    ["Payroll", [["salaries", pay], ["cash", -pay]]],
    ["Running costs", [["general", general], ["selling", selling], ["payables", -(general + selling)]]],
    ["Depreciation", [["depreciation", 215], ["ppe", -110], ["intangibles", -55], ["rightOfUse", -50]]],
    ["Equipment and software", [["ppe", capex], ["intangibles", 40], ["cash", -(capex + 40)]]],
    ["Interest paid", [["interest", interest], ["cash", -interest]]],
    ["Loan and lease repayments", [["termLoan", 180], ["lease", 45], ["cash", -225]]],
    ["Tax charge", [["tax", tax], ["taxDue", -tax]]],
  ];
  if (i % 12 === 5) list.push(["Tax paid", [["taxDue", 900], ["cash", -900]]]);
  if (i === 14) list.push(["Shares issued", [["cash", 8_000], ["capital", -2_000], ["premium", -6_000]]]);
  return list.map(([category, postings], n) => ({ id: `${String(i + 1).padStart(2, "0")}-${String(n + 1).padStart(3, "0")}`, category, postings }));
}

export const journals: Journal[][] = Array.from({ length: MONTHS }, (_, i) => journalsFor(i));

const profitAccounts: Account[] = [
  "revCrops", "revLivestock", "revFisheries", "revPenalty", "revBank", "tradeSales", "tradeCost", "inputSales", "inputCost",
  "fundsFinancing", "fundsTrading", "fundsInputs", "salaries", "general", "selling", "depreciation", "interest", "tax",
];

type Balances = Record<Account, number>;
const blank = () => Object.fromEntries([...Object.keys(opening), ...profitAccounts].map((a) => [a, 0])) as Balances;

/** Net posting to each account, month by month. */
export const movements: Balances[] = journals.map((month) => {
  const out = blank();
  for (const { postings } of month) for (const [account, amount] of postings) out[account] += amount;
  return out;
});

/** Balance-sheet accounts at each month end; index 0 is the opening position. Profit is closed to retained earnings. */
const closing: Balances[] = [{ ...blank(), ...opening }];
for (const m of movements) {
  const last = closing[closing.length - 1];
  const next = blank();
  for (const a of Object.keys(opening) as Account[]) next[a] = last[a] + m[a];
  for (const a of profitAccounts) next.retained += m[a];
  closing.push(next);
}

/* Periods */
export type Grain = "month" | "quarter" | "year";
export type Period = { label: string; short: string; from: number; to: number; prior: Omit<Period, "prior"> | null };

const monthShort = (i: number) => `${monthNames[i % 12]} Y${Math.floor(i / 12) + 1}`;

function build(size: number, name: (k: number) => { label: string; short: string }): Period[] {
  const out: Period[] = [];
  for (let k = 0; k * size < MONTHS; k++) {
    const from = k * size;
    const to = Math.min(from + size, MONTHS) - 1;
    const partial = to - from + 1 < size;
    const { label, short } = name(k);
    // A part year is compared with the same months a year earlier.
    const prior = partial
      ? { label: `${monthShort(from - 12)} to ${monthShort(to - 12)}`, short: `Y${k} to ${monthNames[to % 12]}`, from: from - 12, to: to - 12 }
      : k
        ? { label: out[k - 1].label, short: out[k - 1].short, from: out[k - 1].from, to: out[k - 1].to }
        : null;
    out.push({
      label: partial ? `${label}, ${monthNames[from % 12]} to ${monthNames[to % 12]}` : label,
      short: partial ? `${short} to ${monthNames[to % 12]}` : short,
      from,
      to,
      prior,
    });
  }
  return out;
}

export const periods: Record<Grain, Period[]> = {
  month: build(1, (k) => ({ label: `${monthNames[k % 12]}, Year ${Math.floor(k / 12) + 1}`, short: monthShort(k) })),
  quarter: build(3, (k) => ({ label: `Q${(k % 4) + 1}, Year ${Math.floor(k / 4) + 1}`, short: `Q${(k % 4) + 1} Y${Math.floor(k / 4) + 1}` })),
  year: build(12, (k) => ({ label: `Year ${k + 1}`, short: `Year ${k + 1}` })),
};

type Span = { from: number; to: number };

/** Movement on an account across a period. */
export function moved(a: Account, { from, to }: Span) {
  let total = 0;
  for (let i = from; i <= to; i++) total += movements[i][a];
  return total;
}

/* Statements */
export type LineId =
  | "ownRevenue" | "penalty" | "bank" | "financing" | "tradeSales" | "tradeCost" | "trading" | "inputSales" | "inputCost" | "inputs"
  | "netRevenue" | "fundsFinancing" | "fundsTrading" | "fundsInputs" | "funds" | "gross" | "salaries" | "general" | "selling"
  | "running" | "ebitda" | "depreciation" | "interest" | "beforeTax" | "tax" | "profit"
  | "ppe" | "intangibles" | "rightOfUse" | "nonCurrent" | "projects" | "receivables" | "inventories" | "cash" | "current" | "assets"
  | "capital" | "premium" | "retained" | "equity" | "overdraft" | "termLoan" | "lease" | "debt" | "advances" | "payables" | "accrued"
  | "taxDue" | "otherLiabilities" | "liabilities" | "equityAndLiabilities"
  | "cfProfit" | "cfDepreciation" | "cfProjects" | "cfReceivables" | "cfInventories" | "cfAdvances" | "cfPayables" | "operating"
  | "investing" | "cfDebt" | "cfEquity" | "financingFlow" | "netCash" | "openingCash" | "closingCash";

export type Values = Record<LineId, number>;

export function statements(p: Span): Values {
  const pl = (a: Account) => -moved(a, p);
  const end = closing[p.to + 1];
  const start = closing[p.from];

  const ownRevenue = pl("revCrops") + pl("revLivestock") + pl("revFisheries");
  const penalty = pl("revPenalty"), bank = pl("revBank");
  const financing = ownRevenue + penalty + bank;
  const tradeSales = pl("tradeSales"), tradeCost = pl("tradeCost"), trading = tradeSales + tradeCost;
  const inputSales = pl("inputSales"), inputCost = pl("inputCost"), inputs = inputSales + inputCost;
  const netRevenue = financing + trading + inputs;
  const fundsFinancing = pl("fundsFinancing"), fundsTrading = pl("fundsTrading"), fundsInputs = pl("fundsInputs");
  const funds = fundsFinancing + fundsTrading + fundsInputs;
  const gross = netRevenue + funds;
  const salaries = pl("salaries"), general = pl("general"), selling = pl("selling");
  const running = salaries + general + selling;
  const ebitda = gross + running;
  const depreciation = pl("depreciation"), interest = pl("interest");
  const beforeTax = ebitda + depreciation + interest;
  const tax = pl("tax"), profit = beforeTax + tax;

  const nonCurrent = end.ppe + end.intangibles + end.rightOfUse;
  const current = end.projects + end.receivables + end.inventories + end.cash;
  const equity = -(end.capital + end.premium + end.retained);
  const debt = -(end.overdraft + end.termLoan + end.lease);
  const otherLiabilities = -(end.advances + end.payables + end.accrued + end.taxDue);
  const liabilities = debt + otherLiabilities;

  // Indirect cash flow: built only from profit and balance-sheet movements, never from the cash account.
  const change = (...accounts: Account[]) => accounts.reduce((s, a) => s + start[a] - end[a], 0);
  const cfDepreciation = -depreciation;
  const cfProjects = change("projects"), cfReceivables = change("receivables"), cfInventories = change("inventories");
  const cfAdvances = change("advances"), cfPayables = change("payables", "accrued", "taxDue");
  const operating = profit + cfDepreciation + cfProjects + cfReceivables + cfInventories + cfAdvances + cfPayables;
  const investing = change("ppe", "intangibles", "rightOfUse") - cfDepreciation;
  const cfDebt = change("overdraft", "termLoan", "lease"), cfEquity = change("capital", "premium");
  const financingFlow = cfDebt + cfEquity;
  const netCash = operating + investing + financingFlow;

  return {
    ownRevenue, penalty, bank, financing, tradeSales, tradeCost, trading, inputSales, inputCost, inputs, netRevenue,
    fundsFinancing, fundsTrading, fundsInputs, funds, gross, salaries, general, selling, running, ebitda, depreciation, interest,
    beforeTax, tax, profit,
    ppe: end.ppe, intangibles: end.intangibles, rightOfUse: end.rightOfUse, nonCurrent,
    projects: end.projects, receivables: end.receivables, inventories: end.inventories, cash: end.cash, current,
    assets: nonCurrent + current,
    capital: -end.capital, premium: -end.premium, retained: -end.retained, equity,
    overdraft: -end.overdraft, termLoan: -end.termLoan, lease: -end.lease, debt,
    advances: -end.advances, payables: -end.payables, accrued: -end.accrued, taxDue: -end.taxDue, otherLiabilities, liabilities,
    equityAndLiabilities: equity + liabilities,
    cfProfit: profit, cfDepreciation, cfProjects, cfReceivables, cfInventories, cfAdvances, cfPayables, operating, investing,
    cfDebt, cfEquity, financingFlow, netCash, openingCash: start.cash, closingCash: start.cash + netCash,
  };
}

/** Differences that must all be nil. */
export function checks(p: Span) {
  const v = statements(p);
  let journalsOut = 0;
  for (let i = p.from; i <= p.to; i++)
    for (const j of journals[i]) journalsOut += Math.abs(j.postings.reduce((s, [, amount]) => s + amount, 0));
  return {
    journals: journalsOut,
    balanceSheet: v.assets - v.equityAndLiabilities,
    retained: -closing[p.from].retained + v.profit - v.retained,
    cash: v.closingCash - v.cash,
  };
}

export type StatementId = "profit" | "balance" | "cashflow";
/** A heading has no line id. */
export type StatementRow = { label: string; id?: LineId; kind?: "subtotal" | "total" };

const row = (label: string, id: LineId, kind?: StatementRow["kind"]): StatementRow => ({ label, id, kind });

export const statementRows: Record<StatementId, StatementRow[]> = {
  profit: [
    { label: "Revenue" },
    row("Own-finance revenue", "ownRevenue"), row("Penalty revenue", "penalty"), row("Bank-finance revenue", "bank"),
    row("Net financing revenue", "financing", "subtotal"),
    row("Trading sales", "tradeSales"), row("Cost of goods traded", "tradeCost"), row("Net trading revenue", "trading", "subtotal"),
    row("Input sales", "inputSales"), row("Cost of inputs sold", "inputCost"), row("Net input revenue", "inputs", "subtotal"),
    row("Net revenue", "netRevenue", "subtotal"),
    { label: "Investor cost of funds" },
    row("Financing", "fundsFinancing"), row("Trading", "fundsTrading"), row("Inputs", "fundsInputs"),
    row("Gross profit", "gross", "subtotal"),
    { label: "Operating costs" },
    row("Salaries and allowances", "salaries"), row("General and administrative", "general"), row("Selling and distribution", "selling"),
    row("EBITDA", "ebitda", "subtotal"),
    row("Depreciation and amortisation", "depreciation"), row("Interest", "interest"),
    row("Profit before tax", "beforeTax", "subtotal"), row("Tax", "tax"), row("Net profit", "profit", "total"),
  ],
  balance: [
    { label: "Assets" },
    row("Property, plant and equipment", "ppe"), row("Intangible assets", "intangibles"), row("Right-of-use assets", "rightOfUse"),
    row("Non-current assets", "nonCurrent", "subtotal"),
    row("Investments in projects", "projects"), row("Receivables", "receivables"), row("Inventories", "inventories"), row("Cash", "cash"),
    row("Current assets", "current", "subtotal"), row("Total assets", "assets", "total"),
    { label: "Equity" },
    row("Paid-up capital", "capital"), row("Share premium", "premium"), row("Retained earnings", "retained"),
    row("Total equity", "equity", "subtotal"),
    { label: "Liabilities" },
    row("Bank overdraft", "overdraft"), row("Term loan", "termLoan"), row("Lease obligation", "lease"), row("Financial debt", "debt", "subtotal"),
    row("Advances from investors", "advances"), row("Payables", "payables"), row("Accrued expenses", "accrued"), row("Tax due", "taxDue"),
    row("Other liabilities", "otherLiabilities", "subtotal"),
    row("Total equity and liabilities", "equityAndLiabilities", "total"),
  ],
  cashflow: [
    { label: "Operating activities" },
    row("Net profit", "cfProfit"), row("Depreciation added back", "cfDepreciation"), row("Change in projects", "cfProjects"),
    row("Change in receivables", "cfReceivables"), row("Change in inventories", "cfInventories"),
    row("Change in investor advances", "cfAdvances"), row("Change in payables", "cfPayables"),
    row("Cash from operations", "operating", "subtotal"),
    { label: "Investing and financing" },
    row("Equipment and software", "investing"), row("Loans and leases", "cfDebt"), row("Shares issued", "cfEquity"),
    row("Net change in cash", "netCash", "subtotal"), row("Opening cash", "openingCash"), row("Closing cash", "closingCash", "total"),
  ],
};
