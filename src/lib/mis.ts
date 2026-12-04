/*
 * A working model of the month-end reporting system, for one sample month. The company and every amount are invented, in
 * BDT thousands. Only the opening balances and the journals are typed in: the trial balance, notes, statements, schedules
 * and checks are all computed from them, the way the real system works. Debits are positive and credits are negative.
 */
type Kind = "asset" | "equity" | "liability" | "result";

const chart = {
  revCrops: ["Crops projects", "result", 3],
  revLivestock: ["Livestock projects", "result", 3],
  revFisheries: ["Fisheries projects", "result", 3],
  penalty: ["Late-payment charges", "result", 4],
  bank: ["Bank-finance commission", "result", 5],
  tradeSales: ["Trading sales", "result", 6],
  tradeCost: ["Cost of goods traded", "result", 6],
  inputSales: ["Input sales", "result", 7],
  inputCost: ["Cost of inputs sold", "result", 7],
  fundsFinancing: ["Investor returns, financing", "result", 8],
  fundsTrading: ["Investor returns, trading", "result", 8],
  fundsInputs: ["Investor returns, inputs", "result", 8],
  salaries: ["Salaries and allowances", "result", 9],
  general: ["General and administrative", "result", 10],
  selling: ["Selling and distribution", "result", 11],
  depreciation: ["Depreciation of equipment", "result", 12],
  amortisation: ["Amortisation of software", "result", 12],
  interest: ["Interest on borrowings", "result", 13],
  tax: ["Income tax", "result", 14],
  equipment: ["Equipment, cost", "asset", 25],
  equipmentWorn: ["Equipment, depreciation to date", "asset", 25],
  software: ["Software, cost", "asset", 26],
  softwareWorn: ["Software, amortisation to date", "asset", 26],
  projects: ["Investments in projects", "asset", 27],
  receivables: ["Receivables", "asset", 28],
  inventories: ["Inventories", "asset", 29],
  cash: ["Cash at bank", "asset", 30],
  capital: ["Share capital", "equity", 31],
  retained: ["Retained earnings", "equity", 32],
  termLoan: ["Term loan", "liability", 33],
  overdraft: ["Bank overdraft", "liability", 33],
  advances: ["Advances from investors", "liability", 34],
  payables: ["Payables to suppliers", "liability", 35],
  accrued: ["Investor returns due", "liability", 35],
  taxDue: ["Tax due", "liability", 36],
} as const satisfies Record<string, readonly [string, Kind, number]>;

export type Account = keyof typeof chart;
export const accounts = Object.keys(chart) as Account[];
export const accountName = (a: Account) => chart[a][0];
export const noteOf = (a: Account): number => chart[a][2];
const isResult = (a: Account) => chart[a][1] === "result";

export const noteNames: Record<number, string> = {
  3: "Own-finance revenue", 4: "Penalty revenue", 5: "Bank-finance revenue", 6: "Net trading revenue", 7: "Net input revenue",
  8: "Investor cost of funds", 9: "Salaries", 10: "General costs", 11: "Selling costs", 12: "Depreciation and amortisation",
  13: "Interest", 14: "Tax", 25: "Equipment", 26: "Software", 27: "Projects", 28: "Receivables", 29: "Inventories", 30: "Cash",
  31: "Share capital", 32: "Retained earnings", 33: "Borrowings", 34: "Investor advances", 35: "Payables and accruals", 36: "Tax due",
};
export const noteNumbers = Object.keys(noteNames).map(Number);

/* Journals */
export type Source = "exported" | "adjustment";
export type Journal = { id: string; source: Source; text: string; debit: Account; credit: Account; amount: number; before: number };

