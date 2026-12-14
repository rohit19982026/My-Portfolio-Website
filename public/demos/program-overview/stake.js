/* Stakeholders tab, two pages: Relationship map and Company structure.
   Data: data.json people (project contacts) and org.json (the Org Charts deck). Content lives in those files.
   This file holds only layout. Company structure is one connected org chart built from org.json (parent ids). */
const Stake = (() => {
  const REL = {
    adv: {l: 'Advocate', tone: 't-green'}, neu: {l: 'Neutral', tone: 't-sand'},
    una: {l: 'Unaware', tone: 't-slate'}, try: {l: 'Attempted to contact', tone: 't-blue'},
    nr: {l: 'Not rated', tone: 't-none'}
  };
  const SH = {adv: 'Advocate', neu: 'Neutral', una: 'Unaware', try: 'Attempted', nr: 'Not rated'};
  const RELS = ['adv', 'neu', 'una', 'try'];
  const UNITS = {exec: 'Executive team', fin: 'Finance and data', tech: 'Technology', bu: 'Business units'};
  const PARTNER = new Set(['Partners and vendors', 'Competitor to watch']);
  const DEF = ['ceo', 'cfo', 'coo'];
  const JUMPS = [['ceo', 'Executive'], ['cfo', 'Finance'], ['cio', 'Technology'], ['coo', 'Business units']];
  const st = {page: 'org', proj: 'All', rel: 'All', key: false, open: new Set(), ex: new Set(DEF), sel: null, or: 'v', z: 0.85, q: '', hl: 'All', allUna: false, init: false, jump: null};
  let host = null, X = null, focus = null, drag = null, moved = false, wired = false;

  /* ---------- model ---------- */
  const prep = c => {
    const org = (c.org && c.org.people ? c.org.people : []).map(o => ({...o, kids: []}));
    const byId = Object.fromEntries(org.map(o => [o.id, o]));
    org.forEach(o => { if (o.p && byId[o.p]) byId[o.p].kids.push(o); });
    const byDash = {}; org.forEach(o => { if (o.dash) byDash[o.dash] = o; });
    const dashOf = new Map(c.people.map(x => [x.n, x]));
    const unitOf = o => { for (let x = o; x; x = byId[x.p]) { if (x.id === 'fin') return 'fin'; if (x.id === 'cio') return 'tech'; if (x.id === 'coo') return 'bu'; } return 'exec'; };
    org.forEach(o => { o.rel = o.r2 || o.r || 'una'; o.unit = unitOf(o); o.dp = o.dash ? dashOf.get(o.dash) || null : null; });
    return {org, byId, byDash, people: c.people, codes: c.codes, cats: c.cats, source: c.source, meta: c.org || {}};
  };
  const relOf = x => { const o = X.byDash[x.n]; return o ? o.rel : 'nr'; };
  const cn = code => (X.codes.find(c => c.code === code) || {}).name || code;
  const pill = k => `<span class="rel ${REL[k].tone}"><i></i>${REL[k].l}</span>`;
  const codeChips = dp => dp ? [...new Set(dp.roles.map(r => r.code))].map(cd => `<span class="code" title="${esc(cn(cd))}">${esc(cd)}</span>`).join('') : '';
  const infHtml = v => { const n = {High: 3, Medium: 2, Low: 1}[v] || 0; return `<span class="inf inf-${esc(v)}" title="${esc(v)} influence"><span>${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>${esc(v)}</span>`; };
  const counts = list => { const n = {adv: 0, neu: 0, una: 0, try: 0}; list.forEach(o => { n[o.rel]++; }); return n; };

  /* ---------- shell ---------- */
  const head = () => `<div class="head slim st-head"><h1>Intelligent Stakeholder Mapping</h1>
    <div class="seg" role="group" aria-label="Stakeholder pages">
      <button type="button" data-page="org" aria-pressed="${st.page === 'org'}">Company structure</button>
      <button type="button" data-page="map" aria-pressed="${st.page === 'map'}">Relationship map</button></div></div>`;
  const foot = () => `<div class="foot">${esc(X.source || '')} ${esc(X.meta.source || '')} ${st.page === 'map' ? '"To confirm" marks a partial name, a single source or an unverified detail. The client works on US Central overall.' : ''}</div>`;

  /* ---------- page 1: relationship map ---------- */
  const mapPage = () => {
    const n = counts(X.org);
    const nr = X.people.filter(x => !X.byDash[x.n] && !PARTNER.has(x.cat)).length;
    const strip = X.org.length ? `<div class="strip">${statCell(n.adv, 'Advocates', 't-green')}${statCell(n.neu, 'Neutral', 't-sand')}${statCell(n.una, 'Unaware', 't-slate')}${statCell(n.try, 'Attempted to contact', 't-blue')}${statCell(nr, 'Project contacts not rated', 't-teal')}</div>` : '';
    const cols = RELS.map(k => {
      let list = X.org.filter(o => o.rel === k);
      if (k === 'una') list = [...list].sort((a, b) => (b.dp ? 1 : 0) - (a.dp ? 1 : 0));
      const lim = k === 'una' && !st.allUna ? 8 : list.length;
      const items = list.slice(0, lim).map(o => {
        const why = o.why || (k === 'una' && o.dp ? o.note : '');
        return `<div class="pc"><b>${esc(o.n)}</b><small>${esc(o.t)}</small><span class="pc-m"><em>${esc(UNITS[o.unit])}</em>${codeChips(o.dp)}</span>${why ? `<span class="pc-why">${esc(why)}</span>` : ''}</div>`;
      }).join('');
      const more = k === 'una' && list.length > 8 ? `<button type="button" class="rc-more" data-more>${st.allUna ? 'Show fewer' : `Show all ${list.length}`}</button>` : '';
      return `<div class="rc ${REL[k].tone}"><div class="rc-h"><i></i>${REL[k].l}<em>${list.length}</em></div>${items || '<div class="pc"><small>Nobody yet</small></div>'}${more}</div>`;
    }).join('');
    const board = X.org.length ? `<div class="sec"><div class="sh"><div><h2>Where each person stands</h2><p>From the org chart deck. No color on the deck counts as Unaware.</p></div></div><div class="rb">${cols}</div></div>` : '';
    return strip + board + projectTable();
  };

  const projectTable = () => {
    const rolesOf = x => x.roles.filter(r => st.proj === 'All' || r.code === st.proj);
    const match = x => (st.proj === 'All' || x.roles.some(r => r.code === st.proj)) &&
      (st.rel === 'All' || relOf(x) === st.rel) &&
      (!st.key || x.roles.some(r => r.key && (st.proj === 'All' || r.code === st.proj)));
    const seg = (attr, cur, items) => items.map(([v, l]) => `<button type="button" ${attr}="${esc(v)}" aria-pressed="${cur === v}">${esc(l)}</button>`).join('');
    const filters = `<div class="filters">
      <div class="fg"><span class="seg-l">Project</span><div class="seg" role="group" aria-label="Filter by project">${seg('data-proj', st.proj, [['All', 'All'], ...X.codes.map(c => [c.code, c.name])])}</div></div>
      <div class="fg"><span class="seg-l">Rating</span><div class="seg" role="group" aria-label="Filter by rating">${seg('data-relf', st.rel, [['All', 'All'], ...['adv', 'neu', 'una', 'try', 'nr'].map(k => [k, SH[k]])])}</div></div>
      <label class="chk"><input type="checkbox" id="st-key" ${st.key ? 'checked' : ''}><span>Key contacts only</span></label></div>`;
    const cols = '--cols:minmax(230px,2fr) minmax(220px,2fr) 150px 110px';
    let html = `<div class="sec st-sec"><div class="sh" style="margin-bottom:0"><div><h2>By project</h2><p>Who we work with on each project. Select a row for how to engage.</p></div></div></div>${filters}
      <div class="thead" style="${cols}"><div>Person</div><div>Role in the project</div><div>Rating</div><div>Influence</div></div>`;
    let n = 0;
    [...X.cats].sort((a, b) => (b === 'Executive and sponsor') - (a === 'Executive and sponsor')).forEach(g => {
      const list = X.people.filter(x => x.cat === g && match(x));
      if (!list.length) return;
      n += list.length;
      html += `<div class="grp t-slate">${esc(g)}<em>${list.length}</em></div>`;
      list.forEach(x => {
        const open = st.open.has(x.n);
        const rs = rolesOf(x);
        const rl = rs.length ? rs.map(r => `<div class="rl"><span class="code">${esc(r.code)}</span> <b>${esc(r.role)}</b>${r.key ? '<span class="kc-t">Key contact</span>' : ''}</div>`).join('')
          : '<span class="sub" style="margin:0">No project role recorded</span>';
        html += `<div class="tr x" data-key="${esc(x.n)}" data-open="${open}">
          <div class="trow" style="${cols}">
            <div class="cell lead"><button class="tname" type="button" aria-expanded="${open}">${icon('chev', 'chev')}<span class="tname-t">${esc(x.n)}${x.tag ? `<span class="tag">${esc(x.tag)}</span>` : ''}<span class="sub one">${esc(x.job)}</span></span></button></div>
            <div class="cell" data-label="Role in the project">${rl}</div>
            <div class="cell" data-label="Rating">${pill(relOf(x))}</div>
            <div class="cell" data-label="Influence">${infHtml(x.inf)}</div>
          </div>${open ? personDetail(x) : ''}</div>`;
      });
    });
    if (!n) html += '<div class="empty">No contacts match. Clear a filter.</div>';
    return html;
  };

  const personDetail = x => {
    const o = X.byDash[x.n];
    const where = o ? `${X.byId[o.p] ? `Reports to ${esc(X.byId[o.p].n)}. ` : ''}${esc(UNITS[o.unit])}.${o.why ? ` ${esc(o.why)}` : ''}` : 'Not on the org charts.';
    const does = x.roles.filter(r => r.does).map(r => `<p><b>${esc(r.code)}</b> ${esc(r.does)}</p>`).join('');
    return `<div class="detail">
      <div><h4>What they do</h4><p>${esc(x.job)}</p>${does}</div>
      <div><h4>How to engage</h4><p>${esc(x.eng)}</p></div>
      <div><h4>Where they sit</h4><p>${where}</p></div>
      <div><h4>Sources and confidence</h4><p>${esc(x.src)}${x.tz ? ` Time zone: ${esc(x.tz)}.` : ''}</p></div></div>`;
  };

  /* ---------- page 2: company structure (connected org chart) ---------- */
  const active = () => st.hl !== 'All' || !!st.q;
  const matches = o => (st.hl === 'All' || o.rel === st.hl) && (!st.q || (o.n + ' ' + o.t).toLowerCase().includes(st.q));
  const total = o => o.kids.reduce((n, k) => n + 1 + total(k), 0);
  const ini = n => { const w = n.replace(/[^A-Za-z\s'-]/g, '').trim().split(/\s+/).filter(Boolean); return ((w[0] || '?')[0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase(); };
  const roots = () => X.org.filter(o => !o.p || !X.byId[o.p]);
  const view = () => host && host.querySelector('#oc-view');
  const expanded = () => {
    const s = new Set(st.ex);
    if (active()) X.org.filter(matches).forEach(o => { for (let p = X.byId[o.p]; p; p = X.byId[p.p]) s.add(p.id); });
    return s;
  };
  const reveal = (id, open) => { for (let p = X.byId[X.byId[id] && X.byId[id].p]; p; p = X.byId[p.p]) st.ex.add(p.id); if (open) st.ex.add(id); };

  const detail = o => {
    const par = X.byId[o.p], dp = o.dp, nk = o.kids.length;
    const to = k => `<button type="button" class="oc-lk" data-go="${esc(k.id)}">${esc(k.n)}</button>`;
    const where = `${par ? `Reports to ${to(par)}.` : (o.id === 'ceo' ? 'Top of the company.' : 'Reporting line not shown on the deck.')}${nk ? ` ${nk} direct ${plural(nk, 'report')}${total(o) > nk ? `, ${total(o)} in all` : ''}.` : ''}`;
    const does = dp ? `<p>${esc(dp.job)}</p>${dp.roles.filter(r => r.does).map(r => `<p><span class="code">${esc(r.code)}</span> ${esc(r.does)}</p>`).join('')}` : `<p>${esc(o.t)}.</p>`;
    return `<div class="oc-d">
      <div class="oc-d-top">${pill(o.rel)}${dp ? infHtml(dp.inf) : ''}${o.loc ? `<em>${esc(o.loc)}</em>` : ''}</div>
      ${o.why ? `<p class="oc-why">${esc(o.why)}</p>` : ''}
      <h4>What they do</h4>${does}
      <h4>How to engage</h4>${dp ? `<p>${esc(dp.eng)}</p>` : '<p class="sub">Not a project contact yet, so there is no engagement note. Ask the account team before reaching out.</p>'}
      ${dp && dp.roles.length ? `<h4>In the projects</h4>${dp.roles.map(r => `<p><span class="code">${esc(r.code)}</span> <b>${esc(r.role)}</b>${r.key ? ' <span class="kc-t">Key contact</span>' : ''}</p>`).join('')}` : ''}
      <h4>Where they sit</h4><p>${where}</p>
      ${o.note ? `<h4>Note</h4><p>${esc(o.note)}</p>` : ''}
      ${dp ? `<h4>Sources and confidence</h4><p class="sub">${esc(dp.src)}${dp.tz ? ` Time zone: ${esc(dp.tz)}.` : ''}</p>` : ''}</div>`;
  };
  const card = (o, ex) => {
    const dim = active() && !matches(o), n = o.kids.length, open = ex.has(o.id), sel = st.sel === o.id;
    return `<div class="oc-n ${REL[o.rel].tone}${dim ? ' dim' : ''}${active() && !dim ? ' hit' : ''}${sel ? ' sel is-open' : ''}" data-id="${esc(o.id)}">
      <button type="button" class="oc-nb" data-oid="${esc(o.id)}" aria-expanded="${sel}" aria-label="${esc(`${o.n}, ${o.t}, ${REL[o.rel].l}`)}">
        <span class="oc-av">${esc(ini(o.n))}</span><span class="oc-nt"><b>${esc(o.n)}</b><small>${esc(o.t)}</small></span></button>
      ${sel ? detail(o) : ''}
      ${n ? `<button type="button" class="oc-xb" data-x="${esc(o.id)}" aria-expanded="${open}" aria-label="${esc(`${o.n}: ${n} direct ${plural(n, 'report')}. ${open ? 'Hide' : 'Show'} team`)}" title="${n} direct ${plural(n, 'report')}, ${total(o)} in all">${n}</button>` : ''}</div>`;
  };
  const li = (o, ex, isRoot) => {
    const open = ex.has(o.id) && o.kids.length;
    const stack = open && st.or === 'v' && o.kids.length >= 3 && o.kids.every(k => !k.kids.length);
    const sub = open ? `<ul${stack ? ' class="stk"' : ''}>${o.kids.map(k => li(k, ex)).join('')}</ul>` : '';
    const note = isRoot && o.id !== 'ceo' ? '<span class="rt-note">Reporting line not shown on the deck</span>' : '';
    return `<li>${note}${card(o, ex)}${sub}</li>`;
  };
  const treeHtml = () => { const ex = expanded(); return `<ul class="ot rt">${roots().map(r => li(r, ex, true)).join('')}</ul>`; };

  const bar = () => {
    const n = counts(X.org);
    return `<div class="hl" role="group" aria-label="Highlight people by their relationship with us"><span class="hl-l">Highlight by relationship with us</span>
      ${['All', ...RELS].map(k => `<button type="button" class="hb ${k === 'All' ? 'all' : REL[k].tone}" data-hl="${k}" aria-pressed="${st.hl === k}">${k === 'All' ? 'Everyone' : SH[k]}<b>${k === 'All' ? X.org.length : n[k]}</b></button>`).join('')}</div>
      <div class="jn" role="group" aria-label="Go to a branch of the company"><span class="jn-l">Go to</span>${JUMPS.map(([id, l]) => { const o = X.byId[id]; if (!o) return ''; return `<button type="button" class="jn-b" data-jump="${id}" aria-pressed="${st.jump === id}">${esc(l)}</button>`; }).join('')}</div>
      <div class="tools st-tools"><label class="search">${icon('search')}<input id="st-q" type="search" placeholder="Search name or title" aria-label="Search the org chart" value="${esc(st.q)}"></label>
      <span class="count" id="st-n"></span></div>
      <div class="oc-ctl"><div class="seg" role="group" aria-label="Zoom"><button type="button" data-zoom="out" aria-label="Zoom out">${'−'}</button><button type="button" class="zv" id="oc-z" data-zoom="reset" aria-label="Reset zoom">85%</button><button type="button" data-zoom="in" aria-label="Zoom in">+</button><button type="button" data-zoom="fit">Fit</button></div>
        <div class="seg" role="group" aria-label="Orientation"><button type="button" data-or="v" aria-pressed="${st.or === 'v'}">Top down</button><button type="button" data-or="h" aria-pressed="${st.or === 'h'}">Left to right</button></div>
        <div class="seg" role="group" aria-label="Expand or collapse"><button type="button" data-all="1">Expand all</button><button type="button" data-all="0">Collapse</button></div>
        <span class="oc-hint">Select a person to open their card: how to engage, influence and more. The number under a card shows or hides the team. Drag to move.</span></div>`;
  };

  const orgPage = () => {
    if (!X.org.length) return '<div class="empty">The org chart data could not be loaded. Press Refresh to generate new sample data.</div>';
    return `${bar()}<div class="oc-wrap"><div class="oc-view" id="oc-view" tabindex="0" role="region" aria-label="Org chart. Scroll or drag to move around."><div class="oc-sizer"><div class="oc-stage ${st.or === 'h' ? 'oh' : 'ov'}" id="oc-stage">${treeHtml()}</div></div></div><button type="button" class="oc-edge" id="oc-edge" data-jump="coo" hidden></button></div>${working()}${gaps()}`;
  };

  const working = () => {
    const rest = X.people.filter(x => !X.byDash[x.n]);
    const partners = rest.filter(x => PARTNER.has(x.cat)), team = rest.filter(x => !PARTNER.has(x.cat));
    const chip = x => `<span class="wc"><b>${esc(x.n)}</b>${x.roles[0] ? `<small>${esc(x.roles[0].role)}</small>` : (x.job ? `<small>${esc(x.job)}</small>` : '')}</span>`;
    const rows = X.codes.map(c => ({label: c.name, list: team.filter(x => x.roles[0] && x.roles[0].code === c.code)}));
    const other = team.filter(x => !x.roles.length);
    if (other.length) rows.push({label: 'Other', list: other});
    rows.push({label: 'Partners, vendors and competitor', list: partners});
    return `<div class="sec"><div class="sh"><div><h2>Working with us, not on the org charts</h2><p>${rest.length} ${plural(rest.length, 'entry', 'entries')}. Their reporting lines are not on the deck. Grouped by project.</p></div></div>
      ${rows.filter(r => r.list.length).map(r => `<div class="wk"><div class="wk-l"><b>${esc(r.label)}</b><small>${r.list.length}</small></div><div class="wk-c">${r.list.map(chip).join('')}</div></div>`).join('')}</div>`;
  };
  const gaps = () => X.meta.gaps && X.meta.gaps.length ? `<div class="sec tint t-sand"><div class="sh"><div><h2>What the org charts do not cover</h2></div></div>
    <ul class="bullets">${X.meta.gaps.map(g => `<li><span><b>${esc(g.b)}</b> ${esc(g.t)}</span></li>`).join('')}</ul></div>` : '';

  /* ---------- drawing, focus, events ---------- */
  const saveFocus = () => {
    const a = document.activeElement; if (!a || !host.contains(a)) { focus = null; return; }
    for (const k of ['page', 'proj', 'relf', 'hl', 'more', 'oid', 'x', 'go', 'jump', 'zoom', 'or', 'all']) if (a.dataset && k in a.dataset) { focus = {k, v: a.dataset[k]}; return; }
    const tr = a.closest && a.closest('.tr'); focus = tr && a.classList.contains('tname') ? {k: 'row', v: tr.dataset.key} : null;
  };
  const restoreFocus = () => {
    if (!focus) return;
    const el = focus.k === 'row' ? [...host.querySelectorAll('.tr')].find(r => r.dataset.key === focus.v)?.querySelector('.tname')
      : [...host.querySelectorAll('button')].find(b => b.dataset[focus.k] === focus.v);
    if (el) el.focus({preventScroll: true});
  };
  const note = () => { const e = host.querySelector('#st-n'); if (!e) return; const t = X.org.filter(matches).length; e.textContent = active() ? `${t} of ${X.org.length} shown` : `${X.org.length} people charted`; };
  const syncBar = () => {
    host.querySelectorAll('[data-hl]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.hl === st.hl)));
    host.querySelectorAll('[data-jump]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.jump === st.jump)));
    host.querySelectorAll('[data-or]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.or === st.or)));
    const z = host.querySelector('#oc-z'); if (z) z.textContent = Math.round(st.z * 100) + '%';
  };
  const layout = () => {
    const v = view(); if (!v) return;
    const sz = v.querySelector('.oc-sizer'), sg = v.querySelector('.oc-stage'); if (!sz || !sg) return;
    sg.className = 'oc-stage ' + (st.or === 'h' ? 'oh' : 'ov');
    const w = sg.offsetWidth, h = sg.offsetHeight, W = Math.max(v.clientWidth, w * st.z);
    sz.style.width = W + 'px'; sz.style.height = Math.max(h * st.z, v.clientHeight) + 'px';
    sg.style.left = Math.max(0, (W - w * st.z) / 2) + 'px';
    sg.style.transform = `scale(${st.z})`;
    syncBar(); updateEdge();
  };
  const updateEdge = () => {
    const v = view(), b = host && host.querySelector('#oc-edge'); if (!v || !b) return;
    const el = v.querySelector('.oc-n[data-id="coo"]'); if (!el) { b.hidden = true; return; }
    const r = el.getBoundingClientRect(), vr = v.getBoundingClientRect(), m = 24;
    const seen = r.right > vr.left + m && r.left < vr.right - m && r.bottom > vr.top + m && r.top < vr.bottom - m;
    if (seen) { b.hidden = true; return; }
    const d = r.left >= vr.right - m ? 'r' : r.right <= vr.left + m ? 'l' : r.top >= vr.bottom - m ? 'd' : 'u';
    b.className = 'oc-edge e-' + d;
    b.innerHTML = `${d === 'l' ? '<i class="ar l"></i>' : ''}<span>Business units (COO)</span>${d === 'r' ? '<i class="ar r"></i>' : ''}${d === 'd' ? '<i class="ar d"></i>' : ''}${d === 'u' ? '<i class="ar u"></i>' : ''}`;
    b.hidden = false;
  };
  const smooth = () => (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
  const centerOn = (id, instant) => {
    const v = view(), el = v && v.querySelector(`.oc-n[data-id="${id}"]`); if (!el) return;
    const r = el.getBoundingClientRect(), vr = v.getBoundingClientRect();
    v.scrollTo({left: v.scrollLeft + (r.left + r.width / 2) - (vr.left + vr.width / 2), top: v.scrollTop + (r.top + r.height / 2) - (vr.top + vr.height * 0.35), behavior: instant ? 'auto' : smooth()});
  };
  const showCard = id => {
    const v = view(), el = v && v.querySelector(`.oc-n[data-id="${id}"]`); if (!el) return;
    const r = el.getBoundingClientRect(), vr = v.getBoundingClientRect();
    v.scrollTo({left: v.scrollLeft + (r.left + r.width / 2) - (vr.left + vr.width / 2), top: v.scrollTop + (r.top - vr.top) - 70, behavior: smooth()});
  };
  const drawChart = () => {
    saveFocus();
    const s = host.querySelector('#oc-stage'); if (!s) return;
    s.innerHTML = treeHtml();
    layout(); note(); restoreFocus();
  };
  const keepAnchor = (id, fn) => {
    const v = view(), el = v && v.querySelector(`.oc-n[data-id="${id}"]`), b = el && el.getBoundingClientRect();
    fn();
    const e2 = b && v.querySelector(`.oc-n[data-id="${id}"]`);
    if (e2) { const r = e2.getBoundingClientRect(); v.scrollLeft += r.left - b.left; v.scrollTop += r.top - b.top; }
  };
  const setZoom = (z, cx, cy) => {
    const v = view(); if (!v) return;
    z = Math.min(1.6, Math.max(0.3, z)); const k = z / st.z;
    if (cx == null) { cx = v.clientWidth / 2; cy = v.clientHeight / 2; }
    const px = v.scrollLeft + cx, py = v.scrollTop + cy;
    st.z = z; layout(); v.scrollLeft = px * k - cx; v.scrollTop = py * k - cy;
  };
  const fit = () => {
    const v = view(), sg = v && v.querySelector('.oc-stage'); if (!sg) return;
    st.z = Math.max(0.3, Math.min(1, v.clientWidth / sg.offsetWidth, v.clientHeight / sg.offsetHeight));
    layout(); v.scrollTo({left: 0, top: 0});
  };
  const firstHit = () => { if (!active()) return; const m = X.org.find(matches); if (m) centerOn(m.id); };
  const initView = () => {
    const v = view(); if (!v) return;
    const r0 = v.querySelector('.rt>li');
    if (r0) st.z = Math.max(window.innerWidth < 700 ? 0.5 : 0.76, Math.min(0.85, (v.clientWidth - 24) / (r0.offsetWidth + 112)));
    if (window.innerWidth < 700) { st.z = 0.8; layout(); v.scrollLeft = 0; centerOn('ceo', true); v.scrollLeft = 0; } else {
    layout();
    if (r0) { const rr = r0.getBoundingClientRect(), vr = v.getBoundingClientRect(); v.scrollLeft += rr.left + rr.width / 2 - (vr.left + vr.width / 2); } else centerOn('ceo', true); }
    v.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      drag = {x: e.clientX, y: e.clientY, l: v.scrollLeft, t: v.scrollTop}; moved = false;
    });
    v.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    v.addEventListener('scroll', updateEdge, {passive: true});
    setTimeout(updateEdge, 50); setTimeout(updateEdge, 600);
    v.addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); const r = v.getBoundingClientRect(); setZoom(st.z * (e.deltaY < 0 ? 1.1 : 0.9), e.clientX - r.left, e.clientY - r.top); } }, {passive: false});
    if (!wired) {
      wired = true;
      window.addEventListener('pointermove', e => {
        const vv = view(); if (!drag || !vv) return;
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!moved && Math.abs(dx) + Math.abs(dy) < 5) return;
        moved = true; vv.classList.add('grab'); vv.scrollLeft = drag.l - dx; vv.scrollTop = drag.t - dy;
      });
      const end = () => { drag = null; const vv = view(); if (vv) vv.classList.remove('grab'); };
      window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
    }
  };
  const draw = () => { if (st.page === 'org' && !st.init) { st.init = true; if (window.innerWidth < 700) { st.or = 'h'; st.ex = new Set(['ceo', 'coo']); } } saveFocus(); host.innerHTML = head() + (st.page === 'org' ? orgPage() : mapPage()) + foot(); if (st.page === 'org') initView(); note(); restoreFocus(); };

  const bind = el => {
    el._st = true;
    el.addEventListener('click', e => {
      const t = e.target; let b;
      if ((b = t.closest('[data-page]'))) { st.page = b.dataset.page; draw(); window.scrollTo(0, 0); return; }
      if ((b = t.closest('[data-proj]'))) { st.proj = b.dataset.proj; draw(); return; }
      if ((b = t.closest('[data-relf]'))) { st.rel = b.dataset.relf; draw(); return; }
      if ((b = t.closest('[data-hl]'))) { st.hl = b.dataset.hl; drawChart(); firstHit(); return; }
      if (t.closest('[data-more]')) { st.allUna = !st.allUna; draw(); return; }
      if ((b = t.closest('[data-x]'))) { const k = b.dataset.x; keepAnchor(k, () => { st.ex.has(k) ? st.ex.delete(k) : st.ex.add(k); drawChart(); }); return; }
      if ((b = t.closest('[data-oid]'))) { const k = b.dataset.oid; const was = st.sel === k; keepAnchor(k, () => { st.sel = was ? null : k; drawChart(); }); if (!was) showCard(k); return; }
      if ((b = t.closest('[data-go]'))) { const k = b.dataset.go; reveal(k, false); st.sel = k; drawChart(); showCard(k); return; }
            if ((b = t.closest('[data-jump]'))) { const k = b.dataset.jump; st.jump = k; reveal(k, true); drawChart(); centerOn(k); return; }
      if ((b = t.closest('[data-zoom]'))) { const a = b.dataset.zoom; if (a === 'fit') fit(); else setZoom(a === 'in' ? st.z * 1.2 : a === 'out' ? st.z / 1.2 : 1); return; }
      if ((b = t.closest('[data-or]'))) { st.or = b.dataset.or; drawChart(); centerOn('ceo', true); return; }
      if ((b = t.closest('[data-all]'))) { st.ex = b.dataset.all === '1' ? new Set(X.org.filter(o => o.kids.length).map(o => o.id)) : new Set(DEF); drawChart(); centerOn('ceo', true); return; }
      if ((b = t.closest('.trow'))) { const k = b.closest('.tr').dataset.key; st.open.has(k) ? st.open.delete(k) : st.open.add(k); draw(); }
    });
    el.addEventListener('input', e => { if (e.target.id === 'st-q') { st.q = e.target.value.trim().toLowerCase(); drawChart(); firstHit(); } });
    el.addEventListener('change', e => { if (e.target.id === 'st-key') { st.key = e.target.checked; draw(); } });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && st.page === 'org' && st.sel && host && host.isConnected && host.offsetParent) { st.sel = null; drawChart(); } });
  };

  const render = (el, c) => { host = el; X = prep(c); if (!el._st) bind(el); draw(); };
  return {render};
})();
