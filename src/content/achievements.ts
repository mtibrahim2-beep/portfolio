import { roles } from "./experience";

export type Metric = { value: number; suffix?: string; decimals?: number; label: string; context: string };

export const metrics: Metric[] = [
  {
    value: 25,
    suffix: "%",
    label: "less time to prepare MIS reports",
    context: "After automating, standardising and redesigning the workflow",
  },
  {
    value: 95,
    suffix: "%",
    label: "of internal reporting deadlines met",
    context: "As Senior Associate, Finance & Accounts",
  },
  {
    value: roles.length,
    label: "finance roles at WeGro Technologies",
    context: "Since October 2024, the first two part-time",
  },
  {
    value: 3.71,
    decimals: 2,
    label: "BBA CGPA",
    context: "Accounting & Information Systems, Dean's Scholarship",
  },
];