const entries: [Source, string, Account, Account, number, number][] = [
  // source, what happened, debit, credit, this month, last month
  ["exported", "Revenue from crops projects", "receivables", "revCrops", 1_180, 1_090],
  ["exported", "Revenue from livestock projects", "receivables", "revLivestock", 760, 720],
  ["exported", "Revenue from fisheries projects", "receivables", "revFisheries", 430, 455],
  ["exported", "Commission from partner bank", "receivables", "bank", 300, 280],
  ["exported", "Goods sold by the trading business", "receivables", "tradeSales", 3_650, 3_420],
  ["exported", "Goods bought for trading", "tradeCost", "payables", 3_250, 3_060],
  ["exported", "Farm inputs sold to dealers", "receivables", "inputSales", 4_200, 3_850],
  ["exported", "Farm inputs bought for stock", "inventories", "payables", 3_600, 3_300],
  ["exported", "Customers paid", "cash", "receivables", 9_900, 9_300],
  ["exported", "Suppliers paid", "payables", "cash", 6_900, 6_500],
  ["exported", "Money received from investors", "cash", "advances", 4_300, 3_900],
  ["exported", "Principal repaid to investors", "advances", "cash", 3_500, 3_300],
  ["exported", "Returns paid to investors", "accrued", "cash", 860, 820],
  ["exported", "Projects funded", "projects", "cash", 5_400, 5_000],
  ["exported", "Principal returned by projects", "cash", "projects", 4_900, 4_700],
  ["exported", "Salaries paid", "salaries", "cash", 1_050, 1_050],
  ["exported", "Office and running costs", "general", "payables", 480, 460],
  ["exported", "Selling costs", "selling", "payables", 190, 170],
  ["exported", "Equipment bought", "equipment", "cash", 320, 90],
  ["exported", "Loan instalment paid", "termLoan", "cash", 180, 180],
  ["exported", "Interest paid", "interest", "cash", 110, 112],
  ["adjustment", "Late-payment charges for the month", "receivables", "penalty", 150, 165],
  ["adjustment", "Cost of the inputs sold", "inputCost", "inventories", 3_490, 3_200],
  ["adjustment", "Returns owed to financing investors", "fundsFinancing", "accrued", 640, 610],
  ["adjustment", "Returns owed to trading investors", "fundsTrading", "accrued", 110, 105],
  ["adjustment", "Returns owed to input investors", "fundsInputs", "accrued", 130, 120],
  ["adjustment", "Depreciation of equipment", "depreciation", "equipmentWorn", 160, 157],
  ["adjustment", "Amortisation of software", "amortisation", "softwareWorn", 60, 60],
  ["adjustment", "Tax for the month", "tax", "taxDue", 250, 219],
];

export const journals: Journal[] = entries.map(([source, text, debit, credit, amount, before], i) => ({
  id: `${source === "exported" ? "EX" : "AD"}-${String(i + 1).padStart(2, "0")}`,
  source, text, debit, credit, amount, before,
}));

type Balances = Record<Account, number>;
const blank = () => Object.fromEntries(accounts.map((a) => [a, 0])) as Balances;

/** Two months back. Last month's journals bring it to this month's opening position. */
export const firstOpening: Balances = {
  ...blank(),
  equipment: 9_400, equipmentWorn: -3_100, software: 4_200, softwareWorn: -1_500,
  projects: 44_000, receivables: 11_200, inventories: 4_600, cash: 13_500,
  capital: -28_000, retained: -7_000,
  termLoan: -9_000, overdraft: -5_000, advances: -27_000, payables: -4_700, accrued: -900, taxDue: -700,
};

export type Posting = { debit: Account; credit: Account; amount: number; /** What was typed on the credit side, if it differs. */ credited?: number };

export type Month = {
  opening: Balances;
  /** Trial balance before profit is closed: balance-sheet accounts at month end, results for the month. */
  trial: Balances;
  notes: Record<number, number>;
  values: Values;
  checks: { journals: number; trial: number; balance: number; cash: number };
  /** Opening position for the next month. */
  closing: Balances;
};

export type LineId =
  | "ownRevenue" | "penalty" | "bank" | "financing" | "trading" | "inputs" | "netRevenue"
  | "fundsFinancing" | "fundsTrading" | "fundsInputs" | "funds" | "gross" | "salaries" | "general" | "selling" | "running" | "ebitda"
  | "wear" | "interest" | "beforeTax" | "tax" | "profit"
  | "equipment" | "software" | "nonCurrent" | "projects" | "receivables" | "inventories" | "cash" | "current" | "assets"
  | "capital" | "retained" | "equity" | "borrowings" | "advances" | "payables" | "taxDue" | "liabilities" | "equityAndLiabilities"
  | "cfWear" | "cfProjects" | "cfReceivables" | "cfInventories" | "cfAdvances" | "cfPayables" | "operating" | "investing"
  | "financingFlow" | "netCash" | "openingCash" | "closingCash"
  | "auditRevenue" | "auditCost" | "auditAdmin" | "auditOperating"
  | "contributionFinancing" | "contributionTrading" | "contributionInputs";
export type Values = Record<LineId, number>;

