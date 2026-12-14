/* Sample-data generator for the Project Hub demo.
   Everything on the page is randomly generated here, in the browser, from a seeded PRNG (mulberry32).
   The first view always uses the same seed (SEED0); Refresh uses a new one. Dates are offsets from "today"
   (TODAY comes from core.js), so nothing ever looks stale. The output has the same shape the page code reads
   (project, items, risks, updates, status, finance, standup, discovery, engineers, log).
   Money is not invented field by field: the generator creates assignments, schedules, holidays and timecards,
   and the page's own finance maths (fin.js) turns them into budget, burn, forecast and chart series. */
const Gen = (() => {
  const CLIENT = 'Harborline Group', CS = 'Harborline', US = 'Fairwind', PROJECT = 'Harborline - People Data Hub Rollout';
  const VENDORS = ['Cobalt Integrations', 'Ridgeway Systems'], IT = 'Harborline IT';
  const SEED0 = 20261214;

  function rng(seed) {
    let a = seed >>> 0;
    const next = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
    const pick = arr => arr[Math.floor(next() * arr.length)];
    const chance = p => next() < p;
    const shuffle = arr => { const o = [...arr]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
    return {next, int, pick, chance, shuffle};
  }

  const pad = n => String(n).padStart(2, '0');
  const isoOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const at = n => new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + n);
  const iso = n => isoOf(at(n));
  const dm = n => at(n).toLocaleDateString('en-GB', {day: 'numeric', month: 'short'});
  const isWk = n => { const d = at(n).getDay(); return d > 0 && d < 6; };
  const wkBack = n => { while (!isWk(n)) n--; return n; };
  const wkFwd = n => { while (!isWk(n)) n++; return n; };
  const fn = s => String(s).split(' ')[0];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const ex = slug => `https://example.com/sample/${slug}`;
  const tzf = (d, z, o) => d.toLocaleString('en-GB', Object.assign({timeZone: z}, o));

  const FIRST = ['Alex', 'Jordan', 'Taylor', 'Morgan', 'Riley', 'Casey', 'Avery', 'Quinn', 'Rowan', 'Sage', 'Devon', 'Harper', 'Emerson', 'Finley', 'Hayden', 'Jamie', 'Kendall', 'Logan', 'Marlowe', 'Noel', 'Parker', 'Reese', 'Sasha', 'Tatum', 'Blair', 'Cameron', 'Dana', 'Elliot', 'Frankie', 'Indigo', 'Jules', 'Lane', 'Mika', 'Nico', 'Oakley', 'Peyton', 'Remy', 'Skyler', 'Arden', 'Briar'];
  const LAST = ['Ellis', 'Hartwell', 'Okafor', 'Lindqvist', 'Navarro', 'Whitfield', 'Castellano', 'Brennan', 'Aldridge', 'Fairchild', 'Tanaka', 'Volkov', 'Moreau', 'Abernathy', 'Sandoval', 'Kowalski', 'Delacroix', 'Hargrove', 'Ishikawa', 'Prescott', 'Rasmussen', 'Thackeray', 'Underhill', 'Vasquez', 'Winslow', 'Yamamoto', 'Zielinski', 'Calloway', 'Draper', 'Everett', 'Foxworth', 'Montoya', 'Nakashima', 'Oyelaran', 'Pemberton', 'Quillen', 'Rosales', 'Sutherland', 'Tremblay', 'Morrow'];

  /* ======================================================================================
     FINANCE: assignments + schedules + holidays + timecards, then the page's own maths (HubFin.build)
     ====================================================================================== */
  const ROLEOPT = {lead: [[195, 215, 230], [1, 1, 2]], pm: [[115, 125, 135], [2, 3, 4]], tl: [[145, 155, 165], [5, 6, 8]], eng: [[105, 115, 125], [4, 6, 8]], sec: [[150, 165, 175], [1, 2]], ba: [[120, 130, 140], [3, 4, 5]]};

  function makeFinance(seed, proj, crew) {
    const r = rng(seed), HF = HubFin;
    const start = proj.start, end = proj.end, cutoff = HF.mondayOf(iso(0));
    /* two work calendars, each with one or two weekday holidays inside the project */
    const hols = [];
    ['cal-us', 'cal-in'].forEach(cal => {
      const n = r.int(1, 2);
      for (let k = 0; k < n; k++) {
        let d, guard = 0;
        do { d = HF.D(HF.T(start) + r.int(8, Math.max(9, Math.round((HF.T(end) - HF.T(start)) / 864e5) - 6)) * 864e5); guard++; } while ((HF.dow(d) === 0 || HF.dow(d) === 6 || hols.some(h => h.cal === cal && h.date === d)) && guard < 50);
        hols.push({cal, date: d, name: cal === 'cal-us' ? r.pick(['Founders Day', 'Spring Observance', 'Harvest Day']) : r.pick(['Festival Day', 'Regional Holiday', 'Foundation Day']), hours: 0});
      }
    });
    const holSet = cal => new Set(hols.filter(h => h.cal === cal).map(h => h.date));
    /* pick rates and hours per day until the weekly spend sits in a range that suits the chart */
    let pickRole, weekly = 0, tries = 0;
    do {
      pickRole = {};
      Object.entries(ROLEOPT).forEach(([k, [rates, hrs]]) => { pickRole[k] = {rate: r.pick(rates), hpd: r.pick(hrs)}; });
      weekly = Object.values(pickRole).reduce((s, v) => s + v.rate * v.hpd * 5, 0);
      tries++;
    } while ((weekly < 9800 || weekly > 12400) && tries < 400);
    const order = ['lead', 'pm', 'tl', 'eng', 'sec', 'ba'];
    const asg = order.map((k, i) => {
      const c = crew[k], v = pickRole[k];
      const late = (k === 'eng' || k === 'sec') && r.chance(0.5);
      const a = {id: 'asg-' + (i + 1), key: k, name: c.name, cal: c.cal, rate: v.rate, start: late ? HF.D(HF.T(start) + 7 * 864e5) : start, end, sched: 'sch-' + (i + 1), h: [0, v.hpd, v.hpd, v.hpd, v.hpd, v.hpd, 0]};
      return a;
    });
    /* scheduled hours per assignment (holidays removed) */
    const schedHrs = a => { let h = 0; for (let t = HF.T(a.start); t <= HF.T(a.end); t += 864e5) h += HF.dayHours(a, HF.D(t), [], holSet(a.cal)); return h; };
    asg.forEach(a => { a.sold = schedHrs(a); });
    const scen = r.pick(['ontrack', 'ontrack', 'ontrack', 'pace', 'pace', 'sched', 'sched']);
    asg.forEach(a => {
      a.planned = scen === 'pace' ? Math.round(a.sold * 1.05) : a.sold;
      if (scen === 'sched' && a.key === 'tl') a.planned = Math.round(a.sold * 0.86);
    });
    const budget = Math.round(asg.reduce((s, a) => s + a.planned * a.rate, 0) * 100) / 100;
    const plannedHours = asg.reduce((s, a) => s + a.planned, 0);

    /* timecards: one per person per completed week (week ending Saturday). Hours follow the schedule. */
    const weeksList = []; for (let t = HF.T(start); HF.D(t) < cutoff; t += 7 * 864e5) weeksList.push(HF.D(t));
    const holdBack = r.chance(0.4);
    const unapproved = holdBack ? r.pick(asg).name : null;
    const buildWith = shave => {
      const rr = rng(seed ^ 0x51ed);
      const tcs = [];
      weeksList.forEach((wk, wi) => {
        asg.forEach(a => {
          let h = 0;
          for (let k = 0; k < 7; k++) { const d = HF.D(HF.T(wk) + k * 864e5); if (d >= a.start && d <= a.end) h += HF.dayHours(a, d, [], holSet(a.cal)); }
          if (!h) return;
          const last2 = wi >= weeksList.length - 2;
          let f;
          if (scen === 'pace') f = last2 ? 1.15 + rr.next() * 0.1 : 0.97 + rr.next() * 0.08;
          else if (scen === 'sched') f = 0.97 + rr.next() * 0.05;
          else f = (wi === 0 ? 0.8 : 0.9) + rr.next() * 0.1 - shave;
          const hours = Math.max(0.5, Math.round(h * f * 2) / 2);
          const lastWeek = wi === weeksList.length - 1;
          tcs.push({name: a.name, end: HF.D(HF.T(wk) + 5 * 864e5), status: lastWeek && a.name === unapproved ? 'Submitted' : 'Approved', hours, amount: Math.round(hours * a.rate * 100) / 100, include: true});
        });
      });
      const billings = Math.round(tcs.filter(t => t.status === 'Approved').reduce((s, t) => s + t.amount, 0) * 100) / 100;
      const raw = {
        project: {name: PROJECT, id: 'sample-project', budget, billings, start, end, plannedHours, billingType: 'Time and Materials'},
        assignments: asg.map(a => ({id: a.id, name: a.name, cal: a.cal, rate: a.rate, planned: a.planned, start: a.start, end: a.end, sched: a.sched, h: a.h})),
        timecards: tcs, exceptions: [], holidays: hols
      };
      return {raw, fin: HF.build(raw, iso(0))};
    };
    let out = buildWith(0), shave = 0;
    /* an "on track" project must really be on track by both measures */
    while (scen === 'ontrack' && (out.fin.eacScheduled > budget || out.fin.eacPace > budget) && shave < 0.3) { shave += 0.03; out = buildWith(shave); }
    out.fin.scenario = scen;
    return {finance: out.fin, raw: out.raw, scenario: scen};
  }

  /* ======================================================================================
     THE WHOLE HUB
     ====================================================================================== */
  function make(seed, opts = {}) {
    const r = rng(seed);
    const fresh = !!opts.refreshed;

    /* ---------- cast: unique fictional names ---------- */
    const fs = r.shuffle(FIRST), ls = r.shuffle(LAST); let ni = 0;
    const person = () => { const n = `${fs[ni]} ${ls[ni]}`; ni++; return n; };
    const c = {};
    ['spon', 'po', 'hr', 'hris', 'eng', 'scr', 'bi', 'sec', 'edm', 'biz'].forEach(k => { c[k] = person(); });
    ['lead', 'pm', 'tl', 'eng2', 'se', 'ba'].forEach(k => { c[k] = person(); });
    const L = fn(c.lead), PM = fn(c.pm), TL = fn(c.tl), EN = fn(c.eng2), SE = fn(c.se), BA = fn(c.ba);
    const team = [
      {name: c.spon, side: CS, role: 'Oversees delivery'}, {name: c.po, side: CS, role: 'Product owner'}, {name: c.hr, side: CS, role: 'Corporate HR, business priorities'},
      {name: c.biz, side: CS, role: 'Business'}, {name: c.hris, side: CS, role: 'HRIS lead, source HR system'}, {name: c.eng, side: CS, role: 'Engineering, warehouse and models'},
      {name: c.scr, side: CS, role: 'Delivery, scrum master'}, {name: c.bi, side: CS, role: 'HR BI expert'}, {name: c.sec, side: CS, role: 'Data engineer, masking proof of concept'}, {name: c.edm, side: CS, role: 'Enterprise data management'},
      {name: c.lead, side: US, role: 'Principal solutions architect, delivery lead'}, {name: c.pm, side: US, role: 'Program manager'}, {name: c.tl, side: US, role: 'Technical lead'},
      {name: c.eng2, side: US, role: 'Engineer'}, {name: c.se, side: US, role: 'Security and masking'}, {name: c.ba, side: US, role: 'Business analyst'}];

    /* ---------- project dates: week 4 of about 13 ---------- */
    const monThis = (() => { let n = 0; while (at(n).getDay() !== 1) n--; return n; })();
    const startOff = monThis - 21, weeks = r.int(12, 14), endOff = startOff + weeks * 7 - 3;
    const start = iso(startOff), end = iso(endOff);
    const weekNo = Math.floor((0 - startOff) / 7) + 1;
    const project = {name: PROJECT, summary: 'Pilot to bring new source-system HR data into the cloud warehouse, simplify column protection and extend the HR mart. Not a migration.', asOf: iso(0), team};

    /* ---------- finance first, so everything else can agree with it ---------- */
    const crewCal = {lead: 'cal-us', pm: 'cal-in', tl: 'cal-in', eng: 'cal-in', sec: 'cal-in', ba: 'cal-us'};
    const crew = {lead: {name: c.lead, cal: crewCal.lead}, pm: {name: c.pm, cal: crewCal.pm}, tl: {name: c.tl, cal: crewCal.tl}, eng: {name: c.eng2, cal: crewCal.eng}, sec: {name: c.se, cal: crewCal.sec}, ba: {name: c.ba, cal: crewCal.ba}};
    const fin = makeFinance(seed ^ 0x9e3779b9, {start, end}, crew);
    const finance = fin.finance, scen = fin.scenario;

    /* ---------- open items ---------- */
    const spec = [];
    const S_ = (id, side, owner, type, title, thread, p = {}) => spec.push(Object.assign({id, side, owner: Array.isArray(owner) ? owner.join(', ') : owner, type, title, thread}, p));
    const T1 = 'Source feed (export or API)', T2 = 'Data protection and masking', T3 = 'HR mart and models', T4 = 'Access and dev environment', T5 = 'Discovery and planning', T6 = 'Ways of working';
    S_('I1', CS, [c.hr, c.hris, c.po], 'Decision', 'Decide between a bulk export and the REST API for the new HR data', T1, {age: [10, 18], due: null, dep: [['I2', 'The choice is part of the vendor proposal process']], need: 'Ingestion, the final architecture and the timeline all wait on this',
      note: `${CS} leans towards the bulk export. The kickoff asked for an answer in about 1 to 2 weeks. ${US} does not commit to either until ${CS} decides.`});
    S_('I2', 'Vendor', VENDORS, 'Plan', `Get vendor proposals and dates for review calls with ${US}`, T1, {age: [10, 18], due: null, need: 'The decision cannot be made without both proposals', note: 'Both vendors have been asked. Each proposal focuses mainly on the bulk export. Review calls will include the delivery team; no dates yet.'});
    S_('I3', US, [TL, BA], 'Plan', 'Research the source system docs for talent review, succession planning and performance data', T1, {age: [4, 12], due: [2, 8], rel: ['I1'], note: 'The product owner asked for the three datasets to be checked against the vendor documentation before the review calls.'});
    S_('I4', CS, c.sec, 'Question', "Get the masking proof of concept files and a walkthrough", T2, {age: [8, 14], due: [-2, 3], note: 'The proof of concept pushes tag-based masking back into the raw layer. The team has not seen the files yet.'});
    S_('I5', US, [SE, TL], 'Decision', 'Choose the masking approach: tags in the raw layer, or layered encryption plus tags', T2, {age: [5, 11], due: null, dep: [['I4', 'The proof of concept shows what tag-based masking can and cannot do']], note: `${SE} leans to tag-based masking through the layers, with a layered option if ${CS} wants more.`});
    S_('I6', US, [TL, SE], 'Plan', 'Plan to keep raw table structure and replace the old pipeline steps in stored procedures', T2, {age: [3, 9], due: null, dep: [['I5', 'The masking choice decides if the raw structure must stay']], note: 'Needed so column tags and masking can work. Truncate and load may slow full-load tables. Unknown if more than one workflow needs the change; needs data profiling.'});
    S_('I7', CS, c.eng, 'Decision', 'Choose SQL models or stored procedures for the HR mart loads', T3, {age: [9, 17], due: null, need: 'The repo layout and the first sprint stories depend on it', note: 'Both are used in other teams. The delivery team prefers models in a repo with tests; engineering wants to compare run times first.'});
    S_('I8', US, TL, 'Plan', 'Create the repo and model project; decide where new code lives', T3, {age: [6, 12], due: null, dep: [['I7', 'The choice decides the project layout'], ['I9', 'Repo access is needed to create the project']], note: 'Naming, folders and review rules can be drafted before access arrives.'});
    S_('I9', CS, c.eng, 'Admin', `Get repo access for ${TL}`, T4, {age: [3, 8], due: [1, 5], need: `${TL} cannot create the project without it`, note: 'Request raised through the engineering lead. Waiting on an approver.', close: 0.12});
    S_('I10', CS, IT, 'Admin', `Get ${SE}'s remote desktop activation link`, T4, {age: [12, 19], due: [-9, -1], need: `${SE} cannot reach ${CS} systems without it`, note: 'Tickets are open and no link has arrived. Chased twice.', close: 0.12});
    S_('I11', US, PM, 'Admin', `Get a managed laptop image for ${PM}`, T4, {age: [9, 16], due: null, note: 'Not blocking daily work, but needed before sprint reviews on the client network.', close: 0.2});
    S_('I12', US, [TL, L], 'Admin', 'Get the right product group name and re-raise the warehouse access request', T4, {age: [4, 9], due: null, note: 'The first request was declined because the product group name was wrong.'});
    S_('I13', US, TL, 'Admin', `Raise a group request for model-serving access for ${BA}`, T4, {age: [3, 8], due: null, dep: [['I12', 'The same product group name is needed']], note: `${BA} needs it for the HR mart discovery work.`});
    S_('I14', CS, c.hris, 'Admin', `Give ${BA} access to the source system docs and shared files`, T4, {age: [6, 12], due: [-3, 4], note: 'Access to the documentation site and the shared folder with the field lists.', close: 0.2});
    S_('I15', US, EN, 'Decision', 'Decide the approach for synthetic dev data', T4, {age: [8, 15], due: null, need: 'Dev loads are held until the approach is agreed', note: `${EN} shared a proof of concept. Generation from a toolkit is recommended; the approach is not agreed with ${CS} yet.`});
    S_('I16', US, [PM, c.scr], 'Plan', `Hold the business needs session with ${c.hr} and ${c.po}`, T5, {age: [14, 19], closedOff: [-12, -9]});
    S_('I17', US, [PM, TL], 'Plan', 'Build work breakdown and backlog in the tracker', T5, {age: [10, 18], due: [5, 11], note: 'Epics first, then stories after each discovery session. The first sprint cannot start with unready stories.'});
    S_('I18', US, [PM, L], 'Plan', `Redo the delivery timeline with ${L}`, T5, {age: [8, 14], due: [2, 6], dep: [['I1', 'The timeline depends on which feed pattern is chosen']], note: 'Dates will move around the feed decision and the holidays.'});
    S_('I19', US, PM, 'Admin', 'Confirm the weekly status report distribution list', T6, {age: [12, 18], due: null, rel: ['I26'], note: 'Draft list sent to the sponsor for review.', close: 0.3});
    S_('I20', CS, [PM, c.scr], 'Admin', `Create a shared team channel for both teams to work with ${c.hr}`, T6, {age: [4, 9], due: null, note: 'Needs a channel owner on the client side.', close: 0.25});
    S_('I21', US, L, 'Admin', 'Post the transcript and summary of the legacy data flow session', T2, {age: [8, 12], closedOff: [-6, -3]});
    S_('I22', US, BA, 'Admin', 'Share what was heard in Discovery Session 1', T5, {age: [8, 12], closedOff: [-6, -3]});
    S_('I23', US, TL, 'Admin', 'Research the export service and report back', T1, {age: [9, 13], closedOff: [-5, -2], rel: ['I1']});
    S_('I24', CS, IT, 'Admin', `Get ${BA} a working sign-in token and remote desktop login`, T4, {age: [12, 17], closedOff: [-7, -3]});
    S_('I25', US, PM, 'Admin', `Put the Monday and Wednesday technical standup on ${CS} calendars`, T6, {age: [10, 14], closedOff: [-4, -1]});
    S_('I26', US, PM, 'Admin', `Reply to ${fn(c.spon)} with the discovery schedule and a time for the weekly status call`, T6, {age: [1, 3], due: 0, rel: ['I19'], note: `${fn(c.spon)} asked if the first discovery sessions are scheduled and if weekly status calls can be set up. Confirm dates with ${fn(c.scr)} first.`});

    const closedIds = new Set();
    const items = spec.map(p => {
      const age = r.int(p.age[0], p.age[1]);
      const it = {id: p.id, title: p.title, side: p.side, owner: p.owner, type: p.type, status: 'open', due: null, firstSeen: iso(-age), lastSeen: iso(-r.int(0, Math.min(2, age))), closedOn: null,
        dependsOn: [], dependsWhy: {}, relatedTo: p.rel ? p.rel.slice() : [], needFor: p.need || '', note: p.note || '', thread: p.thread, evidence: ''};
      if (p.closedOff || (p.close && r.chance(p.close))) {
        const lo = p.closedOff ? p.closedOff[0] : -Math.min(age - 1, 5), hi = p.closedOff ? p.closedOff[1] : -1;
        const off = Math.max(-age, r.int(Math.min(lo, hi), Math.max(lo, hi)));
        it.status = 'closed'; it.closedOn = iso(Math.min(off, 0)); it.lastSeen = it.closedOn; closedIds.add(p.id);
        it.note = it.note || 'Done and confirmed in the standup.';
      } else if (p.due !== null && p.due !== undefined) it.due = iso(Array.isArray(p.due) ? r.int(p.due[0], p.due[1]) : p.due);
      it._dep = p.dep || [];
      return it;
    });
    items.forEach(it => {
      it._dep.forEach(([id, why]) => { if (!closedIds.has(id) && it.status !== 'closed') { it.dependsOn.push(id); it.dependsWhy[id] = why; } });
      delete it._dep;
      it.relatedTo = it.relatedTo.filter(id => !closedIds.has(id) || it.status === 'closed');
      if (it.status === 'closed' && it.firstSeen > it.closedOn) it.firstSeen = it.closedOn;
      if (it.lastSeen < it.firstSeen) it.lastSeen = it.firstSeen;
      const srcs = ['Kickoff notes', 'Standup summary', 'Chat thread'], s1 = r.pick(srcs), s2 = r.pick(srcs.slice(1));
      it.evidence = it.firstSeen === it.lastSeen ? `${s1} ${fmtS(pd(it.firstSeen))}` : `${s1} ${fmtS(pd(it.firstSeen))}, ${s2} ${fmtS(pd(it.lastSeen))}`;
    });
    const byIdG = id => items.find(i => i.id === id);
    const openI = items.filter(i => i.status !== 'closed');
    const openIds = new Set(openI.map(i => i.id));

    /* ---------- updates: standup notes, Monday and Wednesday ---------- */
    const udates = []; for (let n = -1; n >= -26 && udates.length < 6; n--) { const d = at(n).getDay(); if (d === 1 || d === 3) udates.push(n); }
    const pointsBank = {
      early: [`${L} walked the team through the scope: new source data is added, today's feeds stay as they are.`, `${PM} listed the access requests that are still open and who owns each.`, `${TL} presented research on the export option and a proof of concept plan.`, `${SE} has had no remote desktop activation link despite open tickets.`, `${BA} needs about 80 hours before year end and is out for part of the holiday period.`, 'The team agreed to keep the discovery sessions to 30 minutes each.', `${L} will redo the timeline once the feed decision is made.`, `${EN} began a note on options for synthetic dev data.`, `${c.scr} will set up the shared calendar for the Monday and Wednesday standups.`, `${SE} asked which fields are sensitive; no full list exists yet.`, `${TL} listed the vendor documents to read before the review calls.`, 'Discovery guide has nine sessions; the first two are being booked.'],
      mid: [`${TL} and ${SE} discussed keeping the raw table structure so masking tags work.`, `${EN} shared the synthetic data proof of concept; toolkit generation was recommended.`, `${BA} compared the draft project lengths with the real work and gave feedback.`, `${SE} raised questions about masking and the raw layer structure for the next design session.`, `${PM} confirmed which discovery sessions are on calendars and which still need dates.`, `${TL} reviewed the backlog sheet and began turning it into tracker tasks.`, `${c.hr} and ${BA} will work through the first three datasets together.`, 'Repo and model project layout was discussed; naming rules can be drafted now.', `${c.eng} will compare run times of models and stored procedures.`, `${PM} agreed the sprint length and review day with ${c.scr}.`, `${L} reminded the team to log discovery notes the same day.`, `${EN} listed what dev data must cover: joins, nulls and a few edge cases.`],
      late: [`${PM} chased the open access items and escalated the overdue remote desktop link.`, `${TL} wrote up the masking options for the next design session.`, `${EN} will support the review of the toolkit approach for dev data.`, `${SE} reviewed the proof of concept findings and listed open questions.`, `${L} and ${PM} went through a draft of the new timeline.`, `${BA} met with ${c.hr} and reviewed the documents on the first three datasets.`, `${CS} has not yet chosen between the export and the API; ingestion waits.`, `${PM} sent the discovery schedule to ${fn(c.spon)} and asked for a time for the weekly status call.`, `${TL} drafted epics for ingestion, masking and the HR mart.`, `${BA} has questions for ${c.hr} on how fresh the data must be.`, `${SE} and ${TL} agreed what to profile first in the raw layer.`, 'The team agreed to review risks and open items every Friday.']
    };
    const used = new Set();
    const updates = udates.map((n, k) => {
      const phase = k >= udates.length - 2 ? 'early' : k >= udates.length - 4 ? 'mid' : 'late'; // k=0 is the newest
      const pool = r.shuffle([...new Set(pointsBank[phase].concat(pointsBank.mid))]).filter(t => !used.has(t)).slice(0, r.int(4, 5));
      if (pool.length < 4) pool.push(...r.shuffle(Object.values(pointsBank).flat()).filter(t => !used.has(t) && !pool.includes(t)).slice(0, 4 - pool.length));
      pool.forEach(t => used.add(t));
      return {date: iso(n), title: 'Project internal standup', source: 'Meeting summary', points: pool};
    });
    const lastUpdateDate = updates.length ? updates[0].date : iso(-1);

    /* ---------- discovery ---------- */
    const hrs = [14, 15, 16], startZ = n => `${iso(n)}T${pad(r.pick(hrs))}:${r.pick(['00', '30'])}:00Z`;
    const dspec = [
      {id: 'D1', no: 1, title: 'Legacy data flow, protection and masking', area: T2, goal: 'Understand how the double encryption works today and how masking can replace it.', agenda: ['Walk the current encryption path', 'What the proof of concept built', 'Masking in the raw layer', 'Files to share and next steps'],
        who: {[CS]: [c.sec, c.po, c.scr], [US]: [L, TL, SE, EN, PM]}, sme: c.sec, owner: `${TL}, ${SE}`, timing: 'Morning US time', dep: 'None', items: ['I4', 'I5', 'I6'],
        qs: ['Where is data encrypted today, and why twice?', 'Which of the two encryptions is required?', 'What did the proof of concept build, and where are the files?', 'Which fields are sensitive and need masking?', 'Which roles see clear data and which masked?', 'How should security carry through to the later layers and reports?'],
        out: ['Data lands from the source system file drop, still encrypted, in raw blob storage as a secure copy.', 'A pipeline decrypts it and encrypts columns again. Keys sit in a key vault, one per sensitive column.', 'Two metadata tables drive it: one row per table, and one row per column with an encryption flag.', 'Parquet files load to the raw layer. The next layer masks columns such as salaries and termination dates.', `${c.sec}'s proof of concept pushes tag-based masking back to the raw layer to replace column encryption.`],
        fu: [[`Walk through ${fn(c.sec)}'s proof of concept with ${SE}, ${TL} and ${fn(c.sec)}`, TL, true], ['Get the scheduler job, workflow and a sample production query', 'Not assigned', false], ['Ask why data is encrypted twice and which layer is required', 'Not assigned', false]]},
      {id: 'D2', no: 2, title: 'HR mart and current reporting', area: 'HR mart', goal: 'See which reports run on the HR mart today and how the models are built.', agenda: ['Reports in use', 'Model walk-through', 'Known data quality issues'],
        who: {[CS]: [c.bi, c.eng], [US]: [TL, BA]}, sme: `${c.bi}, ${c.eng}`, owner: `${TL}`, timing: 'Morning US time', dep: 'None', items: ['I7'],
        qs: ['Which reports use the HR mart today?', 'How are the models loaded and how often?', 'Where do definitions differ between HR and Finance?', 'Which tables hold talent review data today?'],
        out: ['About six teams keep their own dashboard on top of the mart.', 'Loads run nightly through stored procedures; run times are growing.', 'HR and Finance use different headcount definitions.', 'Talent review data is partly in the mart; succession planning and performance are not.'],
        fu: [['Share the report inventory', c.bi, false], ['Compare the two headcount definitions', BA, false]]},
      {id: 'D3', no: 5, title: 'Source feed status check', area: 'Ingestion', goal: 'Check where the vendor proposals stand and what each option needs from the source system.', agenda: ['Vendor proposals so far', 'Export versus API', 'What the delivery team needs to start'],
        who: {[CS]: [c.hr, c.hris, c.po], [US]: [TL, L, PM]}, sme: `${c.hris}, ${c.po}`, owner: `${TL}, ${L}`, timing: 'Morning US time', dep: 'None', items: ['I1', 'I2'],
        qs: ['When will both vendor proposals arrive?', 'Which option does the source system team prefer?', 'What limits apply to the API?', 'Who decides, and by when?'],
        out: [`Both vendors focus mainly on the bulk export.`, `${c.hris} noted the API has rate limits that may not suit full loads.`, `The decision sits with ${c.po}; an answer is expected within two weeks.`, 'Review calls will include the delivery team.'],
        fu: [['Get dates for the vendor review calls', CS, false]]},
      {id: 'D4', no: 6, title: 'Security propagation design', area: 'Security', goal: 'Agree how column protection carries through every layer to the reports.', agenda: ['Roles and who sees what', 'Tags and policies by layer', 'Reports and the semantic layer'],
        who: {[CS]: [c.sec, c.edm, c.bi], [US]: [SE, TL, L]}, sme: `${c.sec}, ${c.edm}`, owner: `${SE}`, timing: 'Morning US time', dep: 'Depends on session 1', items: ['I5'],
        qs: ['Which roles see clear data and which masked?', 'How do policies apply in later layers?', 'What happens in reports for masked columns?'],
        out: ['Role list agreed in outline; names still to be confirmed.', 'Tag-based policies can be reused in each layer.', 'Masked values show as a fixed string in reports.'],
        fu: [['Confirm the role list with HR', c.hr, false]]},
      {id: 'D5', no: 3, title: 'Engineering and dev environment', area: T4, goal: 'Settle access, dev data and how new code gets reviewed and released.', agenda: ['Access status', 'Dev data options', 'Repo and release rules'],
        who: {[CS]: [c.eng, c.scr], [US]: [TL, EN, PM]}, sme: c.eng, owner: `${TL}, ${EN}`, timing: 'Afternoon US time', dep: 'None', items: ['I7', 'I8', 'I15'],
        qs: ['Who approves repo and warehouse access?', 'Is scrambled production data allowed in dev?', 'How are changes reviewed and released?'],
        out: ['Repo access goes through the engineering lead.', 'Scrambled production data is allowed only with sign-off from data management.', 'Changes need one review and pass automated tests before release.'],
        fu: [['Write down the dev data options', EN, false]]},
      {id: 'D6', no: 4, title: `Business needs with ${fn(c.hr)} (HR Discovery Session 1)`, area: 'Business needs', goal: `Learn which reports and extra data the HR team needs, and in what order. ${BA} leads.`, agenda: ['HR reporting today and what is missing', 'Data to add from the source system', 'Priorities'],
        who: {[CS]: [c.hr, c.po], [US]: [BA, L]}, sme: `${c.hr}, ${c.biz}, ${c.po}`, owner: `${BA}, ${L}`, timing: `Evening US time, so ${BA} and ${L} can join in their afternoon`, dep: 'None', items: ['I2', 'I3'],
        qs: ['Which HR reports matter most, and what is missing?', 'Which extra source data do you want first, and why?', 'Who uses the data, and how?', 'What must be in the first release, and what can wait?', 'How fresh must the data be?', 'Who else should we talk to?'],
        out: ['Scope is new source-system data. Copying today\'s feeds is not the goal.', `First datasets per ${fn(c.hr)}: talent review, succession planning, performance. Absence management is next.`, 'Two technical priorities for 12 weeks: simplify encryption, and a non-API connection to land new data in the raw layer.', 'Discovery starts from data already in the HR mart. The upstream flow is checked in technical sessions.', `Risks named: no connector by mid-quarter, holidays, limited access.`],
        fu: [['Get dates for the vendor review calls', CS, false], [`Research the vendor docs for the three datasets`, `${TL}, ${BA}`, false]]},
      {id: 'D7', no: 7, title: 'Raw landing design: new ingestion operation', area: T1, goal: 'Design how the new source lands in the raw layer, whichever feed is chosen.', agenda: ['Landing pattern', 'Schema drift', 'Reload and recovery'],
        who: {[CS]: [c.hr, c.hris, c.eng], [US]: [TL, L]}, sme: `${c.hris}, ${c.eng}`, owner: TL, timing: 'Morning US time', dep: 'Depends on session 5', items: ['I1'],
        qs: ['How should the new source land and be named?', 'How are changed fields handled?', 'What is the reload plan after a failure?'], out: [], fu: []},
      {id: 'D8', no: 8, title: `${CS} standards and compliance`, area: 'Standards', goal: 'Learn the naming, retention and compliance rules new work must follow.', agenda: ['Naming and tagging rules', 'Retention and privacy', 'Reviews before release'],
        who: {[CS]: [c.edm, c.sec, c.bi], [US]: [TL, L]}, sme: `${c.edm}, ${c.sec}`, owner: `${TL}, ${L}`, timing: 'Morning US time', dep: 'None', items: [],
        qs: ['Which naming and tagging rules apply?', 'What are the retention rules for HR data?', 'Which reviews are needed before release?'], out: [], fu: []},
      {id: 'D9', no: 9, title: 'Curation layer and new-source onboarding', area: 'Curation layer', goal: 'Understand the later layers and a repeatable onboarding pattern for new sources.', agenda: ['Layers after raw', 'Quality checks and consumers', 'Onboarding a new source'],
        who: {[CS]: [c.bi, c.eng], [US]: [TL, L]}, sme: `${c.bi}, ${c.eng}`, owner: `${TL}, ${L}`, timing: 'Morning US time', dep: 'Depends on session 2 and session 3', items: ['I7', 'I8'],
        qs: ['What rules, joins and quality checks apply in each layer?', 'Which layers exist after raw, and what does each hold?', 'Who consumes curated data, and what refresh times do they expect?', 'How should new data map into the existing models?'], out: [], fu: []}
    ];
    const chron = ['D1', 'D6', 'D2', 'D3', 'D4', 'D5', 'D7', 'D8', 'D9'];
    const nHeld = r.int(2, 4), nSched = r.int(2, 4);
    const offs = {};
    { let cur = -1; for (let k = nHeld - 1; k >= 0; k--) { const o = wkBack(cur); offs[chron[k]] = o; cur = o - r.int(1, 3); }
      cur = 1; for (let k = nHeld; k < nHeld + nSched; k++) { const o = wkFwd(cur); offs[chron[k]] = o; cur = o + r.int(1, 3); } }
    const ANS = ['Covered in the session; details are in the notes.', 'Partly covered; the rest needs a follow-up with the experts.', 'Named in outline only. A full list is still needed.', 'Answered in the session and written into the notes.'];
    const sessions = dspec.map(p => {
      const k = chron.indexOf(p.id), held = k < nHeld, sched = !held && k < nHeld + nSched;
      const state = held ? 'held' : sched ? 'scheduled' : 'to-schedule';
      const dateOnly = p.id === 'D6' && held;
      const start = !(held || sched) ? null : dateOnly ? iso(offs[p.id]) : startZ(offs[p.id]);
      const qs = p.qs.map(q => { if (!held) return {q, status: 'open', a: ''}; const s = r.pick(['answered', 'partly', 'partly', 'open']); return {q, status: s, a: s === 'open' ? '' : r.pick(ANS)}; });
      const nOut = held ? Math.min(p.out.length, r.int(3, p.out.length)) : 0;
      const fu = held ? p.fu.map(([text, owner, meeting]) => ({text, owner, state: r.pick(['needed', 'needed', 'open']), meeting: !!meeting})) : [];
      const x = {id: p.id, title: p.title, area: p.area, state, start, minutes: start && !dateOnly ? 30 : null, onCalendar: !!start && !dateOnly, goal: p.goal,
        agenda: state === 'to-schedule' ? [] : p.agenda, who: p.who, outcomes: p.out.slice(0, nOut), questions: qs, followUps: fu, source: held ? 'Meeting notes and summary' : sched ? 'Calendar invite' : 'Discovery session guide', link: held ? ex('session-' + p.id.toLowerCase()) : '',
        items: p.items.filter(id => openIds.has(id)), gaps: held && r.chance(0.3) ? 'Only the written notes were read, not the recording.' : '', no: p.no, sme: p.sme, timing: p.timing, phOwner: p.owner, dep: p.dep};
      x.note = held ? `Held ${dateOnly ? dm(offs[p.id]) : dm(offs[p.id])}. This is guide session ${p.no}, so it is done. The answered, partly and open marks are a reading of the notes.`
        : sched ? 'On the calendar with an agenda. Outcomes will be added after the session.' : 'In the guide, not on any calendar. No date or agenda on an invite yet.';
      if (!x.gaps) delete x.gaps;
      if (!x.link) delete x.link;
      return x;
    });
    const sById = id => sessions.find(s => s.id === id);
    const fmtWhen = x => { const d = new Date(x.start), t = z => tzf(d, z, {hour: 'numeric', minute: '2-digit', hour12: true}).replace(/\s?([ap])m/i, (m, ch) => ' ' + ch.toUpperCase() + 'M'); return `${tzf(d, 'America/Chicago', {weekday: 'short', day: 'numeric', month: 'short'})}, ${t('America/Chicago')} CT (${t('Asia/Kolkata')} IST)`; };
    const plan = sessions.slice().sort((a, b) => a.no - b.no).map(x => {
      const who = `${fn(x.who[CS][0])} · ${x.who[US].slice(0, 2).map(fn).join(', ')}`;
      const now = x.state === 'held' ? (x.start.length > 10 ? `Held ${fmtWhen(x)}` : `Held ${fmtS(pd(x.start))}`) : x.state === 'scheduled' ? `On calendar ${fmtWhen(x)}` : `Not on any calendar. ${x.dep !== 'None' ? x.dep + '.' : ''}`.trim();
      return {day: String(x.no), session: x.title, who, now, state: x.state === 'held' ? 'held' : x.state === 'scheduled' ? 'scheduled' : 'missing', ref: x.id};
    });
    const fups = [
      {id: 'F1', title: `Walk through ${fn(c.sec)}'s masking proof of concept`, why: `${L} wants it checked, not assumed. It decides the masking approach.`, who: `${fn(c.sec)}, ${SE}, ${TL}`, need: 'yes', suggest: 'Before the security design session', after: ['D1'], items: ['I4', 'I5']},
      {id: 'F2', title: 'Source system security expert (layered model)', why: 'A security expert was still needed at kickoff. The security session may cover it; check after.', who: `${c.hris}, ${c.eng}`, need: r.pick(['maybe', 'maybe', 'yes']), suggest: 'After the security session', after: ['D4'], items: []},
      {id: 'F3', title: `Dev data and access with ${CS} engineering`, why: 'Settle synthetic or scrambled data and repo access. The engineering session may be enough.', who: `${c.eng}, ${EN}`, need: r.pick(['maybe', 'maybe', 'yes']), suggest: 'After the engineering session', after: ['D5'], items: ['I7', 'I9', 'I15'].filter(id => openIds.has(id))}
    ];
    const other = [
      {title: `${US} internal standup`, when: 'Daily, 8:00 PM IST (8:30 AM CT)', who: [L, TL, EN, SE, BA, PM].map(String).join(', '), note: 'Yesterday, today, blockers.'},
      {title: `${CS} and ${US} external standup`, when: 'Mon and Wed, 8:00 PM IST (8:30 AM CT)', who: `${CS} team and ${US} team`, note: 'Agenda: progress and blockers, discovery follow-ups. A good place for small follow-ups.'}
    ];
    const discovery = {asOf: iso(0), sessions, followUps: fups, other, plan};

    /* ---------- risks ---------- */
    const trigO = n => iso(n);
    const rspec = [];
    const R_ = (id, title, thread, links, o) => rspec.push(Object.assign({id, title, thread, links}, o));
    const evAll = () => updates.slice(0, 3).map(u => u.date).sort();
    const sprintOff = wkFwd(r.int(5, 11));
    const decOff = r.int(4, 11);
    R_('R1', `The export or API decision slips and the ingestion work cannot start`, T1, ['I1', 'I2', 'I18'], {why: `${CS} has not chosen; vendors have not both sent proposals.`, ask: `${PM}: ask ${fn(c.po)} when the decision will be made, by ${dm(decOff - 2)}.`, owner: PM, L: r.pick([3, 3, 4]), I: r.pick([3, 4]), area: 'schedule',
      trig: [decOff, 'No decision about 1 to 2 weeks after kickoff (date is an estimate)'], mit: [r.pick(['planned', 'planned', 'in_progress']), `${L} and ${PM} redo the timeline around it.`], resp: 'Keep working on masking and HR mart discovery meanwhile.', watch: 'Another standup passes with no date for the decision.',
      likeWhy: 'Raised at kickoff and again in several standups; nothing is decided.', impWhy: 'If this slips further, the ingestion work and the timeline move toward the holidays.'});
    R_('R2', `Access delays keep part of the team from working in ${CS} systems`, T4, ['I9', 'I10', 'I11', 'I12', 'I13', 'I14'], {why: 'Several access requests are still open, some for more than two weeks.', ask: `${PM}: list every open access request with its owner and chase the oldest first.`, owner: PM, L: r.pick([3, 4]), I: 3, area: 'schedule',
      trig: [sprintOff, 'First sprint starts with people still blocked'], mit: ['in_progress', 'Tickets are open and escalations are going to the client IT lead.'], resp: 'Use other team members for work that needs no access.', watch: 'Another week passes with the same requests open.',
      likeWhy: 'Requests have been open for 1 to 3 weeks and tickets have not moved.', impWhy: 'If people stay blocked into the first sprint, planned stories start late.'});
    R_('R3', 'Holidays squeeze discovery and the first sprint', T5, ['I17', 'I18'], {why: `Discovery runs for two weeks, the first sprint starts ${dm(sprintOff)}, then holiday leave follows.`, ask: `${PM}: list leave for each person and decide what the first sprint can hold.`, owner: PM, L: 3, I: r.pick([3, 3, 4]), area: 'schedule',
      trig: [sprintOff, 'First sprint starts'], mit: ['planned', 'Timeline to be redone with ' + L + '.'], resp: 'Cut scope of the first sprint rather than start with unready stories.', watch: 'Discovery sessions still missing from calendars.',
      likeWhy: 'The trigger is inside 14 days and leave is already known for part of the team.', impWhy: 'If discovery runs past the sprint start, stories are not ready and delivery slips by weeks.'});
    R_('R4', 'Masking change in the raw layer and stored procedures turns out bigger than expected', T2, ['I5', 'I6'], {why: 'Keeping the raw structure while replacing pipeline steps may touch more workflows than known.', ask: `${TL}: profile the tables and count the workflows that need the change.`, owner: TL, L: r.pick([2, 2, 3]), I: 3, area: 'scope',
      trig: [wkFwd(r.int(6, 13)), 'Profiling shows more than one workflow needs the change'], mit: ['planned', 'Phase the change by workflow.'], resp: 'Phase the change by workflow.', watch: 'Profiling finds more workflows than expected.',
      likeWhy: 'The scope is not measured yet; the first view of the pipeline looks modest.', impWhy: 'A larger change would add stories to the first two sprints.'});
    R_('R5', 'Dev data approach is not agreed, so real HR data could end up in dev', T4, ['I15'], {why: 'Without an agreed approach, someone may load real records to unblock testing.', ask: `${EN}: write up the options and ask data management for a decision.`, owner: EN, L: 2, I: 4, area: 'data',
      trig: [null, 'Any dev load of real HR data'], mit: ['in_progress', 'Dev loads are held until the approach is agreed.'], resp: 'Hold dev loads until the approach is agreed.', watch: 'A request to load real data into dev.',
      likeWhy: 'The team is holding loads, so this is unlikely while the hold stays.', impWhy: 'Real HR data in dev would break the privacy rules and force a clean-up.'});
    if (scen !== 'ontrack') {
      const pace = scen === 'pace';
      R_('R6', pace ? 'Billing runs ahead of the plan and the budget runs short at this pace' : 'The schedule is longer than the hours sold for one person', T5, ['I17', 'I18'], {why: pace ? 'The last two weeks were billed faster than the plan.' : 'One person is scheduled for more hours than were sold.', ask: `${PM}: compare logged hours with the plan and adjust the schedule or raise a change order.`, owner: PM, L: pace ? 3 : 4, I: 3, area: 'cost',
        trig: [wkFwd(r.int(7, 14)), pace ? 'Budget left falls below the remaining plan' : 'Budget left falls below the remaining schedule'], mit: ['planned', 'Review the schedule in the next planning session.'], resp: 'Cut the schedule or raise the hours with a change order.', watch: 'Another week billed above plan.',
        likeWhy: pace ? 'Two weeks in a row were above the plan.' : 'The schedule already exceeds the sold hours on the finance view.', impWhy: 'An overrun means a change order or cut scope.'});
    }
    const risks = [];
    rspec.forEach(p => {
      const links = p.links.filter(id => openIds.has(id));
      if (!links.length) return;
      let Lk = p.L, Im = p.I;
      const td = p.trig[0], dates = evAll();
      if (Lk >= 4 && !(dates.length >= 3 || (td !== null && td <= 7))) Lk = 3;
      if (p.mit[0] === 'in_place' && Lk > 3) Lk = 3;
      const cur = Lk * Im, prev = r.chance(0.6) ? Math.max(1, cur + r.pick([-3, -2, 0, 3, 4])) : cur;
      const hist = prev !== cur ? [{at: iso(-7), score: Math.min(25, prev)}, {at: iso(0), score: cur}] : [{at: iso(0), score: cur}];
      const changed = hist.length === 2 && hist[0].score !== cur;
      risks.push({id: p.id, title: p.title, why: p.why, ask: p.ask, owner: p.owner, likelihood: Lk, impact: Im, likeWhy: p.likeWhy, impactArea: p.area, impWhy: p.impWhy, links, watch: p.watch,
        trigger: {date: td === null ? null : trigO(td), event: p.trig[1]}, mitigation: {state: p.mit[0], note: p.mit[1]}, response: p.resp, evidenceDates: dates,
        evidence: dates.map(d => fmtS(pd(d))).join(', ').replace(/^/, 'Standups '), occurred: false, scoreWhy: changed ? `Rating moved from ${hist[0].score} to ${cur} after the latest standup.` : '', calibration: '', thread: p.thread, history: hist});
    });

    /* ---------- status page ---------- */
    const issueIt = openI.find(i => i.id === 'I10'), lateAccess = openI.some(i => i.thread === T4 && i.side === CS && i.due && i.due < iso(0));
    const dsState = {
      mask: r.pick(['next', 'test']), hrm: r.pick(['next', 'test']), dev: r.pick(['test', 'next']), acc: lateAccess ? 'risk' : 'live'
    };
    const DL = {next: 'Discovery', test: 'Proof of concept shared', wait: `Waiting on ${CS}`, risk: 'Blocked for some', live: 'Working'};
    const sD = id => sessions.find(s => s.id === id), sWhen = id => { const s = sD(id); return !s || !s.start ? 'not yet scheduled' : s.state === 'held' ? `held ${fmtS(pd(s.start.slice(0, 10)))}` : `on ${fmtS(pd(s.start.slice(0, 10)))}`; };
    const datasets = [
      {name: 'Protection and masking', state: dsState.mask, label: DL[dsState.mask], note: `Legacy flow session ${sWhen('D1')}. Security design session ${sWhen('D4')}.`},
      {name: 'Ingestion', state: 'wait', label: DL.wait, note: `Export or API not decided. Source feed status check ${sWhen('D3')}.`},
      {name: 'HR mart integration', state: dsState.hrm, label: DL[dsState.hrm], note: `HR mart session ${sWhen('D2')}. Talent review, succession planning and performance come first.`},
      {name: 'Access and environments', state: dsState.acc, label: DL[dsState.acc], note: lateAccess ? `${openI.filter(i => i.thread === T4).length} access and environment items open; remote desktop, group and repo requests wait on ${CS}.` : 'Access requests are moving; a few small items remain.'},
      {name: 'Synthetic dev data', state: dsState.dev, label: DL[dsState.dev], note: `${EN} recommends toolkit data generation. Approach not agreed.`}
    ];
    const heads = [[ (byIdG('I18').due ? Math.round((pd(byIdG('I18').due) - TODAY) / DAY) : 4), `Redo the timeline with ${L} (proposed date).`], [decOff, `${CS} picks export or API (estimate).`], [sprintOff, 'First sprint starts.']];
    const holO = (() => { const h = (fin.raw.holidays || []).map(x => x.date).filter(d => d > iso(0) && d < end).sort()[0]; return h ? Math.round((pd(h) - TODAY) / DAY) : null; })();
    if (holO !== null) heads.push([holO, 'A holiday reduces capacity.']);
    heads.push([endOff, 'Planned end date.']);
    heads.sort((a, b) => a[0] - b[0]);
    const heading = [{lead: 'Now', text: 'Run discovery and build epics and stories in the tracker.'}].concat(heads.map(([n, t]) => ({lead: dm(n), text: t})));
    const status = {
      asOf: iso(0),
      summary: `Discovery and planning, week ${weekNo}. ${CS} has not chosen export or API, so ingestion waits. Masking, HR mart and backlog work go on. ${lateAccess ? 'Some access is still blocked.' : 'Access is mostly in place.'} The first sprint starts ${dm(sprintOff)}.${finance.headsUp ? ' The budget needs a look: see Financials.' : ''}`,
      datasets, heading,
      people: [
        {name: L, role: 'Delivery lead', focus: ['Timeline and work breakdown', 'Background on the source system and models']},
        {name: PM, role: 'Program manager', focus: ['Epics, stories and standups', 'Access tickets and discovery scheduling']},
        {name: TL, role: 'Technical lead', focus: ['Export research and ingestion', 'Repo, model project and backlog']},
        {name: EN, role: 'Engineer', focus: ['Synthetic dev data proof of concept']},
        {name: SE, role: 'Security and masking', focus: ['Protection and masking, about 10 hours a week']},
        {name: BA, role: 'Business analyst', focus: [`HR mart business discovery with ${fn(c.hr)}`, 'About 20 hours a week']}],
      exec: [
        'Not a migration: the current path stays and new HR data is added.',
        `${CS} has not decided export or API; this gates ingestion and the timeline.`,
        `Discovery guide has 9 sessions: ${sessions.filter(s => s.state === 'held').length} held, ${sessions.filter(s => s.state === 'scheduled').length} on calendars, ${sessions.filter(s => s.state === 'to-schedule').length} not yet scheduled.`,
        lateAccess ? 'Access delays are the main day-to-day blocker.' : 'Access is no longer the main blocker.']
    };

    /* ---------- standup (engineers only) ---------- */
    const engineers = [TL, EN, SE, BA];
    const shortT = (t, n = 90) => t.length > n ? t.slice(0, n - 2).replace(/\s+\S*$/, '') + '…' : t;
    const recentClosed = items.filter(i => i.status === 'closed').sort((a, b) => b.closedOn.localeCompare(a.closedOn));
    const standupPeople = engineers.map(n => {
      const mine = openI.filter(i => i.owner.split(/,\s*/).includes(n) && i.side === US).sort((a, b) => String(a.due || '9').localeCompare(String(b.due || '9')));
      const wait = openI.filter(i => i.owner.split(/,\s*/).includes(n)).flatMap(i => i.dependsOn.map(byIdG).filter(t => t && t.side !== US).map(t => `${t.owner.split(/,\s*/)[0]}: ${shortT(t.title, 70)}`));
      const waitOwn = openI.filter(i => i.owner.split(/,\s*/).includes(n) && i.side !== US).map(i => `${i.owner.split(/,\s*/)[0]}: ${shortT(i.title, 70)}`);
      const last = recentClosed.filter(i => i.owner.split(/,\s*/).includes(n)).slice(0, 2).map(i => shortT(i.title.replace(/^(Hold|Post|Share|Get|Research|Put) /, m => ({Hold: 'Held ', Post: 'Posted ', Share: 'Shared ', Get: 'Got ', Research: 'Researched ', Put: 'Put '})[m.trim()]), 90));
      return {name: n, last, today: mine.slice(0, 2).map(i => shortT(i.title)), blocked: [...new Set(wait.concat(waitOwn))].slice(0, 2)};
    }).filter(p => p.last.length || p.today.length || p.blocked.length);
    const standup = {from: lastUpdateDate, preparedFor: iso(0), people: standupPeople};

    const closedCount = items.filter(i => i.status === 'closed').length;
    const log = [{at: new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate(), 12, 30).toISOString(), by: fresh ? 'refresh' : 'Seed',
      summary: fresh ? `Sample data regenerated from a new random seed (${seed}).` : 'First build from the standups, kickoff notes and the finance records (randomly generated sample data).', added: items.length, closed: closedCount}];

    const S = {seed, project, items, risks, updates, status, finance, standup, engineers, log, lastRefresh: new Date().toISOString(), seenMeetings: [], coveredDates: updates.map(u => u.date), discovery};
    return {seed, S, scenario: scen, cast: c};
  }

  const state = {seed: SEED0, bundle: null};
  function activate(seed, opts) { state.seed = seed; state.bundle = make(seed, opts); return state.bundle; }
  function init() { if (!state.bundle) activate(SEED0); return state.bundle; }
  /* new random figures for the finance block only, on the same team and project dates */
  function refinance(S, seed) {
    const names = {};
    const roles = {lead: 'Principal solutions architect', pm: 'Program manager', tl: 'Technical lead', eng: 'Engineer', sec: 'Security and masking', ba: 'Business analyst'};
    Object.entries(roles).forEach(([k, role]) => { const t = S.project.team.find(x => x.side === US && x.role.indexOf(role) === 0) || S.project.team.find(x => x.side === US && x.role === role); names[k] = t.name; });
    const crew = {}; const cal = {lead: 'cal-us', pm: 'cal-in', tl: 'cal-in', eng: 'cal-in', sec: 'cal-in', ba: 'cal-us'};
    Object.keys(names).forEach(k => { crew[k] = {name: names[k], cal: cal[k]}; });
    return makeFinance(seed, {start: S.finance.start, end: S.finance.plannedEnd}, crew);
  }
  return {make, activate, init, state, refinance, makeFinance, CLIENT, SEED0, rng};
})();
if (typeof module !== 'undefined') module.exports = Gen;
