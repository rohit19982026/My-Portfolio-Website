/* Sample-data generator for the Program Overview demo.
   Everything on the page is randomly generated here, in the browser, from a seeded PRNG.
   The first view always uses the same seed, so it looks the same every time. Refresh uses a new seed.
   Dates are offsets from "today" (TODAY comes from core.js), so nothing ever looks stale.
   Output shapes match what the other scripts expect: D (programs and contacts), I (account intelligence),
   G (where to go), ORG (company structure), PL (account planning). */
const Gen = (() => {
  const CLIENT = 'Harborline Group';
  const SEED0 = 20260614;
  const state = {seed: SEED0, bundle: null};

  /* ---------- seeded random numbers (mulberry32) ---------- */
  function rng(seed) {
    let a = seed >>> 0;
    const next = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
    const pick = arr => arr[Math.floor(next() * arr.length)];
    const chance = p => next() < p;
    const shuffle = arr => { const o = [...arr]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
    return {next, int, pick, chance, shuffle};
  }

  /* ---------- small helpers ---------- */
  const pad = n => String(n).padStart(2, '0');
  const isoOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const at = n => new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + n);
  const iso = n => isoOf(at(n));
  const mon = (n, long) => at(n).toLocaleDateString('en-GB', {month: long ? 'long' : 'short'});
  const dm = n => at(n).toLocaleDateString('en-GB', {day: 'numeric', month: 'short'});
  const monthStart = k => new Date(TODAY.getFullYear(), TODAY.getMonth() + k, 1);
  const monthEnd = k => new Date(TODAY.getFullYear(), TODAY.getMonth() + k + 1, 0);
  const round = (n, to) => Math.round(n / to) * to;
  const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'];
  const word = n => WORDS[n] || String(n);
  const ex = slug => `https://example.com/sample/${slug}`;

  const FIRST = ['Alex', 'Jordan', 'Taylor', 'Morgan', 'Riley', 'Casey', 'Avery', 'Quinn', 'Rowan', 'Sage', 'Devon', 'Harper', 'Emerson', 'Finley', 'Hayden', 'Jamie', 'Kendall', 'Logan', 'Marlowe', 'Noel', 'Parker', 'Reese', 'Sasha', 'Tatum', 'Blair', 'Cameron', 'Dana', 'Elliot', 'Frankie', 'Indigo', 'Jules', 'Lane', 'Mika', 'Nico', 'Oakley', 'Peyton', 'Remy', 'Skyler', 'Arden', 'Briar'];
  const LAST = ['Morgan', 'Ellis', 'Hartwell', 'Okafor', 'Lindqvist', 'Navarro', 'Whitfield', 'Castellano', 'Brennan', 'Aldridge', 'Fairchild', 'Tanaka', 'Volkov', 'Moreau', 'Abernathy', 'Sandoval', 'Kowalski', 'Delacroix', 'Hargrove', 'Ishikawa', 'Prescott', 'Rasmussen', 'Thackeray', 'Underhill', 'Vasquez', 'Winslow', 'Yamamoto', 'Zielinski', 'Calloway', 'Draper', 'Everett', 'Foxworth', 'Montoya', 'Nakashima', 'Oyelaran', 'Pemberton', 'Quillen', 'Rosales', 'Sutherland', 'Tremblay'];
  const CITIES = ['Austin', 'Denver', 'Boston', 'Seattle', 'Atlanta', 'Dallas', 'Phoenix', 'Portland', 'Raleigh', 'Columbus', 'Minneapolis', 'Nashville'];

  function make(seed, opts = {}) {
    const r = rng(seed);
    const fresh = !!opts.refreshed;

    /* unique fictional names */
    const fs = r.shuffle(FIRST), ls = r.shuffle(LAST); let ni = 0;
    const name = () => { const n = `${fs[ni % fs.length]} ${ls[(ni * 7 + Math.floor(ni / fs.length)) % ls.length]}`; ni++; return n; };
    const given = () => fs[(ni++) % fs.length];

    /* ===== the delivery team (our side) ===== */
    const team = Array.from({length: 14}, name);
    const ROLES = ['Principal Solutions Architect (US)', 'Senior Solutions Architect (India)', 'Senior Data Engineer (India)', 'Business Architect (US)', 'Data Engineer (India)', 'Solutions Architect (India)', 'Engagement Manager (US)'];
    const PM_ROLE = 'Program Manager (India)';
    const lead = team[0];

    /* ===== company structure (org chart) ===== */
    const nodes = [
      ['ceo', 'Chairman and CEO', null, 'una', 0], ['cmo', 'CMO', 'ceo', 'una', 1], ['cco', 'Chief Compliance Officer', 'ceo', 'una', 1], ['chro', 'CHRO', 'ceo', 'una', 0],
      ['pres', 'President', 'ceo', 'una', 1], ['cso', 'Global Chief Services Officer', 'ceo', 'una', 1], ['cfo', 'CFO', 'ceo', 'una', 0],
      ['fin', 'VP, Corporate Finance, Enterprise Data Management', 'cfo', 'neu', 1], ['vped', 'VP, Enterprise Data, Corporate Finance', 'fin', 'adv', 1, 'dash'], ['avp', 'AVP, Brokerage Analytics', 'fin', 'una', 1],
      ['po1', 'Product Owner, Finance and Workforce Data', 'vped', 'adv', 1, 'dash'], ['po2', 'Sr. Data Product Owner', 'vped', 'adv', 1], ['po3', 'Product Owner, Platform Services', 'vped', 'adv', 1],
      ['po4', 'Data Product Owner, Operations', 'vped', 'neu', 1], ['po5', 'MDM Data Product Owner', 'vped', 'neu', 1],
      ['cio', 'CIO', 'cfo', 'neu', 1, 'dash'], ['ciso', 'Global CISO', 'cio', 'una', 1], ['vpapp', 'VP, Technology Applications', 'cio', 'una', 1], ['svpdig', 'SVP, Digital Development', 'cio', 'una', 1],
      ['prodc', 'Product Owner, Corporate Functions', 'cio', 'una', 1], ['aidir', 'Director of AI Technology', 'prodc', 'try', 1],
      ['svpd', 'SVP, Data, AI and Architecture', 'cio', 'neu', 1, 'dash'],
      ['prog', 'VP, Enterprise Data', 'svpd', 'una', 1, 'dash'], ['enh', 'Head of Enterprise Data', 'svpd', 'una', 1, 'dash'], ['sdir', 'Sr. Director, Data Engineering', 'svpd', 'una', 1, 'dash'],
      ['dem', 'Data Engineering Manager', 'svpd', 'una', 1], ['arch', 'Enterprise Architect', 'svpd', 'una', 1], ['integ', 'Sr. Application Integration Specialist', 'svpd', 'una', 1],
      ['vpda', 'VP, Data and Analytics', 'svpd', 'una', 1], ['vpai', 'VP, AI, Sales and Marketing IT', 'svpd', 'una', 1],
      ['coo', 'EVP, COO', 'ceo', 'una', 0], ['dpres', 'President, Benefits and HR Consulting Division', 'coo', 'una', 1], ['dcfo', 'CFO, Benefits and HR Division', 'dpres', 'una', 1],
      ['cdo', 'Chief Data Officer, Global Brokerage Services', 'dcfo', 'adv', 1, 'dash'], ['bi', 'BI Analytics Leader', 'cdo', 'neu', 1], ['gov', 'Director, Data Governance and MDM', 'cdo', 'una', 1], ['strat', 'Global Analytics Strategy Leader', 'cdo', 'una', 1],
      ['ceoam', 'CEO, Americas', 'coo', 'una', 0], ['ceosp', 'CEO, Americas Specialty', 'ceoam', 'una', 1], ['ceopl', 'CEO, Placement Services', 'ceosp', 'una', 1],
      ['cdo2', 'Chief Data Officer, Placement Services', 'ceopl', 'adv', 1, 'dash'], ['bimgr', 'Sr. BI Manager', 'cdo2', 'adv', 1]
    ];
    const orgName = {}; nodes.forEach(n => { orgName[n[0]] = name(); });
    const orgRows = nodes.map(([id, t, p, rt, hasLoc, dash]) => {
      const o = {id, n: orgName[id], t, p, r: rt};
      if (hasLoc) o.loc = r.pick(CITIES);
      if (dash) o.dash = orgName[id];
      return o;
    });
    const O = Object.fromEntries(orgRows.map(o => [o.id, o]));
    /* a few ratings move with the seed */
    ['po4', 'po5', 'bi'].forEach(id => { if (r.chance(0.35)) O[id].r = r.pick(['adv', 'neu']); });
    O.prog.r = 'una'; O.prog.r2 = 'adv'; O.prog.why = `No color on the original deck. Shown as Advocate since ${dm(-4)}.`;
    O.prog.note = 'A later kickoff deck gives a different title for this role.';
    O.enh.note = 'No color on the deck, but this is the completion contact for the reporting project. Rating likely out of date.';
    O.sdir.note = 'No color on the deck, but reviews the workforce data designs. Rating likely out of date.';
    O.cdo.note = 'Listed in a different city on two slides.';
    const ORG = {
      asOf: iso(-104),
      source: `Source: sample org chart deck (8 slides). Ratings as set on ${dm(-104)}, except ${O.prog.n} (${dm(-4)}). Names and titles are as written in the deck.`,
      gaps: [
        {b: 'The HR side is missing.', t: `The CHRO, ${O.chro.n}, has no team charted. The workforce project contacts (${name()}, ${name()}, the HR systems lead) cannot be placed.`},
        {b: `Ratings are from ${dm(-104)}.`, t: `${O.prog.n}, ${O.enh.n} and ${O.sdir.n} have no color on the deck, yet they are active project contacts. Treat their Unaware rating as out of date.`},
        {b: 'Some lines are not shown.', t: `${name()} and the team are not charted, so their manager is unknown. The COO now reports to the CEO as confirmed on ${dm(-3)}; the deck itself does not show that line.`},
        {b: 'Titles differ.', t: `${O.prog.n} is VP, Enterprise Data on the charts and Senior Director, Global Program Management in the latest kickoff deck.`}
      ],
      people: orgRows
    };

    /* ===== programs ===== */
    const CODES = [{code: 'WDM', name: 'Workforce data migration'}, {code: 'RPT', name: 'Reporting platform phase 2'}, {code: 'Q2C', name: 'Quote to cash reporting'}, {code: 'FIN', name: 'Finance data hypercare'}];
    const prn = () => 'PR-' + String(r.int(1000, 9999)).padStart(6, '0');
    const crewOf = (n, withLead, pmName) => {
      const pool = r.shuffle(team.slice(1, 12)).slice(0, n - 1 - (withLead ? 1 : 0));
      const list = [...(withLead ? [lead] : []), ...pool].map((nm, i) => ({n: nm, role: i === 0 && withLead ? ROLES[0] : r.pick(ROLES.slice(1))}));
      list.push({n: pmName, role: PM_ROLE});
      return list;
    };
    const pms = [team[12], team[13], team[11], team[10]];
    const hl = () => r.chance(0.25) ? 'At risk' : 'On track';
    const defs = [
      {id: 'P1', code: 'WDM', name: `${CLIENT} - Workforce Data Migration`, stage: 'Planned', s: -r.int(3, 9), e: r.int(72, 92), n: 5, lead: true, pm: pms[0],
        scope: 'Moves the client\'s workforce data from the legacy HR system into the cloud data platform through a new connection, extending or replacing the flat-file extract owned by the source-system team. Rebuilds the seven HR access levels as masking rules, builds the transformation models that map the new data to existing structures, and leaves a prioritized backlog for later HR data work.', note: 'Draft v0.1'},
      {id: 'P2', code: 'RPT', name: `${CLIENT} - Reporting Platform Phase 2 Extension`, stage: 'In progress', s: -r.int(10, 20), e: r.int(120, 140), n: 4, lead: true, pm: pms[1],
        scope: 'Finishes the move of the client\'s specialty placement reporting from the old database and integration tools to the cloud data platform. Covers taking revenue recognition live, moving legacy reports to the new BI tool, moving job scheduling to the shared orchestrator, and training the reporting team, so the old systems can be retired.', note: 'Titled "Phase 2 scoping template". Confirm it matches the extension contract.'},
      {id: 'P3', code: 'Q2C', name: `${CLIENT} - Quote to Cash Reporting`, stage: 'In progress', s: -r.int(100, 115), e: r.int(8, 14), n: 6, lead: true, pm: pms[2],
        scope: 'Builds the global quote-to-cash reporting layer for the client\'s brokerage services unit: source feeds, curated models, and a first set of finance dashboards. Closes with a handover to the client\'s data team and a short list of follow-on requests.', note: 'Final v1.0'},
      {id: 'P4', code: 'FIN', name: `${CLIENT} - Finance Data Hub Hypercare`, stage: 'In progress', s: -r.int(120, 135), e: r.int(20, 30), n: 3, lead: false, pm: pms[3],
        scope: 'Supports the finance data warehouse after go-live: fixes defects, tunes slow jobs, answers questions from finance users and hands runbooks to the client\'s support team.', note: ''},
      {id: 'P5', code: 'Q2C', name: `${CLIENT} - Quote to Cash Reporting (Phase 1)`, stage: 'On hold', s: -r.int(240, 252), e: -r.int(95, 105), n: 0, lead: false, pm: 'No current assignment',
        scope: 'Earlier phase of the quote-to-cash work. Paused after the first release while the client reviewed priorities.', note: ''}
    ];
    const projects = defs.map(d => {
      const crew = d.n ? crewOf(d.n, d.lead, d.pm) : [];
      const o = {id: d.id, code: d.code, name: d.name, stage: d.stage, health: hl(), start: iso(d.s), end: iso(d.e), pm: d.pm, scope: d.scope,
        team: crew.map(c => c.n), prn: prn(), projectUrl: ex('project/' + d.id.toLowerCase()), scopingDoc: ex('doc/scoping-' + d.id.toLowerCase()),
        docNote: d.note ? `${d.note}, ${mon(-r.int(20, 120), true)} ${at(-60).getFullYear()}` : '', crew};
      if (!d.note) { o.scopingDoc = ''; }
      return o;
    });
    if (fresh && r.chance(0.6)) {
      const pm = r.pick(team.slice(8));
      projects.push({id: 'P6', code: 'WDM', name: `${CLIENT} - ${r.pick(['Data Quality Sprint', 'Metrics Catalog Build', 'Access Review Support'])}`, stage: 'Planned', health: 'Not assessed', start: iso(r.int(5, 20)), end: iso(r.int(60, 100)),
        pm, scope: '', team: [pm, r.pick(team.slice(1, 7))], prn: prn(), projectUrl: ex('project/p6'), scopingDoc: '', docNote: '', isNew: true,
        crew: [{n: pm, role: PM_ROLE}, {n: r.pick(team.slice(1, 7)), role: ROLES[2]}]});
      projects[projects.length - 1].team = projects[projects.length - 1].crew.map(c => c.n);
    }
    const live = projects.filter(p => p.stage !== 'On hold');

    /* ===== project contacts (client side and partners) ===== */
    const KEY = 'To confirm';
    const partial = () => `${given()} (surname to confirm)`;
    const T = (n, org, cat, job, inf, roles, eng, src, extra = {}) => ({n, org, cat, job, tz: extra.tz || '', inf, tag: extra.tag || '', roles, eng, src});
    const R = (code, role, does, key) => ({code, role, does, key: !!key});
    const people = [
      T(O.prog.n, CLIENT, 'Client lead and delivery', 'Senior Director and vendor manager. Program manager across data, AI and integration.', 'High', [R('WDM', 'Vendor manager and program manager', 'Main client contact for the workforce project.', 1)], 'Manage closely. Email first. Mornings Central.', 'Meeting summaries. Transcripts spell the first name differently. Org charts: VP, Enterprise Data.', {tz: 'US Central'}),
      T(O.po1.n, CLIENT, 'Business and product owners', 'Product owner for finance and workforce data.', 'High', [R('WDM', 'Product owner', 'Sets scope and priorities.', 1)], 'Bring options and evidence.', 'Meeting summary. Transcripts spell the name differently.'),
      T(name(), CLIENT, 'Client lead and delivery', 'Delivery lead for the HR systems team.', 'Medium', [R('WDM', 'Delivery lead', 'Coordinates access and test environments.')], 'Short written updates.', 'Meeting summary.'),
      T(name(), CLIENT, 'Technical and data experts', 'Data platform lead.', 'High', [R('WDM', 'Platform lead'), R('RPT', 'Platform lead'), R('Q2C', 'Platform lead')], 'Technical depth, no slides.', 'Project chat.'),
      T(O.vped.n, CLIENT, 'Executive and sponsor', 'Vice president of enterprise data. Sponsor for the data programs.', 'High', [R('WDM', 'Sponsor', 'Approves scope changes and funding.'), R('RPT', 'Sponsor', 'Approves scope changes and funding.')], 'Brief, outcome-led. Use the sponsor slide, not the status deck.', 'Org charts, account plan, meeting summaries.'),
      T(name(), CLIENT, 'Business and product owners', 'Manager, Workforce Analytics.', 'Medium', [R('WDM', 'Business use cases', 'HR business use cases and reports.')], 'Through our business analyst (business requirements).', 'Name confirmed. Transcripts spell it two ways.'),
      T(name(), CLIENT, 'Business and product owners', 'HR operations lead.', 'Medium', [R('WDM', 'Process owner')], 'Walk through the process first.', 'Kickoff notes.'),
      T(O.sdir.n, CLIENT, 'Technical and data experts', 'Senior director of data engineering. Reviews designs.', 'High', [R('WDM', 'Design reviewer', 'Reviews designs before build.')], 'Send designs two days before the review.', 'Meeting summary.'),
      T(partial(), CLIENT, 'Technical and data experts', 'Data engineer on the platform team.', 'Medium', [R('WDM', 'Engineer'), R('Q2C', 'Engineer')], 'Ask the platform lead first.', 'Single source.', {tag: KEY}),
      T(`${given()} (HR systems lead)`, CLIENT, 'Technical and data experts', 'Leads the HR information system.', 'High', [R('WDM', 'Source-system lead')], 'Needs advance notice for extract changes.', 'Kickoff notes. Role heard, name not confirmed.', {tag: KEY}),
      T(partial(), CLIENT, 'Technical and data experts', 'Security analyst.', 'Medium', [R('WDM', 'Security review')], 'Raise access requests early.', 'Single source.', {tag: KEY}),
      T(partial(), CLIENT, 'Technical and data experts', 'Integration developer.', 'Low', [R('WDM', 'Integration')], 'Through the platform lead.', 'Single source.', {tag: KEY}),
      T(partial(), CLIENT, 'Technical and data experts', 'Report developer.', 'Low', [R('WDM', 'Reports')], 'Through the product owner.', 'Single source.', {tag: KEY}),
      T(partial(), CLIENT, 'Technical and data experts', 'Finance systems analyst.', 'Medium', [R('WDM', 'Finance feeds'), R('FIN', 'Finance feeds')], 'Through the platform lead.', 'Single source.', {tag: KEY}),
      T(O.enh.n, CLIENT, 'Executive and sponsor', 'Head of enterprise data. Completion contact for the reporting project.', 'High', [R('RPT', 'Completion contact', 'Signs off completion.', 1)], 'Weekly check-in. Be direct about dates.', 'Meeting summary.'),
      T(`${name()} and ${name()}`, CLIENT, 'Business and product owners', 'Reporting leads for the specialty unit.', 'Low', [R('RPT', 'Report owners')], 'Demo before sign-off.', 'Kickoff notes.'),
      T(O.cdo.n, CLIENT, 'Executive and sponsor', 'Chief data officer for the brokerage services unit.', 'High', [R('Q2C', 'Sponsor', 'Sponsors the quote-to-cash work.', 1)], 'Prefers a short call to email. Share the roadmap view.', 'Org charts, meeting summaries.'),
      T(O.svpd.n, CLIENT, 'Executive and sponsor', 'Senior vice president for data, AI and architecture. Approves the platform direction.', 'High', [R('Q2C', 'Approver', 'Final say on platform choices.', 1)], 'Escalate only with a recommendation attached.', 'Org charts, account plan.'),
      T(partial(), CLIENT, 'Business and product owners', 'Business analyst for quote-to-cash.', 'Medium', [R('Q2C', 'Business analyst')], 'Share draft reports early.', 'Single source.', {tag: KEY}),
      T(partial(), CLIENT, 'Approvers and governance', 'Data governance analyst.', 'Medium', [R('Q2C', 'Governance')], 'Send naming questions in one batch.', 'Single source.', {tag: KEY}),
      T(name(), CLIENT, 'Business and product owners', 'Finance reporting manager.', 'Medium', [R('Q2C', 'Finance reviewer')], 'Month-end is busy. Avoid the last three days.', 'Meeting summary.'),
      T(partial(), CLIENT, 'Approvers and governance', 'Change approver for the finance platform.', 'Medium', [R('FIN', 'Change approver')], 'Submit change requests a week ahead.', 'Single source.', {tag: KEY}),
      T(partial(), `${CLIENT} (unverified)`, 'Technical and data experts', 'Developer on the quote-to-cash feeds.', 'Low', [R('Q2C', 'Feeds')], 'Through the platform lead.', 'One mention.', {tag: KEY}),
      T(O.cio.n, CLIENT, 'Executive and sponsor', 'Chief information officer. Signs off the platform strategy.', 'High', [R('WDM', 'Executive stakeholder')], 'Keep it to one page. Approvals go through the senior vice president of data.', 'Org charts, account plan, meeting summaries.'),
      T('Helix Integration Partners', 'Vendor', 'Partners and vendors', 'Integration partner for the HR source system.', 'High', [R('WDM', 'Source connection')], 'Agree scope in writing.', 'Our notes assume this partner. The client is still choosing between two firms.'),
      T('Platform vendor account team (A. Reyes, J. Novak)', 'Platform vendor', 'Partners and vendors', 'Account team for the data platform.', 'Medium', [], 'Share plans through our partner manager.', 'Account plan.'),
      T('Orbit Delivery Group', 'Partner', 'Partners and vendors', 'Offshore delivery partner on the reporting platform.', 'Medium', [R('RPT', 'Build partner', 'Builds report migrations.', 1)], 'Weekly sync with the program manager.', 'Meeting summary.', {tag: KEY}),
      T('Summit Advisory Group', 'Competitor', 'Competitor to watch', 'Consulting firm close to client executives.', 'Medium', [], 'Route through our technical lead and sales lead. Do not share patterns.', 'Handle with care.')
    ];

    const D = {
      asOf: iso(-13), source: `Source: sample project records and meeting summaries (randomly generated), checked ${at(-13).toLocaleDateString('en-GB', {day: 'numeric', month: 'short', year: 'numeric'})}.`,
      intro: `Status, timeline and key people across ${CLIENT}'s data programs.`, codes: CODES, projects, people,
      categories: ['Client lead and delivery', 'Business and product owners', 'Technical and data experts', 'Approvers and governance', 'Partners and vendors', 'Competitor to watch', 'Executive and sponsor']
    };

    /* ===== account intelligence ===== */
    const liveSorted = [...live].sort((a, b) => a.end.localeCompare(b.end));
    const SHORT = {WDM: ['Workforce data', 'Legacy HR into the cloud platform'], RPT: ['Partner channel reporting', 'Specialty placement reporting'], Q2C: ['Quote-to-cash reporting', 'Global brokerage services'], FIN: ['Finance data hub', 'Finance data warehouse']};
    const iProjects = liveSorted.map(p => ({name: SHORT[p.code][0], tag: p.code, end: p.end, sub: SHORT[p.code][1]}));
    const pid = {}; live.forEach(p => { pid[p.code] = pid[p.code] || p; });
    const daysTo = s => Math.round((pd(s) - TODAY) / DAY);
    const rfpOff = r.int(3, 6), closes = [r.int(42, 50), r.int(58, 62), r.int(62, 68), r.int(62, 68), r.int(68, 76)].sort((a, b) => a - b);
    const rfpDate = iso(rfpOff);
    const amt = [r.pick([180000, 194000, 205000]), r.pick([190000, 200000, 210000]), r.pick([280000, 300000, 320000]), r.pick([180000, 200000, 220000]), r.pick([210000, 221700, 235000])];
    const prob = [35, 35, 35, 10, 35];
    const dealDefs = [
      {name: 'Data stewardship model', tag: 'GOV', sub: 'Scoping · master data and governance', stage: 'Scoping', fc: 'Qualified', match: ['stewardship', 'data ownership', 'operating model'], slug: 'opp-1'},
      {name: 'Semantic Layer (RFP)', tag: 'RFP', sub: 'Scoping · formal RFP', stage: 'Scoping', fc: 'Qualified', match: ['semantic layer', 'enterprise context'], slug: 'opp-2',
        bid: {at: 4, note: `Written response due ${dm(rfpOff)}, 12:00. Finalist presentations the week of ${dm(rfpOff + 3)} (60 to 90 minutes, virtual).`,
          steps: [['Intent to bid sent', iso(-31)], ['Questions answered by the client', iso(-3)], ['Response due', rfpDate], ['Finalist presentations', `week of ${iso(rfpOff + 3)}`]]}},
      {name: 'Pipeline replatforming', tag: 'Q2C', sub: 'Qualification · early talks', stage: 'Qualification', fc: 'Qualified', match: ['replatforming', 'pipeline'], slug: 'opp-3',
        rfpExpected: `${CLIENT} has not sent the RFP yet. They said early ${mon(rfpOff + 20, true)}.`},
      {name: 'Adoption program', tag: 'ADP', sub: 'Discovery · platform onboarding', stage: 'Discovery', fc: 'Pipeline', match: ['adoption', 'onboarding'], slug: 'opp-4'},
      {name: 'Regional report automation', tag: 'Q2C', sub: 'Scoping · builds on quote-to-cash data', stage: 'Scoping', fc: 'Qualified', match: ['regional', 'report automation'], slug: 'opp-5'}
    ];
    const deals = dealDefs.map((d, i) => { const o = {name: d.name, tag: d.tag, close: iso(closes[i]), url: ex(d.slug), sub: d.sub, stage: d.stage, fc: d.fc, match: d.match}; if (d.bid) o.bid = d.bid; if (d.rfpExpected) o.rfpExpected = d.rfpExpected; return o; });

    /* money: same formulas the page used to apply to live numbers */
    const YEAR = TODAY.getFullYear(), yS = new Date(YEAR + 1, 0, 1), yE = new Date(YEAR + 1, 11, 31);
    const MONEY_BASE = {WDM: 155000, RPT: 180000, Q2C: 348000, FIN: 87500};
    const mlive = liveSorted.map(p => {
      const booked = round(MONEY_BASE[p.code] * (0.92 + r.next() * 0.16), 500);
      const el = clamp((TODAY - pd(p.start)) / ((pd(p.end) - pd(p.start)) + DAY), 0, 1);
      const billed = Math.round(booked * clamp(el * (0.85 + r.next() * 0.2), 0.02, 0.97) * 100) / 100;
      const rem = Math.round((booked - billed) * 100) / 100, end = pd(p.end);
      const overlap = Math.max(0, Math.round((Math.min(end, yE) - Math.max(TODAY, yS)) / DAY) + 1), total = Math.max(1, Math.round((end - TODAY) / DAY) + 1);
      return {name: SHORT[p.code][0], tag: p.code, end: p.end, booked, billed, remaining: rem, y27: end >= TODAY ? Math.round(rem * overlap / total) : 0};
    });
    const mdeals = dealDefs.map((d, i) => ({name: d.name, amount: amt[i], weighted: Math.round(amt[i] * prob[i] / 100), prob: prob[i], close: iso(closes[i]), rfp: !!d.bid}));
    const money = {lifetimeBilled: r.int(3800000, 4700000) + r.int(0, 999) , since: YEAR - 2, live: mlive, deals: mdeals, booked2026: r.int(1200000, 1600000), bookedYear: YEAR, invoiced2026: r.int(2000000, 2500000)};

    const lastEnd = liveSorted.length ? liveSorted[liveSorted.length - 1].end : iso(60);
    const endingSoon = liveSorted.filter(p => daysTo(p.end) <= 45).length;
    const nextMonth = monthStart(1).toLocaleDateString('en-GB', {month: 'long'});
    const partnerRenewal = {from: isoOf(monthStart(1)), to: isoOf(monthEnd(1))};
    const winEnd = (d => new Date(d.getFullYear(), d.getMonth() + 1, 0))(new Date(Math.max(...[...liveSorted.map(p => p.end), ...deals.map(d => d.close), partnerRenewal.to].map(x => +pd(x)))));
    const I = {
      asOf: iso(-7), rfpDate,
      headline: `${word(liveSorted.length)} ${CLIENT} ${liveSorted.length === 1 ? 'project ends' : 'projects end'} by ${pd(lastEnd).toLocaleDateString('en-GB', {month: 'long'})}. New work has to replace ${liveSorted.length === 1 ? 'it' : 'them'}.`,
      sub: `${word(endingSoon)} ${endingSoon === 1 ? 'ends' : 'end'} within six weeks. The first open deal is not expected to close before ${at(closes[0]).toLocaleDateString('en-GB', {day: 'numeric', month: 'long'})}. The next 30 days decide a lot.`,
      latest: [
        {d: iso(-r.int(1, 3)), t: 'Change-adoption session held', url: ex('doc/session-notes')},
        {d: iso(-r.int(4, 8)), t: 'Workforce data project started', url: ex('deck/kickoff')},
        {d: iso(-r.int(9, 16)), t: 'Account plan refreshed', url: ex('deck/account-plan')}
      ],
      window: {start: isoOf(monthStart(0)), end: isoOf(winEnd)},
      projects: iProjects, deals,
      moments: [{d: rfpDate, t: 'RFP due', sub: 'Proposal due'}, {from: partnerRenewal.from, to: partnerRenewal.to, t: 'Platform renewal', sub: 'Renewal talks with our partner'}],
      runwayNote: 'Also talked about, not yet in the CRM: a regional migration and a data science move.',
      hub: {center: 'Core Platform', centerSub: `${CLIENT}'s main data platform`,
        now: [['Quote-to-cash reporting', 'Q2C', 1], ['Partner channel reporting', 'RPT', 1], ['Workforce data', 'WDM', 0], ['Finance data hub', 'FIN', 0]].map(([n, tag, on]) => ({n, tag, on: !!on})),
        next: [{n: 'Semantic Layer RFP', on: true}, {n: 'Data stewardship model', on: true}, {n: 'Adoption program', on: true}, {n: 'Regional report automation', on: true}],
        line: 'One platform sits under most of the work. One decision there moves several projects.'},
      issues: [
        {icon: 'clock', tone: 't-rose', title: 'Decisions come late', line: `Who owns the data model is still open. On ${dm(-13)} ${CLIENT} said governance input arrives too late.`, url: ex('doc/session-notes')},
        {icon: 'hand', tone: 't-green', title: `${CLIENT} wants to run it itself`, line: 'Our view: the growth is in advice and training, not more build capacity.', view: true, url: ex('doc/five-themes')},
        {icon: 'people', tone: 't-plum', title: 'A few people carry a lot', line: `${lead} is on three projects. ${team[1]} owns every open deal.`, url: ex('sheet/stakeholder-map')}
      ],
      people: [
        {k: 'unaware', label: 'Unaware of us', tone: 't-slate', who: [{n: 'Business-unit data leaders', r: 'Units B, C and others', group: true}]},
        {k: 'neutral', label: 'Neutral', tone: 't-sand', who: [{n: O.cio.n, r: 'CIO'}, {n: O.svpd.n, r: 'SVP, Data and AI'}, {n: O.fin.n, r: 'VP, Corporate Finance'}]},
        {k: 'advocate', label: 'Advocate', tone: 't-green', who: [{n: O.vped.n, r: 'VP, Enterprise Data'}, {n: O.po1.n, r: 'Product owner, finance and workforce data. Works across several projects.'}, {n: O.prog.n, r: 'Senior Director, Global Program Management'}]}
      ],
      peopleNote: `Gap: no senior sponsor above ${O.vped.n.split(' ')[0]}. Ratings are from ${dm(-104)}, except ${O.po1.n.split(' ')[0]} and ${O.prog.n.split(' ')[0]}, added as Advocates on ${dm(-4)}.`,
      peopleUrl: ex('deck/org-charts'),
      path: [
        {d: iso(-3), t: `${CLIENT} answers our RFP questions`, kind: 'rfp'},
        {d: rfpDate, t: 'RFP proposal due', kind: 'rfp'},
        {d: pid.Q2C ? pid.Q2C.end : iso(10), t: 'Decide: extend or close out quote-to-cash reporting', kind: 'decide'},
        {label: nextMonth, t: `Platform renewal: agree priorities with ${CLIENT}`, kind: 'partner'}
      ],
      confirm: [
        {q: 'Is quote-to-cash reporting (Q2C) extended?', a: `The CRM shows the second extension lost on ${dm(-48)}. The project record ends ${dm(pid.Q2C ? daysTo(pid.Q2C.end) : 10)}.`, url: ex('opp/extension-2')},
        {q: 'When does partner channel reporting (RPT) end?', a: `The extension deck says ${mon(pid.RPT ? daysTo(pid.RPT.end) - 40 : 90, true)}. The project record says ${dm(pid.RPT ? daysTo(pid.RPT.end) : 130)}.`, url: ex('deck/extension-plan')},
        {q: 'Who connects us to the HR source data?', a: 'Our notes assume Helix Integration Partners. The client is still choosing between two firms.', url: ex('sheet/stakeholder-map')}
      ],
      footer: `Sample data only. Every name, number and date on this page is randomly generated for demonstration. Notes and ratings are illustrative. Prices, rates and margin are left out on purpose.`,
      money,
      meet: {asOf: iso(-3), note: 'One line per project for the account planning meeting.', projects: [
        {tag: 'WDM', now: `Kicked off ${dm(-r.int(8, 12))}. Discovery sessions still to schedule.`, ext: 'Not due yet. This is a new project.', extTone: 'slate', extHead: 'Not due yet', extNote: 'New project, so no extension to discuss.'},
        {tag: 'RPT', now: 'Build is done in dev and waits on release approvals. Handover to the client is under way.', ext: 'Next extension is not qualified yet.', extTone: 'sand', url: ex('deck/extension-plan'), extHead: 'Not qualified yet', extNote: `The extension deck says ${mon(pid.RPT ? daysTo(pid.RPT.end) - 40 : 90, true)}. The project record says ${dm(pid.RPT ? daysTo(pid.RPT.end) : 130)}.`},
        {tag: 'Q2C', now: `Wraps up on ${dm(pid.Q2C ? daysTo(pid.Q2C.end) : 10)}. The sponsor does not want to extend further.`, ext: 'No extension booked.', extTone: 'rose', url: ex('opp/extension-2'), extHead: 'None booked', extNote: `Extension 2 was marked lost on ${dm(-48)}.`},
        {tag: 'FIN', now: `Hypercare runs to ${dm(pid.FIN ? daysTo(pid.FIN.end) : 24)}.`, ext: 'Not recorded. Ask the account team.', extTone: 'sand', extHead: 'Not recorded', extNote: 'Ask the account team.'}
      ]},
      sales: {asOf: iso(-3),
        stages: [
          ['Qualification', 'Confirm budget, authority, need, timing or competition and write down the qualification answers.'],
          ['Discovery', 'Hold the discovery calls. Customer goals and requirements are defined, business and technical.'],
          ['Scoping', 'Scoping document and estimate sheet written, then approved by Delivery.'],
          ['Proposal', 'Proposal reviewed with the customer. The customer confirms they want a statement of work.'],
          ['Negotiation', 'Statement of work signed, master agreement if needed, purchase order gathered.'],
          ['PreClose', 'Contracts, Finance and Engagement Leadership finish the close steps. Then Closed Won.']],
        rfp: [
          ['Bid or no-bid', 'Check the RFP. We respond only for existing or past buyers, or when we helped shape the RFP. Anything else is an exception that needs written justification and leadership approval. The account executive tells the customer bid or no bid.'],
          ['Kickoff', 'The account executive saves the RFP in the shared folder and holds an internal kickoff with technical, sales ops and marketing.'],
          ['Draft', 'Technical lead drafts the solution. The account executive drafts business, pricing and timeline.'],
          ['Review and revise', 'The account executive collects the draft and posts it for review. Large deals get marketing and executive review at least 2 business days before submission.'],
          ['Submit', 'The account executive submits before the deadline.'],
          ['Client decides', 'Customer side: evaluation, finalist presentations, award. Not covered by our policy. Comes from the customer timeline.']],
        src: [['Sales process (sample)', ex('deck/sales-process')], ['RFP bid policy (sample)', ex('doc/rfp-process')], ['Forecasting process (sample)', ex('doc/forecasting')], ['Client RFP dates (sample thread)', ex('thread/rfp-dates')]]}
    };

    /* ===== where to go ===== */
    const g = (t, kind, slug, ago) => ({t, kind, url: ex(slug), updated: iso(-ago)});
    const G = {
      start: [g('Account plan', 'Slides', 'deck/account-plan', r.int(8, 20)), g('Org charts', 'Slides', 'deck/org-charts', r.int(40, 60)), g('Open deals', 'CRM', 'crm/open-deals', r.int(5, 14))],
      sections: [
        {label: 'The account', tone: 't-green', icon: 'plan', rows: [
          {q: `What is the plan for ${CLIENT}?`, go: [g('Account plan', 'Slides', 'deck/account-plan', r.int(8, 20))]},
          {q: `Who is who at ${CLIENT}?`, go: [g('Org charts', 'Slides', 'deck/org-charts', r.int(40, 60)), g('Stakeholder map', 'Sheet', 'sheet/stakeholder-map', r.int(10, 14))]},
          {q: 'How healthy is each project?', go: [g('Working session', 'Slides', 'deck/working-session', r.int(90, 100))]},
          {q: 'Where is everything else?', go: [g('Shared folder', 'Folder', 'folder/shared', r.int(150, 300))]}]},
        {label: 'Projects we run', tone: 't-blue', icon: 'layers', rows: [
          {q: 'How is partner channel reporting going?', go: [g('Status', 'Slides', 'deck/status-rpt', r.int(60, 80)), g('Extension plan', 'Slides', 'deck/extension-plan', r.int(40, 60))]},
          {q: 'What was agreed for workforce data?', go: [g('Proposal', 'Slides', 'deck/proposal-wdm', r.int(15, 25)), g('Kickoff deck', 'Slides', 'deck/kickoff', r.int(1, 12))]},
          {q: `What did ${CLIENT} say last week?`, go: [g('Session notes', 'Doc', 'doc/session-notes', r.int(10, 14))]},
          {q: 'Was quote-to-cash reporting extended?', go: [g('CRM record', 'CRM', 'opp/extension-2', r.int(45, 50))]}]},
        {label: 'New deals', tone: 't-sand', icon: 'flag', rows: [
          {q: 'Which deals are open?', go: [g('Open deals', 'CRM', 'crm/open-deals', r.int(5, 14))]},
          {q: 'What does the RFP ask for?', go: [g('The RFP', 'Doc', 'doc/rfp', r.int(25, 30)), g('Business case', 'Doc', 'doc/business-case', r.int(28, 34))]},
          {q: 'Who writes what in our RFP answer?', go: [g('Response draft', 'Doc', 'doc/response-draft', r.int(1, 12)), g('Questions we sent', 'Sheet', 'sheet/questions', r.int(20, 26))]},
          {q: 'Where are we on the data stewardship idea?', go: [g('Chat thread', 'Chat', 'thread/stewardship', r.int(20, 30))]},
          {q: 'What does our platform partner think of the account?', go: [g('Partner call', 'Calls', 'call/partner', r.int(28, 34))]}]},
        {label: 'People', tone: 't-plum', icon: 'people', rows: [
          {q: `What does ${O.vped.n.split(' ')[0]} care about?`, go: [g('Five themes', 'Doc', 'doc/five-themes', r.int(22, 30))]},
          {q: 'Where is the account team meeting?', go: [g('Meeting link', 'Meeting', 'meeting/account-team', r.int(22, 30))]}]}
      ],
      tip: 'Blue buttons open the file in a new tab.'
    };

    /* ===== account planning ===== */
    const tm = r.shuffle(team.slice(0, 9));
    const clientNames = [O.prog.n, O.po1.n, O.enh.n, O.vped.n, O.sdir.n, O.cdo.n];
    const cl = i => `${clientNames[i % clientNames.length]} (${CLIENT})`;
    const m0 = {uuid: 'mtg' + r.int(100000, 999999), date: iso(-3)}, m1 = {uuid: 'mtg' + r.int(100000, 999999), date: iso(-17)}, m2 = {uuid: 'mtg' + r.int(100000, 999999), date: iso(-31)};
    const st = (m, x) => ({...x, from: m.uuid, date: m.date});
    const due = (a, b) => iso(r.int(a, b));
    const actions = [
      st(m0, {id: 'a1', text: 'Send the revised timeline for the workforce data migration to the product owner', owner: tm[0], due: due(-2, 1), dueText: null, why: 'The start date moved by a week', status: 'open'}),
      st(m0, {id: 'a2', text: 'Book discovery sessions with the HR operations team', owner: tm[1], due: due(1, 3), dueText: null, why: 'Discovery cannot start without them', status: 'open'}),
      st(m0, {id: 'a3', text: 'Share the RFP response draft with the technical lead for review', owner: tm[2], due: due(0, 2), dueText: null, why: 'Response is due this week', status: 'open'}),
      st(m0, {id: 'a4', text: 'Confirm release approval dates for the reporting platform build', owner: tm[3], due: due(3, 6), dueText: null, why: 'Handover waits on approvals', status: 'open'}),
      st(m0, {id: 'a5', text: 'Draft the extension options for quote-to-cash reporting', owner: tm[0], due: due(5, 9), dueText: null, why: 'Decision is due before the project ends', status: 'open'}),
      st(m0, {id: 'a6', text: 'Prepare a one-page view of the data stewardship idea for the sponsor', owner: tm[4], due: due(8, 14), dueText: null, why: 'Keeps the idea moving', status: 'open'}),
      st(m0, {id: 'a7', text: 'Update the risk list after the client session', owner: tm[1], due: due(2, 5), dueText: null, why: null, status: 'open'}),
      st(m0, {id: 'a8', text: 'Ask the platform vendor for renewal timing', owner: tm[5], due: null, dueText: 'After the RFP', why: 'Renewal talks start next month', status: 'open'}),
      st(m1, {id: 'a9', text: 'Set up a monthly check-in with the CIO\'s office', owner: tm[2], due: due(10, 18), dueText: null, why: 'We have no senior sponsor above the VP', status: 'open'}),
      st(m1, {id: 'a10', text: 'Write the handover notes for finance hypercare', owner: tm[6], due: due(12, 20), dueText: null, why: null, status: 'open'}),
      st(m1, {id: 'a11', text: 'Check whether the second extension can be reopened', owner: tm[3], due: null, dueText: null, why: null, status: 'open', update: {on: iso(-3), note: 'Client says budget is closed for this year. Ask again in the new year.'}}),
      st(m1, {id: 'a12', text: 'Collect the access-level list from the HR systems team', owner: tm[1], due: due(-6, -3), dueText: null, why: null, status: 'done', doneOn: iso(-r.int(4, 8)), doneNote: 'List received. Seven access levels confirmed.'}),
      st(m2, {id: 'a13', text: 'Send the account plan to the delivery leads', owner: tm[4], due: due(-20, -15), dueText: null, why: null, status: 'done', doneOn: iso(-r.int(15, 22)), doneNote: 'Sent with a short cover note.'})
    ];
    const waiting = [
      st(m0, {id: 'w1', who: tm[0], on: cl(1), what: 'Final sign-off on the workforce data scope, including the seven access levels', why: 'Build cannot start before sign-off', due: due(2, 5), status: 'open'}),
      st(m0, {id: 'w2', who: tm[2], on: cl(3), what: 'Answer on whether the HR source extract can be replaced or only extended. The answer sets the design for the first month.', why: 'Sets the design', due: due(4, 8), status: 'open'}),
      st(m0, {id: 'w3', who: tm[3], on: cl(2), what: 'Release approval for the reporting platform build in the test environment', why: null, due: due(1, 4), status: 'open'}),
      st(m1, {id: 'w4', who: tm[1], on: cl(4), what: 'Decision on the integration partner for the HR source system', why: 'Two firms are still in the running', due: null, status: 'open', update: {on: iso(-3), note: 'Client expects to decide after the RFP window.'}}),
      st(m0, {id: 'w5', who: tm[4], on: `${tm[8]} (our delivery team)`, what: 'Pricing sheet for the RFP response, with the team mix agreed', why: 'Needed for the review', due: due(0, 2), status: 'open'}),
      st(m0, {id: 'w6', who: tm[5], on: `${tm[7]} (our delivery team)`, what: 'Staffing plan for the first month of workforce data work', why: null, due: due(3, 7), status: 'open'})
    ];
    const decisions = [
      st(m0, {id: 'd1', text: 'Respond to the Semantic Layer RFP as a bid, led by the technical lead.'}),
      st(m0, {id: 'd2', text: 'Keep the workforce data project on its current end date and trim backlog items instead.'}),
      st(m0, {id: 'd3', text: 'Hold the quote-to-cash extension talk until after the RFP is submitted.'}),
      st(m1, {id: 'd4', text: 'Use one status deck for all projects from next month.'}),
      st(m1, {id: 'd5', text: 'Route all deal questions through the account executive.'}),
      st(m2, {id: 'd6', text: 'Pause the earlier quote-to-cash phase until priorities are reviewed.'})
    ];
    const growth = [
      st(m0, {id: 'g1', topic: 'Semantic Layer RFP', kind: 'rfp', status: 'Response drafting', step: 4, stands: 'The response is drafted and in review. Finalist presentations follow if we are shortlisted. The client has asked for a live demo of the stewardship approach.', why: 'The largest open deal and a way into the platform decision', next: 'Finish review, then rehearse the finalist presentation', due: rfpDate, value: '$200K', owner: tm[2], people: `${O.vped.n}, ${O.po1.n}`}),
      st(m0, {id: 'g2', topic: 'Data stewardship model', kind: 'deal', status: 'Scoping', step: 3, stands: 'Scoping document is drafted. The sponsor likes the idea but wants a clear owner for each data domain first.', why: 'Fixes the late-decision issue and opens more work', next: 'Walk the sponsor through the draft scope', due: due(7, 12), value: '$194K', owner: tm[1], people: `${O.vped.n}`}),
      st(m0, {id: 'g3', topic: 'Pipeline replatforming', kind: 'deal', status: 'Qualification', step: 2, stands: 'Early talks. The client has not sent the RFP yet and says it is coming soon.', why: 'Would replace the quote-to-cash work that ends soon', next: 'Ask for the RFP timeline at the next check-in', due: null, value: '$300K', owner: tm[1], people: `${O.cdo.n}`}),
      st(m0, {id: 'g4', topic: 'Adoption program', kind: 'deal', status: 'Discovery', step: 2, stands: 'Discovery is open. The platform team wants help onboarding new business units.', why: 'Builds relationships beyond the current contacts', next: 'Hold the second discovery call', due: due(9, 14), value: '$200K', owner: tm[1], people: `${O.svpd.n}`}),
      st(m0, {id: 'g5', topic: 'Regional report automation', kind: 'deal', status: 'Scoping', step: 3, stands: 'Builds on the quote-to-cash data. Scope waits for the final project handover.', why: 'Uses what we already built', next: 'Draft scope after handover', due: null, value: '$221K', owner: tm[1], people: `${O.cdo.n}`}),
      st(m1, {id: 'g6', topic: 'Extend quote-to-cash reporting', kind: 'expansion', status: 'On hold', step: null, stands: 'The second extension was marked lost. The sponsor does not want to extend further this year.', why: 'Revenue ends when the project ends', next: 'Offer a light support plan', due: null, value: null, owner: tm[0], people: `${O.cdo.n}`}),
      st(m1, {id: 'g7', topic: 'Training for the client data team', kind: 'idea', status: 'Idea', step: null, stands: 'The client wants to run more work itself. Advice and training fit that direction.', why: 'Matches what the client says it wants', next: 'Float a two-day workshop to the VP', due: null, value: null, owner: tm[0], people: null}),
      st(m1, {id: 'g8', topic: 'Competitor close to client executives', kind: 'competitive', status: 'Watch', step: null, stands: 'Summit Advisory Group was seen at an executive offsite. They have not bid on any open work yet.', why: 'Could take the platform advisory role', next: 'Ask our partner what they have heard', due: null, value: null, owner: tm[2], people: null})
    ];
    const risks = [
      st(m0, {id: 'r1', title: 'Quote-to-cash revenue ends with no replacement', type: 'Money', likelihood: 'High', impact: 'High', note: 'The project ends soon and the extension was lost. Open deals close after that date, so there is a gap.', ask: 'Offer a light support plan and push the replatforming deal', owner: tm[0], watch: 'Any change in the budget message from the sponsor'}),
      st(m0, {id: 'r2', title: 'Decisions on data ownership come too late', type: 'Delivery', likelihood: 'High', impact: 'Medium', note: 'The client said governance input arrives after the build has started. Rework is likely on two projects.', ask: 'Ask for a named owner per data domain this month', owner: tm[1], watch: 'Open design questions older than two weeks'}),
      st(m0, {id: 'r3', title: 'No senior sponsor above the VP', type: 'Relationship', likelihood: 'Medium', impact: 'High', note: 'All current sponsors report to the same two people. A reorganization could remove the champion.', ask: 'Set up a monthly check-in with the CIO\'s office', owner: tm[2], watch: 'Reporting line changes'}),
      st(m1, {id: 'r4', title: 'A competitor is close to client executives', type: 'Competitor', likelihood: 'Medium', impact: 'Medium', note: 'They have not bid yet, but they are visible on the platform advisory topic.', ask: 'Keep our platform view in front of the sponsor', owner: tm[2], watch: 'Invitations to workshops we are not part of'}),
      st(m1, {id: 'r5', title: 'Key knowledge sits with one architect', type: 'Knowledge', likelihood: 'Medium', impact: 'Medium', note: `${lead} is on three projects and holds most of the design history.`, ask: 'Write the design decisions into a shared record', owner: tm[0], watch: 'Time off or reassignments'}),
      st(m1, {id: 'r6', title: 'Source-system connection partner not chosen', type: 'Delivery', likelihood: 'Low', impact: 'High', note: 'The client is still choosing between two firms for the HR source connection. The first month of work depends on it.', ask: 'Prepare both options in the design', owner: tm[3], watch: 'The client decision date'})
    ];
    const attendees = [tm[0], tm[1], tm[2], tm[3], O.prog.n, O.po1.n, O.enh.n].slice(0, r.int(6, 7));
    const PL = {v: 1, ts: Date.now(), series: [{name: 'Bi-Weekly Account Team Meeting', number: '0000000000'}],
      meetings: [
        {uuid: m0.uuid, number: '0000000000', date: m0.date, title: 'Bi-Weekly Account Team Meeting', source: 'transcript', attendees,
          recap: [{topic: 'Workforce data', point: 'Project started a week ago. Discovery sessions still need dates.'}, {topic: 'RFP', point: 'Response draft is in review. Finalist presentations follow the due date.'}, {topic: 'Quote to cash', point: 'Wraps up soon. No extension booked, so a support plan is the next idea.'}, {topic: 'Reporting platform', point: 'Build is done in dev. Release approvals are the only blocker.'}, {topic: 'Risks', point: 'Late data ownership decisions and a revenue gap were the two main worries.'}]},
        {uuid: m1.uuid, number: '0000000000', date: m1.date, title: 'Bi-Weekly Account Team Meeting', source: 'transcript', attendees: attendees.slice(0, 5),
          recap: [{topic: 'Pipeline', point: 'Five open deals. Most sit at the default probability.'}, {topic: 'Sponsor', point: 'Agreed to ask for a monthly check-in with the CIO\'s office.'}, {topic: 'Hypercare', point: 'Finance hypercare ends next month. Handover notes are owed.'}]},
        {uuid: m2.uuid, number: '0000000000', date: m2.date, title: 'Bi-Weekly Account Team Meeting', source: 'summary', attendees: attendees.slice(0, 4),
          recap: [{topic: 'Account plan', point: 'Account plan refreshed and shared with delivery leads.'}, {topic: 'Phase 1', point: 'Earlier quote-to-cash phase paused while priorities are reviewed.'}]}
      ],
      actions, waiting, decisions, growth, risks, engine: {name: 'account-planning', version: '1.1'}};
    if (fresh) { PL.meetings[0].recap[0].point = 'Project is a few weeks in. Discovery notes are being written up.'; }

    return {seed, D, I, G, ORG, PL};
  }

  function activate(seed, opts) { state.seed = seed; state.bundle = make(seed, opts); return state.bundle; }
  function init() { if (!state.bundle) activate(SEED0); return state.bundle; }
  return {make, activate, init, state, CLIENT, SEED0};
})();