export function closeMonth(opening: Balances, postings: Posting[]): Month {
  const trial = { ...opening };
  let off = 0;
  for (const { debit, credit, amount, credited = amount } of postings) {
    trial[debit] += amount;
    trial[credit] -= credited;
    off += amount - credited;
  }

  // Notes show income, equity and liabilities as positive, and costs as negative. Assets keep their sign.
  const notes: Record<number, number> = Object.fromEntries(noteNumbers.map((n) => [n, 0]));
  for (const a of accounts) notes[noteOf(a)] += chart[a][1] === "asset" ? trial[a] : -trial[a];

  const financing = notes[3] + notes[4] + notes[5];
  const netRevenue = financing + notes[6] + notes[7];
  const gross = netRevenue + notes[8];
  const running = notes[9] + notes[10] + notes[11];
  const ebitda = gross + running;
  const beforeTax = ebitda + notes[12] + notes[13];
  const profit = beforeTax + notes[14];

  const nonCurrent = notes[25] + notes[26];
  const current = notes[27] + notes[28] + notes[29] + notes[30];
  const retained = notes[32] + profit;
  const equity = notes[31] + retained;
  const liabilities = notes[33] + notes[34] + notes[35] + notes[36];

  // Indirect cash flow: built from profit and balance-sheet movements, never from the cash account.
  const change = (...of: Account[]) => of.reduce((s, a) => s + opening[a] - trial[a], 0);
  const cfWear = -notes[12];
  const cfProjects = change("projects"), cfReceivables = change("receivables"), cfInventories = change("inventories");
  const cfAdvances = change("advances"), cfPayables = change("payables", "accrued", "taxDue");
  const operating = profit + cfWear + cfProjects + cfReceivables + cfInventories + cfAdvances + cfPayables;
  const investing = change("equipment", "equipmentWorn", "software", "softwareWorn") - cfWear;
  const financingFlow = change("termLoan", "overdraft", "capital");
  const netCash = operating + investing + financingFlow;

  const auditRevenue = financing - trial.tradeSales - trial.inputSales;
  const auditCost = notes[8] - trial.tradeCost - trial.inputCost;
  const auditAdmin = notes[9] + notes[10] + notes[12];

  const values: Values = {
    ownRevenue: notes[3], penalty: notes[4], bank: notes[5], financing, trading: notes[6], inputs: notes[7], netRevenue,
    fundsFinancing: -trial.fundsFinancing, fundsTrading: -trial.fundsTrading, fundsInputs: -trial.fundsInputs, funds: notes[8], gross,
    salaries: notes[9], general: notes[10], selling: notes[11], running, ebitda, wear: notes[12], interest: notes[13], beforeTax, tax: notes[14], profit,
    equipment: notes[25], software: notes[26], nonCurrent, projects: notes[27], receivables: notes[28], inventories: notes[29], cash: notes[30], current,
    assets: nonCurrent + current, capital: notes[31], retained, equity, borrowings: notes[33], advances: notes[34], payables: notes[35], taxDue: notes[36],
    liabilities, equityAndLiabilities: equity + liabilities,
    cfWear, cfProjects, cfReceivables, cfInventories, cfAdvances, cfPayables, operating, investing, financingFlow, netCash,
    openingCash: opening.cash, closingCash: opening.cash + netCash,
    auditRevenue, auditCost, auditAdmin, auditOperating: auditRevenue + auditCost + auditAdmin + notes[11],
    contributionFinancing: financing - trial.fundsFinancing, contributionTrading: notes[6] - trial.fundsTrading, contributionInputs: notes[7] - trial.fundsInputs,
  };
  // The note for retained earnings ends at the balance-sheet figure, after the month's profit.
  notes[32] = retained;

  const closing = { ...trial, retained: trial.retained - profit };
  for (const a of accounts) if (isResult(a)) closing[a] = 0;

  return {
    opening, trial, notes, values, closing,
    checks: {
      journals: off,
      trial: accounts.reduce((s, a) => s + trial[a], 0),
      balance: values.assets - values.equityAndLiabilities,
      cash: values.cash - values.closingCash,
    },
  };
}

export const lastMonth = closeMonth(firstOpening, journals.map((j) => ({ ...j, amount: j.before })));
export const openingBalances = lastMonth.closing;

/** This month with the visitor's amounts, and optionally one journal whose credit side was typed wrongly. */
export function thisMonth(amounts: Readonly<Record<string, number>> = {}, wrong: string | null = null): Month {
  return closeMonth(
    openingBalances,
    journals.map((j) => {
      const amount = amounts[j.id] ?? j.amount;
      return { debit: j.debit, credit: j.credit, amount, credited: j.id === wrong ? mistype(amount) : amount };
    }),
  );
}

/** Swaps the first two neighbouring digits that differ, the classic typing slip. The error always divides by nine. */
export function mistype(n: number): number {
  const d = [...String(n)];
  const i = d.findIndex((x, k) => k + 1 < d.length && x !== d[k + 1]);
  if (i < 0) return n + 9;
  [d[i], d[i + 1]] = [d[i + 1], d[i]];
  return Number(d.join(""));
}

