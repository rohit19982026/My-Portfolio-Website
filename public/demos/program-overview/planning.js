/* Account planning tab.
   Demo version: the meeting record (actions, who is waiting on whom, decisions, growth plans, risks) is randomly generated
   sample data from gen.js. The original read meetings through connectors and asked a language model to extract the points;
   here "Update from latest meeting" only simulates that read and loads a freshly generated record. */
const PlanningTab = (() => {
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const KIND = {deal: ['Open deal', 'blue'], rfp: ['RFP', 'blue'], idea: ['Idea to open', 'sand'], expansion: ['Growth', 'green'], competitive: ['Competitors', 'rose']};
  const ERR = {};

  let root = null, P = null, ui = {done: false, state: 'idle', msg: '', who: 'all', by: 'date', tab: 'overview', mode: 'browse', step: 0, more: new Set(), focusPark: false};
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const shortDate = s => { try { return fmtS(pd(s)); } catch (e) { return ''; } };
  const days = s => Math.round((pd(s) - TODAY) / DAY);

  /* Demo stub: the record lives in memory and comes from the generator. Ticks and parked items last until the page reloads. */
  async function load() { P = JSON.parse(JSON.stringify(Gen.init().PL)); }
  async function save() { return true; }

  const arr = v => Array.isArray(v) ? v : [];
  const fixNames = s => String(s);
  const str = (v, n = 400) => { const s = typeof v === 'string' ? fixNames(v.trim()) : ''; return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; };
  const dateOrNull = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? v : null;
  /* quality gate: the engine's rules, checked again in code */
  const META = /\b(this (tab|dashboard|page)|the dashboard|program overview|pinned|action[- ]items? tab|bi-?weekly (meeting|cadence)|meeting cadence|agenda|slide ?deck|picnic)\b/i;
  const GENERIC = /^(team|the team|account team|delivery team|everyone|everybody|we|all|tbd|unknown|n\/a|none)$/i;
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().slice(0, 40);

  function merge(x, meta) {
    const tag = meta.uuid.replace(/[^A-Za-z0-9]/g, '').slice(0, 6) + '-';
    const stamp = {from: meta.uuid, date: meta.date};
    const added = {a: 0, w: 0, d: 0, g: 0, r: 0, t: 0, skip: 0};
    const have = new Set([...P.actions, ...P.waiting, ...P.decisions, ...P.growth, ...P.risks].map(i => norm(i.text || i.what || i.topic || i.title)));
    const fresh = k => { const n = norm(k); if (!n || have.has(n)) { added.skip++; return false; } have.add(n); return true; };
    const LVL = v => ['Low', 'Medium', 'High'].find(l => l.toLowerCase() === String(v || '').toLowerCase()) || 'Medium';
    arr(x.actions).forEach((a, i) => {
      const owner = str(a.owner, 60), text = str(a.text, 120);
      if (!text || !owner || GENERIC.test(owner) || META.test(text) || !fresh(text)) { added.skip++; return; }
      P.actions.push({id: tag + 'a' + i, text, owner, due: dateOrNull(a.due), dueText: str(a.dueText, 60) || null, why: str(a.why, 100) || null, status: 'open', ...stamp}); added.a++;
    });
    arr(x.waiting).forEach((w, i) => {
      const who = str(w.who, 60), on = str(w.on, 80), what = str(w.what, 130);
      if (!what || !who || !on || GENERIC.test(who) || GENERIC.test(on) || META.test(what) || !fresh(what)) { added.skip++; return; }
      P.waiting.push({id: tag + 'w' + i, who, on, what, why: str(w.why, 100) || null, due: dateOrNull(w.due), status: 'open', ...stamp}); added.w++;
    });
    arr(x.decisions).forEach((d, i) => {
      const text = str(d.text, 140);
      if (!text || META.test(text) || !fresh(text)) { added.skip++; return; }
      P.decisions.push({id: tag + 'd' + i, text, ...stamp}); added.d++;
    });
    arr(x.growth).forEach((g, i) => {
      const topic = str(g.topic, 80), step = Math.round(Number(g.step));
      if (!topic || !fresh(topic)) { added.skip++; return; }
      P.growth.push({id: tag + 'g' + i, topic, kind: KIND[g.kind] ? g.kind : 'idea', status: str(g.stage || g.status, 40), step: step >= 1 && step <= 5 ? step : null, stands: str(g.stands || g.note, 220), why: str(g.why, 180) || null, next: str(g.next, 110) || null, due: dateOrNull(g.due), value: str(g.value, 60) || null, owner: str(g.owner, 60) || null, people: str(g.people, 120) || null, ...stamp}); added.g++;
    });
    arr(x.risks).forEach((r, i) => {
      const title = str(r.title, 100);
      if (!title || META.test(title) || !fresh(title)) { added.skip++; return; }
      P.risks.push({id: tag + 'r' + i, title, type: ['Money', 'Relationship', 'Delivery', 'Competitor', 'Knowledge'].find(t => t.toLowerCase() === String(r.type || '').toLowerCase()) || 'Delivery', likelihood: LVL(r.likelihood), impact: LVL(r.impact), note: str(r.note, 220), ask: str(r.ask, 100) || null, owner: str(r.owner, 60) || null, watch: str(r.watch, 100) || null, ...stamp}); added.r++;
    });
    arr(x.touch).forEach(t => {
      const all = [...P.actions, ...P.waiting, ...P.growth, ...P.risks], it = all.find(z => z.id === t.id); if (!it) return;
      const st = String(t.status || ''), closable = P.actions.includes(it) || P.waiting.includes(it);
      if (closable && (st === 'done' || st === 'dropped')) { it.status = 'done'; it.doneNote = str(t.note); it.doneOn = meta.date; }
      else if (str(t.note)) { it.update = {on: meta.date, note: str(t.note)}; }
      else return;
      added.t++;
    });
    const recap = arr(x.recap).map(r => ({topic: str(r && r.topic, 30), point: str(r && r.point, 120)})).filter(r => r.point && !META.test(r.point)).slice(0, 7);
    P.meetings.unshift({uuid: meta.uuid, number: meta.number, date: meta.date, title: meta.title, source: meta.kind, attendees: arr(x.attendees).map(n => str(n, 60)).filter(Boolean).slice(0, 14), recap});
    P.engine = {name: (window.PlanningSkill || {}).name || 'account-planning', version: (window.PlanningSkill || {}).version || ''};
    return added;
  }

  /* ---------- the update itself (simulated) ---------- */
  async function refresh(opts = {}) {
    if (ui.state === 'run') return;
    ui = {...ui, state: 'run', msg: 'Looking for the latest account team meeting…'}; paint();
    try {
      await sleep(550);
      ui.msg = 'Reading the latest meeting and picking out actions, waiting items, decisions and growth plans…'; paint();
      await sleep(900);
      const b = Gen.state.bundle || Gen.init();
      const before = P ? new Set([...P.actions, ...P.waiting, ...P.decisions, ...P.growth].map(x => x.id)) : new Set();
      P = JSON.parse(JSON.stringify(b.PL)); P.ts = Date.now();
      const added = {a: P.actions.filter(x => !before.has(x.id)).length, w: P.waiting.filter(x => !before.has(x.id)).length, d: P.decisions.filter(x => !before.has(x.id)).length, g: P.growth.filter(x => !before.has(x.id)).length};
      ui = {...ui, state: 'done', msg: `Sample refresh: loaded a new randomly generated record with ${P.actions.length} ${plural(P.actions.length, 'action')}, ${P.waiting.length} waiting ${plural(P.waiting.length, 'item')}, ${P.decisions.length} ${plural(P.decisions.length, 'decision')} and ${P.growth.length} growth ${plural(P.growth.length, 'item')}.`};
    } catch (e) {
      ui = {...ui, state: 'err', msg: (e && e.message) || 'The update did not finish. Try again.'};
    }
    paint();
    return ui;
  }

  /* ---------- drawing ----------
     One calm page, six tabs. Every tab uses the same quiet list; colour is kept for status only. */
  const TABS = [['overview', 'Overview'], ['actions', 'Actions'], ['waiting', 'Waiting on'], ['growth', 'Growth'], ['risks', 'Risks'], ['decisions', 'Decisions']];
  const isClient = x => String(x.on || '').toLowerCase().includes(CLIENT.toLowerCase());
  const ini = n => { const w = String(n || '?').replace(/\(.*?\)/g, ' ').split(/\s+/).filter(x => /^[A-Z]/.test(x)); return (w.length ? w : [String(n || '?').trim() || '?']).slice(0, 2).map(x => x[0]).join('').toUpperCase(); };
  const clip = t => {
    const s = String(t || '').trim(), m = s.length > 200 ? s.match(/^(.+?[.!?])\s+(\S[\s\S]*)$/) : null;
    return m ? `${esc(m[1])} <details class="pl-more"><summary>More</summary>${esc(m[2])}</details>` : esc(s);
  };
  const dayWord = s => { const n = days(s), d = pd(s); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n < 0 ? 'Late' : n < 7 ? d.toLocaleDateString('en-GB', {weekday: 'short', day: 'numeric', month: 'short'}) : fmtS(d); };
  const dueTxt = x => {
    if (x.status === 'done') return `<span class="pl-due ok">Done${x.doneOn ? ' ' + esc(shortDate(x.doneOn)) : ''}</span>`;
    if (x.due) { const n = days(x.due); return `<span class="pl-due ${n < 0 ? 'late' : n <= 1 ? 'soon' : ''}">${esc(n < 0 ? `${-n} ${plural(-n, 'day')} late` : dayWord(x.due))}</span>`; }
    return x.dueText ? `<span class="pl-due">${esc(x.dueText)}</span>` : '<span class="pl-due none">No date</span>';
  };
  const note = x => x.update ? `<span class="pl-upd">Update ${esc(shortDate(x.update.on))}: ${esc(x.update.note)}</span>` : '';
  const openActs = () => P.actions.filter(a => a.status !== 'done');
  const openWait = () => P.waiting.filter(a => a.status !== 'done');
  const heading = (t, sub) => `<div class="pl-h"><h2>${esc(t)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div>`;
  const group = (t, n) => `<h3 class="pl-gh">${esc(t)}<span>${n}</span></h3>`;

  const TONE = {overview: 'green', actions: 'green', waiting: 'blue', growth: 'sand', risks: 'rose', decisions: 'plum'};
  const urg = a => !a.due ? 'none' : days(a.due) <= 1 ? 'now' : days(a.due) <= 7 ? 'week' : 'later';
  const first = s => String(s || '').split(/(?<=[.!?])\s/)[0];
  const av = (n, c) => `<i class="pl-av" ${c ? `style="--av:var(--c-${c});--avs:var(--c-${c}-s)"` : ''} title="${esc(n)}">${esc(ini(n))}</i>`;
  const RISK = {
    knowledge: ['blue', '<path d="M4 5a2 2 0 012-2h13v15H6a2 2 0 00-2 2zM4 20a2 2 0 012-2h13"/>'],
    relationship: ['plum', '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5a3 3 0 010 6M18 14c2 .6 3 2.6 3 5"/>'],
    money: ['sand', '<circle cx="12" cy="12" r="9"/><path d="M14.5 9.2c-.4-1-1.4-1.5-2.5-1.5-1.4 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2c-1.100 0-2.100-.6-2.500-1.600M12 6v1.700M12 16.300V18"/>'],
    competitor: ['rose', '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>']
  };
  const riskKind = t => RISK[String(t || '').toLowerCase()] || ['slate', '<path d="M12 4l9 16H3zM12 10v5M12 17.500v.5"/>'];

  /* OVERVIEW: where we left off, then what is coming */
  function overview() {
    const m = P.meetings[0], A = openActs(), W = openWait();
    const items = [
      ...A.filter(a => a.due).map(a => ({d: a.due, t: a.text, who: a.owner, why: a.why, k: 'Action'})),
      ...W.filter(w => w.due).map(w => ({d: w.due, t: `${w.who} needs from ${w.on}: ${w.what.charAt(0).toLowerCase() + w.what.slice(1)}`, who: '', why: w.why, k: 'Waiting'}))
    ].filter(r => days(r.d) <= 14).sort((a, b) => a.d.localeCompare(b.d));
    const byDay = {}; items.forEach(r => (byDay[r.d] = byDay[r.d] || []).push(r));
    const dt = m ? pd(m.date) : null;
    const recap = m && m.recap && m.recap.length ? m.recap : ((m && m.highlights) || []).map(h => ({topic: '', point: h}));
    const dayHead = d => { const n = days(d), x = pd(d); return `<h3>${n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n < 0 ? 'Overdue' : esc(x.toLocaleDateString('en-GB', {weekday: 'long'}))}<small>${esc(x.toLocaleDateString('en-GB', {day: 'numeric', month: 'short'}))}</small></h3>`; };
    return `<section class="pl-sec" aria-label="Where we left off"><div class="pl-sh"><span class="pl-sn">1</span><div><h2>Where we left off</h2>${m ? `<p>${esc(m.title)} · ${esc(dt.toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long'}))}${m.attendees && m.attendees.length ? ` · ${m.attendees.length} spoke` : ''}</p>` : ''}</div></div>
      ${recap.length ? `<ul class="pl-recap">${recap.map(r => `<li>${r.topic ? `<b>${esc(r.topic)}</b>` : ''}<span>${esc(r.point)}</span></li>`).join('')}</ul>` : '<p class="pl-quiet">No meeting read yet. Press Update from latest meeting.</p>'}</section>
      <section class="pl-sec" aria-label="Coming up"><div class="pl-sh"><span class="pl-sn b">2</span><div><h2>Coming up</h2><p>Dated actions and answers we are waiting for, next 14 days.</p></div></div>
      ${items.length ? `<div class="pl-ag">${Object.keys(byDay).map(d => `<div class="pl-day">${dayHead(d)}<ul>${byDay[d].map(r => `<li><span class="pl-ty ${r.k === 'Waiting' ? 'w' : 'a'}">${r.k}</span><div><b>${esc(r.t)}</b>${r.who || r.why ? `<small>${r.who ? esc(r.who) : ''}${r.who && r.why ? ' · ' : ''}${r.why ? esc(r.why) : ''}</small>` : ''}</div></li>`).join('')}</ul></div>`).join('')}</div>` : '<p class="pl-quiet">Nothing is dated in the next two weeks.</p>'}</section>`;
  }

  /* ACTIONS: a to-do list by date or by person */
  function actions() {
    const all = openActs(), done = P.actions.filter(a => a.status === 'done');
    const by = ui.by === 'person' ? 'person' : 'date';
    const who = by === 'date' && all.some(a => a.owner === ui.who) ? ui.who : 'all';
    const owners = [...new Set(all.map(a => a.owner))].sort((a, b) => all.filter(x => x.owner === b).length - all.filter(x => x.owner === a).length);
    const sort = l => [...l].sort((a, b) => (a.due || '9').localeCompare(b.due || '9'));
    const row = (a, showOwner) => `<li class="pl-ar ${a.status === 'done' ? 'is-done' : ''}">
      <button type="button" class="pl-chk" data-id="${esc(a.id)}" role="checkbox" aria-checked="${a.status === 'done'}" aria-label="Mark done: ${esc(a.text)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>
      <div class="pl-m"><b>${esc(a.text)}</b>${a.doneNote && a.status === 'done' ? `<small>${esc(a.doneNote)}</small>` : ''}${note(a)}</div>
      ${showOwner ? `<span class="pl-who">${av(a.owner, 'blue')}${esc(a.owner.split(' ')[0])}</span>` : ''}${dueTxt(a)}</li>`;
    const band = (cls, title, n, l, so, lead) => `<section class="pl-band ${cls}"><header>${lead || '<i class="pl-pip"></i>'}<h3>${title}</h3><span>${n}</span></header><ul>${l.map(a => row(a, so)).join('')}</ul></section>`;
    let body;
    if (by === 'date') {
      const list = who === 'all' ? all : all.filter(a => a.owner === who);
      body = [['now', 'Due now'], ['week', 'This week'], ['later', 'Later'], ['none', 'No date yet']].map(([k, t]) => { const l = sort(list.filter(a => urg(a) === k)); return l.length ? band('u-' + k, t, l.length, l, true) : ''; }).join('');
    } else {
      const sc = o => Math.min(...all.filter(x => x.owner === o).map(x => x.due ? days(x.due) : 99));
      body = [...owners].sort((a, b) => sc(a) - sc(b)).map(o => { const l = sort(all.filter(a => a.owner === o)), hot = l.filter(a => urg(a) === 'now').length; return band('u-person', esc(o), `${l.length} open${hot ? ` · ${hot} due now` : ''}`, l, false, av(o, 'blue')); }).join('');
    }
    return `${heading('Action items', 'Did we do what we said? Most urgent first.')}
      <div class="pl-tools"><div class="pl-seg" role="group" aria-label="Group actions"><button type="button" data-by="date" aria-pressed="${by === 'date'}">By date</button><button type="button" data-by="person" aria-pressed="${by === 'person'}">By person</button></div>
        ${by === 'date' ? `<div class="pl-chips" role="group" aria-label="Filter by owner"><button type="button" data-who="all" aria-pressed="${who === 'all'}">Everyone <b>${all.length}</b></button>${owners.map(o => `<button type="button" data-who="${esc(o)}" aria-pressed="${who === o}">${esc(o.split(' ')[0])} <b>${all.filter(a => a.owner === o).length}</b></button>`).join('')}</div>` : ''}
        ${done.length ? `<label class="pl-tog"><input type="checkbox" id="pl-showdone" ${ui.done ? 'checked' : ''}> Show ${done.length} done</label>` : ''}</div>
      ${body || '<p class="pl-quiet">No open actions.</p>'}
      ${ui.done && done.length ? band('u-done', 'Done', done.length, done, true) : ''}`;
  }

  /* WAITING ON: hand-offs, grouped by who has to answer */
  function waiting() {
    const w = openWait().sort((a, b) => (a.due || '9').localeCompare(b.due || '9'));
    const item = x => { const cl = isClient(x); return `<li class="pl-wr"><div class="pl-ho">${av(String(x.who).split(/\s*(?:,|&|\band\b)\s*/)[0], 'blue')}<b>${esc(x.who)}</b><span class="pl-wire" aria-label="waiting on"></span>${av(x.on, cl ? 'plum' : 'blue')}<b class="to">${esc(x.on)}</b>${x.due ? dueTxt(x) : ''}</div>
      <p>${clip(x.what)}</p>${note(x)}</li>`; };
    const g = (t, s, l, cls) => l.length ? `<section class="pl-wg ${cls}"><header><h3>${t}</h3><span>${l.length}</span><small>${s}</small></header><ul>${l.map(item).join('')}</ul></section>` : '';
    return `${heading('Who is waiting on whom?', 'Each row is a hand-off that is stuck until the right-hand person answers.')}
      ${w.length ? g('Waiting on ' + CLIENT, 'Needs a nudge or an escalation from us', w.filter(isClient), 'cl') + g('Waiting on our own team', 'Can be settled inside our own team', w.filter(x => !isClient(x)), 'in') : '<p class="pl-quiet">Nobody is waiting on anyone.</p>'}`;
  }

  /* GROWTH: one opportunity per block, with stage, where it stands, why it matters and the next step */
  /* The stages are the sample sales process: CRM stages for every deal, plus the RFP bid steps for a formal RFP.
     Details live in the generated intel data ("sales"). */
  const SF = ['Qualification', 'Discovery', 'Scoping', 'Proposal', 'Negotiation', 'PreClose'];
  const BID = ['Bid or no-bid', 'Kickoff', 'Draft', 'Review and revise', 'Submit', 'Client decides'];
  const intelCtx = () => { const c = typeof PlanningTab !== 'undefined' && PlanningTab.ctx ? PlanningTab.ctx() : null; return c && c.I; };
  function dealFor(x) {
    const I = intelCtx(), ds = (I && I.deals) || [], t = String(x.topic || '').toLowerCase();
    return ds.find(d => (d.match || []).some(m => t.includes(m)))
      || ds.find(d => { if (d.match) return false; const k = String(d.name || '').split(/[\s(]/)[0].toLowerCase(); return k.length >= 3 && t.includes(k); }) || null;
  }
  const sfIdx = d => d && d.stage ? SF.findIndex(n => n.toLowerCase() === String(d.stage).toLowerCase()) : -1;
  const track = (names, at, label, cls) => `<ol class="pl-step ${cls || ''}" aria-label="${esc(label)}: step ${at + 1} of ${names.length}, ${esc(names[at])}">${names.map((s, n) => `<li class="${n < at ? 'done' : n === at ? 'now' : ''}"><i></i><span>${esc(s)}</span></li>`).join('')}</ol>`;
  /* the one stage chip people see: the CRM stage, or the bid step for an RFP */
  function stageOf(x) {
    const d = dealFor(x);
    if (d && d.bid) return {chip: BID[d.bid.at], d, kind: 'bid'};
    if (d && sfIdx(d) >= 0) return {chip: d.stage, d, kind: 'sf'};
    return {chip: x.status || '', d, kind: ''};
  }
  function sales() {
    const S = (intelCtx() || {}).sales; if (!S) return '';
    return `<details class="pl-how"><summary>How the sales cycle and RFPs work</summary>
      <div class="pl-how2"><div><h4>Every deal: 6 CRM stages</h4><ol>${S.stages.map(([n, t]) => `<li><b>${esc(n)}</b><span>${esc(t)}</span></li>`).join('')}</ol>
        <p>After PreClose the deal is Closed Won, and the PMO creates the delivery project. A deal is also given a forecast category: Pipeline, Qualified, Upside, Call or Commit. Probability follows the forecast category, not the stage.</p></div>
      <div><h4>A formal RFP: bid steps on top</h4><ol>${S.rfp.map(([n, t]) => `<li><b>${esc(n)}</b><span>${esc(t)}</span></li>`).join('')}</ol>
        <p>An RFP also needs its own open CRM opportunity with "RFP" in the name. While it is open it sits at a normal stage above.</p></div></div>
      <p class="pl-src">Sources: ${S.src.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join(' · ')}. Checked ${esc(fmtS(pd(S.asOf)))}.</p></details>`;
  }

  /* GROWTH: one opportunity per block, with its real stage, where it stands, why it matters and the next step */
  function growth() {
    const sets = [['Bids and deals', 'The work most likely to turn into revenue', ['rfp', 'deal'], 'blue'], ['Grow what we have', 'Existing work that could get bigger', ['expansion'], 'green'], ['Ideas and watch-outs', 'Not yet opportunities', ['idea', 'competitive'], 'sand']];
    const line = x => {
      const stands = x.stands || x.note, st = stageOf(x), d = st.d;
      const sfLine = d && sfIdx(d) >= 0 ? `<p class="pl-sf">CRM: <b>${esc(d.stage)}</b>${d.fc ? ` · forecast ${esc(d.fc)}` : ''}${d.close ? ` · expected close ${esc(fmtS(pd(d.close)))}` : ''}${d.url ? ` · <a href="${esc(d.url)}" target="_blank" rel="noopener">open record</a>` : ''}</p>` : '';
      const trk = d && d.bid ? track(BID, d.bid.at, 'RFP steps', 'bid') : d && sfIdx(d) >= 0 ? track(SF, sfIdx(d), 'CRM stage', 'sf') : '';
      const exp = d && d.rfpExpected ? `<p class="pl-sf warn">RFP expected: ${esc(d.rfpExpected)}</p>` : '';
      const dates = d && d.bid && d.bid.steps ? `<p class="pl-sf">${d.bid.steps.map(([t, w]) => `${esc(t)}: <b>${esc(/^\d/.test(w) ? fmtS(pd(w)) : w.replace(/\d{4}-\d{2}-\d{2}/, m => fmtS(pd(m))))}</b>`).join(' · ')}</p>` : '';
      return `<article class="pl-opp"><div class="pl-ol"><h4>${esc(x.topic)}</h4>${st.chip ? `<span class="pl-chip">${esc(st.chip)}</span>` : ''}
        ${trk}${sfLine}${dates}${exp}
        <div class="pl-om">${x.owner ? `<span>${av(x.owner, 'slate')}${esc(x.owner)}</span>` : ''}${x.due ? `<span class="pl-due ${days(x.due) <= 1 ? 'soon' : ''}">${esc(days(x.due) === 0 ? 'Today' : days(x.due) === 1 ? 'Tomorrow' : fmtS(pd(x.due)))}</span>` : ''}${x.value ? `<span class="pl-val">${esc(x.value)}</span>` : ''}</div></div>
        <dl class="pl-od">${stands ? `<div><dt>Where it stands</dt><dd>${clip(stands)}</dd></div>` : ''}${x.why ? `<div><dt>Why it matters</dt><dd>${esc(x.why)}</dd></div>` : ''}${x.next ? `<div class="nx"><dt>Next step</dt><dd>${esc(x.next)}</dd></div>` : ''}${x.people ? `<div><dt>Client contacts</dt><dd>${esc(x.people)}</dd></div>` : ''}</dl>${note(x)}</article>`;
    };
    return `${heading('Growth plans and deals', 'Stages are the CRM stages. A formal RFP also shows its bid steps.')}${sales()}
      ${sets.map(([t, s, ks, c]) => { const it = P.growth.filter(x => ks.includes(x.kind)); return it.length ? `<section class="pl-gset" style="--lt:var(--c-${c});--ls:var(--c-${c}-s)"><header><b>${it.length}</b><h3>${t}</h3><span>${s}</span></header>${it.map(line).join('')}</section>` : ''; }).join('') || '<p class="pl-quiet">No growth plans recorded yet.</p>'}`;
  }

  /* RISKS: a risk map (likelihood by impact) plus a ranked watch list */
  function risks() {
    const L = ['Low', 'Medium', 'High'], li = v => Math.max(0, L.indexOf(v)), sev = r => (li(r.likelihood) + 1) * (li(r.impact) + 1);
    const level = s => s >= 6 ? ['High', 'hi'] : s >= 3 ? ['Medium', 'md'] : ['Low', 'lo'];
    const rs = [...P.risks].sort((a, b) => sev(b) - sev(a) || li(b.impact) - li(a.impact)).map((r, n) => ({...r, n: n + 1, lv: level(sev(r))}));
    const cell = (l, i) => { const s = (l + 1) * (i + 1), z = level(s)[1], here = rs.filter(r => li(r.likelihood) === l && li(r.impact) === i);
      return `<div class="pl-cell z-${z}" role="group" aria-label="Likelihood ${L[l]}, impact ${L[i]}">${here.map(r => `<i class="pl-bb" style="--rt:var(--c-${(riskKind(r.type)[0])})" title="${esc(r.title)}">${r.n}</i>`).join('')}</div>`; };
    const rows = [2, 1, 0].map(i => `<span class="pl-ya">${L[i]}</span>${[0, 1, 2].map(l => cell(l, i)).join('')}`).join('');
    return `${heading('Risks to watch', 'What could hurt the account, how likely it is, and what we do about it.')}
      ${rs.length ? `<div class="pl-rm"><div class="pl-map" role="img" aria-label="Risk map. ${rs.length} risks plotted by likelihood and impact."><span class="pl-yt">Impact</span><div class="pl-grid">${rows}<span></span>${L.map(l => `<span class="pl-xa">${l}</span>`).join('')}</div><span class="pl-xt">Likelihood</span>
        <p class="pl-key"><span><i class="z-hi"></i>High</span><span><i class="z-md"></i>Medium</span><span><i class="z-lo"></i>Low</span></p></div>
        <ol class="pl-rl">${rs.map(r => { const [c] = riskKind(r.type); return `<li style="--rt:var(--c-${c});--rs:var(--c-${c}-s)"><i class="pl-bb big">${r.n}</i><div class="pl-rb"><div class="pl-rh"><h3>${esc(r.title)}</h3><span class="pl-sev ${r.lv[1]}">${r.lv[0]}</span></div>
          <p class="pl-rm2"><span class="pl-flag">${esc(r.type)}</span>Likelihood ${esc(r.likelihood || 'Medium')} · Impact ${esc(r.impact || 'Medium')}</p><p class="pl-rn">${clip(r.note)}</p>
          <dl class="pl-od">${r.ask ? `<div class="nx"><dt>What we do</dt><dd>${esc(r.ask)}</dd></div>` : ''}${r.owner ? `<div><dt>Owner</dt><dd>${esc(r.owner)}</dd></div>` : ''}${r.watch ? `<div><dt>Watch for</dt><dd>${esc(r.watch)}</dd></div>` : ''}</dl>${note(r)}</div></li>`; }).join('')}</ol></div>` : '<p class="pl-quiet">No risks recorded.</p>'}`;
  }

  /* DECISIONS: a dated record */
  function decisions() {
    const d = [...P.decisions].sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const by = {}; d.forEach(x => (by[x.date] = by[x.date] || []).push(x));
    return `${heading('Decisions made', 'Already settled. A record, newest first.')}
      ${d.length ? `<div class="pl-tl">${Object.keys(by).map(k => `<section><h3><i></i><b>${esc(shortDate(k))}</b><span>${by[k].length} agreed</span></h3><ul>${by[k].map(x => `<li><span class="pl-ok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><p>${esc(x.text)}</p></li>`).join('')}</ul></section>`).join('')}</div>` : '<p class="pl-quiet">No decisions recorded yet.</p>'}`;
  }


  /* MEETING MODE: five steps in a fixed order, one at a time, only a few items each.
     Everything else stays one tap away in Browse. */
  const MSTEPS = [['proj', 'Projects', 'Where does each project stand?', 'teal'], ['last', 'Last time', 'Did we do what we said?', 'green'], ['stuck', 'Stuck', 'Who is waiting on whom?', 'blue'], ['risk', 'Risks', 'What could hurt the account?', 'rose'], ['grow', 'Growth', 'Where can we win more?', 'sand'], ['close', 'Close', 'What did we agree?', 'plum']];
  const CAP = {last: 5, stuck: 5, risk: 3, grow: 3, close: 4};
  const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const live = () => (P.live = P.live && Array.isArray(P.live.parking) ? P.live : {parking: [], next: ''});
  const todayAgreed = () => P.decisions.filter(d => d.src === 'meeting' && d.date === iso(TODAY));
  const capped = (key, list, row, noun) => {
    const open = ui.more.has(key), rest = list.length - CAP[key], shown = open ? list : list.slice(0, CAP[key]);
    return `<ul class="mm-list">${shown.map(row).join('')}</ul>${rest > 0 ? `<button type="button" class="mm-more" data-mm-more="${key}" aria-expanded="${open}">${open ? 'Show fewer' : `Show ${rest} more ${plural(rest, noun)}`}</button>` : ''}`;
  };
  const mmHead = (i, sub) => `<span class="mm-of">Step ${i + 1} of ${MSTEPS.length} · ${esc(MSTEPS[i][1])}</span><h2 class="mm-q">${esc(MSTEPS[i][2])}</h2><p class="mm-sub">${esc(sub)}</p>`;
  const parkForm = () => { const n = live().parking.length; return `<form class="mm-park" data-mm-park><input type="text" maxlength="120" placeholder="Doesn't fit here? Park it for later" aria-label="Park a topic for later"><button type="submit" class="mm-btn sec">Park it${n ? ` (${n})` : ''}</button></form>`; };

  function mLast() {
    const m = P.meetings[0];
    const recap = m ? (m.recap && m.recap.length ? m.recap : (m.highlights || []).map(h => ({topic: '', point: h}))) : [];
    const due = openActs().filter(a => a.due && days(a.due) <= 7).sort((a, b) => a.due.localeCompare(b.due));
    const row = a => `<li class="mm-r"><button type="button" class="pl-chk" data-id="${esc(a.id)}" role="checkbox" aria-checked="false" aria-label="Mark done: ${esc(a.text)}">${CHECK}</button><div class="mm-t"><b>${esc(a.text)}</b><small>${esc(a.owner || 'No owner yet')}</small></div>${dueTxt(a)}</li>`;
    return `${mmHead(1, due.length ? 'Due now or this week. Tick what is done.' : 'Nothing is due this week.')}
      ${due.length ? capped('last', due, row, 'action') : ''}
      ${recap.length ? `<div class="mm-blk"><h3>What was said last time${m ? `<small>${esc(shortDate(m.date))}</small>` : ''}</h3><ul class="mm-pts">${recap.slice(0, 3).map(r => `<li>${r.topic ? `<b>${esc(r.topic)}</b> ` : ''}${esc(first(r.point))}</li>`).join('')}</ul></div>` : ''}${parkForm()}`;
  }
  function mStuck() {
    const w = openWait().sort((a, b) => (isClient(b) - isClient(a)) || (a.due || '9').localeCompare(b.due || '9'));
    const row = x => `<li class="mm-r"><div class="mm-t"><b>${esc(x.who)} <span class="mm-to" aria-label="waiting on">→</span> ${esc(x.on)}</b><small>${esc(first(x.what))}</small></div>${isClient(x) ? `<span class="mm-tag">${esc(CLIENT)}</span>` : ''}${x.due ? dueTxt(x) : ''}</li>`;
    return `${mmHead(2, w.length ? 'Client items first. Who needs a nudge?' : 'Nobody is waiting on anyone.')}${w.length ? capped('stuck', w, row, 'item') : ''}${parkForm()}`;
  }
  function mRisk() {
    const L = ['Low', 'Medium', 'High'], li = v => Math.max(0, L.indexOf(v)), sev = r => (li(r.likelihood) + 1) * (li(r.impact) + 1);
    const lv = s => s >= 6 ? ['High', 'hi'] : s >= 3 ? ['Medium', 'md'] : ['Low', 'lo'];
    const rs = [...P.risks].sort((a, b) => sev(b) - sev(a) || li(b.impact) - li(a.impact));
    const row = r => { const l = lv(sev(r)); return `<li class="mm-r"><div class="mm-t"><b>${esc(r.title)}</b><small>${r.ask ? 'What we do: ' + esc(r.ask) : esc(first(r.note))}${r.owner ? ' · ' + esc(r.owner) : ''}</small></div><span class="pl-sev ${l[1]}">${l[0]}</span></li>`; };
    return `${mmHead(3, rs.length ? 'Highest first. What is the one thing we do about each?' : 'No risks recorded.')}${rs.length ? capped('risk', rs, row, 'risk') : ''}${parkForm()}`;
  }
  function mGrow() {
    const ORD = ['rfp', 'deal', 'expansion', 'idea', 'competitive'];
    const g = [...P.growth].sort((a, b) => ORD.indexOf(a.kind) - ORD.indexOf(b.kind) || sfIdx(dealFor(b)) - sfIdx(dealFor(a)));
    const row = x => `<li class="mm-r"><div class="mm-t"><b>${esc(x.topic)}</b><small>${x.next ? 'Next: ' + esc(x.next) : esc(first(x.stands || x.note || ''))}${x.owner ? ' · ' + esc(x.owner) : ''}</small></div>${stageOf(x).chip ? `<span class="pl-chip">${esc(stageOf(x).chip)}</span>` : ''}</li>`;
    return `${mmHead(4, g.length ? 'Bids and deals first. Pick where to spend time.' : 'No growth plans recorded yet.')}${g.length ? capped('grow', g, row, 'plan') : ''}${parkForm()}`;
  }
  function mClose() {
    const l = live(), agreed = todayAgreed();
    const gaps = openActs().filter(a => !a.owner || !a.due).sort((a, b) => (a.due || '9').localeCompare(b.due || '9'));
    const grow = a => `<li class="mm-r"><div class="mm-t"><b>${esc(a.text)}</b><small>${!a.owner ? 'Needs an owner' : esc(a.owner)}${!a.due ? ' · needs a date' : ''}</small></div></li>`;
    return `${mmHead(5, 'Say the decisions out loud, then fix owners and dates before we leave.')}
      <div class="mm-blk"><h3>Agreed today<small>${agreed.length}</small></h3>
        ${agreed.length ? `<ul class="mm-pts rm">${agreed.map(d => `<li><span>${esc(d.text)}</span><button type="button" class="mm-x" data-mm-rm="d:${esc(d.id)}" aria-label="Remove: ${esc(d.text)}">×</button></li>`).join('')}</ul>` : '<p class="pl-quiet">Nothing recorded yet.</p>'}
        <form class="mm-park" data-mm-agree><input type="text" maxlength="160" placeholder="Type a decision, press Enter" aria-label="Add a decision agreed today"><button type="submit" class="mm-btn sec">Add</button></form></div>
      <div class="mm-blk"><h3>Parking lot<small>${l.parking.length}</small></h3>
        ${l.parking.length ? `<ul class="mm-pts rm">${l.parking.map(d => `<li><span>${esc(d.text)}</span><button type="button" class="mm-x" data-mm-rm="p:${esc(d.id)}" aria-label="Remove: ${esc(d.text)}">×</button></li>`).join('')}</ul>` : '<p class="pl-quiet">Nothing parked.</p>'}</div>
      <div class="mm-blk"><h3>Still needs an owner or a date<small>${gaps.length}</small></h3>${gaps.length ? capped('close', gaps, grow, 'action') : '<p class="pl-quiet">Every open action has an owner and a date.</p>'}</div>
      <div class="mm-blk"><h3>Next meeting</h3><label class="mm-nx"><input type="date" id="mm-next" value="${esc(l.next || '')}" aria-label="Next meeting date"></label></div>`;
  }

  const kmoney = n => n >= 1e6 ? '$' + (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : '$' + Math.round(n / 1000) + 'K';
  function mProj() {
    const c = typeof PlanningTab !== 'undefined' && PlanningTab.ctx ? PlanningTab.ctx() : null, I = c && c.I, D = c && c.D;
    const live = I && I.money && I.money.live || [], notes = (I && I.meet && I.meet.projects) || [];
    if (!live.length) return `${mmHead(0, 'Project details are not loaded.')}<p class="pl-quiet">Open the Account intelligence tab once, or press Refresh at the top of the page.</p>`;
    const row = p => {
      const n = notes.find(x => x.tag === p.tag) || {}, d = D && D.projects.find(x => x.code === p.tag && x.stage !== 'On hold'), health = d && d.health;
      const pct = p.booked ? Math.min(100, Math.round(100 * p.billed / p.booked)) : 0, left = days(p.end);
      const head = n.extHead || n.ext || 'Not recorded', note = n.extHead ? n.extNote : '';
      return `<li class="mm-pj"><div class="mm-ph"><div><h3>${esc(p.name)}</h3><span class="mm-tag2">${esc(p.tag)}</span>${health ? `<span class="mm-hl ${health === 'On track' ? 'ok' : 'warn'}"><i></i>${esc(health)}</span>` : ''}</div>
          <div class="mm-end"><b>${esc(shortDate(p.end))}</b><span>${left < 0 ? 'ended' : left === 0 ? 'ends today' : left + ' ' + plural(left, 'day') + ' left'}</span></div></div>
        ${n.now ? `<p class="mm-now">${esc(n.now)}</p>` : ''}
        <div class="mm-fin"><div class="mm-bar2" role="img" aria-label="${pct}% billed"><i style="width:${pct}%"></i></div>
          <div class="mm-fl"><span><small>Billed</small><b>${kmoney(p.billed)}</b></span><span><small>Left</small><b>${kmoney(p.remaining)}</b></span><span><small>Contract</small><b>${kmoney(p.booked)}</b></span></div></div>
        <div class="mm-ext t-${esc(n.extTone || 'slate')}"><small>Extension</small><b>${esc(head)}</b>${note ? `<span>${esc(note)}${n.url && /^https:/.test(n.url) ? ` <a href="${esc(n.url)}" target="_blank" rel="noopener">Source</a>` : ''}</span>` : ''}</div></li>`;
    };
    return `${mmHead(0, 'Short status, money and extension for each live project.')}<ul class="mm-pjs">${live.map(row).join('')}</ul>`;
  }

  const MVIEWS = {proj: mProj, last: mLast, stuck: mStuck, risk: mRisk, grow: mGrow, close: mClose};
  function meet() {
    const i = ui.step, last = i === MSTEPS.length - 1;
    const steps = `<nav class="mm-steps" aria-label="Meeting steps">${MSTEPS.map(([k, t], n) => `<button type="button" data-mm-step="${n}" aria-current="${n === i ? 'step' : 'false'}" class="${n < i ? 'is-past' : ''}"><i>${n < i ? CHECK : n + 1}</i><span>${t}</span></button>`).join('')}</nav>`;
    return `${steps}<div class="mm-body">${MVIEWS[MSTEPS[i][0]]()}</div>
      <div class="mm-nav"><button type="button" class="mm-btn sec" data-mm-step="${i - 1}" ${i === 0 ? 'disabled' : ''}>Back</button>
        <button type="button" class="mm-btn pri" data-mm-step="${last ? 0 : i + 1}">${last ? 'Start over' : 'Next: ' + MSTEPS[i + 1][1]}</button></div>`;
  }
  const modeBar = () => `<div class="mm-bar"><div class="pl-seg" role="group" aria-label="View"><button type="button" data-mm-mode="browse" aria-pressed="${ui.mode === 'browse'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/></svg>Browse everything</button><button type="button" data-mm-mode="meet" aria-pressed="${ui.mode === 'meet'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>Run the meeting</button></div>${ui.mode === 'meet' ? '<span class="mm-hint">Use the arrow keys or Next. Anything that does not fit goes to the parking lot.</span>' : ''}</div>`;
  const goStep = n => { ui.step = Math.max(0, Math.min(MSTEPS.length - 1, n)); paint(); const e = root.querySelector('.mm-steps'); if (e) e.scrollIntoView({behavior: 'smooth', block: 'start'}); };
  const persist = async () => { const ok = await save(); ui.state = ok ? 'idle' : 'err'; ui.msg = ok ? '' : 'Could not save for others, because your access to this page is view-only.'; paint(); };

  const VIEWS = {overview, actions, waiting, growth, risks, decisions};
  const footnote = () => `<p class="pl-foot">Sample data: every name, date and point above is randomly generated. In a live setup, only the extracted points would be kept and transcripts would stay in the meeting tool.${P && P.engine ? ` Written by the ${esc(P.engine.name)} engine v${esc(P.engine.version)} (simulated).` : ''}</p>`;

  function paint() {
    if (!root) return;
    const busy = ui.state === 'run';
    const status = ui.msg || (P && P.ts ? `Last updated ${new Date(P.ts).toLocaleString('en-GB', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'})}. Press the button after each bi-weekly meeting.` : 'Press the button to read the latest meeting.');
    const m = P && P.meetings[0];
    const head = `<div class="pl-hero"><div class="pl-top"><div><p class="pl-eyebrow">${CLIENT} · Account planning${m ? ` · Last meeting ${esc(shortDate(m.date))}` : ''}</p><h1>What the account team agreed</h1>
        <p class="pl-sub">Actions, who is waiting on whom, decisions, growth plans and risks, pulled from the account planning meetings.</p></div>
      <button type="button" class="pl-btn" id="pl-go" ${busy ? 'disabled aria-busy="true"' : ''}>${icon('refresh')}<span>${busy ? 'Reading…' : 'Update from latest meeting'}</span></button></div></div>
      <p class="pl-status" data-s="${ui.state}" role="status" aria-live="polite"><i></i>${esc(status)}</p>`;
    if (!P) { root.innerHTML = `<div class="sheet plp">${head}<div class="pl-body0"><p class="pl-lead">No planning meetings read yet.</p><p class="pl-quiet">Press <b>Update from latest meeting</b>. In the original, the newest bi-weekly account team meeting is read and summarised. Here it loads sample data, then lists the actions, who is waiting on whom, decisions, growth plans and risks.</p></div></div>`; wire(); return; }
    if (ui.mode === 'meet') {
      root.innerHTML = `<div class="sheet plp mm" style="--tone:var(--c-${MSTEPS[ui.step][3]});--tone-s:var(--c-${MSTEPS[ui.step][3]}-s)">${head}${modeBar()}${meet()}<p class="pl-foot">Showing only the top items. Open Browse everything for the full lists.</p></div>`;
      wire(); return;
    }
    const A = openActs(), W = openWait();
    const count = {actions: A.length, waiting: W.length, growth: P.growth.length, risks: P.risks.length, decisions: P.decisions.length};
    const nt = [['actions', A.length, 'open actions', `${A.filter(a => urg(a) === 'now' || urg(a) === 'week').length} due this week`, 'green'], ['waiting', W.length, 'waiting on others', 'see who below', 'blue'], ['growth', P.growth.length, 'growth items', 'deals, RFPs, ideas', 'sand'], ['risks', P.risks.length, 'risks to watch', 'keep in view', 'rose'], ['decisions', P.decisions.length, 'decisions made', `${P.meetings.length} ${plural(P.meetings.length, 'meeting')} read`, 'plum']];
    const tiles = `<div class="pl-nums">${nt.map(([t, n, l, s, c]) => `<button type="button" class="pl-nt" data-tab="${t}" style="--nt:var(--c-${c});--nts:var(--c-${c}-s)"><b>${n}</b><span>${esc(l)}<small>${esc(s)}</small></span></button>`).join('')}</div>`;
    const tabs = `<div class="pl-tabs" role="tablist" aria-label="Account planning sections">${TABS.map(([k, l]) => `<button type="button" role="tab" id="pl-t-${k}" aria-selected="${ui.tab === k}" aria-controls="pl-p" tabindex="${ui.tab === k ? 0 : -1}" data-tab="${k}">${l}${count[k] != null ? `<span>${count[k]}</span>` : ''}</button>`).join('')}</div>`;
    root.innerHTML = `<div class="sheet plp" style="--tone:var(--c-${TONE[ui.tab]});--tone-s:var(--c-${TONE[ui.tab]}-s)">${head}${modeBar()}${tiles}${tabs}<div class="pl-panel" id="pl-p" role="tabpanel" aria-labelledby="pl-t-${ui.tab}">${VIEWS[ui.tab]()}</div>${footnote()}</div>`;
    wire();
  }
  function wire() {
    const go = root.querySelector('#pl-go'); if (go) go.onclick = () => refresh();
    root.querySelectorAll('[data-mm-mode]').forEach(b => b.onclick = () => { ui.mode = b.dataset.mmMode; paint(); });
    root.querySelectorAll('[data-mm-step]').forEach(b => b.onclick = () => { if (!b.disabled) goStep(+b.dataset.mmStep); });
    root.querySelectorAll('[data-mm-more]').forEach(b => b.onclick = () => { const k = b.dataset.mmMore; ui.more.has(k) ? ui.more.delete(k) : ui.more.add(k); paint(); });
    const pk = root.querySelector('[data-mm-park]'); if (pk) pk.onsubmit = e => { e.preventDefault(); const t = pk.querySelector('input').value.trim(); if (!t) return; live().parking.push({id: 'p' + Date.now().toString(36), text: t}); persist(); };
    const ag = root.querySelector('[data-mm-agree]'); if (ag) ag.onsubmit = e => { e.preventDefault(); const t = ag.querySelector('input').value.trim(); if (!t) return; P.decisions.push({id: 'm' + Date.now().toString(36), text: t, date: iso(TODAY), src: 'meeting'}); persist(); };
    root.querySelectorAll('[data-mm-rm]').forEach(b => b.onclick = () => { const [k, id] = b.dataset.mmRm.split(':'); if (k === 'p') live().parking = live().parking.filter(x => x.id !== id); else P.decisions = P.decisions.filter(x => x.id !== id); persist(); });
    const nx = root.querySelector('#mm-next'); if (nx) nx.onchange = () => { live().next = nx.value; persist(); };
    const tabs = [...root.querySelectorAll('.pl-tabs [data-tab]')];
    root.querySelectorAll('.pl-nt').forEach(b => b.onclick = () => { ui.tab = b.dataset.tab; paint(); const t = root.querySelector('.pl-tabs'); if (t) t.scrollIntoView({behavior: 'smooth', block: 'start'}); });
    tabs.forEach((b, i) => {
      b.onclick = () => { ui.tab = b.dataset.tab; paint(); };
      b.onkeydown = e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); ui.tab = tabs[(i + d + tabs.length) % tabs.length].dataset.tab; paint(); const t = root.querySelector(`#pl-t-${ui.tab}`); if (t) t.focus(); };
    });
    root.querySelectorAll('[data-by]').forEach(b => b.onclick = () => { ui.by = b.dataset.by; paint(); });
    root.querySelectorAll('[data-who]').forEach(b => b.onclick = () => { ui.who = b.dataset.who; paint(); });
    const sd = root.querySelector('#pl-showdone'); if (sd) sd.onchange = () => { ui.done = sd.checked; paint(); };
    root.querySelectorAll('.pl-chk').forEach(b => b.onclick = async () => {
      const a = P.actions.find(x => x.id === b.dataset.id); if (!a) return;
      a.status = a.status === 'done' ? 'open' : 'done'; a.doneOn = a.status === 'done' ? iso(TODAY) : null; if (a.status === 'open') a.doneNote = null;
      const ok = await save();
      ui = {...ui, state: ok ? 'idle' : 'err', msg: ok ? '' : 'Could not save that tick for others, because your access to this page is view-only.'};
      paint();
    });
  }

  async function init(el) {
    root = el;
    root.innerHTML = '<div class="sheet"><div class="pl-body0"><p class="pl-quiet">Loading account planning…</p></div></div>';
    await load();
    paint();
    document.addEventListener('keydown', e => {
      if (ui.mode !== 'meet' || !P || !root || root.offsetParent === null || e.metaKey || e.ctrlKey || e.altKey) return;
      if (/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) return;
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d && ui.step + d >= 0 && ui.step + d < MSTEPS.length) { e.preventDefault(); goStep(ui.step + d); }
    });
  }
  return {init, refresh, ctx: null, get state() { return ui; }};
})();
