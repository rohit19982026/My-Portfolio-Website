/* Shared helpers for the Program Overview demo. All content is randomly generated sample data (see gen.js). */
const CLIENT = 'Harborline Group';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DAY = 864e5;
const pd = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
const fmt = d => d.toLocaleDateString('en-GB', {day:'numeric', month:'short', year:'numeric'});
const fmtS = d => d.toLocaleDateString('en-GB', {day:'numeric', month:'short'});
const TODAY = (() => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); })();
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const elapsed = (s, e) => clamp((TODAY - s) / ((e - s) + DAY), 0, 1);
const plural = (n, a, b) => n === 1 ? a : (b || a + 's');

const ICONS = {
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  rows: '<rect x="3" y="4" width="18" height="4" rx="1.2"/><rect x="3" y="10" width="18" height="4" rx="1.2"/><rect x="3" y="16" width="18" height="4" rx="1.2"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5.2a3.2 3.2 0 010 6"/><path d="M21 20c0-2.6-1.6-4.8-4-5.6"/>',
  gantt: '<path d="M4 6h8"/><path d="M8 12h12"/><path d="M6 18h9"/>',
  list: '<path d="M4 6l2 2 3-3"/><path d="M4 15l2 2 3-3"/><path d="M13 7h7"/><path d="M13 16h7"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  arrow: '<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>',
  compass: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5 5-2z"/>',
  spark: '<path d="M12 3v4"/><path d="M12 17v4"/><path d="M3 12h4"/><path d="M17 12h4"/><path d="M5.6 5.6l2.8 2.8"/><path d="M15.6 15.6l2.8 2.8"/><path d="M18.4 5.6l-2.8 2.8"/><path d="M8.4 15.6l-2.8 2.8"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  refresh: '<path d="M20 11a8 8 0 00-14.5-4.2L4 9"/><path d="M4 4v5h5"/><path d="M4 13a8 8 0 0014.5 4.2L20 15"/><path d="M20 20v-5h-5"/>'
};
const icon = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;

/* Demo stub: the original fetched data.json. Here the sample data is generated locally by gen.js. */
async function loadData() {
  return Gen.init().D;
}

function stageKey(st) { return ({'In progress':'inprog', 'Planned':'planned', 'On hold':'hold'})[st] || 'planned'; }
function statusDot(kind, label) { return `<span class="st ${kind}"><i></i>${esc(label)}</span>`; }

function router(pages, titles) {
  const go = () => {
    const h = (location.hash || '').slice(1);
    const pg = pages.includes(h) ? h : pages[0];
    pages.forEach(p => { const el = document.getElementById('view-' + p); if (el) el.hidden = p !== pg; });
    $$('.nav a').forEach(a => a.setAttribute('aria-current', a.dataset.nav === pg ? 'page' : 'false'));
    const nv = $('.nav'), cur = $('.nav a[aria-current="page"]');
    if (nv && cur && nv.scrollWidth > nv.clientWidth) nv.scrollTo({left: cur.offsetLeft - (nv.clientWidth - cur.offsetWidth) / 2, behavior: 'smooth'});
    document.title = titles[pg];
    window.scrollTo(0, 0);
  };
  addEventListener('hashchange', go);
  go();
}

