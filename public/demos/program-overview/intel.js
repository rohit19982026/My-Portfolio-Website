/* Account intelligence tab. Content lives in intel.json; this file only draws it. */
async function renderIntel(root, opts = {}) {
  let I = opts.I;
  if (!I) I = Gen.init().I;  /* demo stub: sample data is generated locally */

  const days = d => Math.round((pd(d) - TODAY) / DAY);
  const W0 = pd(I.window.start), W1 = pd(I.window.end), SPAN = W1 - W0 + DAY;
  const pct = d => clamp((pd(d) - W0) / SPAN * 100, 0, 100);

  /* Small line icons, drawn here so the tab stands alone. */
  const P = {
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    hand: '<path d="M8 12V6.5a1.5 1.5 0 013 0V11"/><path d="M11 10V5a1.5 1.5 0 013 0v5.5"/><path d="M14 10.5V7a1.5 1.5 0 013 0v7.5c0 3.5-2.2 6-5.5 6C9 20.5 7.5 19 6.2 16.5L4.6 13.4a1.5 1.5 0 012.5-1.6L8 13"/>',
    people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5.2a3.2 3.2 0 010 6"/><path d="M21 20c0-2.6-1.6-4.8-4-5.6"/>',
    plan: '<rect x="4" y="3.5" width="16" height="17" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    flag: '<path d="M6 21V4"/><path d="M6 5h11l-2 3.5L17 12H6"/>',
    deal: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
    folder: '<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"/>',
    help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6a2.5 2.5 0 114 2c-.9.6-1.6 1.1-1.6 2.2"/><path d="M12 17.2h.01"/>',
    out: '<path d="M7 17L17 7"/><path d="M8 7h9v9"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>'
  };
  const ix = (n, c = '') => `<svg class="ix ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
  const initials = n => n.split(' ').slice(0, 2).map(w => w[0]).join('');
  const link = (url, inner, cls = '') => `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener">${inner}</a>`;

  /* 1. Headline + three numbers */
  const rfpDays = days(I.rfpDate);
  const head = `<div class="head slim"><div class="eyebrow">${CLIENT} · sample · ${esc(fmt(pd(I.asOf)))}</div>
    <h1>${esc(I.headline)}</h1><p>${esc(I.sub)}</p></div>
    <div class="bignums">
      <div class="bn t-green"><b>${I.projects.length}</b><span>${plural(I.projects.length, 'project', 'projects')} running<br><em>${I.projects.length ? `all end by ${esc(fmtS(pd(I.projects[I.projects.length - 1].end)))}` : 'none live'}</em></span></div>
      <div class="bn t-blue"><b>${I.deals.length}</b><span>open ${plural(I.deals.length, 'deal', 'deals')}<br><em>${I.deals.length ? `first close ${esc(fmtS(pd(I.deals[0].close)))}` : 'none open'}</em></span></div>
      <div class="bn t-sand"><b>${rfpDays >= 0 ? rfpDays : 0}</b><span>days to the RFP<br><em>due ${esc(fmtS(pd(I.rfpDate)))}</em></span></div>
    </div>
    <div class="latest"><span class="lab">Latest</span>${I.latest.map(l => link(l.url, `<b>${esc(fmtS(pd(l.d)))}</b>${esc(l.t)}`, 'lt')).join('')}</div>`;

  /* 1b. The money */
  const M = I.money;
  const fm = n => n >= 1e6 ? '$' + (n / 1e6).toFixed(2) + 'M' : '$' + Math.round(n / 1e3) + 'K';
  const liveBooked = M.live.reduce((a, x) => a + x.booked, 0), liveBilled = M.live.reduce((a, x) => a + x.billed, 0);
  const in27 = M.live.reduce((a, x) => a + x.y27, 0);
  const dealsAll = M.deals.reduce((a, x) => a + x.amount, 0), dealsW = M.deals.reduce((a, x) => a + x.weighted, 0);
  const rfp = M.deals.filter(d => d.rfp).reduce((a, x) => a + x.amount, 0);
  const ceiling = (in27 + dealsAll) || 1;
  const wavg = dealsAll ? Math.round(dealsW / dealsAll * 100) : 35;
  const seg = (v, c, t) => `<div class="sg ${c}" style="width:${(v / ceiling * 100).toFixed(2)}%" title="${esc(t)}"><b>${fm(v)}</b></div>`;
  const scen = [
    {k: 'a', label: 'Contracts only', v: in27, line: 'What is already signed and still to be delivered in 2027.'},
    {k: 'b', label: 'Plus weighted deals', v: in27 + dealsW, line: `Adds each open deal at its CRM probability (${wavg}% on average). Most sit at the 35% stage default, so treat it as a guide, not a forecast.`},
    {k: 'c', label: 'If every deal closes', v: ceiling, line: 'Best case. Deals count at full value, so part may land after 2027.'}
  ];
  const maxB = Math.max(1, ...M.live.map(x => x.booked)), maxD = Math.max(1, ...M.deals.map(x => x.amount));
  const liveRows = M.live.map(x => `<li><div class="mr-h"><b>${esc(x.name)}</b><span>${fm(x.remaining)} left · ends ${esc(fmtS(pd(x.end)))}</span></div>
      <div class="mbar" style="width:${(x.booked / maxB * 100).toFixed(1)}%"><i class="bd" style="width:${(x.booked ? Math.min(100, x.billed / x.booked * 100) : 0).toFixed(1)}%"></i></div></li>`).join('');
  const dealRows = M.deals.map(x => `<li><div class="mr-h"><b>${esc(x.name)}${x.rfp ? ' <em class="rfp">RFP</em>' : ''}</b><span>${fm(x.amount)} · closes ${esc(fmtS(pd(x.close)))}</span></div>
      <div class="mbar dl2" style="width:${(x.amount / maxD * 100).toFixed(1)}%"><i class="wt" style="width:${x.prob != null ? x.prob : wavg}%"></i></div></li>`).join('');
  const money = `<div class="sec tint t-green" id="i-money"><div class="sh"><div><h2>The money, in one view</h2><p>Revenue with ${CLIENT} today, and what 2027 could look like.</p></div></div>
    <div class="kpis">
      <div class="kp"><b>${fm(M.lifetimeBilled)}</b><span>billed in project records since ${M.since}<br><em>billing records, not revenue</em></span></div>
      <div class="kp"><b>${fm(liveBooked)}</b><span>in live contracts<br><em>${liveBooked ? Math.round(liveBilled / liveBooked * 100) : 0}% billed so far</em></span></div>
      ${M.invoiced2026 != null ? `<div class="kp"><b>${fm(M.invoiced2026)}</b><span>invoiced in ${M.bookedYear || 2026}<br><em>released billing events</em></span></div>` : ''}
      <div class="kp"><b>${fm(M.booked2026)}</b><span>booked in ${M.bookedYear || 2026}<br><em>contract value, not revenue</em></span></div>
      <div class="kp hi"><b>${fm(dealsAll)}</b><span>open deals and RFP<br><em>${fm(rfp)} is the RFP</em></span></div>
    </div>
    <div class="out"><div class="out-h"><div><h3>2027 revenue outlook</h3><div class="big" id="ixBig" data-v="${in27}">${fm(in27)}</div><p id="ixLine">${esc(scen[0].line)}</p></div>
      <div class="segc" role="group" aria-label="Scenario">${scen.map((c, i) => `<button type="button" class="${i === 0 ? 'on' : ''}" data-k="${c.k}" data-v="${c.v}" data-l="${esc(c.line)}" aria-pressed="${i === 0}">${esc(c.label)}</button>`).join('')}</div></div>
      <div class="stack" id="ixStack" data-on="a">${seg(in27, 'a', 'Contracts')}${seg(dealsW, 'b', 'Weighted deals')}${seg(dealsAll - dealsW, 'c', 'Upside')}</div>
      <div class="skey"><span class="a"><i></i>In place <b>${fm(in27)}</b></span><span class="b"><i></i>Weighted deals <b>${fm(dealsW)}</b></span><span class="c"><i></i>Rest of the deals <b>${fm(dealsAll - dealsW)}</b></span></div></div>
    <div class="mcols"><div><h3 class="mh3">Live contracts <em>solid = billed so far</em></h3><ul class="mlist">${liveRows}</ul></div>
      <div><h3 class="mh3">Open deals <em>shaded = CRM probability</em></h3><ul class="mlist">${dealRows}</ul></div></div>
    <p class="note"><b>What these numbers are.</b> Recognised revenue is not on this page. It comes from Finance, and neither the project records nor the CRM hold it. Billed is the billing amount on each project. It can run ahead of what has actually been invoiced, so check it with Finance before quoting it as revenue. Invoiced is the total of released and invoiced billing events dated in the year. Booked is CRM contract value won in the year. Contract value on a project can differ from its CRM deal (for example, an extension can be ${fm(M.live[0] ? M.live[0].booked : 300000)} on the project and ${fm((M.live[0] ? M.live[0].booked : 300000) * 1.13)} on the deal). Deal value is total contract value, and the 2027 share of live contracts is our estimate: what is left to bill, spread evenly to each end date. A deal counts at its full or weighted value even if part of the work lands after 2027. Figures as of ${esc(I.liveTs ? 'refresh on ' + new Date(I.liveTs).toLocaleString('en-GB', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'}) : fmt(pd(I.asOf)))}.</p></div>`;

  /* 2. Runway: projects end, deals arrive */
  const ym = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
  const months = []; for (let d = new Date(W0.getFullYear(), W0.getMonth(), 1); d < W1; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) months.push(new Date(d));
  const grid = months.map((m, i) => { const l = pct(ym(m)), r = i + 1 < months.length ? pct(ym(months[i + 1])) : 100; return `<i class="g ${i % 2 ? 'alt' : ''}" style="left:${l.toFixed(2)}%;width:${(r - l).toFixed(2)}%"></i>`; }).join('');
  const todayX = TODAY >= W0 && TODAY < W1 ? `<i class="td" style="left:${((TODAY - W0) / SPAN * 100).toFixed(2)}%"></i>` : '';
  const monthHead = months.map(m => `<span style="left:${pct(ym(m)).toFixed(2)}%">${m.toLocaleDateString('en-GB', {month: 'short'})}</span>`).join('');
  const left = e => { const n = days(e); return n >= 0 ? `${n} days left` : 'ended'; };
  const lab = (n, sub) => `<div class="rl2"><b>${esc(n)}</b><em>${esc(sub)}</em></div>`;
  const rowP = p => { const w = pct(p.end), late = w > 70; return `<div class="rw">${lab(p.name, p.sub)}
      <div class="trk">${grid}${todayX}<div class="bar2" style="width:${w.toFixed(2)}%"><span class="bt ${late ? 'in' : ''}">Ends ${esc(fmtS(pd(p.end)))} <i>${esc(left(p.end))}</i></span></div></div></div>`; };
  const rowD = d => { const x = pct(d.close), flip = x > 70; return `<div class="rw">${lab(d.name, d.sub)}
      <div class="trk">${grid}${todayX}${link(d.url, `<i class="dia" style="left:${x.toFixed(2)}%"></i><span class="dt ${flip ? 'flip' : ''}" style="${flip ? 'right' : 'left'}:${flip ? `calc(${(100 - x).toFixed(2)}% + 16px)` : `calc(${x.toFixed(2)}% + 16px)`}">Expected close <b>${esc(fmtS(pd(d.close)))}</b></span>`, 'dl')}</div></div>`; };
  const rowM = m => m.d
    ? `<div class="rw">${lab(m.t, m.sub)}<div class="trk">${grid}${todayX}<i class="pin" style="left:${pct(m.d).toFixed(2)}%"></i><span class="dt" style="left:calc(${pct(m.d).toFixed(2)}% + 16px)"><b>${esc(fmtS(pd(m.d)))}</b> · in ${days(m.d)} days</span></div></div>`
    : `<div class="rw">${lab(m.t, m.sub)}<div class="trk">${grid}${todayX}<div class="band" style="left:${pct(m.from).toFixed(2)}%;width:${(pct(m.to) - pct(m.from) + 100 / (SPAN / DAY)).toFixed(2)}%"><span>${esc(pd(m.from).toLocaleDateString('en-GB', {month: 'long'}))}</span></div></div></div>`;
  const legend = `<div class="legend2"><span><i class="lg-bar"></i>Project, time left</span><span><i class="lg-dia"></i>Deal, expected close date</span><span><i class="lg-pin"></i>A single date</span><span><i class="lg-band"></i>A whole month</span><span><i class="lg-td"></i>Today</span></div>`;
  const runway = `<div class="sec tint t-blue" id="i-run"><div class="sh"><div><h2>Projects end. Deals have not landed yet.</h2><p>Read it left to right. Today is the red line.</p></div></div>
    ${legend}
    <div class="runway"><div class="rw rw-head"><div class="rl2"></div><div class="trk mh">${monthHead}${todayX ? `<span class="tdl" style="left:${((TODAY - W0) / SPAN * 100).toFixed(2)}%">Today</span>` : ''}</div></div>
      <div class="rgrp g-green"><i class="lg-bar"></i>Running projects <em>The bar is the time left</em></div>${I.projects.map(rowP).join('')}
      <div class="rgrp g-blue"><i class="lg-dia"></i>Open deals <em>The diamond is the expected close date. Click to open.</em></div>${I.deals.map(rowD).join('')}
      <div class="rgrp g-sand"><i class="lg-pin"></i>Dates to watch</div>${I.moments.map(rowM).join('')}</div>
    <p class="note">${esc(I.runwayNote)}</p></div>`;

  /* 3. Hub */
  const chipH = (x, side) => `<div class="hc ${x.on ? 'on' : 'beside'} ${side}"><b>${esc(x.n)}</b>${x.tag ? `<em>${esc(x.tag)}</em>` : ''}</div>`;
  const hub = `<div class="sec tint t-teal" id="i-hub"><div class="sh"><div><h2>One platform ties it together</h2><p>${esc(I.hub.line)}</p></div></div>
    <div class="hubx"><div class="hcol"><h3>Running now</h3>${I.hub.now.map(x => chipH(x, 'l')).join('')}</div>
      <div class="hmid"><div class="core"><b>${esc(I.hub.center)}</b><span>${esc(I.hub.centerSub)}</span></div></div>
      <div class="hcol"><h3>Could come next</h3>${I.hub.next.map(x => chipH(x, 'r')).join('')}</div></div>
    <div class="key"><span><i class="ln on"></i>Builds on the core platform</span><span><i class="ln beside"></i>Sits beside it</span></div></div>`;

  /* 4. Three issues */
  const issues = `<div class="sec" id="i-iss"><div class="sh"><div><h2>Three things slow the account down</h2></div></div>
    <div class="issues">${I.issues.map(x => link(x.url, `<span class="ib ${x.tone}">${ix(x.icon)}</span><b>${esc(x.title)}</b><span class="il">${esc(x.line)}</span><span class="more">Read the source ${ix('out')}</span>`, `issue ${x.tone}`)).join('')}</div></div>`;

  /* 5. People spectrum */
  const who = w => `<li><span class="av ${w.group ? 'grp' : ''}">${w.group ? ix('people') : esc(initials(w.n))}</span><span class="wn"><b>${esc(w.n)}</b><em>${esc(w.r)}</em></span></li>`;
  const people = `<div class="sec tint t-plum" id="i-ppl"><div class="sh"><div><h2>Who we need on our side</h2><p>${CLIENT} leaders by how they see us.</p></div>${link(I.peopleUrl, `Org charts ${ix('out')}`, 'sflink')}</div>
    <div class="spec">${I.people.map(c => `<div class="sc ${c.tone}"><h3><i></i>${esc(c.label)}</h3><ul>${c.who.map(who).join('')}</ul></div>`).join('')}</div>
    <p class="note strong">${esc(I.peopleNote)}</p></div>`;

  /* 6. Next 30 days */
  const path = `<div class="sec" id="i-path"><div class="sh"><div><h2>The next 30 days</h2></div></div>
    <ol class="path">${I.path.map((s, i) => `<li class="k-${s.kind}"><span class="nd">${i + 1}</span><b class="dd">${esc(s.label || fmtS(pd(s.d)))}</b><span class="tt">${esc(s.t)}</span>${s.d ? `<em>${days(s.d) >= 0 ? 'in ' + days(s.d) + ' days' : 'passed'}</em>` : ''}</li>`).join('')}</ol></div>`;

  /* 7. Open questions */
  const confirm = `<div class="sec tint t-sand" id="i-chk"><div class="sh"><div><h2>Check before you quote it</h2><p>Sources disagree on these three.</p></div></div>
    <div class="cfm">${I.confirm.map(c => link(c.url, `${ix('help', 'q')}<b>${esc(c.q)}</b><span>${esc(c.a)}</span><span class="more">Open the source ${ix('out')}</span>`, 'cq')).join('')}</div></div>`;

  /* 8. Where to go */
  root.innerHTML = `<div class="sheet ixp">${head}${money}${runway}${hub}${issues}${people}${path}${confirm}<div class="foot-i">${esc(I.footer)}</div></div>`;

  const big = root.querySelector('#ixBig'), line = root.querySelector('#ixLine'), stack = root.querySelector('#ixStack');
  let cur = in27, raf;
  const setBig = to => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, from = cur, t0 = performance.now();
    cancelAnimationFrame(raf);
    if (reduce) { big.textContent = fm(to); cur = to; return; }
    const step = t => { const k = Math.min(1, (t - t0) / 450), e = 1 - Math.pow(1 - k, 3); cur = from + (to - from) * e; big.textContent = fm(cur); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  };
  root.querySelector('.segc').addEventListener('click', e => {
    const b = e.target.closest('button[data-k]'); if (!b) return;
    root.querySelectorAll('.segc button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    stack.dataset.on = b.dataset.k; line.textContent = b.dataset.l; setBig(+b.dataset.v);
  });
}
