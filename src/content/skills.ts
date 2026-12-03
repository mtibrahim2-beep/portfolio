import type { ProjectId } from "./projects";

export type Skill = { name: string; detail: string; evidence: ProjectId[] };

export const skills: Skill[] = [
  {
    name: "Financial Reporting & MIS",
    detail:
      "I built the company-wide MIS framework, prepared board packs and periodic reports for senior leadership, and am preparing the statements for the statutory external audit.",
    evidence: ["mis-reporting-framework", "board-and-iix-reporting"],
  },
  {
    name: "Financial Analysis & Planning",
    detail: "Variance analysis against projections and prior periods, forward-looking projections, and budgeting.",
    evidence: ["board-and-iix-reporting"],
  },
  {
    name: "Investment & ROI Analysis",
    detail:
      "Investor return analysis across a financial year, plus ROI structuring and tenure planning for a Shariah-compliant pilot.",
    evidence: ["board-and-iix-reporting", "shariah-financing-pilot"],
  },
  {
    name: "Business Intelligence",
    detail: "Management reports in Akij iBOS Managerium that show how the input business is performing, and financial dashboards in Excel.",
    evidence: ["input-business-reporting"],
  },
  {
    name: "Finance Operations & Internal Controls",
    detail:
      "Ledgers, journal entries and multi-party records, investor reconciliations, error-detection workflows, dealer compliance and audit support. I also worked through the move to Tally ERP and am migrating the crowd-investor backend.",
    evidence: ["investor-reconciliation", "workflow-and-controls", "input-business-reporting"],
  },
];
