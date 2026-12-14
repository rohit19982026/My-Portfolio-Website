let D = null;                 // built in the browser by engine.js buildData_ from the generated sample workbook
let ROUTE = 'overview';       // current view (kept in the URL fragment)
let MANAGER_FILTER = [];
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ARTIFACT_DESCRIPTIONS = Object.freeze({
  "status": "Shows each in-flight customer project's status, stage, start date and status notes for delivery oversight. The dashboard shows Yellow/Red projects only.",
  "war": "Lists projects in At Risk stage, with their status, start date and status notes.",
  "raid": "Consolidates risks, assumptions, issues and dependencies for active billable customer projects, including owners and action plans.",
  "crossed_end": "Identifies eligible billable projects whose end date has arrived or passed and may need closure or an extension.",
  "overdue_start": "Flags eligible billable projects still in Planned stage when their scheduled start date has arrived or passed.",
  "open_rr": "Lists draft or held resource requests on in-flight projects, including the role, dates and held resource.",
  "asg_start": "Flags assignments starting before the project's start date for projects starting today or later.",
  "asg_end": "Flags assignments extending beyond an in-flight project's end date and shows the number of extra days.",
  "rate_card": "Checks T&M assignment bill rates against list rates and opportunity discounts, including change orders, and flags discrepancies for review.",
  "fb_bill_rate": "Flags fixed-bid assignments with nonzero bill rates, subject to the configured exceptions.",
  "billings": "Shows booked and billed amounts for in-flight customer projects to support financial tracking.",
  "missed_ms": "Highlights each eligible project's most overdue unbilled milestone that has not yet reached a billing event.",
  "po": "Checks purchase-order, billing-method and budget information for invoicing readiness on the applicable T&M project scope.",
  "eac": "Compares estimated time-and-materials project revenue, based on actual and planned hours, with booked value.",
  "fb_margin": "Compares sold, actual and planned costs and margins for eligible fixed-bid projects to highlight savings or potential losses.",
  "missed_tc": "Flags scheduled working days in the last completed week with no submitted or approved time, excluding time off and holidays.",
  "fb_timecard": "Flags fixed-bid timecards with nonzero billable amounts, including items already billed, subject to the configured exceptions.",
  "timecards": "Audits current-month timecard status, hours, rates, missing submissions and billing gaps for the applicable T&M project scope. The dashboard excludes Billing Gap checks."
});
const initials = n => String(n).replace(/^Other - /, '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const $ = id => document.getElementById(id);
const sevClass = p => p.flags === 0 ? 'ok' : (p.flags >= 4 ? 'crit' : 'warn');
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

(function initPrefs() {
  const t = store.get('elpm-theme'); if (t) document.documentElement.setAttribute('data-theme', t);
})();
function effectiveDark() { const t = document.documentElement.getAttribute('data-theme'); if (t) return t === 'dark'; try { return matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { return false; } }
function toggleTheme() { const n = effectiveDark() ? 'light' : 'dark'; document.documentElement.setAttribute('data-theme', n); store.set('elpm-theme', n); }
function setDensity(d, silent) { document.documentElement.setAttribute('data-density', d); document.querySelectorAll('.toggle-group [data-density]').forEach(b => b.classList.toggle('on', b.dataset.density === d)); if (!silent) store.set('elpm-density', d); }

/* ---------- Sidebar ---------- */
const REGIONS = ['US', 'India', 'Latam'];
function regionId(region) { return region.toLowerCase(); }
// Presentation-only ordering: preserve source order except the two requested US priorities.
function managersInRegion(region) {
  const managers = D.managers.filter(m => m.region === region);
  if (region !== 'US') return managers;
  const priority = ['avery collins', 'jordan reyes'];
  return managers.map((m, i) => ({m, i, rank: priority.indexOf(m.name.trim().toLowerCase())}))
    .sort((a, b) => (a.rank < 0 ? priority.length : a.rank) - (b.rank < 0 ? priority.length : b.rank) || a.i - b.i)
    .map(x => x.m);
}
// Explicitly control <details>: prevent the browser's default summary toggle from racing render().
function toggleAllRegions(event) {
  event.preventDefault();
  const detail = $('navAll'); if (!detail) return;
  detail.open = !detail.open;
  go('overview');
}
function toggleRegion(event, id) {
  event.preventDefault();
  const detail = document.querySelector(`.nav-region[data-region="${id}"]`);
  if (!detail) return;
  if (detail.open) { detail.open = false; return; }
  detail.open = true;
  go('region/' + id);
}
// Format the recorded build instant in this viewer's device/browser time zone.
function generatedLocal(meta) {
  const instant = meta && meta.generatedIso;
  const unambiguous = typeof instant === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(instant);
  const date = unambiguous ? new Date(instant) : null;
  if (!date || isNaN(date.getTime())) {
    return meta && meta.generated ? meta.generated + ' (time zone unavailable)' : 'Time unavailable';
  }
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const options = {day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit', hourCycle:'h23'};
    const local = new Intl.DateTimeFormat('en-GB', options).format(date);
    const shortZone = new Intl.DateTimeFormat('en-US', {timeZoneName:'short'}).formatToParts(date).find(p => p.type === 'timeZoneName');
    const label = shortZone && shortZone.value || zone || 'local time';
    return local + ' ' + label;
  } catch (e) {
    return date.toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
  }
}
// Both values represent recorded instants, not when the page was opened.
function refreshTimesHtml(meta) {
  const master = generatedLocal({generatedIso: meta && meta.masterModifiedIso});
  return `<div><strong>Last Refreshed Time</strong></div><div>Source data - ${esc(master)}</div><div>Dashboard - ${esc(generatedLocal(meta))}</div><div class="demo-pill-row"><span class="demo-pill" title="Every name, project and number here is randomly generated">Sample data · randomly generated</span></div>`;
}
function buildSidebar() {
  $('navTree').innerHTML = `<details class="nav-all" id="navAll"><summary class="nav-item" onclick="toggleAllRegions(event)">All Regions</summary>${REGIONS.map(region => {
    const managers = managersInRegion(region);
    return `<details class="nav-region" data-region="${regionId(region)}"><summary class="nav-item" onclick="toggleRegion(event, '${regionId(region)}')">${esc(region)} <span class="nav-badge">${managers.length}</span></summary>${managers.map(m => `<div class="nav-group" data-mgr="${m.id}">
      <a class="nav-item nav-mgr" data-view="mgr/${m.id}" onclick="toggleNavGroup('${m.id}')" title="Show / hide team members"><span class="avatar">${esc(initials(m.name))}</span><span class="lbl">${esc(m.name)}</span><span class="nav-badge">${m.pms.length}</span><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 6 15 12 9 18"/></svg></a>
      ${m.pms.map(id => { const p = D.pms[id]; const cl = sevClass(p); return `<a class="nav-item nav-pm" data-view="pm/${id}" data-name="${esc(p.name.toLowerCase())}" onclick="go('pm/${id}')"><span class="dot" style="background:var(--${cl === 'ok' ? 'success' : cl === 'crit' ? 'danger' : 'warning'})"></span><span class="lbl">${esc(p.name)}</span><span class="nav-badge ${cl}">${p.flags || '✓'}</span></a>`; }).join('')}</div>`).join('')}</details>`;
  }).join('')}</details>`;
  $('sideFoot').innerHTML = refreshTimesHtml(D.meta);
  $('personalFoot').innerHTML = refreshTimesHtml(D.meta);
}

/* Expand one manager's team in the sidebar (collapsing others) and open the manager view; click again to collapse. */
function openNavGroup(mid) { document.querySelectorAll('.nav-group').forEach(g => g.classList.toggle('open', g.dataset.mgr === mid)); }
function toggleNavGroup(mid) {
  const g = document.querySelector(`.nav-group[data-mgr="${mid}"]`);
  const onMgr = decodeURIComponent(ROUTE) === 'mgr/' + mid;
  if (g && g.classList.contains('open') && onMgr) { g.classList.remove('open'); return; }
  openNavGroup(mid); go('mgr/' + mid);
}

/* ---------- Shared renderers ---------- */
function sevPillCls(v) { v = String(v || '').toLowerCase(); return v === 'critical' || v === 'fix required' ? 'pill-red' : v === 'warning' ? 'pill-yellow' : v === 'ok' || v === 'all good' ? 'pill-green' : v === 'info' || v === 'review' ? 'pill-blue' : 'pill-grey'; }
function cellHtml(c, colName) {
  const k = c.k, t = esc(c.t);
  if (k === 'status') { const v = c.t.toLowerCase(); const cls = v === 'red' ? 'pill-red' : (v === 'yellow' || v === 'amber') ? 'pill-yellow' : v === 'green' ? 'pill-green' : 'pill-grey'; return `<td><span class="pill ${cls}">${t}</span></td>`; }
  if (k === 'sev') { const v = c.t.toLowerCase(); const cls = sevPillCls(v); return `<td><span class="pill ${cls}">${t}</span></td>`; }
  if (k === 'link') return /^https?:\/\//i.test(c.t) ? `<td class="lnk"><a href="#" onclick="return false">Open</a></td>` : `<td></td>`;
  if (k === 'bridge') { const tc = tierCls(c.t); return `<td><span class="pill ${tc === 'crit' ? 'pill-red' : tc === 'warn' ? 'pill-yellow' : tc === 'good' ? 'pill-green' : 'pill-grey'}">${t}</span></td>`; }
  if (k === 'stage') { const cls = c.t.toLowerCase() === 'at risk' ? 'pill-red' : c.t.toLowerCase() === 'on hold' ? 'pill-yellow' : 'pill-grey'; return `<td><span class="pill ${cls}">${t}</span></td>`; }
  if (k === 'money' || k === 'num' || k === 'pct') return `<td class="num${c.neg ? ' neg' : ''}">${t}</td>`;
  if (k === 'date') return `<td class="date">${t}</td>`;
  if (k === 'notes') return `<td class="notes">${t}</td>`;
  if (/^project name$/i.test(colName)) return `<td class="pname">${t}</td>`;
  return `<td>${t}</td>`;
}
/* FB Margin "Margin Bridge" value -> tier class (crit / warn / good / other). */
function tierCls(v) { v = String(v || '').trim().toLowerCase(); return v.startsWith('critical') ? 'crit' : v.includes('cost reduction') ? 'warn' : v.includes('saving') ? 'good' : 'other'; }
/* Flag labels for artifacts with crit/warn counts (default Critical / Warning). */
const FLAG_LBL = { raid: ['High severity', 'other open'], fb_margin: ['Critical', 'Cost reduction'], fb_bill_rate: ['to fix', ''], fb_timecard: ['to fix', ''] };
const ONE_FLAG = ['fb_bill_rate', 'fb_timecard'];
const flagLbl = k => FLAG_LBL[k] || ['Critical', 'Warning'];
const moneyOf = t => { const n = parseFloat(String(t || '').replace(/[$,\s]/g, '')); return isNaN(n) ? 0 : n; };
const moneyTxt = n => (n < 0 ? '-$' : '$') + Math.round(Math.abs(n)).toLocaleString('en-US');
/* Tiered table (sections with `tierCol`, e.g. FB Margin): ONE table, rows banded by tier. */
function tierBodyHtml(a) {
  const secs = a.sections, cols = secs[0].columns || [];
  const all = [].concat(...secs.map(s => (s.rows || []).map(r => ({ r, s }))));
  if (!all.length) return noteHtml(secs[0].empty, true);
  const tj = cols.findIndex(c => c.toLowerCase() === String(secs[0].tierCol).toLowerCase());
  const sj = cols.findIndex(c => /savings/i.test(c));
  const bands = [];
  all.forEach(o => { const k = tj >= 0 ? o.r[tj].t : o.s.title; let b = bands[bands.length - 1];
    if (!b || b.k !== k) bands.push(b = { k, sec: o.s, rows: [] }); b.rows.push(o.r); });
  const pillCls = tc => tc === 'crit' ? 'pill-red' : tc === 'warn' ? 'pill-yellow' : tc === 'good' ? 'pill-green' : 'pill-grey';
  const strip = `<div class="tier-strip">${bands.map(b => `<span class="pill ${pillCls(tierCls(b.k))}">${esc(b.k || 'Blank')} · ${b.rows.length}</span>`).join('')}</div>`;
  const flagged = (secs[0].rows || []).length;
  const numCols = cols.map((_, j) => all.every(o => ['money', 'num', 'pct'].includes(o.r[j].k) || o.r[j].t === ''));
  const body = bands.map(b => { const tc = tierCls(b.k), net = sj >= 0 ? b.rows.reduce((t, r) => t + moneyOf(r[sj].t), 0) : null;
    return `<tr class="tier-row tier-${tc}"><td colspan="${cols.length}"><span class="tier-lbl">${b.sec.check ? 'Needs action' : 'Good'}</span><span class="pill ${pillCls(tc)}">${esc(b.k || 'Blank')}</span><span class="tier-meta">${plural(b.rows.length, 'project')}${net !== null ? ' · ' + (net < 0 ? 'loss ' : 'savings ') + moneyTxt(Math.abs(net)) : ''}</span></td></tr>` +
      b.rows.map(r => `<tr class="t-row tier-${tc}">${r.map((c, j) => cellHtml(c, cols[j])).join('')}</tr>`).join(''); }).join('');
  return (flagged ? '' : noteHtml(secs[0].empty, false)) + strip +
    `<div class="tablewrap inner-table${all.length > 12 ? ' scroll' : ''}"><table class="ttable${secs[0].compact ? ' ctable' : ''}"><thead><tr>${cols.map((c, j) => `<th class="${numCols[j] ? 'num' : ''}">${thLbl(c, secs[0].compact)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`;
}
function tableHtml(sec) {
  const numCols = sec.columns.map((_, j) => sec.rows.length && sec.rows.every(r => ['money', 'num', 'pct'].includes(r[j].k) || r[j].t === ''));
  return `<div class="tablewrap inner-table${sec.rows.length > 12 ? ' scroll' : ''}"><table${sec.compact ? ' class="ctable"' : ''}><thead><tr>${sec.columns.map((c, j) => `<th class="${numCols[j] ? 'num' : ''}">${thLbl(c, sec.compact)}</th>`).join('')}</tr></thead>
    <tbody>${sec.rows.map(r => `<tr>${r.map((c, j) => cellHtml(c, sec.columns[j])).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function noteHtml(msg, na) { return `<div class="good-note${na ? ' na' : ''}"><span class="gi">${na ? '!' : '✓'}</span><span>${esc(msg)}</span></div>`; }
/* Category helpers: D.categories = [{key, title, artifacts:[keys]}]; D.artifacts follow the same order. */
const catStart = i => i > 0 && D.artifacts[i].cat !== D.artifacts[i - 1].cat;
function hmHeadRows(first, last) {
  return `<tr class="cat-row"><th rowspan="2">${first}</th>${D.categories.map((c, j) => `<th class="cat-th" colspan="${c.artifacts.length}">${esc(c.title)}</th>`).join('')}<th class="c" rowspan="2">${last}</th></tr>
    <tr>${D.artifacts.map((a, i) => `<th class="c${catStart(i) ? ' cg' : ''}" title="${esc(a.title)}">${i + 1}. ${esc(a.short)}</th>`).join('')}</tr>`;
}
function heatCell(a, pid, i) {
  const cg = catStart(i) ? ' cg' : '';
  if (a.state === 'missing') return `<td class="c${cg}"><span class="h-na">N/A</span></td>`;
  if (a.state === 'ok') return `<td class="c${cg}"><span class="h-ok"${a.review ? ` title="${a.review} review"` : ''}>✓</span></td>`;
  const cls = a.crit != null ? (a.crit ? 'h-crit' : 'h-warn') : a.count >= 3 ? 'h-crit' : 'h-warn';
  const tip = a.crit != null ? ` title="${a.crit} ${flagLbl(a.key)[0]}${ONE_FLAG.includes(a.key) ? '' : ' · ' + a.warn + ' ' + flagLbl(a.key)[1]}${a.review ? ' · ' + a.review + ' review' : ''}"` : '';
  return `<td class="c${cg}"><span${tip} class="${cls} click" onclick="event.stopPropagation();go('pm/${pid}/${a.key}')">${a.count}</span></td>`;
}
function heatmapHtml(mgrs) {
  return `<div class="card"><div class="card-head"><div><div class="card-title">Artifact heatmap</div><div class="card-sub">Count of projects needing action per artifact · click a number to jump to it</div></div></div>
  <div class="tablewrap"><table class="hm"><thead>${hmHeadRows('Team Member', 'Flags')}</thead><tbody>
  ${mgrs.map(m => `<tr class="mgr-row"><td colspan="${D.artifacts.length + 2}">${esc(m.name)}</td></tr>` + m.pms.map(id => { const p = D.pms[id];
    return `<tr class="pm-row" onclick="go('pm/${id}')"><td class="pname">${esc(p.name)}</td>${p.artifacts.map((a, i) => heatCell(a, id, i)).join('')}<td class="c"><span class="${p.flags ? 'h-crit' : 'h-ok'}">${p.flags}/${D.artifacts.length}</span></td></tr>`; }).join('')).join('')}
  </tbody></table></div></div>`;
}
function mgrHeatmapHtml(mgrs = D.managers) {
  const head = hmHeadRows('EL Manager', 'Members flagged');
  const rows = mgrs.map(m => {
    const ps = m.pms.map(id => D.pms[id]);
    const cells = D.artifacts.map((a, i) => {
      const arts = ps.map(p => p.artifacts[i]);
      const cg = catStart(i) ? ' cg' : '';
      if (arts.length && arts.every(x => x.state === 'missing')) return `<td class="c${cg}"><span class="h-na">N/A</span></td>`;
      const n = arts.filter(x => x.state === 'flag').length, items = arts.reduce((s, x) => s + (x.state === 'flag' ? x.count : 0), 0);
      const sevArt = arts.some(x => x.crit != null), crit = arts.reduce((s, x) => s + (x.crit || 0), 0);
      const hc = sevArt ? (crit ? 'h-crit' : 'h-warn') : items >= 3 ? 'h-crit' : 'h-warn';
      return n ? `<td class="c${cg}" title="${n} of ${ps.length} team members · ${items} items${sevArt ? ' · ' + crit + ' ' + flagLbl(a.key)[0] : ''}"><span class="${hc}">${items}</span></td>` : `<td class="c${cg}"><span class="h-ok">✓</span></td>`;
    }).join('');
    const f = ps.filter(p => p.flags > 0).length;
    return `<tr class="mgr-sum" onclick="go('overview/${m.id}')"><td class="pname">${esc(m.name)} <span style="color:var(--text-3);font-weight:500">(${ps.length})</span></td>${cells}<td class="c"><span class="${f ? 'h-crit' : 'h-ok'}">${f}/${ps.length}</span></td></tr>`;
  }).join('');
  return `<div class="card"><div class="card-head"><div><div class="card-title">Artifact heatmap · by EL Manager</div><div class="card-sub">Items needing action across each manager's team · click a manager to open their team</div></div></div>
  <div class="tablewrap"><table class="hm"><thead>${head}</thead><tbody>${rows}</tbody></table></div></div>`;
}
function mgrButton(m, sel) {
  const f = m.pms.filter(id => D.pms[id].flags > 0).length;
  return `<button class="mgr-btn${sel ? ' on' : ''}" onclick="go('${sel ? 'overview' : 'overview/' + m.id}')" aria-expanded="${sel}">
    <span class="avatar">${esc(initials(m.name))}</span>
    <span class="mb-text"><div class="mb-name">${esc(m.name)}</div><div class="mb-sub">${plural(m.pms.length, 'team member')} · ${f ? f + ' need attention' : 'all clear'}</div></span>
    <span class="nav-badge ${f ? 'crit' : 'ok'}">${f || '✓'}</span>
    <svg class="mb-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
  </button>`;
}
function pmTile(id) {
  const p = D.pms[id]; const s = sevClass(p);
  return `<div class="pm-tile ${s}" onclick="go('pm/${id}')">
    <div class="pm-tile-head"><span class="avatar">${esc(initials(p.name))}</span><div><div class="pm-name">${esc(p.name)}</div>
    <div class="pm-sub">${p.flags ? `${p.flags} of ${D.artifacts.length} artifacts need action` : `All ${D.artifacts.length} artifacts clear`} · ${plural(p.portfolio, 'project')}</div></div></div>
    <div class="pm-dots" style="--dots:${Math.ceil(D.artifacts.length / 2)}">${p.artifacts.map((a, i) => `<span class="adot ${a.state}" title="${esc(a.title)}: ${a.state === 'flag' ? a.count + ' to review' : a.state === 'ok' ? 'clear' : 'data missing'}">${a.state === 'flag' ? a.count : i + 1}</span>`).join('')}</div>
  </div>`;
}
function mgrCard(m) {
  const flagged = m.pms.filter(id => D.pms[id].flags > 0).length;
  return `<div class="card mgr-card"><div class="card-head mgr-head" onclick="go('mgr/${m.id}')"><div class="mgr-left"><span class="avatar">${esc(initials(m.name))}</span>
    <div><div class="card-title">${esc(m.name)}</div><div class="card-sub">EL Manager · ${plural(m.pms.length, 'team member')} · ${flagged} with open items</div></div></div>
    <span class="acc-status ${flagged ? 'flag' : 'ok'}">${flagged ? flagged + ' need attention' : 'All clear'}</span></div>
    <div class="card-body">${m.pms.length ? `<div class="pm-grid">${m.pms.map(pmTile).join('')}</div>` : noteHtml('No team members mapped to this manager.', true)}</div></div>`;
}
function kpis(mgrs) {
  const ids = [...new Set(mgrs.flatMap(m => m.pms))]; const ps = ids.map(i => D.pms[i]);
  const cells = ps.length * D.artifacts.length, flags = ps.reduce((s, p) => s + p.flags, 0);
  const clear = ps.filter(p => p.flags === 0).length, items = ps.reduce((s, p) => s + p.items, 0);
  return `<div class="kpi-grid">
    <div class="kpi-card"><div class="kpi-label">Team Members</div><div class="kpi-value">${ps.length}</div><div class="kpi-desc">Across ${plural(mgrs.length, 'EL Manager')}</div></div>
    <div class="kpi-card ${flags ? 'k-crit' : 'k-ok'}"><div class="kpi-label">Artifacts needing action</div><div class="kpi-value">${flags}<small> / ${cells}</small></div><div class="kpi-desc">Team member × artifact checks with at least one project flagged</div></div>
    <div class="kpi-card ${items ? 'k-warn' : 'k-ok'}"><div class="kpi-label">Line items to review</div><div class="kpi-value">${items}</div><div class="kpi-desc">Total flagged rows across all ${D.artifacts.length} artifacts</div></div>
    <div class="kpi-card k-ok"><div class="kpi-label">Team members fully clear</div><div class="kpi-value">${clear}<small> / ${ps.length}</small></div><div class="kpi-desc">No action needed on any artifact</div></div>
  </div>`;
}

/* ---------- Views ---------- */
function regionButtons() {
  return `<div class="mgr-btns">${REGIONS.map(r => `<button class="mgr-btn" onclick="go('region/${regionId(r)}')"><span class="mb-text"><span class="mb-name">${esc(r)}</span><span class="mb-sub"> · ${plural(D.managers.filter(m => m.region === r).length, 'manager')}</span></span></button>`).join('')}</div>`;
}
const EXEC_RED_COLS = ['Project Name', 'Project Manager', 'Project Stage', 'Start Date', 'End Date', 'Billing Type', 'Project Notes'];
const EXEC_EAC_COLS = ['Project Name', 'Project Manager', 'Project Start Date', 'Project End Date', 'Booking Value', 'EAC', 'EAC Variance', 'EAC Variance %'];
function execTop(rows, under) {
  const top = under ? rows.slice(-2) : rows.slice(0, 2);
  return top.length ? top.map(x => `<div class="exec-top-row"><span>${esc(x.cells[0].t)}</span><strong>${moneyTxt(x.value)}</strong></div>`).join('') : '<div class="exec-muted">No projects in this category</div>';
}
function syncExecutiveDetailOffset() {
  const el = $('executiveDetail');
  if (!el) return 0;
  const bar = document.querySelector('.topbar');
  const offset = Math.ceil(bar ? bar.getBoundingClientRect().height : 0) + 12;
  el.style.setProperty('--exec-detail-offset', offset + 'px');
  return offset;
}
window.addEventListener('resize', syncExecutiveDetailOffset);
function execDetail(key) {
  const e = D.executive, el = $('executiveDetail');
  if (!el || !['red', 'over', 'under'].includes(key)) return;
  const isRed = key === 'red', list = e[key], cols = isRed ? EXEC_RED_COLS : EXEC_EAC_COLS;
  const rows = isRed ? list : (key === 'under' ? list.slice().reverse() : list).map(x => x.cells);
  const title = isRed ? 'Projects in red status' : key === 'over' ? 'Over allocated · EAC variance' : 'Under allocated · EAC variance';
  el.innerHTML = `<div class="exec-detail-head"><div><div class="section-title">${title}</div><div class="exec-muted">${plural(rows.length, 'project')}${isRed ? '' : key === 'under' ? ' · sorted by variance, lowest to highest' : ' · sorted by variance, highest to lowest'}</div></div><button class="exec-close" onclick="$('executiveDetail').innerHTML=''" aria-label="Close details">Close ✕</button></div><div class="card exec-table ${isRed ? 'exec-red-table' : 'exec-eac-table'}">${rows.length ? tableHtml({columns:cols, rows:rows.map(r => r.map(c => c.t === '' ? {t:'—',k:'text'} : c)), compact:true}) : noteHtml('No projects in this category.', true)}</div>`;
  const offset = syncExecutiveDetailOffset();
  window.scrollTo({top:Math.max(0, el.getBoundingClientRect().top + window.scrollY - offset), behavior:'smooth'});
}
function viewOverview(selId) {
  const sel = D.managers.find(x => x.id === selId);
  if (sel) return viewManager(sel.id);
  const e = D.executive, sum = rows => rows.reduce((s,x) => s+x.value,0);
  return `<div class="executive"><div class="page-head"><div><h1 class="page-title">${esc(D.meta.title)}</h1></div></div>
    <div class="exec-label">Portfolio overview</div><div class="exec-metrics">
      <a class="exec-card exec-action" data-id="time-and-materials-projects" href="#" onclick="return false" aria-label="Time &amp; Materials Projects"><span class="exec-card-label">Time &amp; Materials Projects</span><strong class="exec-value">${e.tm}</strong></a>
      <a class="exec-card exec-action" data-id="fixed-type-projects" href="#" onclick="return false" aria-label="Fixed - Type of Projects"><span class="exec-card-label">Fixed - Type of Projects</span><strong class="exec-value">${e.fixed}</strong><span class="exec-muted">Capacity · Term · Deliverables</span></a>
      <button class="exec-card exec-action" onclick="execDetail('red')"><span class="exec-card-label">Projects in Red</span><strong class="exec-value exec-red">${e.red.length}</strong><span class="exec-muted">View Details</span></button>
    </div>${e.otherBilling ? `<div class="exec-muted">${e.otherBilling} project(s) have another or missing billing type and are excluded from billing-type totals.</div>` : ''}
    <div class="exec-label exec-eac-title">EAC variance</div>
    <div class="exec-eac-grid"><button class="exec-card exec-action" onclick="execDetail('over')"><span class="exec-card-label">Over allocated <span>↗</span></span><strong class="exec-value">${moneyTxt(sum(e.over))}</strong><span class="exec-muted">${plural(e.over.length, 'project')} · View details →</span><div class="exec-top"><div class="exec-top-label">Largest positive variances</div>${execTop(e.over, false)}</div></button>
      <button class="exec-card exec-action" onclick="execDetail('under')"><span class="exec-card-label">Under allocated <span>↘</span></span><strong class="exec-value">${moneyTxt(sum(e.under))}</strong><span class="exec-muted">${plural(e.under.length, 'project')} · View details →</span><div class="exec-top"><div class="exec-top-label">Largest negative variances</div>${execTop(e.under, true)}</div></button></div>
    ${e.invalid ? `<div class="exec-muted">${e.invalid} EAC row(s) with missing or invalid variance are excluded.</div>` : ''}<div id="executiveDetail" aria-live="polite"></div>
    <div class="section-title">All Regions <small>Select a region to view its managers</small></div>${regionButtons()}</div>`;
}
function viewRegion(id) {
  const region = REGIONS.find(r => regionId(r) === id);
  if (!region) return viewOverview();
  const managers = managersInRegion(region);
  return `<div class="page-head"><div><h1 class="page-title">${esc(region)}</h1><div class="page-sub">Managers grouped by their own region; direct reportees may be in any region.</div></div></div>
    ${kpis(managers)}<div class="section-title">${esc(region)} Managers <small>Click a manager to view direct reportees</small></div>
    <div class="mgr-btns">${managers.map(m => `<button class="mgr-btn" onclick="go('mgr/${m.id}')"><span class="avatar">${esc(initials(m.name))}</span><span class="mb-text"><span class="mb-name">${esc(m.name)}</span><span class="mb-sub"> · ${plural(m.pms.length, 'team member')}</span></span></button>`).join('')}</div>
    <div class="section-title">Portfolio heatmap</div>${mgrHeatmapHtml(managers)}`;
}

function viewManager(id) {
  const m = D.managers.find(x => x.id === id); if (!m) return viewOverview();
  return `<div class="page-head"><div style="display:flex;gap:14px;align-items:center"><span class="avatar lg">${esc(initials(m.name))}</span><div><h1 class="page-title">${esc(m.name)}</h1><div class="page-sub">EL Manager · ${plural(m.pms.length, 'team member')}</div></div></div></div>
    ${kpis([m])}
    <div class="section-title">Team Members</div>
    ${m.pms.length ? `<div class="pm-grid">${m.pms.map(pmTile).join('')}</div>` : noteHtml('No team members mapped to this manager.', true)}
    <div class="section-title">Team heatmap</div>${heatmapHtml([m])}`;
}
