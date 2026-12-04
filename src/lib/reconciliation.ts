/*
 * Bank reconciliation rules. Every balance shown in the simulator is computed here from the
 * scenario's items; nothing in the UI stores an adjusted balance. All figures are sample data.
 */
export type Side = "bank" | "book";
/** Where an item belongs: adjust the bank balance, adjust the cash book, or leave both alone. */
export type Treatment = Side | "none";
export type Level = "intro" | "standard" | "advanced";

export type ReconItem = {
  id: string;
  /** Short name used in the statement. */
  name: string;
  /** What the records show. This is the evidence the visitor works from. */
  evidence: string;
  /** Signed effect on whichever balance it is posted to. */
  amount: number;
  treatment: Treatment;
  why: string;
};

export type Scenario = {
  level: Level;
  bankOpening: number;
  bookOpening: number;
  items: ReconItem[];
};

export type Answers = Readonly<Record<string, Treatment>>;

export const levels: { id: Level; label: string; detail: string }[] = [
  { id: "intro", label: "Introductory", detail: "Four items" },
  { id: "standard", label: "Standard", detail: "Five items" },
  { id: "advanced", label: "Advanced", detail: "Eight items, including errors" },
];

/** Adjusted balances for a set of answers. Items left out, or marked "none", change nothing. */
export function balances(s: Scenario, answers: Answers) {
  let bank = s.bankOpening;
  let book = s.bookOpening;
  for (const item of s.items) {
    const side = answers[item.id];
    if (side === "bank") bank += item.amount;
    else if (side === "book") book += item.amount;
  }
  return { bank, book, difference: book - bank };
}

export function correctAnswers(s: Scenario): Answers {
  return Object.fromEntries(s.items.map((i) => [i.id, i.treatment]));
}

/** Finished means every item is treated correctly, not merely that the difference is zero. */
export function isComplete(s: Scenario, answers: Answers) {
  return s.items.every((i) => answers[i.id] === i.treatment);
}

/** Items treated correctly at the first attempt. */
export function score(s: Scenario, firstAttempts: Answers) {
  const right = s.items.filter((i) => firstAttempts[i.id] === i.treatment).length;
  return { right, total: s.items.length, percent: Math.round((right / s.items.length) * 100) };
}

export function isValid(s: Scenario) {
  const { bank, difference } = balances(s, correctAnswers(s));
  const ids = new Set(s.items.map((i) => i.id));
  return (
    difference === 0 &&
    bank > 0 &&
    s.bookOpening > 0 &&
    s.bankOpening !== s.bookOpening &&
    ids.size === s.items.length &&
    s.items.every((i) => Number.isInteger(i.amount) && i.amount !== 0)
  );
}

export const formatAmount = (n: number) => {
  const s = Math.abs(n).toLocaleString("en-US");
  return n < 0 ? `(${s})` : s;
};

const bdt = (n: number) => `BDT ${Math.abs(n).toLocaleString("en-US")}`;

/* ---------- Item types ---------- */

const depositInTransit = (amount: number): ReconItem => ({
  id: "deposit-in-transit",
  name: "Deposit in transit",
  evidence: `${bdt(amount)} banked on the last day of the month. It is in the cash book but not on the statement.`,
  amount,
  treatment: "bank",
  why: "Our books are right and the bank is behind. Add it to the bank balance. No journal is needed.",
});

const outstandingCheque = (no: number, amount: number): ReconItem => ({
  id: `cheque-${no}`,
  name: `Outstanding cheque ${no}`,
  evidence: `Cheque ${no} for ${bdt(amount)} was issued and recorded. The payee has not presented it yet.`,
  amount: -amount,
  treatment: "bank",
  why: "The books already show the payment and the bank will catch up. Deduct it from the bank balance.",
});

const clearedCheque = (no: number, amount: number): ReconItem => ({
  id: `cheque-${no}`,
  name: `Cheque ${no}`,
  evidence: `Cheque ${no} for ${bdt(amount)} is in the cash book, and the statement shows it cleared this month.`,
  amount: -amount,
  treatment: "none",
  why: "Both records already include it, so it explains none of the difference.",
});