function setupTheme() {
  const b = $('#theme'); if (!b) return;
  b.addEventListener('click', () => {
    const r = document.documentElement;
    const dark = r.dataset.theme === 'dark' || (!r.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
    r.dataset.theme = dark ? 'light' : 'dark';
  });
}

/* Roadmap / Gantt.
   cfg: {start, end (exclusive), ticks:[{date,label,sub,major}], headLabel, rows, hatches, dateLabels, open:Set, detail(key)->html}
   row: {type:'group', label, count} | {type:'row', key, label, sub, start, end, kind, progress, cls, clickable, expandable, expanded} */
function roadmap(cfg) {
  const t0 = cfg.start.getTime(), span = cfg.end.getTime() - t0;
  const pct = d => (d.getTime() - t0) / span * 100;
  const ticks = cfg.ticks.map(t => `<i class="rm-tick" style="left:${pct(t.date).toFixed(3)}%"></i>`).join('');
  const hatch = (cfg.hatches || []).map(h => {
    const l = pct(h.start), w = pct(new Date(h.end.getTime() + DAY)) - l;
    return `<i class="rm-hatch" style="left:${l.toFixed(3)}%;width:${w.toFixed(3)}%"></i>`;
  }).join('');
  const inRange = TODAY >= cfg.start && TODAY < cfg.end;
  const today = inRange ? `<i class="rm-today" style="left:${pct(TODAY).toFixed(3)}%"></i>` : '';
  const labels = cfg.ticks.filter(t => t.label).map(t =>
    `<span class="rm-tl ${t.major ? 'major' : ''} ${t.q ? 'q' : ''}" style="left:${pct(t.date).toFixed(3)}%">${t.sub ? `<b>${esc(t.label)}</b>${esc(t.sub)}` : esc(t.label)}</span>`).join('');
  const head = `<div class="rm-row rm-head"><div class="rm-label">${esc(cfg.headLabel || '')}</div>
    <div class="rm-track">${ticks}${labels}${inRange ? `<span class="rm-now" style="left:${pct(TODAY).toFixed(3)}%">Today</span>` : ''}</div></div>`;

  const body = cfg.rows.map(r => {
    if (r.type === 'group') return `<div class="grp ${r.tone || ''}">${esc(r.label)}${r.count != null ? `<em>${r.count}</em>` : ''}</div>`;
    const l = pct(r.start), w = pct(new Date(r.end.getTime() + DAY)) - l;
    const prog = r.progress != null ? `<i class="bar-p" style="width:${(r.progress * 100).toFixed(1)}%"></i>` : '';
    let lab = '';
    if (cfg.dateLabels) {
      const txt = `${fmtS(r.start)} to ${fmtS(r.end)}`;
      lab = (100 - (l + w)) > 22
        ? `<span class="bar-t" style="left:calc(${(l + w).toFixed(2)}% + 8px)">${txt}</span>`
        : l > 22
          ? `<span class="bar-t" style="right:calc(${(100 - l).toFixed(2)}% + 8px)">${txt}</span>`
          : `<span class="bar-t in ${r.kind === 'epic' ? 'on-dark' : ''}" style="right:calc(${(100 - l - w).toFixed(2)}% + 10px)">${txt}</span>`;
    }
    const open = cfg.open && cfg.open.has(r.key);
    const click = r.clickable || r.expandable;
    const chev = (r.expandable || r.clickable) ? icon('chev', 'chev') : '';
    return `<div class="rm-item ${r.cls || ''} ${r.tone || ''}" data-key="${esc(r.key)}" data-open="${!!(open || r.expanded)}">
      <div class="rm-row ${click ? 'click' : ''}" ${click ? `role="button" tabindex="0" aria-expanded="${!!(open || r.expanded)}"` : ''}>
        <div class="rm-label">${chev}<div>${esc(r.label)}${r.sub ? `<small>${esc(r.sub)}</small>` : ''}</div></div>
        <div class="rm-track" title="${esc(r.label + ': ' + fmt(r.start) + ' to ' + fmt(r.end))}">${ticks}${hatch}${today}<div class="bar ${r.kind} ${r.tone || ''}" style="left:${l.toFixed(3)}%;width:${w.toFixed(3)}%">${prog}</div>${lab}</div>
      </div>
      ${open && cfg.detail ? `<div class="rm-detail">${cfg.detail(r.key)}</div>` : ''}
    </div>`;
  }).join('');
  return head + body;
}

/* Click and keyboard activation for rows that carry data-key. */
function bindRows(container, cb) {
  container.addEventListener('click', e => {
    const row = e.target.closest('.rm-row.click, .trow.x'); if (!row) return;
    const item = row.closest('[data-key]'); if (item) cb(item.dataset.key);
  });
  container.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const row = e.target.closest('.rm-row.click'); if (!row) return;
    e.preventDefault();
    const item = row.closest('[data-key]'); if (item) cb(item.dataset.key);
  });
}

function monthTicks(start, end) {
  const out = []; const d = new Date(start.getFullYear(), start.getMonth(), 1);
  while (d < end) {
    const first = out.length === 0 || d.getMonth() === 0;
    out.push({date: new Date(d), label: d.toLocaleDateString('en-GB', {month: 'short'}) + (first ? ' ' + d.getFullYear() : ''), major: first, q: d.getMonth() % 3 === 0});
    d.setMonth(d.getMonth() + 1);
  }
  return out;
}

function buildNav(items) {
  $('.nav').innerHTML = items.map(([id, label, ic]) => `<a href="#${id}" data-nav="${id}">${icon(ic)}${label}</a>`).join('');
}
const MARK = '<svg viewBox="0 0 34 34" aria-hidden="true"><rect width="34" height="34" rx="9" fill="#111F3A"/><circle cx="13" cy="17" r="6" fill="none" stroke="#A5FECA" stroke-width="2.4"/><circle cx="21" cy="17" r="6" fill="none" stroke="#A5FECA" stroke-width="2.4" opacity=".55"/></svg>';
function statCell(n, label, tone) { return `<div class="stat ${tone || ''}"><b>${esc(n)}</b><span>${esc(label)}</span></div>`; }

const LOGO = '';
