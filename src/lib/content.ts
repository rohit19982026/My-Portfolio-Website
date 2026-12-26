export const NAME = "Rohit Kumar Singh";
export const EMAIL = "singhrohit.25119@gmail.com";
export const PHONE = "+91 89677 25119";

export const RESUME_PATH = "/resume/Rohit-Kumar-Singh-Resume.pdf";
export const RESUME_FILENAME = "Rohit-Kumar-Singh-Resume.pdf";
export const GITHUB_URL = "https://github.com/rohit19982026?tab=repositories";
export const LINKEDIN_URL = "https://www.linkedin.com/in/rohit-kumar-singh-a61746156/";

/** To change the intro, replace these three files. See "Intro video" in README.md. */
export const INTRO_VIDEO = "/video/intro.mp4";
export const INTRO_POSTER = "/video/intro-poster.webp";
export const INTRO_CAPTIONS = "/video/intro.vtt";

// Every fact below comes from the resume in public/resume. Update both together.
export const phData = {
  title: "Project Manager, phData",
  when: "Dec 2022 to now, remote",
  scope: {
    lead: "4 to 5 client projects at once",
    rest: "$500K to $2M each, with teams of 12 to 15 engineers",
  },
  onTime: { percent: 95, rest: "of milestones on schedule, on Snowflake and AWS programs" },
  renewed: { lead: "$750K+", rest: "of further work, signed by 3 enterprise clients who stayed on" },
};

export const bt = {
  title: "Change Manager, British Telecom",
  when: "Aug 2020 to Nov 2022, Kolkata",
  scope: { lead: "50+ changes a year", rest: "to live networks and servers, with no service disruption" },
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
