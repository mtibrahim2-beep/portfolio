import type { ProjectId } from "./projects";

export type Skill = { name: string; detail: string; evidence: ProjectId[] };

export const skills: Skill[] = [
  {
    name: "Financial Reporting & MIS",
    detail:
      "I built the company-wide framework for management reports, prepared board packs, and am preparing the statements for the statutory external audit.",
    evidence: ["mis-reporting-framework", "board-and-iix-reporting"],
  },
  {
    name: "Financial Analysis & Planning",
    detail: "Variance analysis against projections and prior periods, and forward-looking projections for investor reporting.",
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
    detail: "Reports built and managed in Akij iBOS Managerium, so management can see how the farm-input business is performing.",
    evidence: ["input-business-reporting"],
  },
  {
    name: "Finance Operations & Internal Controls",
    detail:
      "Ledgers, journal entries and multi-party records, investor reconciliations, error-detection workflows, dealer compliance and audit support. I also worked through the move to Tally ERP and am migrating the crowd-investor backend.",
    evidence: ["investor-reconciliation", "workflow-and-controls", "input-business-reporting"],
  },
];
