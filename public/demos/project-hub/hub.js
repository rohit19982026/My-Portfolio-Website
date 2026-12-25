(async () => {
  Object.assign(ICONS, {
    sliders: '<path d="M4 6h9M19 6h1M4 12h3M13 12h7M4 18h11M19 18h1"/><circle cx="16" cy="6" r="2.2"/><circle cx="10" cy="12" r="2.2"/><circle cx="17" cy="18" r="2.2"/>',
    coin: '<circle cx="12" cy="12" r="8.5"/><path d="M14.8 9.3c-.4-1-1.4-1.5-2.8-1.5-1.6 0-2.7.8-2.7 2 0 3 5.6 1.4 5.6 4.2 0 1.2-1.1 2-2.9 2-1.5 0-2.6-.6-3-1.7M12 6.5v1.3M12 16.2v1.3"/>',
    navHome: '<rect x="3.5" y="3.5" width="7" height="8" rx="2"/><rect x="13.5" y="3.5" width="7" height="5" rx="2"/><rect x="13.5" y="11.5" width="7" height="9" rx="2"/><rect x="3.5" y="14.5" width="7" height="6" rx="2"/>',
    navItems: '<path d="M3.5 6.5l1.8 1.8 3-3.3"/><path d="M3.5 15.5l1.8 1.8 3-3.3"/><path d="M12.5 7h8"/><path d="M12.5 16h8"/>',
    navRisk: '<path d="M12 3.2l7.3 2.8v5.4c0 4.4-3 7.7-7.3 9.4-4.3-1.7-7.3-5-7.3-9.4V6z"/><path d="M12 8.6v4"/><path d="M12 15.6v.1"/>',
    navTeam: '<circle cx="9" cy="8.5" r="3.3"/><path d="M2.8 19.5c.4-3.2 3-5.2 6.2-5.2s5.8 2 6.2 5.2"/><path d="M16 5.4a3.2 3.2 0 010 6.2"/><path d="M18.2 14.6c1.7.7 2.8 2.3 3 4.6"/>',
    navMoney: '<path d="M4 20V4"/><path d="M4 20h16"/><path d="M7.5 14l3.5-4 3 2.5 5-6"/><path d="M16 6.5h3.5V10"/>',
    navNotes: '<path d="M6 3.5h8.5L19 8v12a.5.5 0 01-.5.5h-12A.5.5 0 016 20z"/><path d="M14 3.7V8.5h5"/><path d="M9 12.5h6M9 16h6"/>',
    navHist: '<path d="M3.8 12a8.2 8.2 0 102.6-6"/><path d="M3.5 4.5v4h4"/><path d="M12 7.8V12l2.8 1.8"/>',
    navDisc: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/><path d="M8.5 11h5M11 8.5v5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    alert: '<path d="M12 3.5l9 16H3z"/><path d="M12 10v4.5"/><path d="M12 17.5v.01"/>',
    shield: '<path d="M12 3l7.5 3v5.5c0 4.6-3.1 8.2-7.5 9.5-4.4-1.3-7.5-4.9-7.5-9.5V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
    check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
    flow: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H14a4 4 0 014 4v5.5"/>'
  });
  buildNav([['overview','Overview','navHome'],['open','Open items','navItems'],['discovery','Discovery','navDisc'],['risks','Risks and dependencies','navRisk'],['standup','Standup','navTeam'],['financials','Financials','navMoney'],['updates','Updates','navNotes'],['history','History','navHist']]);
  const view = id => document.getElementById('view-' + id);
  const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const TODAY_ISO = iso(TODAY);

  /* ---------- sample data: generated locally from a seeded random generator (gen.js); nothing is fetched or saved ---------- */
  const clone = o => JSON.parse(JSON.stringify(o));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let S = clone(Gen.init().S), ARCH = {items: [], updates: []}, LEDGER = [];

  const byId = id => S.items.find(i => i.id === id) || ARCH.items.find(i => i.id === id);
  const age = i => Math.max(0, Math.floor((TODAY - pd(i.firstSeen)) / DAY));
  const overdue = i => i.status !== 'closed' && i.due && pd(i.due) < TODAY;
  const longp = i => i.status !== 'closed' && age(i) >= 7;
  const openList = () => S.items.filter(i => i.status !== 'closed');
  const external = i => i.side !== 'Fairwind';
  const sideOf = name => { const f = String(name || '').split(/[ ,]+/)[0].toLowerCase(); const t = (S.project.team || []).find(t => t.name.toLowerCase() === f); return t ? t.side : null; };
  const blocks = id => S.items.filter(i => i.status !== 'closed' && (i.dependsOn || []).includes(id));
  const flags = i => (overdue(i) ? '<span class="flag">Overdue</span>' : '') + (longp(i) ? `<span class="flag warn">Pending ${age(i)} days</span>` : '');
  const chip = id => { const t = byId(id); return t ? `<span class="chip"><b>${esc(id)}</b>${esc(t.title.length > 52 ? t.title.slice(0, 50) + '…' : t.title)}${t.status === 'closed' ? ' (closed)' : ''}</span>` : ''; };
  const chips = ids => ids && ids.length ? `<div class="chips">${ids.map(chip).join('')}</div>` : '<span class="none-t">None</span>';
  const dueTxt = i => i.due ? fmtS(pd(i.due)) : '<span class="none">No date</span>';

  /* ---------- status line ---------- */
  let busy = false, msg = {kind: '', text: S.lastRefresh ? 'Last refreshed ' + new Date(S.lastRefresh).toLocaleString('en-GB', {day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'}) : 'Showing sample data. Press Refresh to generate a new random set.'};
  const bar = () => `<div class="rf-slot">${msg.kind ? `<div class="rfbar ${msg.kind}"><span class="dot"></span><span class="msg" role="status" aria-live="polite">${esc(msg.text)}</span></div>` : ''}</div>`;
  const paintBusy = () => { paintFBusy(); $$('[data-rf]').forEach(b => { b.disabled = busy; b.classList.toggle('spin', busy); const s = b.querySelector('span'); if (s) s.textContent = busy ? 'Refreshing' : 'Refresh'; }); };
  let fbusy = false, fmsg = {kind: '', text: ''};
  const finBar = () => `<div class="rf-fin-slot">${fmsg.kind ? `<span class="fin-msg ${fmsg.kind}" role="status" aria-live="polite">${esc(fmsg.text)}</span>` : ''}</div>`;
  function paintFBusy() { $$('[data-rf-fin]').forEach(b => { b.disabled = fbusy || busy; b.classList.toggle('spin', fbusy); const s = b.querySelector('span'); if (s) s.textContent = fbusy ? 'Refreshing' : 'Refresh financials'; }); }
  const setFMsg = (kind, text) => { fmsg = {kind, text}; $$('.rf-fin-slot').forEach(b => b.outerHTML = finBar()); paintFBusy(); };
  const setMsg = (kind, text) => { msg = {kind, text}; $$('.rf-slot').forEach(b => b.outerHTML = bar()); paintBusy(); };
  const ini = n => String(n || '?').split(/[ ,]+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const SC = {Harborline: 's-cl', Vendor: 's-acc', Fairwind: 's-pv'};
  const GC = {Harborline: 'g-cl', Vendor: 'g-acc', Fairwind: 'g-pv'};
  // Risk model: rating = likelihood x impact on a fixed 5 by 5 scale.
  const LIK = ['Rare', 'Unlikely', 'Possible', 'Likely', 'Almost certain'], IMP = ['Minor', 'Moderate', 'Serious', 'Major', 'Severe'];
  const OLD = {Low: 2, Medium: 3, High: 4}; // risks saved before the model existed
  const num = (v, d) => Number.isInteger(v) && v >= 1 && v <= 5 ? v : (OLD[v] || d);
  const lik = r => num(r.likelihood, 3), imp = r => num(r.impact, 3), score = r => lik(r) * imp(r);
  const bandOf = n => n >= 20 ? 'Critical' : n >= 10 ? 'High' : n >= 5 ? 'Medium' : 'Low';
  const sevOf = r => bandOf(score(r));
  const trigDays = r => r.trigger && r.trigger.date ? Math.round((pd(r.trigger.date) - TODAY) / DAY) : null;
  const trendOf = r => { const h = r.history || []; if (h.length < 2) return 'New'; const d = h[h.length - 1].score - h[h.length - 2].score; return d > 0 ? 'Rising' : d < 0 ? 'Falling' : 'Steady'; };
  const riskList = () => S.risks.slice().sort((a, b) => score(b) - score(a) || (trigDays(a) ?? 9999) - (trigDays(b) ?? 9999) || (b.evidenceDates || []).length - (a.evidenceDates || []).length);

  /* ---------- shared pieces ---------- */
  const open = {open: new Set()};
  const F = {side: 'All', status: 'Open', group: 'Thread', kind: 'All', q: '', fopen: false};
  open.more = new Set(); open.disc = new Set();
  const dueState = i => !i.due ? 'none' : overdue(i) ? 'late' : (pd(i.due) - TODAY) / DAY <= 3 ? 'soon' : '';
  const duePill = i => `<span class="due ${dueState(i)}">${icon('clock')}${!i.due ? 'No date yet' : (overdue(i) ? 'Overdue ' : 'Due ') + fmtS(pd(i.due))}</span>`;
  const dueInfo = i => {
    if (i.status === 'closed') return {a: i.closedOn ? 'Closed ' + fmtS(pd(i.closedOn)) : 'Closed', b: '', s: 'done'};
    if (!i.due) return {a: '', b: '', s: 'none'};
    const d = pd(i.due), n = Math.round((d - TODAY) / DAY);
    return {a: d.toLocaleDateString('en-GB', {weekday: 'short'}) + ' ' + fmtS(d), b: n < 0 ? `${-n} ${plural(-n, 'day')} late` : n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `In ${n} days`, s: n < 0 ? 'late' : n <= 3 ? 'soon' : ''};
  };
  const links = (label, col, g) => g.length ? `<div class="o-rel ${col}"><h4><i></i>${label}</h4><ul>${g.map(([t, why]) => `<li><b>${esc(t.id)}</b><span>${esc(t.title)}${t.status === 'closed' ? ' <em>closed</em>' : ''}${why ? `<small>${esc(why)}</small>` : ''}</span></li>`).join('')}</ul></div>` : '';
  function detail(i) {
    const ext = external(i), done = i.status === 'closed', n = age(i), why = i.dependsWhy || {};
    const need = (i.dependsOn || []).map(id => [byId(id), why[id]]).filter(([t]) => t && t.status !== 'closed');
    const holds = blocks(i.id).map(t => [t, (t.dependsWhy || {})[i.id]]);
    const lnk = (i.relatedTo || []).map(id => [byId(id), '']).filter(([t]) => t);
    const facts = [[ext ? 'Waiting on' : 'Owner', `${esc(i.owner)}<small>${esc(i.side === 'Fairwind' ? 'Fairwind team' : i.side)}</small>`], ['Type', `<span class="o-ty t-${esc(String(i.type).toLowerCase())}">${esc(i.type)}</span>`], i.thread ? ['Thread', `<span class="o-th">${esc(i.thread)}</span>`] : null,
      done ? ['Closed', fmt(pd(i.closedOn))] : ['Open for', `<span class="o-age ${n >= 7 ? 'hot' : ''}"><i></i>${n ? n + ' ' + plural(n, 'day') : 'Since today'}</span>`], ['First seen', fmtS(pd(i.firstSeen))]].filter(Boolean);
    const rel = links('Needs this first', 'w', need) + links('Holds up', 'h', holds) + links('Related', 'l', lnk);
    return `<div class="o-det">${i.needFor ? `<div class="o-lft o-need"><h4>${ext ? 'Why we need it' : 'Why it matters'}</h4><p class="o-note">${esc(i.needFor)}</p></div>` : ''}${i.note ? `<div class="o-lft"><h4>What is going on</h4><p class="o-src o-n2">${esc(i.note)}</p></div>` : ''}
      <dl class="o-fx">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      ${rel ? `<div class="o-rels">${rel}</div>` : ''}
      <p class="o-foot" title="${esc(i.evidence || '')}">Source: ${esc(String(i.evidence || 'not recorded').replace(/\s*\([^)]*\)/g, '').replace(/;\s*/g, ' · ').replace(/,\s*/g, ' · '))}</p></div>`;
  }
  const openDeps = i => (i.dependsOn || []).map(byId).filter(t => t && t.status !== 'closed');
  const row = (i, set, ind) => {
    const du = dueInfo(i), on = set.has(i.id), bd = i.status === 'closed' ? [] : openDeps(i), hu = i.status === 'closed' ? [] : blocks(i.id);
    const tags = (bd.length ? `<span class="o-tg bl" title="${esc(bd.map(t => t.title).join('; '))}">Needs ${bd.map(t => esc(t.id)).join(', ')} first</span>` : '') + (hu.length ? `<span class="o-tg hu">Holds up ${hu.length}</span>` : '');
    return `<div class="o-row${ind ? ' ind' : ''} rs-${({Harborline: 'cel', Vendor: 'acc'})[i.side] || 'ph'}" data-key="${esc(i.id)}" data-open="${on}"><button class="o-main" type="button" aria-expanded="${on}" data-tog>
      <span class="o-tx"><span class="o-t">${esc(i.title)}</span><span class="o-m">${external(i) ? `<span>Waiting on ${esc(i.owner)} (${esc(i.side)})</span>` : `<span>${esc(i.owner)}</span>`}${tags}</span></span>
      <span class="o-due ${du.s}">${du.a ? `<b>${du.a}</b>` : ''}${du.b ? `<span>${du.b}</span>` : ''}</span>${icon('chev', 'chev')}</button>${on ? detail(i) : ''}</div>`;
  };
  const TH = ['blue', 'green', 'plum', 'sand', 'teal', 'slate'];
  const SIDES = [['Harborline', 'We depend on Harborline', 'Their answer or action is needed', 'blue'], ['Vendor', 'We depend on vendors', 'Cobalt Integrations and Ridgeway Systems work for Harborline', 'plum'], ['Fairwind', 'Our team\'s work', 'Owned by Fairwind', 'green']];
  const CAP = 5;
  // inside one group: things that wait on nothing first, then what waits on them (indented), earliest date first
  const ordered = list => { const out = [], seen = new Set(), ids = new Set(list.map(i => i.id));
    const add = (i, d) => { if (seen.has(i.id)) return; seen.add(i.id); out.push([i, d]); list.filter(t => (t.dependsOn || []).includes(i.id)).sort(byDue).forEach(t => { if ((t.dependsOn || []).filter(x => ids.has(x)).every(x => seen.has(x))) add(t, 1); }); };
    list.filter(i => !(i.dependsOn || []).some(x => ids.has(x))).sort(byDue).forEach(i => add(i, 0)); list.sort(byDue).forEach(i => add(i, 0)); return out; };
  const mix = g => { const o = g.filter(i => i.status !== 'closed'), dec = o.filter(i => i.type === 'Decision').length, ex = o.filter(external).length;
    return [dec ? `${dec} ${plural(dec, 'decision')}` : '', ex ? `${ex} waiting on others` : '', o.length - ex ? `${o.length - ex} ours` : ''].filter(Boolean).join(' · '); };
  const gcard = (name, sub, col, g, set, key) => { const od = ordered(g), more = open.more.has(key), shown = more ? od : od.slice(0, CAP);
    return `<section class="o-grp" data-grp="${esc(key)}" style="--c:var(--${col});--cs:var(--${col}-s)"><header><i></i><h2>${esc(name)}</h2><span class="o-n">${g.length}</span><p>${esc(sub || mix(g))}</p></header>${shown.map(([i, d]) => row(i, set, d)).join('')}${od.length > CAP ? `<button type="button" class="o-more" data-more="${esc(key)}">${more ? 'Show fewer' : `Show ${od.length - CAP} more`}</button>` : ''}</section>`; };
  const groupedBy = (list, set) => {
    if (F.group === 'Thread') { const ths = [...new Set(S.items.map(i => i.thread || 'No thread'))].filter(t => list.some(i => (i.thread || 'No thread') === t)); return ths.map((t, k) => gcard(t, '', TH[k % TH.length], list.filter(i => (i.thread || 'No thread') === t), set, t)).join(''); }
    return SIDES.map(([s, n, sub, col]) => { const g = list.filter(i => i.side === s); return g.length ? gcard(n, sub, col, g, set, s) : ''; }).join('');
  };
  // "Do first": overdue, due soon, or holding up other work
  const doFirst = () => openList().map(i => { const n = blocks(i.id).length, d = i.due ? Math.round((pd(i.due) - TODAY) / DAY) : null, why = [];
    let sc = 0; if (d !== null && d < 0) { sc += 6; why.push(`${-d} ${plural(-d, 'day')} late`); } else if (d !== null && d <= 3) { sc += 4; why.push(d === 0 ? 'Due today' : d === 1 ? 'Due tomorrow' : `Due in ${d} days`); }
    if (n) { sc += 2 * n; why.push(`Holds up ${n} ${plural(n, 'item')}`); } if (i.type === 'Decision' && external(i)) sc += 1; if (age(i) >= 7) sc += 1;
    return {i, sc, why}; }).filter(x => x.sc >= 3).sort((a, b) => b.sc - a.sc || byDue(a.i, b.i)).slice(0, 4);
  const head = (cls, ey, h, p, extra = '') => `<section class="hero"><span class="eyebrow">${ey}</span><h1>${h}</h1><p>${p}</p>${extra}</section>`;
  const sh = (c, t, p, link) => `<div class="sh" style="--c:var(--${c})"><div><h2>${t}</h2>${p ? `<p>${p}</p>` : ''}</div>${link || ''}</div>`;
  const byDue = (a, b) => String(a.due || '9').localeCompare(String(b.due || '9'));
  const MIT = {none: 'None yet', planned: 'Planned', in_progress: 'In progress', in_place: 'Working'};
  const risksRows = (list, startAt = 1) => `<ul class="rl">${list.map((r, k) => `<li data-key="${esc(r.id)}" data-ropen="${open.open.has(r.id)}"><button class="row-main" type="button" aria-expanded="${open.open.has(r.id)}" data-tog>
      <span class="nb sv-${sevOf(r)}">${k + startAt}</span><span><span class="r-t">${esc(r.title)}</span><span class="r-m">${esc(r.ask)}</span></span><span class="r-end"><span class="sev sv-${sevOf(r)}">${sevOf(r)}<small>${lik(r)} × ${imp(r)} = ${score(r)}</small></span></span></button>
      ${open.open.has(r.id) ? `<div class="det">
        <div class="rk-sc"><div><h4>Likelihood · ${lik(r)} of 5, ${LIK[lik(r) - 1]}</h4><p>${esc(r.likeWhy || 'Rated before the risk model; the next refresh adds the reason.')}</p></div><div><h4>Impact · ${imp(r)} of 5, ${IMP[imp(r) - 1]}${r.impactArea ? ' · ' + esc(r.impactArea) : ''}</h4><p>${esc(r.impWhy || r.why || '')}</p></div></div>
        <div><h4>Why it matters</h4><p>${esc(r.why)}</p></div><div class="ask"><h4>Ask</h4><p>${esc(r.ask)}</p></div>
        <div><h4>Trigger</h4><p>${esc((r.trigger && r.trigger.event) || 'Not recorded')}${trigDays(r) !== null ? `<br><b>${fmt(pd(r.trigger.date))}</b> · ${trigDays(r) < 0 ? -trigDays(r) + ' days ago' : trigDays(r) === 0 ? 'today' : 'in ' + trigDays(r) + ' ' + plural(trigDays(r), 'day')}` : ''}</p><h4 style="margin-top:12px">Watch for</h4><p>${esc(r.watch)}</p></div>
        <div><h4>What we are doing</h4><p>${r.mitigation ? `<b>${MIT[r.mitigation.state] || ''}</b>${r.response ? ' · ' + esc(r.response) : ''}<br>${esc(r.mitigation.note || '')}` : 'Not recorded'}</p><p>Owner: ${esc(r.owner)} · Trend: ${trendOf(r)}${r.scoreWhy ? `<br>${esc(r.scoreWhy)}` : ''}</p></div>
        <div><h4>Where it came from</h4><p>${esc(r.evidence || 'Not recorded')}</p>${r.thread ? `<p>Thread: ${esc(r.thread)}</p>` : ''}${r.calibration ? `<p class="cal">Rating held back: ${esc(r.calibration)}</p>` : ''}</div>${(r.links || []).length ? `<div><h4>Linked items</h4>${chips(r.links)}</div>` : ''}</div>` : ''}</li>`).join('')}</ul>`;

  /* ---------- pages ---------- */
  const usd = n => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');
  const SI = {
    live: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    test: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 001.8 3h10.4a2 2 0 001.8-3l-5-9V3"/>',
    wait: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    next: '<circle cx="12" cy="12" r="9" stroke-dasharray="3 3.5"/>',
    risk: '<path d="M12 4l9 16H3L12 4z"/><path d="M12 10v4M12 17.2v.1"/>'};
  const sico = k => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SI[k] || SI.next}</svg>`;
  const SC2 = {live: 'green', test: 'blue', wait: 'sand', next: 'slate', risk: 'rose'};
  function burnChart(f) {
    const W = 760, H = 330, L = 64, R = 70, T = 28, B = 38;
    const t0 = pd(f.start).getTime(), t1 = pd(f.plannedEnd).getTime();
    const ys = Object.values(f.series).flat().map(p => p[1]);
    const yMax = Math.ceil(Math.max(...ys) / 10000) * 10000, yMin = Math.floor(Math.min(...ys, 0) / 5000) * 5000;
    const X = d => L + (pd(d).getTime() - t0) / (t1 - t0) * (W - L - R), Y = v => T + (yMax - v) / (yMax - yMin) * (H - T - B);
    const path = pts => pts.map((p, k) => (k ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' ');
    const ticks = []; for (let v = 0; v <= yMax; v += 10000) ticks.push(v); if (yMin < 0) ticks.unshift(yMin);
    const days = []; for (let t = t0; t <= t1 + 1; t += 7 * DAY) days.push(iso(new Date(t))); days.push(f.plannedEnd);
    const act = f.series.actual, lastA = act[act.length - 1];
    const area = path(act) + ` L${X(lastA[0]).toFixed(1)} ${Y(0)} L${X(act[0][0]).toFixed(1)} ${Y(0)} Z`;
    const tx = X(TODAY_ISO);
    const lbl = (k, c, dy, txt) => { const p = f.series[k][f.series[k].length - 1]; return `<text x="${X(p[0]) + 10}" y="${Y(p[1]) + dy}" text-anchor="start" font-size="12.5" font-weight="800" fill="${c}">${txt}</text>`; };
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Budget left by date. Actual to ${fmtS(pd(lastA[0]))}, then two forecasts to the end date." class="ov-chart">
      <defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3F6A57" stop-opacity=".22"/><stop offset="1" stop-color="#3F6A57" stop-opacity="0"/></linearGradient></defs>
      ${ticks.map(v => `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v === 0 ? '#C9A3A0' : '#EDF0F4'}" stroke-width="${v === 0 ? 1.5 : 1}"/><text x="${L - 12}" y="${Y(v) + 4}" text-anchor="end" font-size="12" fill="${v === 0 ? '#8F4540' : '#55606B'}">${usd(v)}</text>`).join('')}
      ${days.map(d => `<text x="${X(d)}" y="${H - 12}" text-anchor="${d === f.plannedEnd ? 'end' : 'middle'}" font-size="12" fill="#55606B">${fmtS(pd(d))}</text>`).join('')}
      <path d="${area}" fill="url(#ag)"/>
      <path d="${path(f.series.ideal)}" fill="none" stroke="#B7C0CC" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round"/>
      <path d="${path(f.series.scheduled)}" fill="none" stroke="#A3342E" stroke-width="2.5" stroke-dasharray="8 6" stroke-linecap="round"/>
      <path d="${path(f.series.pace)}" fill="none" stroke="#2D6580" stroke-width="2.5" stroke-dasharray="8 6" stroke-linecap="round"/>
      <path d="${path(act)}" fill="none" stroke="#3F6A57" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="${tx}" x2="${tx}" y1="${T - 6}" y2="${H - B}" stroke="#2B3338" stroke-opacity=".25" stroke-width="1.5" stroke-dasharray="3 4"/>
      <text x="${tx}" y="${T - 12}" text-anchor="middle" font-size="12" font-weight="800" fill="#2B3338">Today</text>
      <circle cx="${X(lastA[0])}" cy="${Y(lastA[1])}" r="6" fill="#fff" stroke="#3F6A57" stroke-width="3"/>
      ${lbl('scheduled', '#A3342E', 5, usd(f.series.scheduled[f.series.scheduled.length - 1][1]))}${lbl('pace', '#2D6580', 4, usd(f.series.pace[f.series.pace.length - 1][1]))}
    </svg>`;
  }
const short = (t, n = 56) => { t = String(t || ''); return t.length > n ? t.slice(0, n - 2).replace(/\s+\S*$/, '') + '…' : t; };
  const b = t => `<b>${esc(t)}</b>`;
  const stored = (key, fb) => { const l = S.status && S.status.pages && S.status.pages[key]; return Array.isArray(l) && l.length ? l.slice(0, 3).map(t => esc(t)) : fb; };
  const pageSum = (lines, cls = 'ov-hero ov-ps') => `<section class="${cls}"><ul class="ov-pl">${lines.filter(Boolean).map(l => `<li>${l}</li>`).join('')}</ul>${bar()}</section>`;
  const pageHead = (ey, h, p) => `<section class="ov-ph"><span class="eyebrow">${ey}</span><h1>${h}</h1><p>${p}</p>${bar()}</section>`;
    const TONE = {live: '--t:var(--green);--ts:var(--green-s)', test: '--t:var(--blue);--ts:var(--blue-s)', wait: '--t:var(--sand);--ts:var(--sand-s)', next: '--t:var(--slate);--ts:var(--slate-s)', risk: '--t:var(--rose);--ts:var(--rose-s)'};
  const SWORD = {live: 'Live', test: 'In testing', next: 'Starting', wait: 'Waiting', risk: 'Needs attention'};
  function renderOverview() {
    const st = S.status || {}, f = S.finance;
    const ds = st.datasets || [], order = ['live', 'test', 'next', 'wait', 'risk'], word = {live: 'live', test: 'in testing', next: 'starting', wait: 'waiting', risk: 'need attention'};
    const cnt = k => ds.filter(d => d.state === k).length;
    let hero = '';
    if (f) {
      const a = pd(f.start).getTime(), z = pd(f.plannedEnd).getTime(), p = Math.max(0, Math.min(1, (TODAY.getTime() - a) / (z - a))), dn = Math.round((TODAY.getTime() - a) / DAY), dl = Math.max(0, Math.round((z - TODAY.getTime()) / DAY)), tot = Math.round((z - a) / DAY);
      const marks = []; for (let k = 0; k * 7 < tot - 5; k++) marks.push(k * 7); marks.push(tot);
      hero = `<div class="ov-tl"><div class="ov-cd2"><b>${dl}</b><span>${plural(dl, 'day')} left</span><small>Day ${dn} of ${tot}</small></div>
        <div class="ov-tm"><div class="ov-tb"><i style="width:${(p * 100).toFixed(1)}%"></i>${marks.map(m => `<s style="left:${(m / tot * 100).toFixed(2)}%"></s>`).join('')}<u style="left:${(p * 100).toFixed(1)}%"></u><em style="left:${(p * 100).toFixed(1)}%">Today · ${fmtS(TODAY)}</em></div>
        <div class="ov-tk">${marks.map((m, k) => `<span style="left:${(m / tot * 100).toFixed(2)}%" class="${k === marks.length - 1 ? 'e' : k === 0 ? 's' : ''}">${fmtS(new Date(a + m * DAY))}${k === marks.length - 1 ? '<br><b>End</b>' : k === 0 ? '<br><b>Start</b>' : ''}</span>`).join('')}</div></div></div>`;
    }
    view('overview').innerHTML = `<div class="ov">
      <section class="ov-hero"><span class="eyebrow">Project status · ${fmt(pd(S.project.asOf))}</span><p class="ov-sum">${esc(st.summary || 'Press Refresh to build the status from the latest meetings.')}</p>${hero}${bar()}</section>
      ${Array.isArray(st.exec) && st.exec.length ? `<section class="ov-exec"><span class="ov-exl">For leadership</span><p>${st.exec.slice(0, 2).map(t => esc(t)).join('<br>')}</p></section>` : ''}
      <div class="ov-two">
        <section class="ws"><div class="ws-h"><h2>Where we are</h2><p>${ds.length} ${plural(ds.length, 'workstream')}</p></div>
          <div class="ws-stats">${order.filter(cnt).map(k => `<div class="ws-st" style="${TONE[k]}"><b>${cnt(k)}</b><span>${esc(SWORD[k])}</span></div>`).join('')}</div>
          <div class="ws-grid">${ds.map(d => `<article class="ws-t" style="${TONE[d.state] || TONE.next}"><header><span class="ws-ic">${sico(d.state)}</span><span class="ws-chip">${esc(d.label)}</span></header><h3>${esc(d.name)}</h3><p>${esc(d.note)}</p></article>`).join('')}</div></section>
        <section class="wh"><div class="ws-h"><h2>Where we are heading</h2><p>In the order the team plans to do it</p></div>
          <ol class="wh-l">${(st.heading || []).map((h, k) => `<li class="${k === 0 ? 'now' : ''}"><span class="wh-n">${k + 1}</span><div class="wh-b">${k === 0 ? '<em>Next up</em>' : ''}<b>${esc(h.lead)}</b><p>${esc(h.text)}</p></div></li>`).join('')}</ol></section>
      </div>
    </div>`;
  }

  /* Standup: engineers only. The lines come with the data; if there are none, they are derived from open items. */
  const isEng = p => p && p.name && !/program manager|principal/i.test(p.role || '');
  const engineers = () => (Array.isArray(S.engineers) && S.engineers.length ? S.engineers : (S.status && S.status.people || []).filter(isEng).map(p => p.name));
  function deriveStandup() {
    const o = openList();
    return {from: '', derived: true, people: engineers().map(n => {
      const mine = o.filter(i => String(i.owner).split(/,\s*/).includes(n)), own = mine.filter(i => !external(i)).sort(byDue);
      const wait = mine.flatMap(i => (i.dependsOn || []).map(id => byId(id)).filter(t => t && t.status !== 'closed' && external(t)).map(t => `${t.owner}: ${short(t.title, 70)}`));
      return {name: n, last: [], today: own.slice(0, 2).map(i => short(i.title, 90)), blocked: [...new Set(wait)].slice(0, 2)};
    })};
  }
  function renderStandup() {
    const sd = S.standup && Array.isArray(S.standup.people) && S.standup.people.length ? S.standup : deriveStandup();
    const role = Object.fromEntries((S.status && S.status.people || []).map(p => [p.name, p.role || '']));
    const eng = new Set(engineers()), people = sd.people.filter(p => eng.has(p.name));
    const stale = sd.preparedFor && sd.preparedFor !== TODAY_ISO, src = sd.derived || !sd.from ? 'Built from the open items. Press Refresh to bring in the last meeting.' : stale ? `Based on the ${fmt(pd(sd.from))} standup. Not updated today: press Refresh.` : `Based on the ${fmt(pd(sd.from))} standup.`;
    const ACC = ['--green', '--blue', '--plum'], dayLbl = new Date(TODAY).toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long'});
    const who = t => { const m = /^([A-Z][a-z]+(?: [A-Z][a-z]+)?):\s+(.+)$/.exec(t); return m ? `<i class="sd-wi">${esc(ini(m[1]))}</i><span><b>${esc(m[1])}:</b> ${esc(m[2])}</span>` : `<span>${esc(t)}</span>`; };
    const card = (p, k) => `<article class="sd-c" style="--ac:var(${ACC[k % 3]})">
        <header><i class="sd-av">${esc(ini(p.name))}</i><div><b>${esc(p.name)}</b><span>${esc(role[p.name] || '')}</span></div></header>
        ${(p.today || []).length ? `<div class="sd-s sd-now"><h4>Discuss today</h4><ol>${p.today.map(t => `<li>${esc(t)}</li>`).join('')}</ol></div>` : ''}
        ${(p.blocked || []).length ? `<div class="sd-s sd-fu"><h4>Follow up</h4>${p.blocked.map(t => `<p>${who(t)}</p>`).join('')}</div>` : ''}
        ${(p.last || []).length ? `<div class="sd-s sd-prev"><h4>From last time</h4><ul>${p.last.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
      </article>`;
    view('standup').innerHTML = `<div class="ov"><section class="sd"><div class="sd-top"><div><span class="eyebrow">For today's standup</span><h2 class="sd-day">${esc(dayLbl)}</h2></div><span class="sd-src${stale ? ' old' : ''}">${esc(src)}</span></div>
      <div class="sd-grid">${people.map(card).join('') || '<p class="none-t">No engineers listed yet.</p>'}</div></section>
    </div>`;
  }

  function renderFinancials() {
    const f = S.finance;
    let money = '';
    if (f) {
      const pct = Math.round(100 * f.burned / f.budget), C = 2 * Math.PI * 54, left = f.budget - f.burned;
      const endTxt = d => d ? fmt(pd(d)) : 'Not before the end date';
      const pulled = f.pulledAt ? new Date(f.pulledAt).toLocaleString('en-GB', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'}) : fmt(pd(f.asOf));
      money = `<section class="ov-card">
        <div class="ov-ch"><div><h2>${esc(f.project)}</h2><p>${esc(f.billingType === 'Time and Materials' ? 'Time and materials' : (f.billingType || 'Billing type not set'))} · sample records generated on ${esc(pulled)}</p></div></div>
        <div class="ov-fin">
          <div class="ov-fl">
            <div class="ov-ring"><svg viewBox="0 0 132 132" aria-hidden="true"><circle cx="66" cy="66" r="54" fill="none" stroke="#E8EDF2" stroke-width="13"/><circle cx="66" cy="66" r="54" fill="none" stroke="#3F6A57" stroke-width="13" stroke-linecap="round" stroke-dasharray="${(C * Math.min(pct, 100) / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 66 66)"/></svg><div><b>${pct}%</b><span>of budget burned</span></div></div>
            <dl class="ov-kv"><div><dt>Total budget</dt><dd>${usd(f.budget)}</dd></div><div><dt>Burned so far</dt><dd>${usd(f.burned)}</dd></div><div><dt>Left</dt><dd>${usd(left)}</dd></div><div><dt>Hours billed</dt><dd>${f.burnedHours} of ${f.plannedHours}</dd></div></dl>

          </div>
          <div class="ov-fr"><div class="ov-lg"><h3 class="ov-lbl">Budget left over time</h3><span><i style="--c:#3F6A57"></i>Actual</span><span><i class="d" style="--c:#2D6580"></i>Current pace</span><span><i class="d" style="--c:#A3342E"></i>As scheduled</span><span><i class="d" style="--c:#B7C0CC"></i>Even burn</span></div>${burnChart(f)}
                        <h3 class="ov-lbl" style="margin-top:22px">Dates</h3>
            <ul class="ov-dates"><li><i style="--c:#B7C0CC"></i><div><b>${fmt(pd(f.plannedEnd))}</b><span>End date in the plan</span></div></li><li><i style="--c:#2D6580"></i><div><b>${endTxt(f.paceEnd)}</b><span>Budget runs out at the current pace</span></div></li><li><i style="--c:#A3342E"></i><div><b>${endTxt(f.asScheduledEnd)}</b><span>Budget runs out if the schedule stays as set</span></div></li></ul></div>
        </div>
        ${f.headsUp ? `<div class="ov-alert"><span class="ov-ai">${sico('risk')}</span><div><b>${esc(f.headsUp.title)}</b><p>${esc(f.headsUp.text)}</p><p><b>Fix:</b> ${esc(f.headsUp.fix)}</p></div></div>` : ''}
        <p class="ov-foot">${(f.foot || []).map(esc).join(' ')}</p></section>`;
    }
    const lines = f ? [`${Math.round(100 * f.burned / f.budget)}% of the budget is used, and ${usd(f.budget - f.burned)} is left.`, f.eacScheduled > f.budget + 0.5 ? `If the schedule stays as set, we finish about ${usd(Math.round(f.eacScheduled - f.budget))} over budget.` : f.eacPace > f.budget + 0.5 ? `The schedule fits, but at the current pace we finish about ${usd(Math.round(f.eacPace - f.budget))} over budget.` : 'Both the schedule and the current pace finish within budget.'] : ['No financial data yet. Press Refresh financials to generate sample records.'];
    view('financials').innerHTML = `<div class="ov">
      <section class="ov-hero ov-ps"><ul class="ov-pl">${lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul>
        <div class="fin-act"><button class="rf-fin" data-rf-fin type="button"><svg class="ic" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 00-14.5-4.5L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0014.5 4.5L20 16"/><path d="M20 20v-4h-4"/></svg><span>Refresh financials</span></button>${finBar()}</div></section>
      ${money || '<section class="ov-card"><div class="empty">No financial data yet.</div></section>'}
    </div>`;
    paintFBusy();
  }

  function renderOpen() {
    const q = F.q.toLowerCase();
    const kindOk = i => F.kind === 'All' || (F.kind === 'Decisions' ? i.type === 'Decision' : F.kind === 'Waiting on others' ? external(i) : !external(i));
    const list = S.items.filter(i => (F.status === 'All' || (F.status === 'Open') === (i.status !== 'closed')) && (F.side === 'All' || i.side === F.side) && kindOk(i) && (!q || (i.title + i.owner + (i.note || '')).toLowerCase().includes(q))).sort(byDue);
    const seg = (key, opts, lab) => `<div class="o-seg"><span>${lab}</span><div class="pills" data-seg="${key}" role="group" aria-label="${lab}">${opts.map(o => `<button type="button" aria-pressed="${F[key] === o}">${o}</button>`).join('')}</div></div>`;
    const nf = (F.side !== 'All') + (F.status !== 'Open') + (F.group !== 'Thread') + (F.kind !== 'All');
    if (!view('open').firstChild) view('open').innerHTML = `<div class="ov"><div id="osum"></div><div id="odo"></div>
      <div class="o-tools"><span class="o-hint" id="ocount"></span><div class="o-fw"><button type="button" class="o-fb" data-fbtn aria-expanded="false">${icon('sliders')}<span>Filters</span><em id="onf"></em></button><div class="o-pop" id="opop" hidden></div></div></div><div id="olist"></div></div>`;
    const op = openList(), exo = op.filter(external), soon = op.filter(i => i.due && (pd(i.due) - TODAY) / DAY <= 3).sort(byDue), oldest = exo.slice().sort((a, b) => age(b) - age(a))[0], stuck = op.filter(i => blocks(i.id).length).length;
    $('#osum').innerHTML = pageSum(stored('open', [`${op.length} open: ${op.filter(i => i.type === 'Decision').length} decisions, ${exo.length} waiting on Harborline or its vendors, ${op.length - exo.length} ours.`, stuck ? `${stuck} ${plural(stuck, 'item')} ${stuck === 1 ? 'holds' : 'hold'} up other work. Clear those first.` : 'Nothing holds up other work.', soon.length ? `${soon.length} ${plural(soon.length, 'item')} fall due in the next three days.` : 'Nothing falls due in the next three days.', oldest ? `${esc(oldest.owner)} has kept us waiting longest, ${age(oldest)} days.` : '']));
    const df = doFirst();
    $('#odo').innerHTML = df.length ? `<section class="o-do"><h2>Do first</h2><div class="o-dg">${df.map(({i, why}) => `<button type="button" class="o-dc rs-${({Harborline: 'cel', Vendor: 'acc'})[i.side] || 'ph'}" data-focus="${esc(i.id)}"><span class="o-dw">${esc(why.join(' · '))}</span><b>${esc(i.title)}</b><span class="o-dm">${external(i) ? 'Waiting on ' : ''}${esc(i.owner)}</span></button>`).join('')}</div></section>` : '';
    $('#ocount').textContent = `${list.length} ${plural(list.length, 'item')} shown${F.group === 'Thread' ? ', grouped by theme' : ', grouped by who owns the next step'}`;
    $('#opop').innerHTML = seg('group', ['Thread', 'Side'], 'Group by') + seg('kind', ['All', 'Decisions', 'Waiting on others', 'Ours'], 'Kind') + seg('side', ['All', 'Harborline', 'Vendor', 'Fairwind'], 'Side') + seg('status', ['Open', 'Closed', 'All'], 'Show') + '<button type="button" class="o-clear" data-fclear>Reset filters</button>';
    $('#opop').hidden = !F.fopen; $('.o-fb').setAttribute('aria-expanded', String(F.fopen)); $('.o-fb').classList.toggle('on', nf > 0 || F.fopen);
    const nb = $('#onf'); nb.textContent = nf || ''; nb.hidden = !nf;
    $('#olist').innerHTML = list.length ? groupedBy(list, open.open) : '<section class="ov-card" style="margin-top:16px"><div class="empty">No items match.</div></section>';
  }

  /* ---------- discovery ---------- */
  const DS = {held: ['Held', 'g'], scheduled: ['On calendar', 'b'], 'to-schedule': ['Needs scheduling', 'a'], proposed: ['Proposed', 'a']};
  const dSessions = () => ((S.discovery && S.discovery.sessions) || []).slice().sort((a, b) => String(a.start || '9').localeCompare(String(b.start || '9')));
  const toSched = () => dSessions().filter(x => x.state === 'to-schedule' || x.state === 'proposed').length + ((S.discovery && S.discovery.followUps) || []).filter(f => f.need === 'yes').length;
  const tz = (d, z, o) => d.toLocaleString('en-GB', Object.assign({timeZone: z}, o));
  const when = x => { if (!x.start) return {a: 'No date yet', b: ''}; if (x.start.length <= 10) return {a: tz(pd(x.start), undefined, {weekday: 'short', day: 'numeric', month: 'short'}), b: 'Time not recorded'};
    const d = new Date(x.start), t = z => tz(d, z, {hour: 'numeric', minute: '2-digit', hour12: true}).replace(/\s?([ap])m/i, (m, c) => ' ' + c.toUpperCase() + 'M');
    return {a: tz(d, 'America/Chicago', {weekday: 'short', day: 'numeric', month: 'short'}), b: `${t('America/Chicago')} CT · ${t('Asia/Kolkata')} IST${x.minutes ? ' · ' + x.minutes + ' min' : ''}`}; };
  const stOf = x => { if (x.state === 'scheduled' && x.start && x.start.length > 10 && new Date(x.start).getTime() + (x.minutes || 30) * 6e4 < Date.now()) return ['Past, outcome not read', 'a']; return DS[x.state] || ['', 'b']; };
  const QS = {answered: ['Answered', 'g'], partly: ['Partly', 'a'], open: ['Open', 'r']};
  function dCard(x) {
    const on = open.disc.has(x.id), [lab, col] = stOf(x), w = when(x), qs = x.questions || [], ans = qs.filter(q => q.status === 'answered').length, fu = (x.followUps || []).filter(f => f.state !== 'done');
    const who = x.who || {}, names = k => (who[k] || []).map(esc).join(', ');
    const facts = [x.outcomes && x.outcomes.length ? `${x.outcomes.length} ${plural(x.outcomes.length, 'outcome')}` : '', qs.length ? `${ans} of ${qs.length} questions answered` : '', fu.length ? `${fu.length} ${plural(fu.length, 'follow-up')}` : ''].filter(Boolean);
    const rel = (x.items || []).map(byId).filter(Boolean);
    return `<li class="d-card st-${col}" data-dkey="${esc(x.id)}" data-open="${on}"><button type="button" class="d-main" data-dtog aria-expanded="${on}"><span class="d-dot"></span>
      <span class="d-tx"><span class="d-top"><span class="d-chip c-${col}">${esc(lab)}</span><span class="d-area">${x.no ? 'Session ' + x.no + ' of 9 · ' : ''}${esc(x.area || '')}</span></span><span class="d-t">${esc(x.title)}</span><span class="d-g">${esc(x.goal || '')}</span>${facts.length ? `<span class="d-f">${facts.map(esc).join(' · ')}</span>` : ''}</span>
      <span class="d-when"><b>${esc(w.a)}</b><span>${esc(w.b)}</span></span>${icon('chev', 'chev')}</button>
      ${on ? `<div class="d-det">
        ${x.note ? `<p class="d-note">${esc(x.note)}</p>` : ''}
        ${x.sme || x.timing || x.phOwner || x.dep ? `<dl class="d-fx">${[['Harborline expert', x.sme], ['Fairwind owner', x.phOwner], ['Preferred time', x.timing], ['Depends on', x.dep]].filter(r => r[1]).map(r => `<div><dt>${r[0]}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl>` : ''}
        ${(who.Harborline || who.Fairwind) ? `<div class="d-who"><div><h4>Harborline</h4><p>${names('Harborline') || 'Not recorded'}</p></div><div><h4>Fairwind</h4><p>${names('Fairwind') || 'Not recorded'}</p></div></div>` : ''}
        ${(x.agenda || []).length ? `<div><h4>Agenda on the invite</h4><ul class="d-ul">${x.agenda.map(a => `<li>${esc(a)}</li>`).join('')}</ul></div>` : (x.state === 'to-schedule' ? '<div><h4>Agenda</h4><p class="d-mut">No agenda yet.</p></div>' : '')}
        ${(x.outcomes || []).length ? `<div><h4>What came out of it</h4><ul class="d-ul ok">${x.outcomes.map(a => `<li>${esc(a)}</li>`).join('')}</ul></div>` : (x.state === 'held' ? '' : '<div><h4>What came out of it</h4><p class="d-mut">Not held yet.</p></div>')}
        ${qs.length ? `<div><h4>Questions we went in with</h4><ul class="d-q">${qs.map(q => `<li><span class="d-chip c-${QS[q.status] ? QS[q.status][1] : 'b'}">${esc((QS[q.status] || [q.status])[0])}</span><span>${esc(q.q)}${q.a ? `<small>${esc(q.a)}</small>` : ''}</span></li>`).join('')}</ul></div>` : ''}
        ${(x.followUps || []).length ? `<div><h4>Follow-ups</h4><ul class="d-fu">${x.followUps.map(f => `<li class="${f.state === 'done' ? 'dn' : ''}"><span class="d-chip c-${f.state === 'done' ? 'g' : f.meeting ? 'a' : 'b'}">${f.state === 'done' ? 'Done' : f.meeting ? 'Meeting' : 'Task'}</span><span>${esc(f.text)}<small>${esc(f.owner || 'No owner')}</small></span></li>`).join('')}</ul></div>` : ''}
        ${rel.length ? `<div><h4>Linked open items</h4><div class="chips">${rel.map(t => chip(t.id)).join('')}</div></div>` : ''}
        <p class="o-foot">Source: ${esc(x.source || 'not recorded')}${x.link ? ` · <a href="${esc(x.link)}" target="_blank" rel="noopener">open</a>` : ''}${x.gaps ? ` · Not checked: ${esc(x.gaps)}` : ''}</p></div>` : ''}</li>`;
  }
  function renderDiscovery() {
    const D = S.discovery; if (!D) { view('discovery').innerHTML = '<div class="pg"><div class="empty">No discovery data yet. Press Refresh.</div></div>'; return; }
    const ss = dSessions(), held = ss.filter(x => x.state === 'held').length, cal = ss.filter(x => x.state === 'scheduled').length, ts = ss.filter(x => x.state === 'to-schedule' || x.state === 'proposed'), fm = (D.followUps || []), need = fm.filter(f => f.need === 'yes'), maybe = fm.filter(f => f.need === 'maybe');
    const nextS = ss.filter(x => x.state === 'scheduled' && x.start && x.start.length > 10 && new Date(x.start) > new Date())[0], nw = nextS && when(nextS);
    const tile = (n, l, c, sub) => `<div class="d-tile c-${c}"><b>${n}</b><span>${l}</span>${sub ? `<small>${esc(sub)}</small>` : ''}</div>`;
    const lines = stored('discovery', [`${held} held, ${cal} on calendars, ${ts.length} still to schedule.`, nextS ? `Next up: ${esc(nextS.title)}, ${esc(nw.a)} ${esc(nw.b.split(' · ').slice(0, 2).join(' · '))}.` : 'Nothing else is on the calendar.', need.length ? `${need.length} follow-up ${plural(need.length, 'meeting')} needed${maybe.length ? ', ' + maybe.length + ' more maybe' : ''}.` : (maybe.length ? `No follow-up meeting is certain yet; ${maybe.length} maybe.` : 'No follow-up meetings needed so far.')]);
    const toDo = ts.map(x => `<div class="d-nd"><span class="d-chip c-a">Schedule</span><div><b>${esc(x.title)}</b><small>${esc(x.note || x.goal || '')}</small><small>${esc((x.who && x.who.Harborline || []).concat(x.who && x.who.Fairwind || []).join(', '))}</small></div></div>`)
      .concat(need.map(f => `<div class="d-nd"><span class="d-chip c-r">Follow-up</span><div><b>${esc(f.title)}</b><small>${esc(f.why)}</small><small>${esc(f.suggest || '')}${f.who ? ' · ' + esc(f.who) : ''}</small></div></div>`));
    view('discovery').innerHTML = `<div class="ov">${pageSum(lines)}
      <div class="d-tiles">${tile(held, 'Held', 'g', 'Outcomes captured')}${tile(cal, 'On calendar', 'b', nextS ? 'Next: ' + nw.a : '')}${tile(ts.length, 'To schedule', 'a', 'Not on any calendar')}${tile(need.length, 'Follow-ups needed', 'r', maybe.length ? maybe.length + ' maybe' : '')}</div>
      ${(D.plan || []).length ? `<section class="ov-card d-sec"><div class="sh" style="--c:var(--sand)"><div><h2>Original plan vs now</h2><p>The nine sessions in your discovery guide, and where each stands on the calendar today.</p></div></div><div class="d-pl">${D.plan.map(p => `<div class="d-pr pl-${esc(p.state)}"><span class="d-pd">Session ${esc(p.day)}</span><div><b>${esc(p.session)}</b><small>${esc(p.who || '')}</small></div><span class="d-chip c-${({held: 'g', scheduled: 'b', new: 'b', missing: 'r'})[p.state] || 'b'}">${({held: 'Held', scheduled: 'On calendar', new: 'Added', missing: 'Not scheduled'})[p.state] || ''}</span><p>${esc(p.now)}</p></div>`).join('')}</div></section>` : ''}
      ${toDo.length ? `<section class="d-need"><h2>Needs scheduling</h2><div class="d-ng">${toDo.join('')}</div></section>` : ''}
      <section class="ov-card d-sec"><div class="sh" style="--c:var(--blue)"><div><h2>Discovery sessions</h2><p>In date order. Tap one for the agenda, outcomes, questions and follow-ups.</p></div></div><ol class="d-tl">${ss.map(dCard).join('')}</ol></section>
      ${fm.length ? `<section class="ov-card d-sec"><div class="sh" style="--c:var(--plum)"><div><h2>Do we need follow-up meetings?</h2><p>Based on the sessions above. "Maybe" means check after the linked session.</p></div></div><div class="d-fm">${fm.map(f => `<div class="d-fc n-${esc(f.need)}"><div class="d-fh"><span class="d-chip c-${f.need === 'yes' ? 'r' : 'a'}">${f.need === 'yes' ? 'Needed' : 'Maybe'}</span><b>${esc(f.title)}</b></div><p>${esc(f.why)}</p><dl><div><dt>Who</dt><dd>${esc(f.who || '')}</dd></div><div><dt>When</dt><dd>${esc(f.suggest || '')}</dd></div><div><dt>After</dt><dd>${(f.after || []).map(id => { const x = ss.find(t => t.id === id); return x ? esc(x.title) : ''; }).filter(Boolean).join(', ') || '-'}</dd></div></dl></div>`).join('')}</div></section>` : ''}
      ${(D.other || []).length ? `<section class="ov-card d-sec"><div class="sh" style="--c:var(--teal)"><div><h2>Regular meetings that help</h2><p>Good places for small follow-ups.</p></div></div><div class="d-ot">${D.other.map(o => `<div><b>${esc(o.title)}</b><span>${esc(o.when)}</span><small>${esc(o.who || '')}</small>${o.note ? `<small>${esc(o.note)}</small>` : ''}</div>`).join('')}</div></section>` : ''}
      <p class="d-asof">Discovery data as of ${fmt(pd(D.asOf || S.project.asOf))}. Times shown in US Central and IST.</p></div>`;
  }

  function renderRisks() {
    const rl = riskList(), ext = openList().filter(external).sort((a, b) => byDue(a, b));
    const riskLines = (rl, ext) => { const top = rl.filter(r => score(r) >= 10).slice(0, 3);
      return stored('risks', [top.length ? `The main risks are ${top.map(r => esc(short(r.title, 70).toLowerCase())).join(' and ')}.` : 'No risk is rated High at the moment.', ext.length ? `We are waiting on Harborline or its vendors for ${ext.length} ${plural(ext.length, 'answer')}.` : 'Nothing is waiting on Harborline.']); };
    const cell = (i, l) => { const h = rl.map((r, k) => [r, k + 1]).filter(([r]) => imp(r) === i && lik(r) === l);
      return `<div class="cell ${({Low: 'l', Medium: 'm', High: 'h', Critical: 'c'})[bandOf(i * l)]}">${h.map(([r, n]) => `<span class="dotn" title="${esc(r.title)} · ${sevOf(r)} (${score(r)})">${n}</span>`).join('')}</div>`; };
    const rows5 = [5, 4, 3, 2, 1], cols5 = [1, 2, 3, 4, 5];
    const mapHtml = `<div class="map"><div class="y">Impact</div><div class="mg"><div class="yt">${rows5.map(i => `<span><b>${i}</b><em>${IMP[i - 1]}</em></span>`).join('')}</div><div class="cells">${rows5.map(i => cols5.map(l => cell(i, l)).join('')).join('')}</div><div class="xt">${cols5.map(l => `<span><b>${l}</b><em>${LIK[l - 1]}</em></span>`).join('')}</div></div><div class="x">Likelihood</div></div>`;
    const keyHtml = `<div class="rk-key"><span class="sv-Low">Low <i>1–4</i></span><span class="sv-Medium">Medium <i>5–9</i></span><span class="sv-High">High <i>10–16</i></span><span class="sv-Critical">Critical <i>20–25</i></span></div><p class="rk-note">Rating = likelihood × impact. Ranked by rating, then by the nearest trigger date.</p>`;
    view('risks').innerHTML = `<div class="pg">${pageSum(riskLines(rl, ext), 'hero ps')}
      <section class="sec">${sh('rose', 'Risk map')}
        <div class="rsk"><div class="mapcard">${mapHtml}${keyHtml}</div>${risksRows(rl)}</div></section>
      <section class="sec tint" style="padding-bottom:0">${sh('blue', 'What we depend on Harborline for')}
        ${ext.length ? `<div class="rows">${ext.map(i => `<div class="dep"><div><div class="r-t">${esc(i.title)}</div><div class="r-m"><span class="who"><i class="av ${SC[i.side] || 's-pv'}">${esc(ini(i.owner))}</i>Waiting on <b>${esc(i.owner)}</b> · ${esc(i.side)}</span>${duePill(i)}${longp(i) ? `<span class="flag">${age(i)} days open</span>` : ''}</div></div><span class="ar">${icon('arrow')}</span><div class="hu"><h4>What is stuck without it</h4>${i.needFor ? `<p>${esc(i.needFor)}</p>` : ''}${blocks(i.id).length ? `<div class="chips" style="margin-top:8px">${blocks(i.id).map(t => `<span class="chip"><b>${esc(t.id)}</b>${esc(t.title)}</span>`).join('')}</div>` : ''}${!i.needFor && !blocks(i.id).length ? '<span class="none-t">Not recorded yet</span>' : ''}</div></div>`).join('')}</div>` : '<div class="empty">Nothing from Harborline or its vendors is open.</div>'}</section></div>`;
  }

  function renderUpdates() {
    const ups = S.updates.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    view('updates').innerHTML = `<div class="pg">${pageSum(stored('updates', ups.length ? [`Latest update is from ${fmt(pd(ups[0].date))}.`, ...(ups[0].points || []).slice(0, 2).map(p => esc(short(p, 110)))] : ['No updates yet.']), 'hero ps')}
      <section class="sec">${ups.length ? `<ol class="path">${ups.map((u, k) => `<li><span class="n">${ups.length - k}</span><div class="cd"><h3>${esc(u.title)}</h3><div class="meta"><b>${fmt(pd(u.date))}</b><span>${esc(u.source || 'Source')}</span></div><ul>${(u.points || []).map(p => `<li>${esc(p)}</li>`).join('')}</ul></div></li>`).join('')}</ol>` : '<div class="empty">No updates yet.</div>'}</section></div>`;
  }

  function renderHistory() {
    const closed = S.items.filter(i => i.status === 'closed').concat(ARCH.items).sort((a, b) => String(b.closedOn).localeCompare(String(a.closedOn)));
    const took = i => Math.max(0, Math.round((pd(i.closedOn) - pd(i.firstSeen)) / DAY));
    const log = (S.log || []).slice().reverse();
    view('history').innerHTML = `<div class="pg">${pageSum(stored('history', [`${closed.length} ${plural(closed.length, 'item')} done so far.`, closed[0] ? `Most recently closed: ${esc(short(closed[0].title, 70))}.` : '']), 'hero ps')}
      <div class="cols"><section class="sec">${sh('green', 'Resolved items')}
        ${closed.map(i => `<div class="done"><span class="ck">${icon('check')}</span><div><b>${esc(i.title)}</b><span>${esc(i.owner)} · closed ${fmt(pd(i.closedOn))} · took ${took(i)} ${plural(took(i), 'day')}</span>${i.note ? `<span>${esc(i.note)}</span>` : ''}</div></div>`).join('') || '<div class="empty">None yet.</div>'}</section>
        <section class="sec">${sh('blue', 'Refresh log')}
          ${log.map(l => `<div class="done"><span class="ck" style="background:var(--blue-s);color:var(--blue)">${icon('flow')}</span><div><b>${esc(l.summary)}</b><span>${new Date(l.at).toString() === 'Invalid Date' ? esc(l.at) : fmt(new Date(l.at))} · ${l.added || 0} added · ${l.closed || 0} closed · ${l.changed || 0} changed${l.rejected ? ' · ' + l.rejected + ' left out' : ''}</span>${l.coverage ? `<span>${esc(l.coverage)}</span>` : ''}${(l.rejectedWhy || []).map(w => `<span>Left out: ${esc(w)}</span>`).join('')}</div></div>`).join('') || '<div class="empty">No refreshes yet.</div>'}</section></div>
      <section class="sec">${sh('slate', 'Archived notes')}${ARCH.updates.map(u => `<div class="done"><span class="ck">${icon('list')}</span><div><b>${esc(u.title)} · ${fmt(pd(u.date))}</b>${(u.points || []).map(p => `<span>${esc(p)}</span>`).join('')}</div></div>`).join('') || '<span class="none-t">None archived yet.</span>'}</section></div>`;
  }
  const paintNav = () => { [['open', openList().length], ['discovery', toSched()], ['risks', S.risks.length]].forEach(([k, n]) => { const a = $(`.nav a[data-nav="${k}"]`); if (!a) return; let b = a.querySelector('.nb2'); if (!b) { b = document.createElement('em'); b.className = 'nb2'; a.appendChild(b); } b.textContent = n; }); };
  const renderAll = () => { paintNav(); renderOverview(); renderOpen(); renderDiscovery(); renderRisks(); renderStandup(); renderFinancials(); renderUpdates(); renderHistory(); $('#asof').textContent = 'Updated ' + fmt(pd(S.project.asOf)); paintBusy(); };
  renderAll();
  router(['overview','open','discovery','risks','standup','financials','updates','history'], {overview:'People Data Hub', open:'Open items · People Data Hub', discovery:'Discovery · People Data Hub', risks:'Risks and dependencies · People Data Hub', standup:'Standup · People Data Hub', financials:'Financials · People Data Hub', updates:'Updates · People Data Hub', history:'History · People Data Hub'});

  /* ---------- events ---------- */
  const toggle = id => { open.open.has(id) ? open.open.delete(id) : open.open.add(id); renderOverview(); renderOpen(); renderRisks(); };
  const pop = $('#infopop'), ib = $('#info');
  ib.addEventListener('click', e => { e.stopPropagation(); pop.hidden = !pop.hidden; ib.setAttribute('aria-expanded', String(!pop.hidden)); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && F.fopen) { F.fopen = false; renderOpen(); }
  if (e.key === 'Escape' && !pop.hidden) { pop.hidden = true; ib.setAttribute('aria-expanded', 'false'); ib.focus(); } });
  document.addEventListener('click', e => {
    if (!pop.hidden && !e.target.closest('#infopop')) { pop.hidden = true; ib.setAttribute('aria-expanded', 'false'); }
    if (e.target.closest('[data-rf-fin]')) return refreshFinance();
    if (e.target.closest('[data-rf]')) return refresh();
    const dt = e.target.closest('[data-dtog]'); if (dt) { const k = dt.closest('[data-dkey]').dataset.dkey; open.disc.has(k) ? open.disc.delete(k) : open.disc.add(k); return renderDiscovery(); }
    const mo = e.target.closest('[data-more]'); if (mo) { const k = mo.dataset.more; open.more.has(k) ? open.more.delete(k) : open.more.add(k); return renderOpen(); }
    const fo = e.target.closest('[data-focus]'); if (fo) { const id = fo.dataset.focus, it = byId(id); if (it) { F.status = 'Open'; F.kind = 'All'; F.side = 'All'; F.q = ''; open.open.add(id); open.more.add(F.group === 'Thread' ? (it.thread || 'No thread') : it.side); renderOpen(); const el = document.querySelector(`#view-open [data-key="${id}"]`); if (el) el.scrollIntoView({block: 'center', behavior: 'smooth'}); } return; }
    const t = e.target.closest('[data-tog]'); if (t) return toggle(t.closest('[data-key]').dataset.key);
    if (e.target.closest('[data-fclear]')) { F.side = 'All'; F.status = 'Open'; F.group = 'Thread'; F.kind = 'All'; return renderOpen(); }
    if (e.target.closest('[data-fbtn]')) { F.fopen = !F.fopen; return renderOpen(); }
    if (F.fopen && !e.target.closest('.o-fw')) { F.fopen = false; renderOpen(); }
    const b = e.target.closest('.pills button'); if (b) { F[b.parentElement.dataset.seg] = b.textContent; renderOpen(); }
  });
  view('open').addEventListener('input', e => { if (e.target.id === 'q') { F.q = e.target.value; const pos = e.target.selectionStart; renderOpen(); const q = $('#q'); q.value = F.q; q.focus(); q.setSelectionRange(pos, pos); } });

  /* ---------- Refresh (demo): a short simulated progress, then a new set of random sample data ---------- */
  const STEPS = ['Reading the standup summaries…', 'Reading the shared channel…', 'Checking calendars for dates…', 'Reading the finance records…', 'Sorting items, risks and dependencies…'];
  const newSeed = () => (Math.random() * 2 ** 31) >>> 0;
  async function refresh() {
    if (busy || fbusy) return; busy = true; paintBusy();
    try {
      for (const t of STEPS) { setMsg('work-s', t); await sleep(320 + Math.random() * 220); }
      const seed = newSeed(), b = Gen.activate(seed, {refreshed: true});
      S = clone(b.S); ARCH = {items: [], updates: []}; open.open.clear(); open.disc.clear(); open.more.clear();
      busy = false; renderAll();
      setMsg('ok-s', `Done. New random sample data generated: ${openList().length} open items, ${S.risks.length} risks, ${S.updates.length} meeting notes.`);
    } catch (e) { busy = false; setMsg('err-s', 'The refresh stopped: ' + ((e && e.message) || 'unknown error') + '. Nothing was changed.'); }
  }
  async function refreshFinance() {
    if (fbusy || busy) return; fbusy = true; paintFBusy(); setFMsg('work-s', 'Reading the finance records…');
    try {
      await sleep(450 + Math.random() * 350);
      const before = S.finance, f = Gen.refinance(S, newSeed()).finance;
      S.finance = f; fbusy = false; renderAll();
      const d = before && Number.isFinite(before.burned) ? f.burned - before.burned : null;
      setFMsg('ok-s', `Updated with new random sample records. ${d === null ? '' : d === 0 ? 'Billings have not changed since the last pull.' : `Billings moved by ${usd(d)} since the last pull.`}`.trim());
    } catch (e) { fbusy = false; setFMsg('err-s', 'Financials were not updated: ' + ((e && e.message) || 'unknown error') + '. The figures on this page are unchanged.'); }
  }
})();
