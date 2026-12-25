/*
 * Every word on the home page lives here, so the copy can be read and edited
 * in one place. Each fact comes from the resume (public/resume) or was already
 * on the site. Nothing is rounded up.
 */

// In page order.
export const navLinks = [
  { label: "Past problems", href: "#work" },
  { label: "Dashboards", href: "#pm-demo" },
  { label: "How I work", href: "#how" },
  { label: "Who I help", href: "#help" },
  { label: "Background", href: "#background" },
  { label: "Contact", href: "#contact" },
];

export const links = {
  resume: "/resume/Rohit-Kumar-Singh-Resume.pdf",
  resumeFile: "Rohit-Kumar-Singh-Resume.pdf",
  email: "mailto:singhrohit.25119@gmail.com",
  emailText: "singhrohit.25119@gmail.com",
  phone: "tel:+918967725119",
  phoneText: "+91 89677 25119",
  linkedin: "https://www.linkedin.com/in/rohit-kumar-singh-a61746156/",
  github: "https://github.com/rohit19982026?tab=repositories",
  location: "Kolkata, India",
};

// Most visitors arrive from LinkedIn or the resume, so the hero says what he
// does in words a founder would also follow. The video sits right below it; keep
// the two from saying the same line. On this page lime always means "an AI agent
// does this part", starting with the second sentence here.
export const hero = {
  name: "Rohit Kumar Singh",
  role: "Technical Program / Project Manager",
  headline: ["I run data projects for Fortune 500 clients.", "The AI agents I built do the paperwork."],
  pitch:
    "They set up new projects, draft the weekly update and check the monthly billing. I read every update before it goes to the client.",
};

/** Credly badges. The ids come from the badge embeds that were on the site. */
export const credly = {
  claude: "https://www.credly.com/badges/a388e87c-806c-4686-ad52-6b0703386abe",
  psm: "https://www.credly.com/badges/dbedad99-3dcb-4d10-b727-53574049235d",
};

// Real problems, told as problem, action, ending. The first two are short
// versions of cases in lib/caseStudies.ts, the third is the tracker in
// lib/agents.ts. Clients stay unnamed.
export const work = {
  title: "Three problems from my projects, and how they ended",
  columns: { problem: "What went wrong", action: "What I did", ending: "How it ended" },
  rows: [
    {
      key: "data",
      problem: "The client's data arrived late, and fixing it wasn't in our contract.",
      action:
        "I marked the project at risk and listed every gap in plain words. Then I offered more time on one condition: they fix the data by a date we both agreed.",
      ending: "They agreed, and gave our team their top score. Their product owner said hearing about blockers early mattered most.",
    },
    {
      key: "access",
      problem: "My team couldn't log in to the client's system, so the first milestone stopped.",
      action: "I put it in that week's status report, with what it was holding up and whose job it was to fix.",
      ending: "We had access within a week and finished the milestone.",
    },
    {
      key: "tracker",
      problem: "Jira tickets were blocking each other, and it was hard to see which ones or for how long.",
      action: "I wrote a script that reads Jira on a schedule and counts the days each ticket has been stuck.",
      ending: "One engineering team read the report and dropped its weekly status meeting.",
    },
  ],
};

export const demo = {
  title: "Try the dashboards I run projects with",
  intro:
    "These are working copies with made-up names and numbers. In the real ones, Claude reads the project data and points out what needs attention.",
  tabs: {
    program: "All of one client's projects",
    project: "Days left, risks and budget",
    goals: "What we promised, how much is done",
  },
  start: "Start the dashboard",
  open: "Open the dashboard",
  fullScreen: "Open full screen",
  // The one before-and-after worth drawing. Both bars are to scale.
  audit: {
    label: "Checking a month of billing",
    detail: "One of my agents runs 17 checks, then lists each mismatch and how to fix it.",
    link: { label: "See how it works, step by step", href: "/tools/billing" },
    before: { text: "By hand", value: "10 hours", minutes: 600 },
    after: { text: "With the agent", value: "Under 30 minutes", minutes: 30 },
  },
};

