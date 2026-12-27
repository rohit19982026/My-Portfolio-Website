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

/** Where the site lives. Shared links build their picture's address from this. */
export const SITE_URL = "https://my-portfolio-website-flax-pi.vercel.app";

export const profile = {
  title: "Technical Project Manager, Data\u00a0&\u00a0AI",
  text: "6+ years in IT. Data and AI projects for US Fortune\u00a0500 clients.",
  place: "Based in Kolkata, India",
  hours: "Available to work in these time zones",
  zones: [
    { name: "Eastern", sub: "US", timeZone: "America/New_York" },
    { name: "Central", sub: "US", timeZone: "America/Chicago" },
    { name: "UK", sub: "London", timeZone: "Europe/London" },
    { name: "Europe", sub: "Berlin", timeZone: "Europe/Berlin" },
    { name: "India", sub: "Kolkata", timeZone: "Asia/Kolkata" },
  ],
};

// Facts come from the resume in public/resume, so update both together. From Rohit and
// not in the resume yet: the phData promotion, the account dashboard, how many people use
// the agents, the hours they save, and the early BT promotion.
export const phData = {
  title: "Project Manager",
  what: "phData, US data and AI consulting",
  when: "Dec 2022 to now",
  // The result in as few words as possible, then how it came about.
  points: {
    growth: {
      value: "$750K+ in repeat work",
      text: "From three Fortune 500 clients, after their data migrations.",
    },
    promoted: {
      value: "Promoted to Project Manager",
      text: "January 2025, after running large client projects.",
    },
    billing: {
      value: "Billing review in under 30 minutes",
      text: "Down from 10 hours a month. An AI agent runs the 17 checks.",
    },
    award: {
      value: "AI Champion Award",
      text: "Claude and Glean training for an 80\u2011person project office.",
    },
  },
};

/** What the account dashboard reads from. */
export const dashboardSources = ["zoom", "slack", "drive", "salesforce", "jira"] as const;
export const dashboardSourceNames = "Zoom, Slack, Google Drive, Salesforce and Jira";

/** The sample opens on its Account intelligence tab. Everything in it is made up. */
export const accountDashboard = {
  href: "/demos/program-overview/index.html#intel",
  image: "/work/account-dashboard.webp",
  home: {
    title: "New deals, found with one dashboard",
    text: "Five apps on one page before every client meeting. The account grew.",
  },
  more: {
    title: "Account dashboard",
    text: "One page for a whole client account: every project, the revenue, the open deals and the people to know.",
    sources: "Claude fills it in from",
    result: "Run with the sales team and principal architect. New deals, bigger account.",
  },
};

// 100 people x 10 hours is 1,000 hours a month, or 12,000 a year. The resume's $200K to
// $300K then values an hour at about $17 to $25.
export const hoursBack = {
  title: "AI agents used by 100 to 150 colleagues",
  text: "Client updates, project setup and blocker tracking.",
  figures: [
    { label: "Each person saves", value: "~10 hours a month" },
    { label: "Everyone together", value: "1,000+ hours a month" },
    { label: "Estimated savings", value: "$200K–$300K a year" },
  ],
};

export const technologies = {
  title: "Technologies",
  // Azure is from Rohit. The resume only lists Azure DevOps.
  items: [
    { icon: "claude", name: "Claude" },
    { icon: "snowflake", name: "Snowflake" },
    { icon: "aws", name: "AWS" },
    { icon: "azure", name: "Azure" },
    { icon: "jira", name: "Jira" },
  ],
} as const;

export const bt = {
  title: "Change Manager",
  what: "British Telecom",
  when: "Aug 2020 to Nov 2022",
  points: {
    changes: {
      value: "50+ changes a year, no disruption",
      text: "On live networks and servers, each with a rollback plan.",
    },
    promoted: {
      value: "Promoted within 18 months",
      text: "From a non-tech role into tech.",
    },
  },
};

export const handover = {
  title: "Contact",
};

// The name is as shown on the Credly page.
export const claudeCertificate = {
  name: "Claude Certified Architect – Foundations",
  proof: "Issued by Anthropic",
  href: "https://www.credly.com/badges/a388e87c-806c-4686-ad52-6b0703386abe",
};

export const certificates: { name: string; from: string; href?: string }[] = [
  {
    name: "Professional Scrum Master\u00a0I",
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
    does: "Drafts the client update from Jira, Slack and reports. Checked before it goes out.",
  },
  {
    tools: ["jira"],
    name: "Project setup",
    does: "Creates the Jira board, risk log and templates once a contract is signed.",
  },
  {
    tools: [],
    name: "Standup brief",
    does: "One page before the daily call: what moved, what's stuck and whether the sprint is on track.",
  },
  {
    tools: ["jira"],
    name: "Jira blocker tracker",
    does: "Shows which tickets hold up others, and for how many days.",
  },
];

export const dashboards = [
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