const creditedDeposit = (amount: number): ReconItem => ({
  id: "credited-deposit",
  name: "Customer deposit",
  evidence: `A customer deposit of ${bdt(amount)} is in the cash book, and the bank credited it the same week.`,
  amount,
  treatment: "none",
  why: "Both records already include it, so it explains none of the difference.",
});

const bankCharges = (amount: number): ReconItem => ({
  id: "bank-charges",
  name: "Bank charges",
  evidence: `The statement shows ${bdt(amount)} of bank charges. The cash book has no entry for them.`,
  amount: -amount,
  treatment: "book",
  why: "The bank is right and the books are behind. Journal: debit bank charges, credit bank.",
});

const directDebit = (amount: number, purpose?: string): ReconItem => ({
  id: "direct-debit",
  name: "Unrecorded direct debit",
  evidence: `A direct debit of ${bdt(amount)}${purpose ? ` for ${purpose}` : ""} left the account. Nobody has entered it in the cash book.`,
  amount: -amount,
  treatment: "book",
  why: "The money has gone, so the cash book must show it. Journal: debit the expense or payable, credit bank.",
});

const interestCredited = (amount: number): ReconItem => ({
  id: "interest",
  name: "Interest credited",
  evidence: `The bank credited ${bdt(amount)} of interest. The cash book has no entry for it.`,
  amount,
  treatment: "book",
  why: "The income is ours but unrecorded. Journal: debit bank, credit interest income.",
});

const directReceipt = (amount: number, payer: string): ReconItem => ({
  id: "direct-receipt",
  name: "Unrecorded customer transfer",
  evidence: `${payer} paid ${bdt(amount)} straight into the bank. The cash book has no entry for it.`,
  amount,
  treatment: "book",
  why: "The money has arrived, so the cash book must show it. Journal: debit bank, credit receivables.",
});

const misreadDeposit = (actual: number, credited: number): ReconItem => ({
  id: "misread-deposit",
  name: "Deposit misread by the bank",
  evidence: `We banked ${bdt(actual)} and recorded it correctly. The bank credited only ${bdt(credited)} and has accepted the mistake.`,
  amount: actual - credited,
  treatment: "bank",
  why: `The bank still owes us ${bdt(actual - credited)}, so add it to the bank balance. Our books are right.`,
});

const dishonouredCheque = (amount: number): ReconItem => ({
  id: "dishonoured",
  name: "Dishonoured customer cheque",
  evidence: `A customer's cheque for ${bdt(amount)} was recorded as received. The bank has since returned it unpaid.`,
  amount: -amount,
  treatment: "book",
  why: "The receipt never happened, so the customer owes us again. Journal: debit receivables, credit bank.",
});

const recordingError = (no: number, actual: number, recorded: number): ReconItem => ({
  id: "recording-error",
  name: `Error on cheque ${no}`,
  evidence: `Cheque ${no} cleared for the correct amount, ${bdt(actual)}. The cash book recorded it as ${bdt(recorded)}.`,
  amount: recorded - actual,
  treatment: "book",
  why: `The mistake is ours, so correct the books by the difference of ${bdt(actual - recorded)}. Journal: debit the payee's account, credit bank.`,
});

const bankError = (amount: number): ReconItem => ({
  id: "bank-error",
  name: "Bank error",
  evidence: `The bank charged our account ${bdt(amount)} for another customer's cheque. It has agreed to reverse it.`,
  amount,
  treatment: "bank",
  why: "The mistake is the bank's, so correct the bank balance. Our books never had it.",
});

/* ---------- Scenarios ---------- */

/** The reference scenario. Both sides must adjust to BDT 1,450,100 (asserted in the tests). */
export const referenceScenario: Scenario = {
  level: "standard",
  bankOpening: 1_284_600,
  bookOpening: 1_452_350,
  items: [
    depositInTransit(250_000),
    clearedCheque(4468, 62_000),
    bankCharges(1_150),
    outstandingCheque(4471, 84_500),
    directDebit(1_100),
  ],
};

type Rng = () => number;

const between = (rng: Rng, min: number, max: number, step: number) =>
  (Math.floor(rng() * (Math.floor((max - min) / step) + 1)) * step) + min;

