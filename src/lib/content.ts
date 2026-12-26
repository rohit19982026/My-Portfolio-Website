export const NAME = "Rohit Kumar Singh";
export const EMAIL = "singhrohit.25119@gmail.com";
export const PHONE = "+91 89677 25119";
export const PHONE_URL = `tel:${PHONE.replaceAll(" ", "")}`;

export const RESUME_PATH = "/resume/Rohit-Kumar-Singh-Resume.pdf";
export const RESUME_FILENAME = "Rohit-Kumar-Singh-Resume.pdf";
export const GITHUB_URL = "https://github.com/rohit19982026?tab=repositories";
export const LINKEDIN_URL = "https://www.linkedin.com/in/rohit-kumar-singh-a61746156/";

/** To change the intro, replace these three files. See "Intro video" in README.md. */
/** Set to false to hide every play button and show only the photo. */
export const INTRO_READY: boolean = true;
export const INTRO_VIDEO = "/video/intro.mp4";
export const INTRO_POSTER = "/video/intro-poster.webp";
export const INTRO_CAPTIONS = "/video/intro.vtt";

/** The message that pops up a second after the home page opens. */
export const welcome = {
  from: "Rohit",
  text: "Hi, thanks for visiting! Resumes can be a long read, so I put the good parts here. It takes about 2 minutes.",
};

// One sentence, split over the title and the line under it. Each part is backed by a
// tile below: $750K+ in repeat work, 50+ changes with no disruption, 25 to 30 hours back.
export const help = {
  title: "I can help you",
  text: "keep clients, go live without outages, and save your team hours with AI.",
};

// Facts come from the resume in public/resume, so update both together. Two are
// from Rohit and not in it yet: the hours given back, and the early BT promotion.
export const phData = {
  title: "Project Manager, phData",
  when: "Dec 2022 to now, remote",
  // Each one reads as a single sentence: the result and its number, then how it was done.
  points: {
    growth: {
      text: "Won $750K+ in repeat work",
      how: "from 3 Fortune 500 clients, by delivering their data migrations and earning their trust.",
    },
    billing: {
      text: "Cut billing review from 10 hours to under 30 minutes",
      how: "every month, by building an AI agent that runs 17 checks.",
    },
    award: {
      text: "Trained an 80-person PMO team on AI",
      how: "by bringing Claude and Glean into their daily work, and won the AI Champion Award.",
    },
  },
};

// Azure is from Rohit. The resume only lists Azure DevOps.
export const technologies = {
  title: "Technologies",
  where: "Behind the projects I've managed",
  items: [
    { icon: "claude", name: "Claude" },
    { icon: "snowflake", name: "Snowflake" },
    { icon: "aws", name: "AWS" },
    { icon: "azure", name: "Azure" },
  ],
} as const;

export const hoursBack = {
  lead: "25–30",
  unit: "hours",
  rest: "back each month for each person using the agents and skills I built. That's over 3 working days.",
  saved: "Up to $300K saved, estimated",
};

export const human = {
  lead: "The part AI can't do",
  rest: "Win people over, negotiate, and look at a problem the way an outsider would.",
  learned: "I learned it from my own mistakes",
};

export const bt = {
  title: "Change Manager, British Telecom",
  when: "My first job, Aug 2020 to Nov 2022",
  points: {
    changes: {
      text: "Delivered 50+ live IT changes a year with no service disruption",
      how: "by checking risks first, keeping a rollback plan ready and testing after each release.",
    },
    promoted: {
      text: "Got promoted in under 18 months",
      how: "by moving from a non-tech role into tech, learning from my mistakes and speaking up.",
    },
  },
};

// The name is as shown on the Credly page.
export const claudeCertificate = {
  name: "Claude Certified Architect – Foundations",
  proof: "Issued by Anthropic",
  href: "https://www.credly.com/badges/a388e87c-806c-4686-ad52-6b0703386abe",
};

export const certificates: { name: string; from: string; href?: string }[] = [
  {
    name: "Professional Scrum Master I",
    from: "Scrum.org",
    href: "https://www.credly.com/badges/dbedad99-3dcb-4d10-b727-53574049235d",
  },
  { name: "ITIL Foundation", from: "Axelos" },
];

// "In production" is only claimed for the billing agent, so the rest say what they do.
export const agents: { name: string; does: string; tools: ("jira" | "slack")[] }[] = [
  {
    tools: ["jira", "slack"],
    name: "Weekly status",
    does: "Reads Jira, Slack and reports, scores each project and drafts the client update. I check it before it goes out.",
  },
  {
    tools: ["jira"],
    name: "Project setup",
    does: "Starts when a contract is signed. Creates the Jira board, risk log and templates.",
  },
  {
    tools: [],
    name: "Standup brief",
    does: "One page before the daily call: what moved, what's stuck and whether the sprint is on track.",
  },
  {
    tools: ["jira"],
    name: "Jira blocker tracker",
    does: "Shows which tickets hold up others, and for how many days. One team dropped its weekly status meeting because of it.",
  },
];

export const dashboards = [
  {
    name: "Program view",
    does: "Every project for one client",
    href: "/demos/program-overview/index.html",
    image: "/work/program-overview.webp",
  },
  {
    name: "Project view",
    does: "Budget, risks and days left",
    href: "/demos/project-hub/index.html",
    image: "/work/project-hub.webp",
  },
  {
    name: "Project goals",
    does: "What's promised and what's done",
    href: "/demos/project-objectives/index.html",
    image: "/work/project-objectives.webp",
  },
];
