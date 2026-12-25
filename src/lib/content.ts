/*
 * Every word on the home page lives here, so the copy can be read and edited
 * in one place. Each fact comes from the resume (public/resume) or was already
 * on the site. Nothing is rounded up.
 */

// In page order: proof, history, demo, method, credentials, contact.
export const navLinks = [
  { label: "Work", href: "#work" },
  { label: "Experience", href: "#experience" },
  { label: "Demo", href: "#pm-demo" },
  { label: "How I work", href: "#how" },
  { label: "Credentials", href: "#credentials" },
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

/** The moving band under the hero. Every item is a fact from the resume. */
export const skillMarqueeItems = [
  "CLAUDE CERTIFIED ARCHITECT",
  "SNOWFLAKE",
  "DATABRICKS",
  "CLAUDE",
  "GLEAN AGENTS",
  "JIRA",
  "KANTATA",
  "N8N",
  "PSM I CERTIFIED",
  "ITIL FOUNDATION",
  "$500K–$2M PROGRAMS",
  "4–5 PROGRAMS AT ONCE",
  "PHDATA AI CHAMPION AWARD",
];

export const hero = {
  name: "Rohit Kumar Singh",
  role: "Technical Program / Project Manager",
  // One sentence a hiring manager can repeat to someone else.
  pitch:
    "I run data and AI programs for US Fortune 500 clients at phData, and I build the AI agents my project management team uses for routine admin.",
  stats: [
    { value: "6+", label: "years in IT delivery" },
    { value: "4–5", label: "programs at once, $500K–$2M each" },
    { value: "12–15", label: "engineers per program" },
    { value: "15+", label: "AI agents and automations built" },
  ],
};

/** Credly badges. The ids come from the badge embeds that were on the site. */
export const credly = {
  claude: "https://www.credly.com/badges/a388e87c-806c-4686-ad52-6b0703386abe",
  psm: "https://www.credly.com/badges/dbedad99-3dcb-4d10-b727-53574049235d",
};

export const work = {
  eyebrow: "What I do",
  title: "Three things I own, and what came of them.",
  areas: [
    {
      key: "delivery",
      kicker: "Delivery",
      title: "Data migrations, kickoff to go-live",
      body: "My programs move clients' legacy systems to Snowflake and AWS, and their reporting to Tableau and Sigma. Engineering leads own the design. I own scope, timeline and budget, and run the plan, the risks and the dependencies.",
      proof: "95% of milestones delivered on schedule across my Snowflake and AWS programs.",
    },
    {
      key: "clients",
      kicker: "Clients and budget",
      title: "Clients who stay",
      body: "I'm the main contact for client VPs, directors and C-level sponsors. I run the budget, forecast and monthly invoicing, raise risks early with options, and agree a change order when a request goes past the SOW.",
      proof: "3 clients stayed on after their data migration, bringing $750K+ in follow-on business.",
    },
    {
      key: "ai",
      kicker: "AI for project work",
      title: "Agents my team actually uses",
      body: "I build agents in Claude and Glean that take over routine project admin: project setup, weekly status updates and dependency tracking. That work earned phData's AI Champion Award.",
      proof: "An estimated $200K–$300K in savings from the agents and automations.",
    },
  ],
  // The one before-and-after worth drawing. Both bars are to scale.
  audit: {
    label: "Month-end billing audit",
    detail: "17 checks on timesheets, billing rates and project setup. Every issue comes with a fix.",
    before: { text: "By hand", value: "10 hours", minutes: 600 },
    after: { text: "With my agent", value: "Under 30 min", minutes: 30 },
  },
};

export const demo = {
  eyebrow: "Live demo",
  title: "Project management, with Claude in the loop.",
  highlight: "with Claude in the loop.",
  intro:
    "This is how I use Claude in program and project management. It reads the project stats and turns them into insight for planning. Three working dashboards: the whole program, one project and its goals. Go ahead and click around.",
  how: "Behind them: Claude reads chat, email, calendar, meeting notes, finance and staffing data, applies my playbooks for health, burn and risk, and drafts the update with its sources.",
};

export const experience = {
  eyebrow: "Experience",
  title: "Six years in IT delivery.",
  roles: [
    {
      period: "Dec 2022 – Present",
      tenure: "4 years",
      title: "Project Manager",
      org: "phData",
      place: "Remote",
      current: true,
      groups: [
        {
          name: "Delivery",
          points: [
            "Own 4–5 data programs at once ($500K–$2M each) for US Fortune 500 clients, each with 12–15 engineers.",
            "After kickoff, estimate the engagement and plan the backlog with the engineering leads, then take each workstream from development to production.",
            "Keep the risk register, decision log and dependency list. When a date is at risk, go to client leadership early with options and a revised plan.",
          ],
        },
        {
          name: "Clients and budget",
          points: [
            "3 clients extended into analytics and AI/ML work after their data migration.",
            "Weekly updates, executive dashboards and QBRs for client VPs, directors and C-level sponsors.",
            "Own the budget, forecast and monthly invoicing for every program, and agree change orders for out-of-scope work.",
          ],
        },
        {
          name: "AI for project work",
          points: [
            "Built a month-end billing audit agent that runs 17 checks and cut a 10-hour manual review to under 30 minutes.",
            "Built agents for project setup, weekly status and dependency tracking, and upskilled an 80-member PMO team on Claude, Glean and GitHub Projects.",
            "Built a Jira dependency tracker with Google Apps Script and the Jira REST API. Its reports replaced one team's weekly status meeting.",
          ],
        },
      ],
    },
    {
      period: "Aug 2020 – Nov 2022",
      tenure: "2 years",
      title: "Change Manager, IT Infrastructure",
      org: "British Telecom",
      place: "Kolkata",
      current: false,
      groups: [
        {
          name: "Change management",
          points: [
            "Managed 50+ changes a year to live network, server and application systems: risk check, approval, rollback plan and a check after each release.",
            "Presented every change to the Change Advisory Board of senior IT leaders, and told affected teams what was changing and when.",
          ],
        },
      ],
    },
  ],
};

export const credentials = {
  eyebrow: "Credentials",
  title: "Certified, and recognised for the work.",
  certs: [
    { name: "Claude Certified Architect – Foundations", short: "Claude Certified Architect", issuer: "Anthropic", href: credly.claude },
    { name: "Professional Scrum Master I (PSM I)", short: "PSM I", issuer: "Scrum.org", href: credly.psm },
    { name: "ITIL Foundation", short: "ITIL Foundation", issuer: "Axelos", href: undefined },
  ],
  courses: [
    "LandingLens Computer Vision Fundamentals",
    "LandingLens on Snowflake",
    "Data Warehouse Fundamentals",
    "Deeply Practical Project Management",
  ],
  award: { name: "phData AI Champion Award", note: "For building AI agents and helping the PMO team adopt AI." },
  education: { name: "Bachelor of Computer Application", place: "Brainware University, Kolkata · 2020" },
  side: "Also built and launched an online store with Claude Code, Vercel and Supabase.",
  tools: [
    { label: "I run programs in", items: ["Jira", "Confluence", "Kantata", "Salesforce", "Azure DevOps", "Asana", "GitHub Projects"] },
    { label: "I build with", items: ["Claude", "Claude Code", "Glean", "MCP", "Google Apps Script", "n8n"] },
    { label: "My programs run on", items: ["Snowflake", "AWS", "Redshift", "Databricks", "SQL Server", "Tableau", "Sigma"] },
  ],
};
