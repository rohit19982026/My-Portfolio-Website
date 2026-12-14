/* Sample data generator. Everything here is randomly generated from a seeded PRNG: names, projects, numbers.
   It produces the workbook tabs (column names and value shapes) that engine.js reads. Dates are relative to today. */
(function (root) {
'use strict';

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const MS = 86400000;
const pad = n => String(n).padStart(2, '0');
function todayN() { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / MS); }
const iso = n => new Date(n * MS).toISOString().slice(0, 10);
const wdOf = n => ((n + 3) % 7 + 7) % 7;                 // Mon = 0
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const FIRST = ['Alex', 'Sam', 'Taylor', 'Jamie', 'Riley', 'Casey', 'Drew', 'Quinn', 'Harper', 'Rowan', 'Elliot', 'Sasha', 'Noor', 'Ishaan', 'Anika', 'Vikram', 'Meera', 'Arjun', 'Divya', 'Kabir', 'Lucia', 'Diego', 'Valeria', 'Tomas', 'Renata', 'Pablo', 'Ines', 'Leo', 'Maya', 'Owen', 'Nina', 'Felix', 'Clara', 'Hugo', 'Zoe', 'Theo', 'Ava', 'Ethan', 'Isla', 'Mason'];
const LAST = ['Whitfield', 'Okafor', 'Lindqvist', 'Moreau', 'Castillo', 'Banerjee', 'Hartmann', 'Takeda', 'Novak', 'Delgado', 'Fairchild', 'Iyer', 'Sandoval', 'Brennan', 'Kowalski', 'Mahajan', 'Quintero', 'Ashby', 'Rinaldi', 'Chandra', 'Verma', 'Holloway', 'Pereira', 'Sutherland', 'Nakamura', 'Duffy', 'Bhatt', 'Ferreira', 'Langley', 'Osei'];
const CO_A = ['Harborline', 'Brightwater', 'Summit Ridge', 'Lumen', 'Cedarpoint', 'Ironwood', 'Bluepeak', 'Stonebridge', 'Maplecrest', 'Oakhaven', 'Silverlake', 'Redfern', 'Tidewater', 'Foxglove', 'Pinegate', 'Copperfield', 'Larkspur', 'Westmere', 'Aldergrove', 'Kestrel Bay', 'Marlow', 'Fernhill', 'Highmoor', 'Quillon', 'Driftwood', 'Ashgrove', 'Veridian Park', 'Thornbury'];
const CO_B = ['Group', 'Health', 'Logistics', 'Foods', 'Energy', 'Financial', 'Retail', 'Mutual', 'Industries', 'Insurance', 'Media', 'Manufacturing'];
const THEMES = ['Data Platform Migration', 'Analytics Modernization', 'ML Feature Store Build', 'Cloud Cost Optimization', 'Customer 360 Rollout', 'Data Governance Framework', 'Lakehouse Foundation', 'Streaming Ingestion Pipeline', 'BI Dashboard Refresh', 'Data Quality Program', 'MLOps Enablement', 'Warehouse Consolidation', 'Self-Service Analytics', 'Master Data Hub', 'Forecasting Accelerator', 'Security and Access Review', 'Reporting Automation', 'Platform Operations Support', 'Pricing Analytics', 'Supply Chain Visibility'];
const ROLES = ['Data Engineer', 'Senior Data Engineer', 'Solutions Architect', 'Analytics Engineer', 'ML Engineer', 'QA Engineer', 'Technical Lead'];
const PRACTICES = ['Data Engineering', 'Analytics', 'ML and AI', 'Cloud Platform'];
const REGIONS = ['US', 'India', 'Latam'];
const FIXED = ['Fixed Term', 'Fixed Deliverable', 'Fixed Capacity'];

const MANAGERS = [
  ['Avery Collins', 'US'], ['Jordan Reyes', 'US'], ['Morgan Ellis', 'US'],
  ['Priya Raman', 'India'], ['Rohan Mehta', 'India'],
  ['Camila Duarte', 'Latam'], ['Mateo Silva', 'Latam']
];

function generate(seed) {
  const R = mulberry32(seed >>> 0);
  const rnd = (a, b) => a + R() * (b - a);
  const int = (a, b) => Math.floor(rnd(a, b + 1));
  const chance = p => R() < p;
  const pick = arr => arr[Math.floor(R() * arr.length)];
  const T = todayN(), mon = T - wdOf(T);
  const money = n => Math.round(n);
  const r2 = n => Math.round(n * 100) / 100;

  /* ---- people ---- */
  const used = new Set(MANAGERS.map(m => m[0]));
  const fullName = () => { for (let k = 0; k < 500; k++) { const n = pick(FIRST) + ' ' + pick(LAST); if (!used.has(n)) { used.add(n); return n; } } return 'Person ' + used.size; };
  const mapping = [], pms = [];
  MANAGERS.forEach(([m, region]) => {
    const team = [];
    const n = int(4, 6);
    if (m === 'Avery Collins') team.push(m);
    for (let i = team.length; i < n; i++) team.push(fullName());
    team.forEach(p => {
      const roll = R(), q = roll < 0.3 ? 0.08 : roll < 0.68 ? 0.5 : 1;
      pms.push({ name: p, mgr: m, q });
      mapping.push([m, p, pick(REGIONS), region]);
    });
  });
  const resources = Array.from({ length: 70 }, fullName);

  /* ---- projects ---- */
  let pid = 1000, lastAccount = '';
  const usedCo = new Set();
  const company = () => { for (let k = 0; k < 800; k++) { const c = pick(CO_A) + ' ' + pick(CO_B); if (!usedCo.has(c)) { usedCo.add(c); return c; } } return 'Company ' + usedCo.size; };
  const projName = () => { const co = company(); lastAccount = co; return pick(THEMES) + ' \u2014 ' + co; };
  const projects = [], planned = [];
  const STATUS_NOTES = {
    Green: ['On track. Milestone demos accepted by the client and no open blockers.', 'Delivery is steady and the team is meeting sprint goals.', 'Scope, schedule and budget are aligned with the plan.'],
    Yellow: ['Scope clarification is pending with the client; mitigation is planned for the next sprint.', 'Two deliverables are slipping by a few days; a recovery plan is in progress.', 'Resource ramp-up is slower than planned; staffing request raised.'],
    Red: ['A critical dependency is delayed; an escalation is open and the recovery plan is under review.', 'Client sign-off is overdue and blocks the next phase; executive sponsor engaged.', 'Budget burn is ahead of delivery; a change request is being prepared.']
  };
  pms.forEach(pm => {
    const n = int(2, 5);
    for (let i = 0; i < n; i++) {
      const q = pm.q, id = 'PRJ-' + (++pid);
      let stage = chance(0.22 * q) ? 'At Risk' : chance(0.05) ? 'On Hold' : 'In Progress';
      let status = stage === 'At Risk' ? (chance(0.6) ? 'Red' : 'Yellow') : chance(0.5 * q) ? (chance(0.35) ? 'Red' : 'Yellow') : 'Green';
      const start = T - int(40, 420);
      let end = start + int(150, 520);
      if (chance(0.12 * q)) end = T - int(2, 50); else end = Math.max(end, T + int(15, 220));
      const bill = chance(0.62) ? 'Time and Materials' : pick(FIXED);
      const bookings = int(90, 1400) * 1000;
      let billings = Math.round(bookings * rnd(0.15, 0.92) / 100) * 100;
      if (chance(0.07 * q)) billings = Math.round(bookings * rnd(1.0, 1.08) / 100) * 100;
      const p = { id, name: projName(), pm: pm.name, q, stage, status, start, end, bill, tm: bill === 'Time and Materials', bookings, billings,
        account: lastAccount, practice: pick(PRACTICES), note: pick(STATUS_NOTES[status]), asg: [] };
      const na = int(2, 5);
      for (let k = 0; k < na; k++) {
        const list = int(105, 235), s = Math.min(Math.max(start, T - int(10, 200)), end - 5);
        p.asg.push({ res: pick(resources), role: pick(ROLES), start: s, end: Math.max(s + 5, Math.min(end, s + int(90, 300))), bill: list, list, otd: 0 });
      }
      projects.push(p);
    }
  });
  // projects starting soon (assignment starts earlier than the project does)
  const future = [];
  pms.forEach(pm => { if (chance(0.1 * pm.q)) { const c = projects.filter(p => p.pm === pm.name && p.stage === 'In Progress' && p.end > T + 60); if (c.length) { const p = pick(c); p.start = T + int(8, 45); p.status = 'Green'; p.futureStart = true; future.push(p); } } });
  pms.forEach(pm => { if (chance(0.25 * pm.q)) planned.push({ name: projName(), pm: pm.name, start: T - int(3, 40), practice: pick(PRACTICES), bill: pick(['Time and Materials'].concat(FIXED)) }); });

  const tabs = {};
  const tab = (name, columns, rows, blank) => { tabs[name] = { columns, rows, blankWhenEmpty: !!blank }; };

  tab('EL Team Mapping', ['Reporting Manager Name', 'Reportee’s Name', 'Reportee’s Region', 'Reporting Manager’s Region'], mapping);

  /* ---- Project Status ---- */
  tab('Project Status', ['Project Name', 'Project Manager', 'Stage', 'Billing Type', 'Start Date', 'Project Status', 'Project Status Notes', 'Project end date'],
    projects.map(p => [p.name, p.pm, p.stage, p.bill, iso(p.start), p.status, p.note, iso(p.end)]));

  /* ---- Projects Crossed end date ---- */
  tab('Projects Crossed end date', ['Project Name', 'Project Manager', 'End Date', '$ Remaining', 'Stage', 'Practice', 'Billing Type'],
    projects.filter(p => p.end <= T && p.stage !== 'On Hold').sort((a, b) => b.end - a.end)
      .map(p => [p.name, p.pm, iso(p.end), Math.max(0, p.bookings - p.billings), p.stage, p.practice, p.bill]), true);

  /* ---- Planned Overdue-Start ---- */
  tab('Planned Overdue-Start', ['Project Name', 'Project Manager', 'Start Date', 'Stage', 'Practice', 'Billing Type'],
    planned.sort((a, b) => a.start - b.start).map(p => [p.name, p.pm, iso(p.start), 'Planned', p.practice, p.bill]), true);

  /* ---- Project Billings ---- */
  tab('Project Billings', ['Project Name', 'Project Manager', 'Stage', 'Billing Type', 'Bookings', 'Billings'],
    projects.map(p => [p.name, p.pm, p.stage, p.bill, p.bookings, p.billings]));

  /* ---- EAC Variance (time and materials, in progress / at risk) ---- */
  tab('EAC Variance', ['Project Name', 'Project Manager', 'Project Start Date', 'Project End Date', 'Booking Value', 'EAC', 'EAC Variance', 'EAC Variance %'],
    projects.filter(p => p.tm && p.stage !== 'On Hold').map(p => {
      let v = chance(0.45 * p.q + 0.1) ? int(1200, 70000) * (chance(0.55) ? 1 : -1) : int(-900, 900);
      v = Math.max(-p.bookings * 0.4, v);
      const eac = p.bookings + v;
      return [p.name, p.pm, iso(p.start), iso(p.end), p.bookings, money(eac), money(v), (v / p.bookings * 100).toFixed(1) + '%'];
    }).sort((a, b) => parseFloat(b[7]) - parseFloat(a[7])));

  /* ---- RAID Log ---- */
  const RAID_NAMES = {
    risk: ['Key engineer availability', 'Source system access delayed', 'Data volume higher than estimated', 'Vendor licence renewal timing', 'Scope creep on reporting layer'],
    assumption: ['Client provides sandbox access by kickoff', 'Source schemas remain stable', 'Business owners available for UAT', 'Cloud budget approved for the phase'],
    issue: ['Pipeline failures on nightly load', 'Missing test data for edge cases', 'Approval workflow blocked', 'Environment capacity shortfall'],
    dependency: ['Network firewall change request', 'Upstream team API release', 'Security review sign-off', 'Master data cleanse by client']
  };
  const PREF = { risk: 'R', assumption: 'A', issue: 'I', dependency: 'D' };
  const raidCols = ['Project Name', 'Project Manager', 'Project ID', 'Project Stage', 'RAID Type', 'RAID Number', 'Name', 'Description', 'Mitigation / Action Plan', 'Likelihood', 'Impact', 'Priority', 'Severity', 'Status', 'Date Raised', 'Closed Date', 'Owner', 'Linked Risk / Issue', 'Comments'];
  const raidRows = [];
  projects.forEach(p => {
    if (!chance(0.8)) return;
    const n = int(1, 6); let seq = 0;
    for (let i = 0; i < n; i++) {
      const type = pick(['risk', 'risk', 'assumption', 'issue', 'dependency']);
      const open = chance(0.55 * p.q + 0.06);
      const status = open ? pick(['Open', 'Open', 'In Progress']) : pick(['Closed', 'Closed - No action needed', 'Resolved']);
      const lik = int(1, 5), imp = int(1, 5), sev = lik * imp;
      const raised = T - int(5, 150);
      const nm = pick(RAID_NAMES[type]);
      raidRows.push([p.name, p.pm, p.id, p.stage, type[0].toUpperCase() + type.slice(1), PREF[type] + '-' + String(++seq).padStart(3, '0'), nm,
        nm + ' may affect the delivery plan if not addressed.', open ? 'Owner to confirm a mitigation date with the project team at the next checkpoint.' : 'Addressed with the client; no further action.',
        lik, imp, sev >= 15 ? 'High' : sev >= 8 ? 'Medium' : 'Low', sev, status, iso(raised), open ? '' : iso(Math.min(T, raised + int(5, 60))),
        chance(0.88) ? pick(resources) : '', type === 'issue' && chance(0.4) ? 'R-001' : '', open && chance(0.5) ? 'Reviewed in weekly status; no change.' : '']);
    }
  });
  tab('RAID Log', raidCols, raidRows);

  /* ---- Open Resource Requests ---- */
  const rr = []; let rrn = 1200;
  projects.forEach(p => { if (p.stage !== 'On Hold' && chance(0.18 * p.q + 0.02)) for (let i = 0, k = int(1, 2); i < k; i++) {
    const s = T + int(-10, 40);
    rr.push([p.name, p.pm, p.stage, 'RR-' + (++rrn), pick(['Draft', 'Hold']), pick(ROLES), iso(s), iso(s + int(60, 200)), int(160, 900), chance(0.4) ? pick(resources) : '', p.practice, pick(REGIONS)]); } });
  tab('Open Resource Requests', ['Project Name', 'Project Manager', 'Project Stage', 'Resource Request', 'RR Status', 'Resource Role', 'Start Date', 'End Date', 'SOW Hours', 'Held Resource', 'Practice', 'Region'],
    rr.sort((a, b) => a[0].localeCompare(b[0])), true);

  /* ---- Assignment Start / End ---- */
  const aStart = [];
  future.forEach(p => p.asg.slice(0, int(1, 2)).forEach(a => aStart.push([p.name, p.stage, iso(p.start), p.pm, a.res, iso(p.start - int(2, 14))])));
  tab('Assignment Start Date', ['Project Name', 'Project Stage', 'Project Start Date', 'Project Manager', 'Assigned Resource', 'Assignment Start Date'],
    aStart.sort((a, b) => a[2].localeCompare(b[2])), true);
  const aEnd = [];
  projects.forEach(p => { if (p.stage !== 'On Hold' && p.end > T && chance(0.16 * p.q)) { const a = pick(p.asg), ae = p.end + int(3, 45);
    aEnd.push([p.name, p.pm, p.stage, iso(p.end), a.res, 'AS-' + int(10000, 99999), pick(['Scheduled', 'Scheduled', 'Tentative']), chance(0.8) ? 'Yes' : 'No', iso(a.start), iso(ae), ae - p.end]); } });
  tab('Assignment End Date', ['Project Name', 'Project Manager', 'Project Stage', 'Project End Date', 'Assigned Resource', 'Assignment', 'Assignment Status', 'Billable', 'Assignment Start Date', 'Assignment End Date', 'Days Beyond Project End'],
    aEnd.sort((a, b) => a[0].localeCompare(b[0])), true);

  /* ---- Rate Card Validation (T&M) ---- */
  const rc = [];
  projects.filter(p => p.tm && p.stage !== 'On Hold').forEach(p => {
    const projOtd = chance(0.3) ? pick([0.05, 0.08, 0.1, 0.12]) : 0;
    p.asg.forEach(a => {
      let bill, list = a.list, otd = projOtd, status = 'OK', finding, expected;
      expected = r2(list * (1 - otd));
      bill = expected;
      finding = otd ? 'OTD applied correctly' : 'Standard T&M, no OTD - Bill = List';
      if (chance(0.12 * p.q)) {
        const kind = pick(['higher', 'higher', 'noOtd', 'below', 'review', 'zero']);
        if (kind === 'higher') { bill = list + int(8, 30); status = 'Critical'; finding = 'Bill Rate is higher than List Rate (List must be >= Bill)'; }
        else if (kind === 'zero') { bill = 0; status = 'Critical'; finding = 'Bill Rate is $0 - hours on this assignment will not bill'; }
        else if (kind === 'noOtd') { otd = otd || 0.1; expected = r2(list * (1 - otd)); bill = list; status = 'Critical'; finding = `Project has a ${(otd * 100).toFixed(2)}% OTD but no discount is applied here - Bill should be ${expected.toFixed(2)}`; }
        else if (kind === 'below') { otd = 0; expected = list; bill = r2(list * 0.93); status = 'Warning'; finding = 'Bill is below List but the Opportunity has no OTD - verify the discount is documented'; }
        else { bill = r2(list * 0.9); status = 'Review'; finding = 'Discount differs from project OTD - Linked opportunity amounts do not reconcile to Bookings - verify the Opportunity set before correcting rates'; }
      }
      const implied = list && bill ? ((1 - bill / list) * 100).toFixed(2) + '%' : '';
      rc.push([p.name, p.pm, a.res, a.role, iso(a.start), iso(a.end), bill, list, (otd * 100).toFixed(2) + '%', expected, implied, status, finding]);
    });
  });
  tab('Rate Card Validation', ['Project Name', 'Project Manager', 'Resource', 'Role', 'Assignment Start Date', 'Assignment End Date', 'Bill Rate', 'List Rate', 'Opp OTD %', 'Expected Bill Rate', 'Implied Discount %', 'Status', 'Finding'],
    rc.sort((a, b) => ({ Critical: 0, Review: 1, Warning: 2, OK: 3 }[a[11]] - { Critical: 0, Review: 1, Warning: 2, OK: 3 }[b[11]]) || a[0].localeCompare(b[0])));

  /* ---- FB Bill Rate Validation ---- */
  const url = (kind, id) => 'https://sample.invalid/' + kind + '/' + id;
  const fbb = [];
  projects.filter(p => !p.tm && p.stage !== 'On Hold').forEach(p => p.asg.slice(0, int(2, 4)).forEach((a, i) => {
    const bad = chance(0.12 * p.q);
    fbb.push([p.name, p.pm, p.account, p.stage, a.res, a.role, 'AS-' + int(10000, 99999), 'Scheduled', 'Yes', iso(a.start), iso(a.end), bad ? int(60, 190) : 0, int(120, 1400),
      bad ? 'Fix required' : 'All good', bad ? 'Set the assignment bill rate to $0 on this fixed-bid project.' : '', url('assignment', p.id + '-' + i), url('project', p.id)]);
  }));
  tab('FB Bill Rate Validation', ['Project Name', 'Project Manager', 'Account', 'Stage', 'Resource', 'Role', 'Assignment Name', 'Assignment Status', 'Is Billable', 'Assignment Start', 'Assignment End', 'Bill Rate (should be 0)', 'Scheduled Hours', 'Validation Result', 'Required Fix', 'Assignment Link', 'Project Link'],
    fbb.sort((a, b) => a[0].localeCompare(b[0])));

  /* ---- Missed milestone ---- */
  const ms = [];
  projects.forEach(p => { if (p.stage !== 'At Risk' && p.stage !== 'On Hold' && chance(0.13 * p.q)) { const d = int(4, 75);
    ms.push([p.name, p.stage, pick(['Phase 1 Delivery', 'Design Sign-off', 'UAT Completion', 'Go-live Readiness', 'Platform Handover']), int(18, 240) * 500, p.pm, iso(T - d), d]); } });
  tab('Missed milestone', ['Project Name', 'Project Stage', 'Milestone Name', 'Milestone Value', 'Project Manager', 'Target Date', 'Days Passed'], ms.sort((a, b) => b[6] - a[6]), true);

  /* ---- PO (time and materials) ---- */
  const po = [];
  projects.filter(p => p.tm && p.stage !== 'On Hold').forEach(p => {
    const r = R(); let sev = 'OK', finding = 'Purchase order is uploaded and the invoice configuration matches the budget.', inv = 'OK', bud = 'OK', poUp = 'Yes', poSt = 'Received';
    if (r < 0.1 * p.q) { sev = 'Critical'; poUp = 'No'; poSt = 'Missing'; inv = 'Invoice configuration references a missing PO'; finding = 'PO is missing - upload it before the next billing run.'; }
    else if (r < 0.22 * p.q) { sev = 'Warning'; bud = 'PO budget is lower than remaining bookings'; finding = 'PO budget does not cover the remaining bookings - confirm with the client.'; }
    else if (r < 0.3) { sev = 'Info'; poSt = 'Pending'; finding = 'PO renewal expected next month - no action yet.'; }
    po.push([p.name, p.pm, p.id, p.stage, poUp, poUp === 'Yes' ? iso(p.start + int(0, 20)) : '', 'N/A', poSt, poUp === 'Yes' ? 'PO-' + int(40000, 59999) : '', pick(['Monthly in arrears', 'Bi-weekly', 'Milestone based']),
      chance(0.4) ? 'Include the PO number on every invoice.' : '', inv, bud, sev, finding]);
  });
  tab('PO', ['Project Name', 'Project Manager', 'Project ID', 'Stage', 'PO Uploaded', 'PO Received Date', 'Partner PO Uploaded', 'PO Status', 'Budget PO # (Customer Reference)', 'Billing Method', 'Customer Notes for Invoice', 'Invoice Config Check', 'Budget Check', 'Severity', 'Finding'],
    po.sort((a, b) => ({ Critical: 0, Warning: 1, Info: 2, OK: 3 }[a[13]] - { Critical: 0, Warning: 1, Info: 2, OK: 3 }[b[13]]) || a[0].localeCompare(b[0])));

  /* ---- FB Margin ---- */
  const fbm = [];
  projects.filter(p => !p.tm && p.stage !== 'On Hold').forEach(p => {
    const B = p.bookings, soldM = rnd(0.28, 0.42), soldCost = B * (1 - soldM);
    const r = R(); let delta;
    if (r < 0.08 * p.q) delta = rnd(0.12, 0.25); else if (r < 0.28 * p.q) delta = rnd(0.02, 0.1); else delta = -rnd(0.0, 0.1);
    const planned = soldCost * (1 + delta), saving = soldCost - planned, plannedM = (B - planned) / B;
    const tier = saving < -0.08 * B ? 'Critical - cost reduction needed' : saving < 0 ? 'Cost reduction needed' : 'Additional savings';
    const actual = planned * rnd(0.25, 0.75);
    fbm.push([p.name, p.pm, tier, (soldM * 100).toFixed(1) + '%', (plannedM * 100).toFixed(1) + '%', r2((plannedM - soldM) * 100), money(saving), p.account, p.bill, p.stage, iso(p.start), iso(p.end),
      B, Math.min(p.billings, B), Math.max(0, B - p.billings), money(soldCost), money(planned), money(actual), money(planned - actual), money(planned)]);
  });
  tab('FB Margin', ['Project Name', 'Project Manager', 'Margin Bridge', 'Sold Margin %', 'Current Planned Margin %', 'Margin Variance (pts)', 'Savings / (Loss) $', 'Account', 'Billing Type', 'Stage', 'Start Date', 'End Date', 'Booking Amount', 'Invoiced So Far', 'Budget Left', 'Sold Cost', 'Current Planned Cost', 'Actual Cost', 'Remaining Cost', 'Forecasted Cost'],
    fbm.sort((a, b) => a[6] - b[6]));

  /* ---- Timecards (current month, time and materials) ---- */
  const CLS = [
    ['Approved but NOT Submitted', 'Critical', 'Blocks billing - set status back to Submitted, save, then re-approve.', 'Yes', 'No', 'Yes', 'Approved'],
    ['Approved but NOT in Financials', 'Critical', "Tick 'Include In Financials' on the timecard; escalate to the system admin only if already ticked.", 'Yes', 'Yes', 'No', 'Approved'],
    ['Submitted Not Approved', 'Warning', 'PM must approve before the month-end deadline.', 'Yes', 'No', 'No', 'Submitted'],
    ['Saved Not Submitted', 'Info', 'Resource must submit; PM cannot approve until submitted.', 'No', 'No', 'No', 'Saved'],
    ['Rejected', 'Critical', 'Resource must correct and re-submit.', 'No', 'No', 'No', 'Rejected']
  ];
  const tcRows = []; let tcn = 410000;
  const monthStart = (() => { const d = new Date(T * MS); return Math.round(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) / MS); })();
  projects.filter(p => p.tm && p.stage !== 'On Hold').forEach(p => {
    p.asg.slice(0, int(2, 3)).forEach(a => {
      [mon - 14, mon - 7].forEach(ws => {
        const we = ws + 6; let inMonth = 0;
        for (let d = ws; d <= ws + 4; d++) if (d >= monthStart && d <= T) inMonth += 8;
        if (inMonth === 0 || ws + 4 < p.start || ws > p.end) return;
        const bad = chance(0.11 * p.q);
        const c = bad ? pick(CLS) : ['In Financials', 'OK', '', 'Yes', 'Yes', 'Yes', 'Approved'];
        const billed = !bad && chance(0.15) ? 'Yes' : 'No';
        tcRows.push([p.name, p.pm, 'Timecard Review', a.res, 'TC-' + (++tcn), iso(ws), iso(we), c[6], c[3], c[4], c[5], billed, 40, inMonth, a.bill, inMonth * a.bill, c[0], '', '', c[1], c[2]]);
      });
    });
    if (chance(0.05)) { const a = p.asg[0]; tcRows.push([p.name, p.pm, 'Billing Gap', a.res, 'TC-' + (++tcn), iso(mon - 14), iso(mon - 8), 'Approved', 'Yes', 'Yes', 'Yes', 'No', 40, 16, a.bill, 16 * a.bill, 'In Financials', '', '', 'Warning', 'Billing gap for the period.']); }
  });
  tab('Timecards', ['Project Name', 'Project Manager', 'Check', 'Resource', 'Timecard', 'Week Start', 'Week End', 'TC Status', 'Submitted', 'Approved', 'In Financials', 'Billed', 'Total Hours', 'In-Month Hours', 'Bill Rate', 'In-Month Amount', 'Classification', 'Hours Check', 'Rate Check', 'Severity', 'Notes'],
    tcRows.sort((a, b) => ({ Critical: 0, Warning: 1, Info: 2, OK: 3 }[a[19]] - { Critical: 0, Warning: 1, Info: 2, OK: 3 }[b[19]]) || a[0].localeCompare(b[0])));

  /* ---- Missed Timecards (last completed week) ---- */
  const lastMon = mon - 7, mt = [];
  projects.filter(p => p.stage !== 'On Hold' && p.start < lastMon && p.end >= lastMon + 4).forEach(p => {
    if (!chance(0.22 * p.q)) return;
    p.asg.slice(0, int(1, 2)).forEach(a => {
      const whole = chance(0.4), days = whole ? [0, 1, 2, 3, 4] : [0, 1, 2, 3, 4].sort(() => R() - 0.5).slice(0, int(1, 3)).sort();
      days.forEach(d => mt.push([p.name, p.pm, a.res, iso(lastMon), iso(lastMon + 6), iso(lastMon + d), DAYS[d], 8,
        whole ? 'No timecard submitted for the week' : 'Timecard submitted, but no hours on this date', whole ? 'Not created' : pick(['Saved', 'Submitted'])]));
    });
  });
  tab('Missed Timecards', ['Project Name', 'Project Manager', 'Resource Name', 'Week Start', 'Week End', 'Date Timecard Not Submitted', 'Day', 'Scheduled Hours', 'Gap Type', 'Timecard Status (Week)'],
    mt, true);

  /* ---- FB Timecard Validation ---- */
  const fbt = [];
  projects.filter(p => !p.tm && p.stage !== 'On Hold').forEach(p => p.asg.slice(0, int(1, 3)).forEach((a, i) => {
    const bad = chance(0.1 * p.q), hrs = 40, rate = bad ? a.bill : 0;
    fbt.push([p.name, p.pm, p.account, p.stage, a.res, 'Scheduled', 0, 'TC-' + (++tcn), pick(['Approved', 'Submitted']), iso(mon - 14), iso(mon - 8), hrs, rate, rate * hrs, bad && chance(0.3) ? 'Yes' : 'No', 'Yes',
      bad ? 'Fix required' : 'All good', bad ? 'Timecard rate was copied from a prior billable assignment.' : '', bad ? 'Set the timecard bill rate to $0 and refresh the amounts.' : '', url('timecard', tcn), url('project', p.id)]);
  }));
  tab('FB Timecard Validation', ['Project Name', 'Project Manager', 'Account', 'Stage', 'Resource', 'Assignment Status', 'Assignment Bill Rate', 'Timecard Name', 'Timecard Status', 'Week Start', 'Week End', 'Total Hours', 'Timecard Bill Rate (should be 0)', 'Total Billable Amount (should be 0)', 'Billed', 'Include In Financials', 'Validation Result', 'Likely Root Cause', 'Required Fix', 'Timecard Link', 'Project Link'],
    fbt.sort((a, b) => a[0].localeCompare(b[0])));

  return { tabs, takenAt: new Date().toISOString() };
}

root.SampleData = { generate, INITIAL_SEED: 20260101 };
})(window);
