import type { RoleId } from "./experience";

export type ProjectId =
  | "mis-reporting-framework"
  | "investor-reconciliation"
  | "board-and-iix-reporting"
  | "shariah-financing-pilot"
  | "workflow-and-controls"
  | "input-business-reporting";

export type Project = {
  id: ProjectId;
  title: string;
  /** For lists of links, where full titles get long. */
  shortTitle: string;
  /** Oldest first. Role names and the period are derived from these. */
  roles: RoleId[];
  status: "In monthly use" | "Delivered" | "Pilot" | "Migration in progress" | "Ongoing";
  description: string;
  context: string;
  contribution: string[];
  /** Extra sections for the full case studies. Only facts the owner has confirmed. */
  before?: string;
  approach?: string[];
  audience?: string;
  hard?: string;
  methods: string[];
  /** "Result" is kept for work with a measured or stated effect. */
  outcome: { label: "Result" | "Delivered" | "Where it stands"; text: string };
  /** What the illustration shows, and that its figures are samples. */
  caption: string;
};

/** In order of prominence: one lead, two further full case studies, then three shorter entries. */
export const projects: Project[] = [
  {
    id: "mis-reporting-framework",
    title: "Company-wide MIS Reporting Framework",
    shortTitle: "MIS framework",
    roles: ["senior-associate", "senior-executive"],
    status: "In monthly use",
    description:
      "A management information system (MIS) I built from scratch. It turns each month's journals into the statements, notes and analysis that management reads.",
    context: "Senior leadership needed the same statements in the same shape every month, delivered on time.",
    before: "The reports were put together by hand each period, without a standard template.",
    approach: [
      "I fixed one standard layout first, then automated the repeat steps around it.",
      "The first version ran on linked Excel workbooks and formulas.",
      "I later developed it into a Google Sheets system of 17 linked schedules. It takes each month's journals through a trial balance and 52 notes to the balance sheet, income statement and cash flow.",
      "Most journals are exported from the accounting software, and adjustments are entered in the sheet. Checks at each step show when something does not agree.",
    ],
    contribution: [
      "Designed, built and maintained the framework from scratch, for the Balance Sheet, Income Statement and financial schedules.",
      "Developed error-detection workflows that reduced reporting discrepancies across departments.",
      "Worked with several departments to find and close gaps in how financial data was tracked.",
      "Built the statements in two versions, one for internal use and one in the format used for the audit, with US dollar translations.",
    ],
    audience: "The reporting pack goes to senior leadership, and the system is used every month.",
    methods: ["Advanced Excel", "Google Sheets", "MIS design", "Workflow redesign", "Automation", "Error detection"],
    outcome: {
      label: "Result",
      text: "Report preparation time fell by 25%, and 95% of internal reporting deadlines were met.",
    },
    caption: "How a period's records become the reporting pack. The diagram is simplified.",
  },
  {
    id: "investor-reconciliation",
    title: "Investor Reconciliation & Crowd-Investor Backend Migration",
    shortTitle: "Investor reconciliation",
    roles: ["management-trainee", "senior-executive"],
    status: "Migration in progress",
    description: "Matching investor money to its records, then moving those processes to a new backend.",
    context:
      "WeGro funds farming projects with money from crowd investors. Every receipt and payout has to agree with that investor's record, and the paperwork behind it has to hold up.",
    before: "Investor records were kept in spreadsheets before the new backend.",
    approach: [
      "I match bank receipts and payouts to each investor's record.",
      "For the migration, I compare the old records with the new backend before we rely on it.",
      "I tell the technical team what finance needs the backend to do.",
    ],
    contribution: [
      "Managed the investor reconciliations, and worked with Investor Relations on the funding documentation.",
      "Now working on the migration to the recently launched crowd-investor backend.",
      "Reworking the investor finance processes that run on it.",
    ],
    hard: "Cleaning the old records. The spreadsheets have to be consistent before anything can move.",
    methods: ["Reconciliation", "Funding documentation", "System migration", "Process optimisation"],
    outcome: {
      label: "Where it stands",
      text: "Reconciliations and documentation delivered. The backend migration is still in progress.",
    },
    caption: "Matching receipts to investor records and isolating the exception. Sample entries, not investor data.",
  },
  {
    id: "board-and-iix-reporting",
    title: "Board Reporting & IIX Investor Analysis",
    shortTitle: "Board and IIX reporting",
    roles: ["associate", "senior-associate"],
    status: "Delivered",
    description:
      "Board packs with variance analysis, and projections for Impact Investment Exchange (IIX), an impact investor.",
    context: "The board and IIX needed a clear view of how the company was performing against its projections.",
    approach: [
      "The board packs drew on the MIS framework I built as Senior Associate.",
      "I calculated the variances, then wrote the commentary explaining why the figures differed from projections.",
    ],
    contribution: [
      "Prepared the Q4 FY2024–25 board packages, with variance analysis against projections and the prior period.",
      "Built forward-looking projections and extracted financial statements for IIX reporting.",
      "Analysed investor returns across the financial year.",
    ],
    audience: "The packs went to the board after the finance lead had reviewed them. The investor reporting went to IIX.",
    methods: ["Variance analysis", "Management commentary", "Financial projections", "Investor return analysis"],
    outcome: {
      label: "Delivered",
      text: "The Q4 board packs, and the projections, financial statements and return analysis for investor reporting.",
    },
    caption: "The layout of a variance page: actual against budget and prior period. Sample figures, not company data.",
  },
  {
    id: "shariah-financing-pilot",
    title: "Shariah-Compliant Financing Pilot",
    shortTitle: "Shariah financing pilot",
    roles: ["management-trainee"],
    status: "Pilot",
    description: "Contributed to the return structure, tenure planning and documentation of a new financing product.",
    context: "A new financing product had to follow Shariah principles, with a clear return structure and term.",
    contribution: [
      "Contributed to the product design and its documentation.",
      "Contributed to ROI structuring and tenure planning.",
    ],
    methods: ["Product design", "ROI structuring", "Tenure planning", "Documentation"],
    outcome: { label: "Where it stands", text: "The product was run as a pilot project." },
    caption:
      "How tenure changes a profit-sharing return. Sample figures and a generic structure, not the terms of the pilot.",
  },
  {
    id: "workflow-and-controls",
    title: "Finance Workflow & Internal Controls",
    shortTitle: "Finance workflows",
    roles: ["management-trainee"],
    status: "Delivered",
    description: "Operational finance workflows redesigned for accuracy, control and speed.",
    context: "Operational finance work needed to be more accurate, better controlled and faster.",
    contribution: [
      "Redesigned the operational finance workflows to improve reporting accuracy and strengthen internal controls.",
      "Adapted to new processes when the company moved to Tally ERP.",
    ],
    methods: ["Process redesign", "Internal controls", "Tally ERP"],
    outcome: {
      label: "Result",
      text: "More accurate reporting, stronger internal controls and shorter turnaround times.",
    },
    caption: "Where controls sit in a typical payment workflow. A generic example, not WeGro's actual procedure.",
  },
  {
    id: "input-business-reporting",
    title: "Input Business Reporting & Receivables",
    shortTitle: "Input business reporting",
    roles: ["senior-executive"],
    status: "Ongoing",
    description: "Management reports on farm inputs sold through dealers, and follow-up on aged receivables.",
    context:
      "WeGro's input business sells farm inputs through dealers. Management needs to see how it is performing, and old receivables need following up.",
    contribution: [
      "Build and manage reports in Akij iBOS Managerium.",
      "Follow up aged receivables to keep collections on time.",
      "Keep dealer documentation complete and audit-ready.",
      "Work through field issues with Territory Sales Officers.",
    ],
    methods: ["Akij iBOS Managerium", "Receivables management", "Dealer compliance"],
    outcome: {
      label: "Where it stands",
      text: "Ongoing. Management uses the reports to see how the input business is performing.",
    },
    caption: "Receivables by age, showing where follow-up goes first. Sample figures, not company data.",
  },
];
