export type LeadershipRole = {
  title: string;
  period: string;
  detail: string;
  figure?: { value: string; label: string };
};

export const leadership: LeadershipRole[] = [
  {
    title: "General Secretary, BUP Accounting Forum",
    period: "Apr 2024 – Nov 2025",
    detail:
      "Ran the forum's activities, including seminars and networking events with ACCA Bangladesh and BRAC EPL, and handled planning, budgets and logistics for large academic events.",
  },
  {
    title: "Organizer, TEDxBUP 2024",
    period: "",
    detail: "Co-organised the event end to end: speakers, venue, sponsors, volunteers and the day itself.",
  },
  {
    title: "Joint Secretary, Josephite Math Club",
    figure: { value: "5,000+", label: "participants across 10 segments at Josephite Math Mania 2019" },
    period: "Oct 2019 – Dec 2020",
    detail:
      "Co-organised Josephite Math Mania 2019, a national competition with more than 5,000 participants across 10 segments, including registration and the registration fund.",
  },
];
