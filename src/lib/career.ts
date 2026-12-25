/** The career facts shown in the "My journey" section. Presentation lives in
 *  components/journey; this file is only the content. */

export const intro = { lede: "From Class 10 in 2014 to phData today." };

export const school = [
  { year: 2014, title: "Class 10", note: "Completed Class 10" },
  { year: 2016, title: "Class 12", note: "Completed Class 12" },
];

export const degree = {
  year: 2020,
  title: ["Bachelor of", "Computer Application"],
  place: "Brainware University, Kolkata",
};

export const bt = {
  year: 2020,
  lines: ["Started my career", "at British Telecom"],
  role: "Change Manager, IT Infrastructure",
  span: "Aug 2020 to Nov 2022 · Kolkata",
};

export const phdata = {
  when: "Dec 2022",
  title: "Joined phData",
  note: "I still work here, remotely from Kolkata",
  role: "Project Manager, Data & AI",
};

export const award = {
  title: "phData AI Champion Award",
  desc: "For building Claude and Glean agents for project work, and helping the PMO team start using AI.",
};

/** `name` is the credential's full name; `short` is the label used in the index. */
export const certs = [
  { short: "Claude Architect", name: "Claude Certified Architect (Foundations)", issuer: "Anthropic" },
  { short: "Scrum Master", name: "PSM I, Professional Scrum Master", issuer: "Scrum.org" },
  { short: "ITIL", name: "ITIL Foundation", issuer: "Axelos" },
  { short: "Computer Vision", name: "LandingLens Computer Vision Fundamentals", issuer: "LandingAI" },
  { short: "LandingLens on Snowflake", name: "LandingLens on Snowflake", issuer: "LandingAI" },
  { short: "Project Management", name: "Deeply Practical Project Management", issuer: "Course" },
  { short: "Data Warehouse", name: "Data Warehouse Fundamentals", issuer: "Course" },
];
