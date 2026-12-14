(async () => {
  buildNav([['overview', 'Overview', 'home'], ['stakeholders', 'Stakeholders', 'users'], ['intel', 'Account intelligence', 'spark'], ['planning', 'Account planning', 'list'], ['guide', 'Where to go', 'compass']]);
  setupTheme();
  const view = id => document.getElementById('view-' + id);
  let D0, I0 = null;
  try { D0 = await loadData(); }
  catch (e) { $('#main').innerHTML = '<div class="sheet"><div class="err">The sample data could not be generated. Reload the page.</div></div>'; return; }
  /* demo stub: intel and org data are generated locally instead of fetched */
  I0 = Gen.init().I;
  let ORG = Gen.init().ORG;

  let D, I = I0, P, PEOPLE, asof, gal;
  const STAGES = ['In progress', 'Planned', 'On hold'];
  const CODES = D0.codes;
  const short = p => p.name.replace(/^Harborline Group - /, '');
  const STONE = {'In progress': 't-green', 'Planned': 't-blue', 'On hold': 't-sand'};
  const byStage = st => P.filter(p => p.stage === st);
  function setData(d) {
    D = d; P = d.projects.map(p => ({...p, s: pd(p.start), e: pd(p.end)})); PEOPLE = d.people;
    asof = fmt(pd(d.asOf)); $('#asof').textContent = 'Updated ' + asof;
    gal = PEOPLE.filter(x => !['Partners and vendors', 'Competitor to watch'].includes(x.cat)).length;
  }
  setData(D0);

  const detailHtml = p => `
    <div class="d-wide"><h4>What it is</h4><p>${esc(p.scope || (p.isNew ? 'New in the project records. It needs a description.' : 'No description recorded.'))}</p></div>
    <div class="d-team"><h4>Team (${p.crew.length}), role as in the project records</h4>${p.crew.length ? `<ul class="crew">${p.crew.map(c => `<li><b>${esc(c.n)}</b><span>${esc(c.role)}</span></li>`).join('')}</ul>` : '<p>No current assignment</p>'}</div>
    <div><h4>Links</h4><ul class="links-l">
      <li><a href="${esc(p.projectUrl)}" target="_blank" rel="noopener">Project record ${esc(p.prn)} ${icon('arrow')}</a></li>
      ${p.scopingDoc ? `<li><a href="${esc(p.scopingDoc)}" target="_blank" rel="noopener">Scoping document ${icon('arrow')}</a>${p.docNote ? `<span class="sub">${esc(p.docNote)}</span>` : ''}</li>` : '<li><span class="sub" style="margin:0">No scoping document linked yet</span></li>'}</ul>
      <h4 style="margin-top:14px">Program manager</h4><p>${esc(p.pm)}</p>
      <h4 style="margin-top:14px">Dates</h4><p>${fmt(p.s)} to ${fmt(p.e)}</p></div>`;

  /* ---------- Overview ---------- */
  const ov = {stage: 'All', q: ''};
  const matchOv = p => (ov.stage === 'All' || p.stage === ov.stage) &&
    (!ov.q || [p.name, p.pm, p.scope, p.code, ...p.team].join(' ').toLowerCase().includes(ov.q));
  const openRm = new Set();
  function renderOverview() {
    const minS = new Date(Math.min(...P.map(p => p.s))), maxE = new Date(Math.max(...P.map(p => p.e)));
    const start = new Date(minS.getFullYear(), minS.getMonth(), 1);
    const end = new Date(maxE.getFullYear(), maxE.getMonth() + 1, 1);
    const buildRows = () => {
      const rows = [];
      STAGES.forEach(st => {
        const list = byStage(st).filter(matchOv).sort((a, b) => a.s - b.s);
        if (!list.length) return;
        rows.push({type: 'group', label: st, count: list.length, tone: STONE[st]});
        list.forEach(p => rows.push({type: 'row', key: p.id, label: short(p), sub: `${p.pm} · ${p.health || 'not rated'}`, start: p.s, end: p.e, kind: stageKey(p.stage),
          progress: p.stage === 'In progress' ? elapsed(p.s, p.e) : null, clickable: true}));
      });
      return rows;
    };
    const inprog = byStage('In progress').sort((a, b) => a.e - b.e);
    const bullets = [];
    if (inprog.length) bullets.push(`<b>${inprog.length} ${plural(inprog.length, 'program is', 'programs are')} in progress.</b> ${esc(short(inprog[0]))} ends first, on ${fmt(inprog[0].e)}.`);
    const hr = P.find(p => p.code === 'WDM');
    if (hr) bullets.push(hr.s <= TODAY && hr.stage === 'Planned'
      ? `<b>The workforce data migration started on ${fmt(hr.s)}</b>, but the project records still show it as Planned. It runs to ${fmt(hr.e)}.`
      : `<b>The workforce data migration ${hr.s > TODAY ? 'starts' : 'started'} on ${fmt(hr.s)}</b> and runs to ${fmt(hr.e)}.`);
    const longest = [...inprog].sort((a, b) => b.e - a.e)[0];
    if (longest) bullets.push(`<b>${esc(short(longest))} runs the longest</b>, to ${fmt(longest.e)}.`);
    const hold = byStage('On hold');
    if (hold.length) bullets.push(`<b>${hold.length} ${plural(hold.length, 'program is', 'programs are')} on hold:</b> ${hold.map(p => esc(short(p))).join(', ')}.`);
    const fresh = P.filter(p => p.isNew);
    if (fresh.length) bullets.push(`<b>${fresh.length} new ${plural(fresh.length, 'project')} in the project records:</b> ${fresh.map(p => esc(short(p))).join(', ')}. ${plural(fresh.length, 'It needs', 'They need')} a description and a health rating.`);
    if (D.gone && D.gone.length) bullets.push(`<b>${D.gone.length} ${plural(D.gone.length, 'project has', 'projects have')} left the live list</b> (finished or removed in the project records): ${D.gone.map(n => esc(n.replace(/^Harborline Group - /, ''))).join(', ')}.`);
    const tc = PEOPLE.filter(x => x.tag).length;
    if (tc) bullets.push(`<b>${tc} stakeholder ${plural(tc, 'entry needs', 'entries need')} confirming</b> (partial names or a single source).`);

    view('overview').innerHTML = `<div class="sheet">
      <div class="head"><div class="eyebrow">${CLIENT} · sample</div><h1>${CLIENT} program</h1><p>${esc(D.intro)}</p>
        <div class="asof">Updated ${asof}</div></div>
      <div class="strip">
        ${statCell(P.length, 'Programs in scope', 't-slate')}${statCell(byStage('In progress').length, 'In progress', 't-green')}
        ${statCell(byStage('Planned').length, 'Planned', 't-blue')}${statCell(byStage('On hold').length, 'On hold', 't-sand')}
        ${statCell(gal, 'Client contacts', 't-teal')}
      </div>
      <div class="sec flush">
        <div class="pad"><div class="sh" style="margin-bottom:0"><div><h2>Roadmap</h2>
          <p>Planned dates per program. The filled part shows time elapsed, not percent complete. Select a row for details.</p></div>
          <div class="legend"><span><i class="sw inprog"></i>In progress</span><span><i class="sw planned"></i>Planned</span><span><i class="sw hold"></i>On hold</span><span><i class="sw today"></i>Today</span></div></div></div>
        <div class="pad" style="padding-top:0"><div class="tools"><label class="search">${icon('search')}<input id="o-q" type="search" placeholder="Search programs, people or scope" aria-label="Search programs" value="${esc(ov.q)}"></label>
          <div class="seg" id="o-seg" role="group" aria-label="Filter by stage">${['All', ...STAGES].map(s => `<button type="button" data-v="${s}" aria-pressed="${ov.stage === s}">${s}</button>`).join('')}</div></div></div>
        <div id="rm"></div>
      </div>
      <div class="sec tint t-green"><div class="sh"><div><h2>What to know</h2><p>Worked out from the project records.</p></div></div>
        <ul class="bullets">${bullets.map(b => `<li><span>${b}</span></li>`).join('')}</ul></div>
      <div class="sec tint t-plum"><div class="sh"><div><h2>Explore</h2></div></div>
        <div class="links">
          <a href="#stakeholders"><div><b>Stakeholders</b><span>Who is involved in each program, their influence and how to engage them.</span></div>${icon('arrow')}</a>
        </div></div>
      <div class="foot">${esc(D.source)}</div></div>`;
    $('#o-q').addEventListener('input', e => { ov.q = e.target.value.trim().toLowerCase(); draw(); });
    $('#o-seg').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      ov.stage = b.dataset.v;
      $('#o-seg').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      draw();
    });
    const draw = () => {
      const rows = buildRows();
      if (!rows.length) { $('#rm').innerHTML = '<div class="empty">No programs match. Clear the search or pick another stage.</div>'; return; }
      $('#rm').innerHTML = roadmap({start, end, ticks: monthTicks(start, end), headLabel: 'Program', rows, open: openRm, dateLabels: true,
        detail: k => detailHtml(P.find(p => p.id === k))});
    };
    draw();
    bindRows($('#rm'), k => { openRm.has(k) ? openRm.delete(k) : openRm.add(k); draw(); });
  }

  function renderAll() {
    renderOverview();
    Stake.render(view('stakeholders'), {people: PEOPLE, codes: CODES, cats: D.categories, source: D.source, org: ORG});
    renderIntel(view('intel'), {I});
  }
  renderAll();
  renderGuide(view('guide'));
  PlanningTab.ctx = () => ({D, I});
  PlanningTab.init(view('planning'));
  router(['overview', 'stakeholders', 'intel', 'planning', 'guide'], {planning: 'Account planning · Program Overview', overview: 'Program Overview', stakeholders: 'Stakeholders · Program Overview', intel: 'Account intelligence · Program Overview', guide: 'Where to go · Program Overview'});

  /* ---------- Living data: the Refresh button and its status bar ---------- */
  const rf = $('#refresh'), bar = $('#lvbar'), info = $('#rf-info');
  rf.innerHTML = icon('refresh') + '<span class="rf-t">Refresh</span>';
  const lv = {state: 'idle', step: 0, of: 6, msg: '', changes: [], saved: true, open: false};
  const NOTE = {
    live: ['Account planning tab: actions, who is waiting on whom, decisions, growth plans and risks from the latest account team meeting', 'Project stage, start and end dates, program manager', 'Teams and roles, as in the project records', 'Contract value, billed to date and invoiced this year (recognised revenue is not shown: it comes from Finance)', 'Open deals: value, stage, expected close', 'Booked this year and billed since the start', 'Days left, time elapsed and the Today line (always live)'],
    hand: ['Health ratings and project descriptions', 'Latest news, issues and the 30-day path', 'Stakeholder names, influence and how to engage them', 'Links, the platform map and the check-before-you-quote items']
  };
  function paintBar() {
    const s = Live.snap, reviewed = fmt(pd(D0.asOf));
    let msg;
    if (lv.state === 'run' && lv.note) msg = `<b>Refreshing</b> ${esc(lv.note)}`;
    else if (lv.state === 'run') msg = `<b>Refreshing</b> from your connected sources. Step ${Math.min(lv.step + 1, lv.of)} of ${lv.of}.`;
    else if (lv.state === 'err') msg = `<b>Refresh did not finish.</b> ${esc(lv.msg)} <span class="lv-sub">The numbers on the page are unchanged.</span>`;
    else if (lv.state === 'done') msg = `<b>Refreshed just now.</b> ${lv.changes.length ? `${lv.changes.length} ${plural(lv.changes.length, 'change')} since the last view.` : 'Nothing changed since the last view.'}${lv.saved ? '' : ' <span class="lv-sub">Not saved for others, because your access to this page is view-only.</span>'}`;
    else if (s) msg = `<b>Live numbers from ${esc(Live.when(s.ts))}.</b> Dates, teams, billing and deals come from your connected sources. Notes and ratings were last reviewed ${esc(reviewed)}.`;
    else msg = `<b>Showing randomly generated sample data.</b> Press Refresh to simulate pulling today's dates, teams, billing and deals.`;
    bar.dataset.s = lv.state === 'idle' ? (s ? 'live' : 'saved') : lv.state;
    bar.innerHTML = `<div class="lv-row"><i class="lv-dot" aria-hidden="true"></i><span class="lv-msg">${msg}</span></div>
      ${lv.state === 'run' ? `<div class="lv-prog" aria-hidden="true"><i style="width:${Math.round(lv.step / lv.of * 100)}%"></i></div>` : ''}
      ${lv.state === 'done' && lv.changes.length ? `<ul class="lv-changes">${lv.changes.slice(0, 8).map(c => `<li>${esc(c)}</li>`).join('')}${lv.changes.length > 8 ? `<li>and ${lv.changes.length - 8} more</li>` : ''}</ul>` : ''}
      <div class="lv-panel" id="lv-panel">
        <div><h4>Refreshed when you press the button</h4><ul>${NOTE.live.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
        <div><h4>Reviewed by hand, about once a week</h4><ul>${NOTE.hand.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          <p>In a live setup an assistant refreshes these by re-reading chat, meetings and shared files.</p></div></div>`;
    bar.hidden = !lv.open; info.setAttribute('aria-expanded', String(lv.open));
    rf.classList.toggle('busy', lv.state === 'run');
    rf.disabled = lv.state === 'run'; rf.setAttribute('aria-busy', lv.state === 'run');
    $('.rf-t', rf).textContent = lv.state === 'run' ? 'Refreshing' : 'Refresh';
  }
  let autoClose = 0;
  const setOpen = v => { clearTimeout(autoClose); lv.open = v; paintBar(); };
  info.addEventListener('click', () => setOpen(!lv.open));
  document.addEventListener('click', e => { if (lv.open && !e.target.closest('.rf-wrap')) setOpen(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && lv.open) { setOpen(false); info.focus(); } });
  const applySnap = s => { setData(Live.applyD(D0, s)); I = I0 ? Live.applyI(I0, s, D) : null; if (s && s.bundle) { ORG = s.bundle.ORG; renderGuide(view('guide'), s.bundle.G); } renderAll(); };
  rf.addEventListener('click', async () => {
    if (lv.state === 'run') return;
    clearTimeout(autoClose); Object.assign(lv, {state: 'run', step: 0, msg: '', note: '', changes: [], open: true}); paintBar();
    try {
      const before = Live.facts(D, I);
      const {snap, saved} = await Live.refresh((n, of) => { lv.step = n; lv.of = of; paintBar(); });
      applySnap(snap);
      Object.assign(lv, {state: 'done', saved, changes: Live.diff(before, Live.facts(D, I))});
      const doneLv = {...lv}; Object.assign(lv, {state: 'run', note: 'the latest account planning meeting. See the Account planning tab.'}); paintBar();
      try { await PlanningTab.refresh(); } catch (e) { /* the tab shows its own message */ }
      Object.assign(lv, doneLv, {note: ''});
    } catch (e) { Object.assign(lv, {state: 'err', msg: Live.explain(e)}); }
    paintBar();
    if (lv.state === 'done') autoClose = setTimeout(() => setOpen(false), lv.changes.length ? 14000 : 6000);
  });
  paintBar();
  Live.load().then(s => { if (s && lv.state === 'idle') applySnap(s); paintBar(); });
})();