/* Report layouts */
/** A heading has no line id. */
export type ReportRow = { label: string; id?: LineId; note?: number; kind?: "subtotal" | "total" };
const row = (label: string, id: LineId, note?: number | null, kind?: ReportRow["kind"]): ReportRow => ({ label, id, note: note ?? undefined, kind });

export const reports = {
  profit: [
    { label: "Revenue" },
    row("Own-finance revenue", "ownRevenue", 3), row("Penalty revenue", "penalty", 4), row("Bank-finance revenue", "bank", 5),
    row("Net financing revenue", "financing", null, "subtotal"),
    row("Net trading revenue", "trading", 6), row("Net input revenue", "inputs", 7), row("Net revenue", "netRevenue", null, "subtotal"),
    row("Investor cost of funds", "funds", 8), row("Gross profit", "gross", null, "subtotal"),
    { label: "Operating costs" },
    row("Salaries", "salaries", 9), row("General costs", "general", 10), row("Selling costs", "selling", 11), row("EBITDA", "ebitda", null, "subtotal"),
    row("Depreciation and amortisation", "wear", 12), row("Interest", "interest", 13), row("Profit before tax", "beforeTax", null, "subtotal"),
    row("Tax", "tax", 14), row("Net profit", "profit", null, "total"),
  ],
  balance: [
    { label: "Assets" },
    row("Equipment", "equipment", 25), row("Software", "software", 26), row("Projects", "projects", 27), row("Receivables", "receivables", 28),
    row("Inventories", "inventories", 29), row("Cash", "cash", 30), row("Total assets", "assets", null, "total"),
    { label: "Equity and liabilities" },
    row("Share capital", "capital", 31), row("Retained earnings", "retained", 32), row("Total equity", "equity", null, "subtotal"),
    row("Borrowings", "borrowings", 33), row("Investor advances", "advances", 34), row("Payables and accruals", "payables", 35), row("Tax due", "taxDue", 36),
    row("Total liabilities", "liabilities", null, "subtotal"), row("Total equity and liabilities", "equityAndLiabilities", null, "total"),
  ],
  cashflow: [
    { label: "Operating activities" },
    row("Net profit", "profit"), row("Depreciation added back", "cfWear"), row("Change in projects", "cfProjects"), row("Change in receivables", "cfReceivables"),
    row("Change in inventories", "cfInventories"), row("Change in investor advances", "cfAdvances"), row("Change in payables", "cfPayables"),
    row("Cash from operations", "operating", null, "subtotal"),
    { label: "Investing and financing" },
    row("Equipment and software", "investing"), row("Loans and share capital", "financingFlow"), row("Net change in cash", "netCash", null, "subtotal"),
    row("Opening cash", "openingCash"), row("Closing cash", "closingCash", null, "total"),
  ],
} satisfies Record<string, ReportRow[]>;

/** The same month by function, with sales shown before their costs. */
export const auditRows: ReportRow[] = [
  row("Revenue", "auditRevenue"), row("Cost of sales", "auditCost"), row("Gross profit", "gross", null, "subtotal"),
  row("Administrative expenses", "auditAdmin"), row("Selling expenses", "selling"), row("Operating profit", "auditOperating", null, "subtotal"),
  row("Finance costs", "interest"), row("Profit before tax", "beforeTax", null, "subtotal"), row("Income tax", "tax"), row("Profit for the month", "profit", null, "total"),
];

/** Invented rates, in BDT for one US dollar. Results use the average rate and balances the closing rate. */
export const rates = { average: 120, closing: 121 };
export const toUsd = (thousands: number, rate: number) => Math.round((thousands * 1_000) / rate);

export const ratios: { label: string; of: (v: Values) => number; percent: boolean }[] = [
  { label: "Gross margin", of: (v) => v.gross / v.netRevenue, percent: true },
  { label: "EBITDA margin", of: (v) => v.ebitda / v.netRevenue, percent: true },
  { label: "Operating costs to net revenue", of: (v) => -v.running / v.netRevenue, percent: true },
  { label: "Current assets to short-term dues", of: (v) => v.current / (v.advances + v.payables + v.taxDue), percent: false },
  { label: "Liabilities to assets", of: (v) => v.liabilities / v.assets, percent: true },
];

/** Opening balance, movement and closing balance for a set of accounts. */
export const roll = (m: Month, a: Account) => ({ opening: m.opening[a], moved: m.trial[a] - m.opening[a], closing: m.trial[a] });
