/* "Where to go" tab. Content lives in guide.json; this file only draws it. */
async function renderGuide(root, G) {
  G = G || Gen.init().G;  /* demo stub: sample data is generated locally */
  const P = {
    plan: '<rect x="4" y="3.5" width="16" height="17" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
    flag: '<path d="M6 21V4"/><path d="M6 5h11l-2 3.5L17 12H6"/>',
    people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5.2a3.2 3.2 0 010 6"/><path d="M21 20c0-2.6-1.6-4.8-4-5.6"/>',
    out: '<path d="M7 17L17 7"/><path d="M8 7h9v9"/>',
    find: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'
  };
  const gi = (n, c = '') => `<svg class="ix ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
  const isNew = d => Math.round((TODAY - pd(d)) / DAY) <= 14;
  const btn = x => `<a class="gd-btn" href="${esc(x.url)}" target="_blank" rel="noopener" title="${esc(x.kind)} · last change ${esc(fmtS(pd(x.updated)))}">
      ${isNew(x.updated) ? '<i class="gd-dot" aria-hidden="true"></i><span class="vh">New: </span>' : ''}<b>${esc(x.t)}</b><small>${esc(x.kind)}</small>${gi('out')}</a>`;
  const rows = s => s.rows.map(r => `<li class="gd-q" data-s="${esc((r.q + ' ' + r.go.map(g => g.t + ' ' + g.kind).join(' ')).toLowerCase())}"><span class="gd-qt">${esc(r.q)}</span><span class="gd-go">${r.go.map(btn).join('')}</span></li>`).join('');
  const secs = G.sections.map(s => `<section class="gd-s ${s.tone}"><h2><span class="gd-ic">${gi(s.icon)}</span>${esc(s.label)}</h2><ul class="gd-l">${rows(s)}</ul></section>`).join('');
  const start = G.start.map((x, i) => `<a class="gd-chip" href="${esc(x.url)}" target="_blank" rel="noopener"><span class="n">${i + 1}</span>${esc(x.t)}</a>`).join('<span class="gd-sep" aria-hidden="true">›</span>');
  root.innerHTML = `<div class="sheet ixp gdp">
    <div class="head slim"><div class="eyebrow">${CLIENT} · sample</div><h1>Where to go for what</h1><p>Find your question below, then tap the blue button.</p></div>
    <div class="gd-top">
      <label class="gd-find">${gi('find')}<span class="vh">Search the list</span><input id="gdQ" type="search" placeholder="Search, for example RFP, org chart, HR" autocomplete="off"></label>
      <div class="gd-new1"><span>New to the account? Read in this order</span><div>${start}</div></div>
    </div>
    <div class="gd-body" id="gdBody">${secs}<p class="gd-none" id="gdNone" hidden>Nothing matches. Try one word, like “RFP” or “HR”.</p></div>
    <p class="note gd-foot">${esc(G.tip)} A green dot means changed in the last 14 days. Hover a button to see its last change date.</p></div>`;
  const inp = root.querySelector('#gdQ');
  inp.addEventListener('input', () => {
    const q = inp.value.trim().toLowerCase(); let any = false;
    root.querySelectorAll('.gd-s').forEach(s => {
      let n = 0;
      s.querySelectorAll('.gd-q').forEach(li => { const ok = !q || li.dataset.s.includes(q); li.hidden = !ok; if (ok) n++; });
      s.hidden = !n; if (n) any = true;
    });
    root.querySelector('#gdNone').hidden = any;
  });
}
