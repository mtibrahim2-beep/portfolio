// Every fact in src/content comes from the CV in public/. Do not add figures that are not on it.
import { employer } from "./experience";

export const profile = {
  name: "Mohammad Tauhid Ibrahim",
  shortName: "Tauhid Ibrahim",
  title: "Finance & Business Analytics Professional",
  positioning: "Finance × Technology × Business Intelligence",
  description:
    "I turn financial data into meaningful business insights. My work spans financial reporting, investment analysis, fintech operations and process improvement — connecting accounting accuracy with better business decision-making.",
  tagline: "Making sense of numbers. Creating value beyond them.",
};

export const about = {
  paragraphs: [
    "I studied Accounting & Information Systems at Bangladesh University of Professionals and finished with a CGPA of 3.71 and a Dean's Scholarship. I joined WeGro part-time while still studying, and have since moved through four finance roles there: associate, senior associate, management trainee and senior executive.",
    "Most of my work sits where accounting meets the systems that carry it: the MIS framework leadership reads each period, the reconciliations behind investor funding, and the reports I build in Akij iBOS Managerium for the input business. Outside work I follow business strategy, FMCG and consumer markets, data analytics and the startup ecosystem.",
  ],
  facts: [
    { label: "Based in", value: "Dhaka, Bangladesh" },
    { label: "Currently", value: `Senior Executive, Finance at ${employer}` },
    { label: "Degree", value: "BBA in Accounting & Information Systems, BUP" },
    { label: "Languages", value: "Bangla (native), English (fluent), French (basic)" },
  ],
};

export const philosophy = {
  statement:
    "A ledger records what happened. My job is to explain why it happened, show what is likely to come next, and put that in front of the person making the decision.",
  support:
    "Board packs and MIS reports are only useful when the reconciliations underneath them hold, so I spend a lot of my time on that layer.",
};
