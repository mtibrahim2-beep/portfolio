// Dates live here only. Project periods are derived from the roles they belong to.
export type RoleId = "senior-executive" | "management-trainee" | "senior-associate" | "associate";

export type Role = {
  id: RoleId;
  title: string;
  partTime?: boolean;
  start: string; // YYYY-MM
  end: string | null; // null = present
  summary: string;
  points: string[];
};

export const employer = "WeGro Technologies Limited";

export const roles: Role[] = [
  {
    id: "senior-executive",
    title: "Senior Executive, Finance",
    start: "2026-07",
    end: null,
    summary: "Audit-ready statements, an investor backend migration, and the numbers behind the input business.",
    points: [
      "Migrating the recently launched crowd-investor backend and reworking the investor finance processes that run on it. This is still in progress.",
      "Preparing the financial statements for the statutory external audit, with the reconciliations and supporting schedules the auditors need.",
      "Building reports in Akij iBOS Managerium that show management how the input business is performing.",
      "Following up aged receivables for the input business to keep collections on time and cash flow healthy.",
      "Keeping dealer documentation complete and audit-ready with the input team, and working through field issues with Territory Sales Officers.",
    ],
  },
  {
    id: "management-trainee",
    title: "Management Trainee Officer, Finance",
    start: "2025-08",
    end: "2026-06",
    summary: "Investor reconciliations, a Shariah-compliant financing pilot, and finance workflows rebuilt for accuracy.",
    points: [
      "Managed investor-related financial reconciliations and the funding documentation that goes with them, working with cross-functional teams.",
      "Contributed to product design, ROI structuring, tenure planning and documentation for a pilot Shariah-compliant financing project.",
      "Redesigned operational finance workflows to improve reporting accuracy, tighten internal controls and cut turnaround time.",
      "Worked with the Investor Relations team on funding documentation, reporting and stakeholder communication.",
      "Picked up Tally ERP during a company-wide system migration.",
    ],
  },
  {
    id: "senior-associate",
    title: "Senior Associate, Finance & Accounts",
    partTime: true,
    start: "2025-02",
    end: "2025-07",
    summary: "Designed the company-wide MIS framework and cut report preparation time by 25%.",
    points: [
      "Designed, built and maintained the company-wide MIS reporting framework covering the Balance Sheet, Income Statement and financial schedules.",
      "Cut financial report preparation time by 25% through automation, standard templates and a redesigned workflow.",
      "Met 95% of internal reporting deadlines while managing ledgers, journal entries and multi-party financial records.",
      "Built error-detection workflows that reduced reporting discrepancies across departments.",
      "Delivered periodic financial reports to senior leadership.",
      "Worked with several departments to find gaps in financial data tracking and improve reporting practices.",
    ],
  },
  {
    id: "associate",
    title: "Associate, Finance & Accounts",
    partTime: true,
    start: "2024-10",
    end: "2025-01",
    summary: "Board packs, projections for investor reporting, and investor return analysis.",
    points: [
      "Prepared Q4 FY2024–25 board reporting packages, including variance analysis against projections and the prior period.",
      "Built forward-looking projections and extracted financial statements for Impact Investment Exchange (IIX) investor reporting.",
      "Analysed investor returns to report investment performance across the financial year.",
      "Supported the FY2024–25 audit with documentation and data reconciliation, and supplied historical data to the Grants & Communications team.",
    ],
  },
];

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const monthYear = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return `${MONTHS[m - 1]} ${y}`;
};

export const formatPeriod = (start: string, end: string | null) =>
  `${monthYear(start)} to ${end ? monthYear(end) : "present"}`;

export function rolesById(ids: RoleId[]): Role[] {
  return ids.map((id) => roles.find((r) => r.id === id)!);
}

/** Period covering one or more roles. Ids are listed oldest first. */
export function periodOf(ids: RoleId[]) {
  const span = rolesById(ids);
  return formatPeriod(span[0].start, span[span.length - 1].end);
}
