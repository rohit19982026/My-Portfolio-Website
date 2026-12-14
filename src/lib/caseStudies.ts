// Case studies from real phData work. Client names, industries, systems,
// figures and phData's internal tools stay out. An ending is only shown where
// it has been confirmed. Cases 03 and 04 describe how Rohit handles situations
// that come up across his programs, so they are written as "how I handle it",
// not as one dated project.

export type OwnerKind = "me" | "eng" | "client" | "lead";
export type CaseDiagramKind = "lanes" | "trade" | "fork" | "board";

export interface CaseStudy {
  id: string;
  number: string;
  tab: string;
  title: string;
  accent: string;
  tint: string;
  chips: string[];
  /** What the project was, in plain words. */
  opening: string;
  /** What made it hard or what was at stake. */
  challenge?: string;
  owners: { who: string; kind: OwnerKind; items: string[] }[];
  stepsLabel?: string;
  steps: string[];
  ending?: string;
  endingLabel?: string;
  keep?: string;
  diagram: CaseDiagramKind;
}

export const caseStudies: CaseStudy[] = [
  {
    id: "platform-build",
    number: "01",
    tab: "Platform setup",
    title: "Finding exposed sensitive data during a platform setup",
    accent: "#6d3fe0",
    tint: "#f3efff",
    chips: ["Enterprise client", "Cloud data platform"],
    opening:
      "A client had two linked projects with us. One set up the foundations of their cloud data platform, the system that will hold their company data. The other brought in data from several of their business systems.",
    challenge:
      "I led both for the same leadership group. We didn't yet know what was already in the account, or who could see it.",
    owners: [
      { who: "Me", kind: "me", items: ["Plan and budget for both projects", "Risks and decisions", "Updates to their leadership"] },
      { who: "Our engineers and architects", kind: "eng", items: ["How it was designed and built"] },
      { who: "The client", kind: "client", items: ["Access in their own systems", "Knowing their business systems"] },
    ],
    steps: [
      "Before any design work, we mapped how the account was set up and who had access to what. That showed sensitive personal data with no masking. Anyone with access could read it.",
      "I took it to their leadership at the next status meeting. We logged it as a decision and wrote it into the design document. How to protect the data was agreed before we built anything on top of it.",
      "Some steps only the client could do in their own systems, like creating user accounts and system logins for our tools. I tracked those with an owner and a date, the same as our own tasks.",
      "When an engineer moved off mid-project, the handover was finished before they left, and the replacement was already onboarding. I told the client in the same update, with what it meant for the timeline.",
    ],
    diagram: "lanes",
  },
  {
    id: "migration",
    number: "02",
    tab: "Migration",
    title: "Getting a busy engineering team to keep Jira current",
    accent: "#d97a00",
    tint: "#fff4e2",
    chips: ["Engineering team", "Platform migration"],
    opening:
      "A client was moving its data from one cloud data platform to another. Every week I reported progress to them, and those reports came from Jira, the team's task tracker.",
    challenge:
      "The tickets weren't kept up to date, so my reports couldn't show what was really done or stuck. When I raised it, the engineering lead pushed back. The team was stretched on the migration, and Jira felt like extra admin.",
    owners: [
      { who: "Me", kind: "me", items: ["Delivery", "Weekly reporting", "The client relationship"] },
      { who: "Engineering lead", kind: "eng", items: ["Their team and how they worked"] },
      { who: "The client", kind: "client", items: ["Access, data and approvals our work depended on"] },
    ],
    steps: [
      "Instead of pushing harder, I asked the lead what was taking the team's time that wasn't engineering. The answer was status meetings.",
      "So I offered a trade. If the team kept their tickets current, I'd produce the status reports from Jira and drop the meetings.",
      "I built the tool myself with Google Apps Script and the Jira API. On a schedule, it pulls the open tickets, shows which ones block others and counts the days each has been stuck.",
    ],
    ending:
      "Its reports replaced the weekly status meetings, and the engineers got that time back. Later, once they could see how long their work sat waiting on others, they asked me to track more.",
    keep: "Give before you ask.",
    diagram: "trade",
  },
  {
    id: "scope",
    number: "03",
    tab: "Scope changes",
    title: "Handling scope changes mid-project",
    accent: "#1f9d4a",
    tint: "#eaf8ec",
    chips: ["Migrations", "Contracts"],
    opening:
      "Every program I run has a statement of work (SOW), the signed contract that lists what we'll deliver, by when and for how much. On migrations, the work sometimes turns out bigger than estimated when the deal was sold, and clients ask for more along the way.",
    challenge:
      "If we quietly absorb the extra work, the budget runs out before the job is done. If we just say no, the client stops trusting us. And some requests can't be built the way they're asked.",
    owners: [
      { who: "Me", kind: "me", items: ["The SOW", "The budget", "The client relationship"] },
      { who: "Our architects", kind: "eng", items: ["Estimates, which I review with them before the SOW is signed"] },
      { who: "Our leadership", kind: "lead", items: ["Deciding who covers a gap in the original estimate"] },
    ],
    stepsLabel: "How I handle it",
    steps: [
      "I check every new request against the SOW first. If it's in scope, we do it, with no back and forth.",
      "If it's out of scope, I raise a change order: a short add-on to the contract with the extra cost and time written down. The client decides with the numbers in front of them, and I log the decision.",
      "If engineering says a request isn't feasible as asked, we work out together what is possible. I take it to the client as options, not as a no.",
      "When the gap comes from the original estimate, I take it to our engineering directors early, with the numbers. We agree who covers it before it becomes a problem, and I feed it back to sales so the next estimate is better.",
    ],
    ending:
      "Going through these problems openly with client sponsors in our quarterly reviews has led to follow-on work and larger accounts.",
    endingLabel: "What it's led to",
    diagram: "fork",
  },
  {
    id: "escalation",
    number: "04",
    tab: "Escalations",
    title: "Keeping other programs moving during an escalation",
    accent: "#2563eb",
    tint: "#e9f0ff",
    chips: ["Several programs at once", "Across time zones"],
    opening:
      "I run several client programs at a time. Each one has its own engineering team, and I'm the one person shared across all of them.",
    challenge:
      "When a client escalates, they're unhappy enough to take a problem to senior people and want it fixed now. It can take all of my time. The other programs still need their PM.",
    owners: [
      { who: "Me", kind: "me", items: ["Every client relationship", "Keeping all the programs on track"] },
      { who: "Our engineers", kind: "eng", items: ["The fix for the escalated issue"] },
      { who: "Other clients", kind: "client", items: ["Knowing where my time is going"] },
    ],
    stepsLabel: "How I handle it",
    steps: [
      "I work out which programs need me this week and which can run on their own routine. I tell those clients plainly where my time is going.",
      "On the escalated program, I go to our engineers first to learn what we can actually do. Then I go back to the client with options and dates.",
      "If we can't agree on a way forward, I bring in our engineering directors and leadership for a second view.",
      "A weekly health check I built scores every program and posts the summary to Slack. If a quieter program starts to slip, I see it early.",
    ],
    diagram: "board",
  },
];
