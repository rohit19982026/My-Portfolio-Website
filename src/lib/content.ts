/*
 * Every word on the home page lives here, so the copy can be read and edited
 * in one place. Each fact comes from the resume (public/resume) or was already
 * on the site. Nothing is rounded up.
 */

// In page order.
export const navLinks = [
  { label: "What I do", href: "#work" },
  { label: "Live demo", href: "#pm-demo" },
  { label: "How I work", href: "#how" },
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
// does for them instead of repeating either one. The video sits right below it
// and carries the problem and the proof; keep the two from saying the same line.
export const hero = {
  name: "Rohit Kumar Singh",
  role: "Technical Program / Project Manager",
  headline: ["I run data and AI programs.", "My AI agents do the admin."],
  pitch:
    "You've seen the resume. Here's what it can't show you: how I'd run your program, and a dashboard you can try.",
};

/** Credly badges. The ids come from the badge embeds that were on the site. */
export const credly = {
  claude: "https://www.credly.com/badges/a388e87c-806c-4686-ad52-6b0703386abe",
  psm: "https://www.credly.com/badges/dbedad99-3dcb-4d10-b727-53574049235d",
};

// One card per kind of visitor. Each proof number appears here and nowhere else
// in the page text, so nothing is read twice.
export const work = {
  eyebrow: "What I do",
  title: "Which one sounds like you?",
  highlight: "sounds like you?",
  cards: [
    {
      key: "delivery",
      who: "Hiring a program manager",
      title: "I run it from kickoff to go-live",
      body: "I own the plan, the budget, the risks and the client, for 4–5 data programs at a time.",
      proof: "95% of milestones on schedule across my Snowflake and AWS programs.",
      cta: { label: "See how I run one", href: "#how" },
    },
    {
      key: "ai",
      who: "Leading a PMO",
      title: "I take the admin off your team",
      body: "I build AI agents for project setup, weekly status and billing checks, then teach the team to use them. So far, an 80-member PMO.",
      proof: "15+ agents and automations, saving an estimated $200K–$300K.",
      cta: { label: "Try the live demo", href: "#pm-demo" },
    },
    {
      key: "clients",
      who: "Founder or small team",
      title: "You bring the goal, I bring the plan",
      body: "A backlog, clear owners, a risk list and one plain update a week. I work from India with US clients.",
      proof: "3 clients stayed on after their data migration, bringing $750K+ in new work.",
      cta: { label: "Tell me what you need", href: "mailto:singhrohit.25119@gmail.com?subject=I%20need%20help%20with%20a%20project" },
    },
  ],
};

export const demo = {
  eyebrow: "Live demo",
  title: "Project management, with Claude in the loop.",
  highlight: "with Claude in the loop.",
  intro: "Dashboards like the ones I use at work. Claude reads the project data and flags what needs attention.",
  // The one before-and-after worth drawing. Both bars are to scale.
  audit: {
    label: "Month-end billing audit",
    detail: "One of my agents. It runs 17 checks and suggests a fix for every issue.",
    before: { text: "By hand", value: "10 hours", minutes: 600 },
    after: { text: "With my agent", value: "Under 30 min", minutes: 30 },
  },
};

export const how = {
  eyebrow: "How I work",
  title: "You won't have to chase me for status.",
  highlight: "chase me for status.",
  promises: [
    "If a date is at risk, you hear it early, with options.",
    "Extra requests get sized and agreed before work starts.",
    "Budget and invoices are checked every month.",
  ],
  // `agent` marks the rows his agents run.
  rhythm: [
    { key: "week", every: "Weekly", what: "Status, project health and risks", agent: true },
    { key: "sprint", every: "Each sprint", what: "Planning, demo and lessons learned", agent: false },
    { key: "month", every: "Monthly", what: "Timesheets, rates and billing", agent: true },
    { key: "quarter", every: "Quarterly", what: "Business review with the client", agent: false },
  ],
};

export const background = {
  eyebrow: "Background",
  title: "The short version.",
  highlight: "short version.",
  roles: [
    {
      period: "Dec 2022 – now",
      title: "Project Manager, phData",
      line: "Data programs of $500K–$2M each for US Fortune 500 clients, with 12–15 engineers on each. Remote.",
    },
    {
      period: "Aug 2020 – Nov 2022",
      title: "Change Manager, British Telecom",
      line: "50+ changes a year to live networks, servers and applications. Kolkata.",
    },
  ],
  certs: [
    { name: "Claude Certified Architect – Foundations", issuer: "Anthropic", href: credly.claude },
    { name: "Professional Scrum Master I (PSM I)", issuer: "Scrum.org", href: credly.psm },
    { name: "ITIL Foundation", issuer: "Axelos", href: undefined },
  ],
  award: { name: "AI Champion Award", issuer: "phData" },
  education: "Bachelor of Computer Application, Brainware University",
  platforms: "Snowflake, AWS, Tableau and Sigma",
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