export const how = {
  title: "When you'd hear from me",
  // `agent` marks the rows where one of his agents does the first pass.
  rhythm: [
    {
      key: "week",
      when: "Every Monday",
      what: "You get a status update. An agent drafts it from Jira, Slack and our reports, and I correct it before you see it.",
      agent: true,
    },
    { key: "sprint", when: "Every sprint", what: "You see the finished work in a demo, and we plan the next sprint.", agent: false },
    {
      key: "month",
      when: "First working day of the month",
      what: "An agent checks timecards and billing against the budget. I go through whatever it finds with the team.",
      agent: true,
    },
    { key: "change", when: "When you ask for extra work", what: "I tell you the time and cost first. Nobody starts until you agree.", agent: false },
  ],
  legend: "An agent does this part first",
  // A month that starts on a Tuesday, Monday to Friday only.
  calendar: { days: ["Mon", "Tue", "Wed", "Thu", "Fri"], startsOn: 1, length: 31, status: "Update", billing: "Billing" },
};

// One entry per kind of visitor. Each number appears once in the page text.
export const help = {
  title: "Who I can help",
  rows: [
    {
      key: "hiring",
      who: "You're hiring a program manager",
      body: "I run 4–5 data programs at a time, from the first plan to go-live. On my Snowflake and AWS programs, 95% of milestones were delivered on schedule.",
      cta: { label: "See where I've worked", href: "#background" },
    },
    {
      key: "pmo",
      who: "You lead a project management office",
      body: "I trained an 80-person PMO to use Claude and Glean. I've also built 15+ agents and automations, which save an estimated $200K–$300K.",
      cta: { label: "See what they do each month", href: "#how" },
    },
    {
      key: "founder",
      who: "You have a project and nobody to run it",
      body: "I'd start with one page that says what to build first and who does each part. I've also built and launched an online store myself, using Claude Code.",
      cta: { label: "Email me about it", href: "mailto:singhrohit.25119@gmail.com?subject=I%20need%20help%20with%20a%20project" },
    },
  ],
};

export const background = {
  title: "Where I've worked",
  roles: [
    {
      period: "Dec 2022 – now",
      title: "Project Manager, phData",
      line: "I run data projects worth $500K–$2M each for US Fortune 500 clients, with 12–15 engineers on a project. Three clients stayed after their data migration and brought $750K+ in new work. I work remotely from Kolkata.",
    },
    {
      period: "Aug 2020 – Nov 2022",
      title: "Change Manager, British Telecom",
      line: "I managed 50+ changes a year to live networks, servers and applications. Each one had a risk check and a plan to undo it, and none of them disrupted service.",
    },
  ],
  certs: [
    { name: "Claude Certified Architect – Foundations", issuer: "Anthropic", href: credly.claude },
    { name: "Professional Scrum Master I (PSM I)", issuer: "Scrum.org", href: credly.psm },
    { name: "ITIL Foundation", issuer: "Axelos", href: undefined },
  ],
  award: { name: "AI Champion Award", issuer: "phData" },
  education: "Bachelor of Computer Application, Brainware University",
  toolsLabel: "Tools I use",
  platforms: "My projects have run on Snowflake, AWS, Tableau and Sigma.",
  tools: [
    { name: "Claude", src: "/tools/claude.png" },
    { name: "Jira", src: "/tools/jira.png" },
    { name: "GitHub", src: "/tools/github.png" },
    { name: "Azure DevOps", src: "/tools/azure-devops.png" },
    { name: "Salesforce", src: "/tools/salesforce.png" },
    { name: "Certinia", src: "/tools/certinia.png" },
    { name: "Glean", src: "/tools/glean.png" },
    { name: "Cursor", src: "/tools/cursor.png" },
  ],
};

export const contact = {
  heading: ["Write", "to me"],
  body: "Two lines are enough: what you're working on, and what's stuck. Email is the fastest way to reach me.",
};
