/* Page glue: builds the sample workbook, runs the dashboard engine and wires Refresh / Data status / Export.
   The original page pulled live data from a connector; here Refresh regenerates sample data with a new seed. */
const RT = { tabs: null, meta: null, source: 'sample', running: false, progress: null, seed: null, ready: true, canSave: false, mcp: null, db: null, downloads: null, me: null, name: '', email: '' };
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---- the tabs as a spreadsheet would hold them (USER_ENTERED) for the engine ---- */
const NUM_LIKE = /^-?\$?[\d,]+(\.\d+)?%?$/;
function sheetCell(v) {
  if (typeof v === 'number') return [v, ''];
  if (v === null || v === undefined || v === '') return ['', ''];
  if (typeof v === 'boolean') return [v ? 'Yes' : 'No', ''];
  const s = String(v);
  if ('=+-@'.includes(s[0]) && !NUM_LIKE.test(s)) return [s, ''];
  if (NUM_LIKE.test(s) && /\d/.test(s)) {
    const n = Number(s.replace(/[$,%]/g, ''));
    if (!isNaN(n)) return s.endsWith('%') ? [Number(String(n) + 'e-2'), '0.00%'] : [n, s.includes('$') ? '$#,##0' : ''];
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) { const d = new Date(s + 'T00:00:00Z'); if (!isNaN(d)) return [d, 'yyyy-mm-dd']; }
  return [s, ''];
}
function makeBook(tabs) {
  const sheets = Object.keys(tabs).map(name => {
    const t = tabs[name];
    let values, formats;
    if (!t.rows.length && t.blankWhenEmpty) { values = [['']]; formats = [['']]; }
    else {
      const cells = t.rows.map(r => r.map(sheetCell));
      values = [t.columns.slice()].concat(cells.map(r => r.map(c => c[0])));
      formats = [t.columns.map(() => '')].concat(cells.map(r => r.map(c => c[1])));
    }
    return { getName: () => name, getDataRange: () => ({ getValues: () => values, getNumberFormats: () => formats }) };
  });
  return { getName: () => 'Sample workbook', getSpreadsheetTimeZone: () => (Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'), getSheets: () => sheets };
}
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const GS_UTIL = { formatDate(d, tz, f) {
  if (f.indexOf('HH') >= 0) {
    try { const p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: tz, day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).forEach(x => { p[x.type] = x.value; });
      return `${p.day} ${p.month} ${p.year}, ${p.hour}:${p.minute}`; } catch (e) { return d.toISOString(); }
  }
  return String(d.getUTCDate()).padStart(2, '0') + ' ' + MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear();
} };

/* Name lookups used by the "My Team / My Projects" shortcuts when no viewer is identified. */
const nameKey = s => String(s == null ? '' : s).normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
function mappingPeople(tabs) {
  const t = tabs && tabs['EL Team Mapping'], managers = new Set(), people = new Map();
  if (t) t.rows.forEach(r => { const m = String(r[0] || '').trim(), n = String(r[1] || '').trim();
    if (m && (r[2] || r[3])) { managers.add(nameKey(m)); people.set(nameKey(m), m); }
    if (n && (r[2] || r[3])) people.set(nameKey(n), n); });
  return { managers, people };
}
function viewerFromName(d, tabs, rawName) {
  const { managers, people } = mappingPeople(tabs);
  const key = people.has(nameKey(rawName)) ? nameKey(rawName) : null;
  if (!key) return null;
  const ids = Object.keys(d.pms).filter(id => nameKey(d.pms[id].name) === key);
  if (managers.has(key)) return { role: 'manager', name: people.get(key), homeId: ids.length === 1 ? ids[0] : null, via: 'name' };
  if (ids.length === 1) return { role: 'reportee', name: people.get(key), homeId: ids[0], via: 'name' };
  return null;
}
function identityPrompt() {
  const { people } = mappingPeople(RT.tabs);
  const names = [...people.values()].filter(n => viewerFromName(D, RT.tabs, n)).sort((a, b) => a.localeCompare(b));
  return `<div class="identity-prompt"><h2>Who are you?</h2><p>This sample has no signed-in user. Choose a name once to use this shortcut.</p>
    <div class="identity-actions"><label for="manualPm">Name</label><select id="manualPm"><option value="">Choose a name</option>${names.map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join('')}</select>
    <button class="btn btn-primary" onclick="useManualPm()">Open dashboard</button>
    <button class="btn" onclick="useManualOverview()">Open All Regions</button></div>
    <p>Choosing a name only changes which page opens.</p></div>`;
}
function useManualPm() {
  const n = $('manualPm').value; if (!n) return;
  const v = viewerFromName(D, RT.tabs, n); if (!v) return;
  D.viewer = v; ROUTE = chooseInitialRoute(); setupPersonalControls(); render();
  const want = RT.pendingNav; RT.pendingNav = null;
  if (want === 'team') openMyTeam(); else if (want === 'projects') openMyProject();
}
/* My Team / My Projects stay usable when the viewer is not identified yet: they ask for the name once, then go. */
const updateManagerNavBase = updateManagerNav;
updateManagerNav = function () {
  updateManagerNavBase();
  if (!D || $('managerNav').hidden) return;
  const c = navigationContext();
  if (!c.manager && !c.identified) {
    ['myTeamBtn', 'myProjectBtn'].forEach(id => { const b = $(id); b.disabled = false; b.title = 'Choose your name once to use this shortcut'; });
  }
};
const openMyTeamBase = openMyTeam, openMyProjectBase = openMyProject;
openMyTeam = function () { const c = navigationContext(); if (c.manager) return openMyTeamBase(); RT.pendingNav = 'team'; $('content').innerHTML = identityPrompt(); window.scrollTo({ top: 0 }); };
openMyProject = function () { const c = navigationContext(); if (c.manager) return openMyProjectBase(); RT.pendingNav = 'projects'; $('content').innerHTML = identityPrompt(); window.scrollTo({ top: 0 }); };

function buildDashboard(tabs, meta) {
  const book = makeBook(tabs);
  const gs = makeGsEngine(
    { openById: () => book },
    { getFileById: () => ({ getLastUpdated: () => new Date(meta.takenAt || NaN) }) },
    GS_UTIL,
    { getScriptTimeZone: () => (Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC') });
  const d = gs.buildData_([]);
  d.viewer = { role: 'manual-full' };       // the sample opens on the All Regions view
  d.meta.generatedIso = meta.savedAt || d.meta.generatedIso;
  d.meta.checklist = null; d.meta.mapping = null;
  return d;
}
function showDashboard(tabs, meta, source) {
  let data;
  try { data = buildDashboard(tabs, meta); }
  catch (e) { console.error(e); if (!D) showError(String(e && e.message || e)); else toast('The new data could not be shown: ' + (e.message || e), 'bad'); return false; }
  const first = !D, priorRoute = ROUTE;
  D = data; RT.tabs = tabs; RT.meta = meta; RT.source = source;
  buildSidebar();
  if (first) {
    const fromHash = hashToRoute(location.hash);
    ROUTE = fromHash || chooseInitialRoute();
  } else {
    // keep the current page if it still exists after regenerating
    const r = String(priorRoute || '').split('/');
    const ok = r[0] === 'overview' || r[0] === 'search' || (r[0] === 'region') || (r[0] === 'mgr' && D.managers.some(m => m.id === r[1])) || (r[0] === 'pm' && D.pms[r[1]]);
    if (!ok) ROUTE = 'overview';
  }
  document.body.classList.toggle('personal-mode', D.viewer.role !== 'manager' && D.viewer.role !== 'manual-full');
  setupPersonalControls(); render(); paintProgress();
  return true;
}

/* ---- progress bar while a refresh runs ---- */
function paintProgress() {
  const bar = $('liveBar'); if (!bar) return;
  const p = RT.progress;
  if (!p) { bar.hidden = true; return; }
  bar.hidden = false;
  bar.innerHTML = `<span class="spinner sm" aria-hidden="true"></span><span class="lb-msg"><strong>Refreshing sample data</strong> · ${p.done} of ${p.total} artifacts</span><span class="lb-track"><span style="width:${Math.round(p.done * 100 / p.total)}%"></span></span>`;
}
function fmtWhen(iso) { return iso ? generatedLocal({ generatedIso: iso }) : 'Time unavailable'; }
function openStatus() {
  const m = RT.meta || {}, st = m.artifacts || [];
  const notes = D ? D.notes.map(n => `<li>${esc(n)}</li>`).join('') : '';
  $('statusBody').innerHTML = `<p class="st-src">Sample data: every name, project and number is randomly generated in your browser. Refresh builds a new random set.</p>
    <div class="st-times"><div><span>Data generated</span><b>${esc(fmtWhen(m.takenAt))}</b></div><div><span>Dashboard built</span><b>${esc(fmtWhen(m.savedAt))}</b></div><div><span>Random seed</span><b>${RT.seed}</b></div></div>
    <div class="tablewrap inner-table"><table class="ctable"><thead><tr><th>#</th><th>Checklist tab</th><th>Result</th><th class="num">Rows</th><th>Detail</th></tr></thead><tbody>
    ${st.map((a, i) => `<tr><td>${i + 1}</td><td>${esc(a.sheet)}</td><td><span class="pill pill-green">Updated</span></td><td class="num">${a.rows}</td><td class="notes">Generated sample rows</td></tr>`).join('') || '<tr><td colspan="5">No refresh recorded yet.</td></tr>'}
    </tbody></table></div>
    ${notes ? `<div class="sub-head">Data notes</div><ul class="notes-list">${notes}</ul>` : ''}
    <p class="st-who">Sample data only. No connected sources are used on this page.</p>`;
  $('statusModal').hidden = false;
}
function closeStatus() { $('statusModal').hidden = true; }

function newPull(seed) {
  RT.seed = seed;
  const g = SampleData.generate(seed);
  const meta = { takenAt: g.takenAt, savedAt: new Date().toISOString(),
    artifacts: Object.keys(g.tabs).map(k => ({ sheet: k, rows: g.tabs[k].rows.length })) };
  return { tabs: g.tabs, meta };
}

/* ---- Refresh: simulate a pull from connected sources, then re-render with a new random seed ---- */
async function refreshLive() {
  if (RT.running) { toast('A refresh is already running.'); return; }
  RT.running = true;
  const btn = $('refreshBtn'); btn.classList.add('spin'); btn.disabled = true;
  try {
    const total = 18;
    RT.progress = { done: 0, total };
    paintProgress();
    for (let i = 1; i <= total; i++) { await sleep(70); RT.progress.done = i; paintProgress(); }
    const seed = (Math.random() * 4294967296) >>> 0;
    const { tabs, meta } = newPull(seed);
    RT.progress = null;
    if (showDashboard(tabs, meta, 'sample')) toast('Sample data refreshed with a new random set.');
  } catch (e) {
    console.error(e); RT.progress = null; toast('Refresh failed: ' + (e && e.message || e), 'bad');
  } finally {
    RT.running = false; RT.progress = null; btn.classList.remove('spin'); btn.disabled = false; paintProgress();
  }
}
/* Per-artifact refresh is not offered in the sample. */
function artRefreshBtn() { return ''; }
function refreshArtifact() { refreshLive(); }

/* "Choose EL team member" shows whose page is open (blank on the viewer's own page). */
function syncSwitchPm() {
  const sel = $('switchPm'); if (!sel || !D) return;
  const r = String(ROUTE || '').split('/'), id = r[0] === 'pm' ? r[1] : '';
  sel.value = id && id !== (D.viewer || {}).homeId && D.pms[id] ? id : '';
}
const renderBase = render;
render = function () { renderBase.apply(this, arguments); syncSwitchPm(); };

/* ---- Export PDF: opens the browser print dialog for the current view (choose Save as PDF) ---- */
function exportPdf() {
  if (!D) return;
  toast('Choose Save as PDF in the print dialog.');
  setTimeout(() => window.print(), 150);
}

function showError(msg) {
  $('content').innerHTML = `<div class="load-err"><strong>Could not load the dashboard.</strong><br>${esc(msg)}<br><br><button class="btn btn-primary" onclick="refreshLive()">Try again</button></div>`;
}

/* ---- boot ---- */
function boot() {
  const dens = store.get('elpm-density'); if (dens) setDensity(dens, true);
  const { tabs, meta } = newPull(SampleData.INITIAL_SEED);
  showDashboard(tabs, meta, 'sample');
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('statusModal').hidden) closeStatus(); });
boot();

/* Presentation only: colours the EAC variance columns red (over) or green (under) from the sign shown. */
(function () {
  function tag() {
    document.querySelectorAll('.exec-eac-table tbody tr').forEach(function (tr) {
      var c = tr.children; if (c.length < 8) return;
      [6, 7].forEach(function (i) {
        var td = c[i]; if (!td || td.getAttribute('data-pol')) return;
        var t = (td.textContent || '').trim(); td.setAttribute('data-pol', '1');
        if (/^[-−(]/.test(t)) td.classList.add('v-under');
        else if (/[1-9]/.test(t)) td.classList.add('v-over');
      });
    });
  }
  if (!window.MutationObserver) return;
  new MutationObserver(tag).observe(document.body, { childList: true, subtree: true });
  tag();
})();

/* Navigation helpers only: back-to-top button and keyboard focus target for the skip link. */
(function () {
  try {
    var c = document.getElementById('content'); if (c && !c.hasAttribute('tabindex')) c.setAttribute('tabindex', '-1');
    var b = document.createElement('button'); b.type = 'button'; b.className = 'to-top'; b.setAttribute('aria-label', 'Back to top'); b.title = 'Back to top';
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    b.addEventListener('click', function () { var r = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; window.scrollTo({ top: 0, behavior: r ? 'auto' : 'smooth' }); });
    document.body.appendChild(b);
    function t() { b.classList.toggle('show', (window.scrollY || document.documentElement.scrollTop) > 480); }
    window.addEventListener('scroll', t, { passive: true }); t();
  } catch (e) {}
})();

/* Accessibility helpers only: keyboard access for clickable non-buttons, hidden decorative icons, expanded state on section headers. */
(function () {
  try {
    var NATIVE = { BUTTON: 1, A: 1, INPUT: 1, SELECT: 1, TEXTAREA: 1, SUMMARY: 1 };
    function enhance() {
      document.querySelectorAll('[onclick], .cat-head, .acc-head').forEach(function (el) {
        if (NATIVE[el.tagName] || el.getAttribute('data-a11y')) return;
        el.setAttribute('data-a11y', '1');
        if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
        if (['TD', 'TH', 'TR'].indexOf(el.tagName) < 0 && !el.hasAttribute('role')) el.setAttribute('role', 'button');
      });
      document.querySelectorAll('svg:not([aria-hidden])').forEach(function (s) {
        if (!s.hasAttribute('role') && !s.querySelector('title')) s.setAttribute('aria-hidden', 'true');
      });
      document.querySelectorAll('.cat-head, .acc-head').forEach(function (h) {
        var p = h.parentElement; h.setAttribute('aria-expanded', p && p.classList.contains('open') ? 'true' : 'false');
      });
    }
    var queued = false;
    function schedule() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; enhance(); }); }
    if (window.MutationObserver) new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var el = e.target; if (!el || !el.getAttribute || el.getAttribute('data-a11y') !== '1') return;
      e.preventDefault(); el.click();
    });
    enhance();
  } catch (err) {}
})();
