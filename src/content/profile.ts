// Every fact in src/content comes from the CV in public/. Do not add figures that are not on it.
import { employer, employerDescription, roles } from "./experience";

/** Where I work now, in one line. Shown on the first screen. */
export const currentPosition = `${roles[0].title} at ${employer}, Dhaka`;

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
    `I work in finance at WeGro, ${employerDescription}. I joined part-time while still at university and stayed on after graduating.`,
    "At the moment I am preparing the financial statements for the statutory external audit and moving the investor finance processes to a new backend. Before that I built the management reports that senior leadership received each month.",
    "Outside work I follow business strategy, FMCG and consumer markets, data analytics and the startup ecosystem.",
  ],
  facts: [
    { label: "Based in", value: "Dhaka, Bangladesh" },
    { label: "Degree", value: "BBA in Accounting & Information Systems, BUP" },
    { label: "Languages", value: "Bangla (native), English (fluent), French (basic)" },
  ],
};

export const philosophy = {
  statement:
    "A ledger records what happened. My job is to explain why it happened, show what is likely to come next, and put that in front of the person making the decision.",
  support:
    "Board packs and management reports are only useful when the reconciliations underneath them hold, so I spend a lot of my time on that layer.",
};
