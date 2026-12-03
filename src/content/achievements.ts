import { roles } from "./experience";

export type Metric = { value: string; label: string; context: string };

export const metrics: Metric[] = [
  {
    value: "25%",
    label: "less time to prepare financial reports",
    context: "After automating, standardising and redesigning the workflow",
  },
  {
    value: "95%",
    label: "of internal reporting deadlines met",
    context: "As Senior Associate, Finance & Accounts",
  },
  {
    value: String(roles.length),
    label: "finance roles at WeGro Technologies",
    context: "Since October 2024, the first two part-time",
  },
  {
    value: "3.71",
    label: "BBA CGPA",
    context: "Accounting & Information Systems, Bangladesh University of Professionals",
  },
];
