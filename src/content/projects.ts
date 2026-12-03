import type { RoleId } from "./experience";

export type ProjectId =
  | "mis-reporting-framework"
  | "board-and-iix-reporting"
  | "shariah-financing-pilot"
  | "investor-reconciliation"
  | "workflow-and-controls"
  | "input-business-reporting";

export type Project = {
  id: ProjectId;
  title: string;
  /** Oldest first. Role names and the period are derived from these. */
  roles: RoleId[];
  status: "Delivered" | "Pilot" | "Migration in progress" | "Ongoing";
  description: string;
  context: string;
  contribution: string[];
  methods: string[];
  result: string;
  /** What the illustration shows, and that its figures are samples. */
  caption: string;
};

export const projects: Project[] = [
  {
    id: "mis-reporting-framework",
    title: "Company-wide MIS Reporting Framework",
    roles: ["senior-associate"],
    status: "Delivered",
    description: "One reporting framework for the Balance Sheet, Income Statement and supporting schedules.",
    context: "Leadership needed the same statements in the same shape every period, delivered on time.",
    contribution: [
      "Designed, built and maintained a framework covering the Balance Sheet, Income Statement and financial schedules.",
      "Standardised the templates and automated the repeat steps.",
      "Added error-detection checks before anything went to leadership.",
    ],
    methods: ["MIS design", "Workflow redesign", "Automation", "Error-detection checks"],
    result: "Report preparation time fell by 25%, and 95% of internal reporting deadlines were met.",
    caption: "How a period's records become the reporting pack. The diagram is simplified.",
  },
  {
    id: "board-and-iix-reporting",
    title: "Board Reporting & IIX Investor Analysis",
    roles: ["associate"],
    status: "Delivered",
    description: "Board packs with variance analysis, and projections for an impact investor.",
    context:
      "The board and an impact investor, Impact Investment Exchange (IIX), needed a clear view of performance against plan.",
    contribution: [
      "Prepared the Q4 FY2024–25 board packages, with variance analysis against projections and the prior period.",
      "Built forward-looking projections and extracted financial statements for IIX reporting.",
      "Analysed investor returns across the financial year.",
    ],
    methods: ["Variance analysis", "Financial projections", "Investor return analysis"],
    result: "Board and investor reports for the financial year, backed by a return analysis.",
    caption: "The layout of a variance page: actual against projection and prior period. Sample figures, not company data.",
  },
  {
    id: "shariah-financing-pilot",
    title: "Shariah-Compliant Financing Pilot",
    roles: ["management-trainee"],
    status: "Pilot",
    description: "Return structure, tenure options and documentation for a new financing product.",
    context: "A new financing product had to follow Shariah principles, with a clear return structure and term.",
    contribution: [
      "Contributed to the product design.",
      "Worked on ROI structuring and planned the tenure options.",
      "Wrote documentation for the pilot.",
    ],
    methods: ["Product design", "ROI structuring", "Tenure planning", "Documentation"],
    result: "Run as a pilot project.",
    caption:
      "How tenure changes a profit-sharing return. Sample figures and a generic structure, not the terms of the pilot.",
  },
  {
    id: "investor-reconciliation",
    title: "Investor Reconciliation & Crowd-Investor Backend Migration",
    roles: ["management-trainee", "senior-executive"],
    status: "Migration in progress",
    description: "Matching investor money to its records, then moving those processes to a new backend.",
    context: "Investor money has to reconcile exactly, and the paperwork behind each investment has to hold up.",
    contribution: [
      "Managed the investor reconciliations and funding documentation with Investor Relations.",
      "Now migrating the recently launched crowd-investor backend.",
      "Reworking the investor finance processes that run on it.",
    ],
    methods: ["Reconciliation", "Funding documentation", "System migration", "Process optimisation"],
    result: "Reconciliations and documentation delivered. The backend migration is still in progress.",
    caption: "Matching receipts to investor records and isolating the exception. Sample entries, not investor data.",
  },
  {
    id: "workflow-and-controls",
    title: "Finance Workflow & Internal Controls",
    roles: ["management-trainee"],
    status: "Delivered",
    description: "Operational finance workflows redesigned with the controls built in.",
    context: "Operational finance work needed to be more accurate, better controlled and faster.",
    contribution: [
      "Redesigned the operational finance workflows with accuracy and internal controls built into each step.",
      "Adapted to new processes when the company moved to Tally ERP.",
    ],
    methods: ["Process redesign", "Internal controls", "Tally ERP"],
    result: "More accurate reporting, stronger internal controls and shorter turnaround times.",
    caption: "Where controls sit in a typical payment workflow. A generic example, not WeGro's actual procedure.",
  },
  {
    id: "input-business-reporting",
    title: "Input Business Reporting & Receivables",
    roles: ["senior-executive"],
    status: "Ongoing",
    description: "Management reports on the input business, and follow-up on its aged receivables.",
    context: "Management needed to see how the input business was performing, and old receivables needed chasing.",
    contribution: [
      "Build and manage reports in Akij iBOS Managerium.",
      "Follow up aged receivables to keep collections on time.",
      "Keep dealer documentation complete and audit-ready.",
      "Work through field issues with Territory Sales Officers.",
    ],
    methods: ["Akij iBOS Managerium", "Receivables management", "Dealer compliance"],
    result: "Management has regular reports on input business performance.",
    caption: "Receivables by age, showing where follow-up goes first. Sample figures, not company data.",
  },
];
