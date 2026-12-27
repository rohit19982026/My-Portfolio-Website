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
export const INTRO_READY: boolean = false;
export const INTRO_VIDEO = "/video/intro.mp4";
export const INTRO_POSTER = "/video/intro-poster.webp";
export const INTRO_CAPTIONS = "/video/intro.vtt";

/** Where the site lives. Shared links build their picture's address from this. */
export const SITE_URL = "https://my-portfolio-website-flax-pi.vercel.app";

export const profile = {
  title: "Technical Project Manager, Data\u00a0&\u00a0AI",
  text: "I run data and AI projects for US Fortune 500 clients. I also build the AI agents our teams use for billing checks and client updates.",
  // What recruiters look for first. All three are in the resume.
  facts: [
    { value: "6+ years", label: "in IT" },
    { value: "4 to 5", label: "projects at once" },
    { value: "$500K–$2M", label: "per project" },
  ],
  place: "Kolkata, India",
  hours: "I can work US Eastern, US Central, UK or Europe hours.",
};

// Facts come from the resume in public/resume, so update both together. From Rohit and
// not in the resume yet: the phData promotion, the account dashboard, how many people use
// the agents, the hours they save, and the early BT promotion.
export const phData = {
  title: "Project Manager, phData",
  what: "US data and AI consulting firm.",
  when: "Dec 2022 to now, remote",
  // The result, then how it came about.
  points: {
    growth: {
      text: "Three Fortune 500 clients gave us $750K+ more work",
      how: "after I ran their data migrations.",
    },
    promoted: {
      text: "Promoted from Junior Project Manager in January 2025",
      how: "I was already running large client projects, and the clients were happy.",
    },
    billing: {
      text: "Monthly billing review takes under 30 minutes, down from 10 hours",
      how: "I built an AI agent that runs 17 checks on timesheets, rates and project setup.",
    },
    award: {
      text: "Taught Claude and Glean to our 80\u2011person project office",
      how: "and won the AI Champion Award.",
    },
  },
};

/** The sample opens on its Account intelligence tab. Everything in it is made up. */
export const accountDashboard = {
  href: "/demos/program-overview/index.html#intel",
  image: "/work/account-dashboard.webp",
  home: {
    title: "I built the dashboard we use to plan client accounts",
    text: "It uses Claude to read our Zoom meetings, Slack, Drive, Salesforce and project tools. Our account team found new deals with it, and the account grew.",
  },
  more: {
    title: "Account dashboard",
    text: "We used to look through Zoom notes, Slack, Drive and Salesforce to see where an account stood. Now Claude reads them for us and puts the projects, revenue, open deals and client contacts on one page.",
    result:
      "I planned the account with our sales team and principal architect. We found new deals and the account grew, and getting ready for meetings takes less time.",
  },
};

// 100 people x 10 hours is 1,000 hours a month, or 12,000 a year. The resume's $200K to
// $300K then values an hour at about $17 to $25.
export const hoursBack = {
  title: "100 to 150 colleagues use the AI agents I built",
  text: "Each of them gets about 10 hours back a month. Together that's 1,000+ hours.",
  saved: "Estimated savings: $200K to $300K",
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
  title: "Change Manager, British Telecom",
  when: "Aug 2020 to Nov 2022",
  points: {
    changes: {
      text: "50+ live IT changes a year without a service disruption",
      how: "I checked the risks first and kept a way to undo each one.",
    },
    promoted: {
      text: "Promoted within 18 months",
      how: "I had moved over from a non-tech role.",
    },
  },
};

export const handover = {
  title: "Need someone to run a client project?",
  text: "I can take care of the plan, the budget, the client calls and the weekly report.",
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
    does: "Drafts the client update from Jira, Slack and reports. I check it before it goes out.",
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