function shuffle<T>(rng: Rng, xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** A payment whose first two digits were swapped when it was recorded, e.g. 54,600 as 45,600. */
function transposed(rng: Rng) {
  const low = between(rng, 1, 7, 1);
  const high = between(rng, low + 1, 9, 1);
  const tail = between(rng, 100, 900, 100);
  return { actual: high * 10_000 + low * 1_000 + tail, recorded: low * 10_000 + high * 1_000 + tail };
}

/**
 * Builds a new scenario. The cash book opening balance is derived from the adjusted bank balance,
 * so the correct treatment always reconciles; isValid is still checked before it is returned.
 */
export function createScenario(level: Level, rng: Rng = Math.random): Scenario {
  for (let attempt = 0; attempt < 20; attempt++) {
    const no = between(rng, 4100, 4900, 1);
    const pick = <T,>(xs: T[], n: number) => shuffle(rng, xs).slice(0, n);
    const [purpose] = pick(["insurance", "internet", "office rent", "electricity", "a software subscription"], 1);
    const [payer] = pick(["A dealer", "A wholesale customer", "A school", "A restaurant"], 1);
    const actual = between(rng, 60_000, 180_000, 1_000);

    const timing = [
      depositInTransit(between(rng, 80_000, 320_000, 1_000)),
      outstandingCheque(no, between(rng, 25_000, 140_000, 500)),
      outstandingCheque(no + 4, between(rng, 10_000, 75_000, 500)),
    ];
    const bankMistakes = [bankError(between(rng, 5_000, 40_000, 500)), misreadDeposit(actual, actual - between(rng, 9_000, 45_000, 9_000))];
    const unrecorded = [
      bankCharges(between(rng, 400, 2_500, 50)),
      directDebit(between(rng, 2_600, 18_000, 50), purpose),
      interestCredited(between(rng, 1_500, 9_000, 50)),
      directReceipt(between(rng, 12_000, 90_000, 500), payer),
    ];
    const decoys = [clearedCheque(no - 3, between(rng, 20_000, 90_000, 500)), creditedDeposit(between(rng, 15_000, 80_000, 500))];

    let items: ReconItem[];
    if (level === "intro") {
      items = [...pick(timing, 2), ...pick(unrecorded, 1), ...pick(decoys, 1)];
    } else if (level === "standard") {
      items = [...pick(timing, 2), ...pick(unrecorded, 2), ...pick(decoys, 1)];
    } else {
      const swapped = transposed(rng);
      items = [
        ...pick(timing, 2),
        ...pick(bankMistakes, 1),
        ...pick(unrecorded, 2),
        ...pick(decoys, 1),
        dishonouredCheque(between(rng, 10_000, 60_000, 500)),
        recordingError(no - 7, swapped.actual, swapped.recorded),
      ];
    }

    const bankOpening = between(rng, 900_000, 1_700_000, 100);
    const sum = (side: Side) => items.reduce((t, i) => (i.treatment === side ? t + i.amount : t), 0);
    const scenario: Scenario = {
      level,
      bankOpening,
      bookOpening: bankOpening + sum("bank") - sum("book"),
      items: shuffle(rng, items),
    };
    if (isValid(scenario)) return scenario;
  }
  return referenceScenario;
}

/** A nudge after a wrong answer that points at the evidence without giving the treatment away. */
export function hint(item: ReconItem): string {
  if (item.treatment === "none") return "Check whether both records already include this one.";
  if (item.treatment === "bank") return "Look at which record is wrong or behind. The cash book already has this right.";
  return "Look at which record is wrong or behind. The bank already has this right.";
}

/** 7.4 s, or 1 min 05.2 s once past a minute. Works in tenths so 59.96 s never shows as 60.0 s. */
export function formatDuration(ms: number): string {
  const tenths = Math.round(ms / 100);
  const minutes = Math.floor(tenths / 600);
  const seconds = ((tenths % 600) / 10).toFixed(1);
  return minutes ? `${minutes} min ${seconds.padStart(4, "0")} s` : `${seconds} s`;
}
