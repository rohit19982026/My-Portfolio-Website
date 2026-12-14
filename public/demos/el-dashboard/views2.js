/* ---------- RAID Log renderers ---------- */
const RAID_META = [
  { t: 'risk', letter: 'R', label: 'Risk', plural: 'risks' },
  { t: 'assumption', letter: 'A', label: 'Assumption', plural: 'assumptions' },
  { t: 'issue', letter: 'I', label: 'Issue', plural: 'issues' },
  { t: 'dependency', letter: 'D', label: 'Dependency', plural: 'dependencies' }
];
const RAID_BAND = { high: 'High', med: 'Medium', low: 'Low' };
/* RAID Log = ONE table per team member: every Risk / Assumption / Issue / Dependency logged on any of the member's projects.
   Sorted open first, then highest severity, then project, type (R, A, I, D) and ID. */
const RAID_COLS = ['Project', 'Type', 'ID', 'Name', 'Status', 'Severity', 'Description', 'Mitigation / Action Plan', 'Linked Risk / Issue',
  'Likelihood', 'Impact', 'Priority', 'Owner', 'Raised', 'Comments / Latest Update'];
function raidRows(r) {
  const order = { risk: 0, assumption: 1, issue: 2, dependency: 3 }, out = [];
  r.projects.forEach(pj => RAID_META.forEach(m => (pj.items[m.t] || []).forEach(i => out.push({ pj, m, i }))));
  const sevN = x => { const v = parseFloat(x.i.sev); return isNaN(v) ? -1 : v; };
  return out.sort((x, y) => (y.i.open - x.i.open) || (sevN(y) - sevN(x)) || x.pj.name.localeCompare(y.pj.name) ||
    (order[x.m.t] - order[y.m.t]) || String(x.i.num).localeCompare(String(y.i.num), undefined, { numeric: true }));
}
function raidRowHtml({ pj, m, i }) {
  const sl = String(i.status || '').toLowerCase();
  const sp = !i.open ? 'pill-green' : sl === 'in progress' ? 'pill-blue' : sl === 'open' ? 'pill-yellow' : 'pill-grey';
  const sev = i.sev ? `<span class="ri-sev ${i.band}" title="Severity score (Likelihood × Impact)">${esc(i.sev)}${i.band ? ' · ' + RAID_BAND[i.band] : ''}</span>` : '—';
  const dash = v => v ? esc(v) : '—';
  return `<tr class="rrow t-${m.t}${i.open ? ' open' : ' closed'}">
    <td class="rt-proj">${esc(pj.name)}${pj.id ? `<div class="pgrp-sub">${esc(pj.id)}${pj.stage ? ' · ' + esc(pj.stage) : ''}</div>` : ''}</td>
    <td><span class="rtype"><b>${m.letter}</b>${m.label}</span></td>
    <td class="rt-id">${dash(i.num)}</td>
    <td class="rt-name">${dash(i.name)}</td>
    <td class="nw"><span class="pill ${sp}">${esc(i.status || 'No status')}</span>${i.closed ? `<div class="pgrp-sub">Closed ${esc(i.closed)}</div>` : ''}</td>
    <td class="c">${sev}</td>
    <td class="rt-long">${dash(i.desc)}</td>
    <td class="rt-long">${dash(i.plan)}</td>
    <td class="rt-long">${dash(i.linked)}</td>
    <td class="c">${dash(i.lik)}</td><td class="c">${dash(i.imp)}</td><td class="c">${dash(i.pri)}</td>
    <td class="nw">${i.owner ? esc(i.owner) : (i.open ? '<span class="warn">Not assigned</span>' : '—')}</td>
    <td class="nw">${dash(i.raised)}</td>
    <td class="rt-long">${dash(i.comments)}</td></tr>`;
}
function raidFilter(btn, type) {
  const w = btn.closest('.raid-wrap'); if (!w) return;
  if (type === 'open') { w.classList.toggle('raid-open-only'); btn.classList.toggle('on'); }
  else {
    const t = w.dataset.type === type ? 'all' : type; w.dataset.type = t;
    w.querySelectorAll('[data-rf]').forEach(b => b.classList.toggle(b.classList.contains('raid-tile') ? 'sel' : 'on', b.dataset.rf === t));
  }
  const any = [...w.querySelectorAll('tr.rrow')].some(tr => getComputedStyle(tr).display !== 'none');
  const e = w.querySelector('.raid-empty-filter'); if (e) e.style.display = any ? 'none' : 'block';
}
function raidBodyHtml(a) {
  const r = a.raid;
  if (!r || !r.projects.length) return noteHtml('No projects found for this team member in the Project Status or RAID Log sheets.', true);
  const rows = raidRows(r);
  if (!rows.length) return noteHtml(`All good!! No Risks, Assumptions, Issues or Dependencies are logged for any of this team member's ${plural(r.projects.length, 'project')}.`);
  const nOpen = rows.filter(x => x.i.open).length;
  const withRaid = r.projects.filter(pj => pj.total).length;
  const tiles = RAID_META.map(m => { const c = r.byType[m.t];
    return `<button class="raid-tile t-${m.t}${c.open ? ' on' : ''}" data-rf="${m.t}" onclick="event.stopPropagation();raidFilter(this,'${m.t}')" title="Show only ${m.plural} (click again for all)"><span class="raid-letter">${m.letter}</span><div><div class="rt-num">${c.open}<small> open / ${c.total}</small></div><div class="rt-lbl">${m.plural.charAt(0).toUpperCase() + m.plural.slice(1)} (${m.letter})</div></div></button>`; }).join('');
  const chips = `<button class="chip on" data-rf="all" onclick="event.stopPropagation();raidFilter(this,'all')">All types <span class="chip-count">${rows.length}</span></button>` +
    RAID_META.map(m => `<button class="chip" data-rf="${m.t}" onclick="event.stopPropagation();raidFilter(this,'${m.t}')">${m.label} <span class="chip-count">${r.byType[m.t].total}</span></button>`).join('');
  return `<div class="raid-wrap" data-type="all">
    <div class="raid-tiles">${tiles}</div>
    <div class="raid-bar"><span><b>${nOpen} open</b> of ${plural(rows.length, 'item')} logged · ${withRaid} of ${plural(r.projects.length, 'project')} have RAID logged · open items first, highest severity first</span><span class="spacer"></span>
      ${chips}<button class="chip" onclick="event.stopPropagation();raidFilter(this,'open')">Open items only</button></div>
    ${nOpen ? '' : noteHtml(`All good!! All ${plural(rows.length, 'RAID item')} logged for this team member's projects ${rows.length === 1 ? 'is' : 'are'} closed.`)}
    <div class="tablewrap inner-table"><table class="raid-table${(a.sections[0] || {}).compact ? ' ctable' : ''}"><thead><tr>${RAID_COLS.map(c => `<th${['Severity', 'Likelihood', 'Impact', 'Priority'].includes(c) ? ' class="c"' : ''}>${thLbl(c, (a.sections[0] || {}).compact)}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(raidRowHtml).join('')}</tbody></table><div class="raid-empty-filter">No RAID items match this filter.</div></div></div>`;
}
function artStatus(a) {
  const unit = a.unit || 'project', isRaid = a.key === 'raid', isFb = a.key === 'fb_margin', sevArt = a.crit != null && !isRaid, lb = flagLbl(a.key);
  if ((isFb || ONE_FLAG.includes(a.key)) && a.state === 'ok' && !a.total) return 'No FB projects';
  const extra = a.key === 'eac' && a.total != null ? ` · ${a.total} in report` : isFb && a.total ? ` · ${plural(a.total, 'FB project')}` : sevArt && a.total ? ` · ${a.total} checked` : isRaid && a.total ? ` · ${a.total} logged` : '';
  return a.state === 'flag' ? (isRaid ? `${a.count} open${a.crit ? ' · ' + a.crit + ' High' : ''}` : sevArt ? [a.crit ? a.crit + ' ' + lb[0] : '', a.warn ? a.warn + ' ' + lb[1] : '', a.review ? a.review + ' review' : ''].filter(Boolean).join(' · ') : `${plural(a.count, unit)} to review`) + extra : a.state === 'ok' ? (isRaid && !a.total ? 'No RAID logged' : '✓ Clear' + (a.review ? ' · ' + a.review + ' review' : '') + (a.total ? extra : '')) : 'Data missing';
}
/* Project-level grouping: rows of a section with `group` (column name) are shown per project. */
const SEV_RANK = { critical: 0, 'fix required': 0, warning: 1, info: 2, review: 2, ok: 3, 'all good': 3, skipped: 4 };
function groupedHtml(s, a) {
  const lc = x => String(x || '').trim().toLowerCase();
  const gi = s.columns.findIndex(c => lc(c) === lc(s.group));
  if (gi < 0) return tableHtml(s);
  const si = s.groupSev ? s.columns.findIndex(c => lc(c) === lc(s.groupSev)) : -1;
  const sevOf = r => si >= 0 ? String(r[si].t || '').trim() : '';
  const rank = r => { const v = lc(sevOf(r)); return v in SEV_RANK ? SEV_RANK[v] : 9; };
  const map = new Map();
  s.rows.forEach(r => { const k = r[gi].t || '(No project name)'; if (!map.has(k)) map.set(k, []); map.get(k).push(r); });
  const cols = s.columns.filter((_, j) => j !== gi), unit = a.unit || 'row';
  const groups = [...map].map(([name, rows]) => {
    rows = rows.slice().sort((x, y) => rank(x) - rank(y));
    const counts = {}; rows.forEach(r => { const v = sevOf(r) || 'Blank'; counts[v] = (counts[v] || 0) + 1; });
    const worst = rows.length ? rank(rows[0]) : 9, flag = rows.filter(r => rank(r) <= 1).length;
    return { name, rows, counts, worst, flag, nRev: rows.filter(r => lc(sevOf(r)) === 'review').length };
  }).sort((x, y) => x.worst - y.worst || y.flag - x.flag || x.name.localeCompare(y.name));
  const pillCls = v => sevPillCls(lc(v));
  const sevCls = w => w === 0 ? 'sev-critical' : w === 1 ? 'sev-warning' : w === 2 ? 'sev-info' : w <= 4 ? 'sev-ok' : 'sev-other';
  const body = groups.map(g => `<div class="pgrp ${sevCls(g.worst)}">
    <div class="pgrp-head" onclick="this.parentElement.classList.toggle('open')" title="Click to show / hide this project's ${unit}s">
      <div class="pgrp-main"><div class="pgrp-name">${esc(g.name)}</div><div class="pgrp-sub">${plural(g.rows.length, unit)}${g.flag ? ' · ' + g.flag + ' need action' : ' · nothing to action'}${g.nRev ? ' · ' + g.nRev + ' review' : ''}</div></div>
      <div class="pgrp-pills">${Object.entries(g.counts).sort((x, y) => (SEV_RANK[lc(x[0])] ?? 9) - (SEV_RANK[lc(y[0])] ?? 9)).map(([k, v]) => `<span class="pill ${pillCls(k)}">${v} ${esc(k)}</span>`).join('')}</div>
      <svg class="pgrp-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg></div>
    <div class="pgrp-body">${tableHtml({ columns: cols, rows: g.rows.map(r => r.filter((_, j) => j !== gi)), compact: s.compact })}</div></div>`).join('');
  return `<div class="pgrp-wrap"><div class="pgrp-bar"><span>${plural(groups.length, 'project')} · click a project name to view its ${unit}s</span><span class="spacer"></span>
    <button class="btn" onclick="event.stopPropagation();this.closest('.pgrp-wrap').querySelectorAll('.pgrp').forEach(x=>x.classList.add('open'))">Expand projects</button>
    <button class="btn" onclick="event.stopPropagation();this.closest('.pgrp-wrap').querySelectorAll('.pgrp').forEach(x=>x.classList.remove('open'))">Collapse projects</button></div>${body}</div>`;
}
/* Two-level grouping: Project -> Resource -> rows. */
const GAP_SHORT = { 'no timecard submitted for the week': 'No timecard for the week', 'timecard submitted, but no hours on this date': 'Submitted, no hours that day' };
function nestedGroupHtml(s, a) {
  const lc = x => String(x || '').trim().toLowerCase(), ci = n => n ? s.columns.findIndex(c => lc(c) === lc(n)) : -1;
  const g1 = ci(s.group), g2 = ci(s.group2), hi = ci(s.groupSum), ti = ci(s.groupTag);
  if (g1 < 0 || g2 < 0) return g1 >= 0 ? groupedHtml(s, a) : tableHtml(s);
  const num = r => hi >= 0 ? (parseFloat(String(r[hi].t).replace(/,/g, '')) || 0) : 0;
  const hrs = n => (+n.toFixed(2)).toLocaleString('en-US') + 'h';
  const tagOf = r => ti >= 0 ? r[ti].t : '';
  const tagCls = k => /^no timecard/i.test(k) ? 'pill-red' : /saved|not submitted/i.test(k) ? 'pill-yellow' : 'pill-blue';
  const tags = rows => { const c = {}; rows.forEach(r => { const t = tagOf(r); if (t) c[t] = (c[t] || 0) + 1; });
    return Object.entries(c).sort((x, y) => y[1] - x[1]).map(([k, v]) => `<span class="pill ${tagCls(k)}" title="${esc(k)}">${v} · ${esc(GAP_SHORT[lc(k)] || k)}</span>`).join(''); };
  const by = (rows, i) => { const m = new Map(); rows.forEach(r => { const k = r[i].t || '(blank)'; if (!m.has(k)) m.set(k, []); m.get(k).push(r); });
    return [...m].map(([name, rows]) => ({ name, rows, h: rows.reduce((t, r) => t + num(r), 0) })).sort((x, y) => y.rows.length - x.rows.length || x.name.localeCompare(y.name)); };
  const keep = s.columns.map((_, j) => j).filter(j => j !== g1 && j !== g2);
  const cols = keep.map(j => s.columns[j]), unit = a.unit || 'row';
  const cls = rows => rows.some(r => tagCls(tagOf(r)) === 'pill-red') ? 'sev-critical' : 'sev-warning';
  const chev = `<svg class="pgrp-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>`;
  const head = (name, sub, rows, tip) => `<div class="pgrp-head" onclick="event.stopPropagation();this.parentElement.classList.toggle('open')" title="${tip}">
      <div class="pgrp-main"><div class="pgrp-name">${esc(name)}</div><div class="pgrp-sub">${sub}</div></div><div class="pgrp-pills">${tags(rows)}</div>${chev}</div>`;
  const projects = by(s.rows, g1);
  const nRes = projects.reduce((t, p) => t + by(p.rows, g2).length, 0);
  const body = projects.map(p => { const res = by(p.rows, g2);
    return `<div class="pgrp pgrp-l1 ${cls(p.rows)}">${head(p.name, `${plural(res.length, 'resource')} · ${plural(p.rows.length, unit)}${hi >= 0 ? ' · ' + hrs(p.h) + ' scheduled' : ''}`, p.rows, 'Click to show / hide the resources on this project')}
      <div class="pgrp-body">${res.map(r => `<div class="pgrp pgrp-l2 ${cls(r.rows)}">${head(r.name, `${plural(r.rows.length, unit)}${hi >= 0 ? ' · ' + hrs(r.h) + ' scheduled' : ''}`, r.rows, 'Click to show / hide this resource\'s ' + unit + 's')}
        <div class="pgrp-body">${tableHtml({ columns: cols, rows: r.rows.map(x => keep.map(j => x[j])) })}</div></div>`).join('')}</div></div>`; }).join('');
  return `<div class="pgrp-wrap"><div class="pgrp-bar"><span>${plural(projects.length, 'project')} · ${plural(nRes, 'resource')} · click a project, then a resource, to see the ${unit}s</span><span class="spacer"></span>
    <button class="btn" onclick="event.stopPropagation();this.closest('.pgrp-wrap').querySelectorAll('.pgrp').forEach(x=>x.classList.add('open'))">Expand all</button>
    <button class="btn" onclick="event.stopPropagation();this.closest('.pgrp-wrap').querySelectorAll('.pgrp').forEach(x=>x.classList.remove('open'))">Collapse all</button></div>${body}</div>`;
}
/* Single grouped table: `group` (+ optional `group2`) columns become merged cells (rowspan) with subtotals. */
const TH_BREAK = { 'date timecard not submitted': 'Date Timecard<br>Not Submitted', 'scheduled hours': 'Scheduled<br>Hours',
  'timecard status (week)': 'Timecard Status<br>(Week)', 'week start': 'Week<br>Start', 'week end': 'Week<br>End', 'gap type': 'Gap<br>Type',
  'tc status': 'TC<br>Status', 'in financials': 'In<br>Financials' };
const GROUP_LBL = { 'project name': 'Project', 'resource name': 'Resource' };
/* Header label: compact tables break long headers onto 2 lines. */
function thLbl(c, compact) {
  const raw = String(c == null ? '' : c), k = raw.trim().toLowerCase();
  if (!compact) return esc(raw);
  if (TH_BREAK[k]) return TH_BREAK[k];
  const w = raw.trim().split(/\s+/);
  if (w.length < 2 || raw.length <= 10) return esc(raw);
  let best = -1, bd = 1e9;
  for (let i = 1; i < w.length; i++) { if (w[i] === '/') continue;
    const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (d < bd) { bd = d; best = i; } }
  return best < 0 ? esc(raw) : esc(w.slice(0, best).join(' ')) + '<br>' + esc(w.slice(best).join(' '));
}
function groupTableHtml(s, a, opt) {
  opt = opt || {};
  const thL = c => thLbl(c, opt.compact);
  const lc = x => String(x || '').trim().toLowerCase(), ci = n => n ? s.columns.findIndex(c => lc(c) === lc(n)) : -1;
  const g1 = ci(s.group), g2 = ci(s.group2), si = ci(s.groupSev), hi = ci(s.groupSum), ti = ci(s.groupTag);
  if (g1 < 0) return tableHtml(s);
  const unit = a.unit || 'row';
  const rank = r => { const v = si >= 0 ? lc(r[si].t) : ''; return v in SEV_RANK ? SEV_RANK[v] : 9; };
  const num = r => hi >= 0 ? (parseFloat(String(r[hi].t).replace(/,/g, '')) || 0) : 0;
  const hrs = n => (+n.toFixed(2)).toLocaleString('en-US') + 'h';
  const by = (rows, i) => { const m = new Map(); rows.forEach(r => { const k = r[i].t || '(blank)'; if (!m.has(k)) m.set(k, []); m.get(k).push(r); });
    const gs = [...m].map(([name, rows]) => { rows = si >= 0 ? rows.slice().sort((x, y) => rank(x) - rank(y)) : rows;
      return { name, rows, worst: rows.length ? Math.min(...rows.map(rank)) : 9, flag: rows.filter(r => rank(r) <= 1).length, h: rows.reduce((t, r) => t + num(r), 0) }; });
    return gs.sort(si >= 0 ? (x, y) => x.worst - y.worst || y.flag - x.flag || x.name.localeCompare(y.name)
                           : (x, y) => y.rows.length - x.rows.length || x.name.localeCompare(y.name)); };
  const sevPill = v => sevPillCls(lc(v));
  const tagPill = k => /^no timecard/i.test(k) ? 'pill-red' : /saved|not submitted/i.test(k) ? 'pill-yellow' : 'pill-blue';
  const pills = rows => { const col = si >= 0 ? si : ti; if (col < 0) return ''; const c = {};
    rows.forEach(r => { const t = r[col].t; if (t) c[t] = (c[t] || 0) + 1; });
    const ent = Object.entries(c).sort(si >= 0 ? (x, y) => (SEV_RANK[lc(x[0])] ?? 9) - (SEV_RANK[lc(y[0])] ?? 9) : (x, y) => y[1] - x[1]);
    return ent.map(([k, v]) => si >= 0 ? `<span class="pill ${sevPill(k)}">${v} ${esc(k)}</span>`
      : `<span class="pill ${tagPill(k)}" title="${esc(k)}">${v} · ${esc(GAP_SHORT[lc(k)] || k)}</span>`).join(''); };
  const cls = g => si >= 0 ? (g.worst === 0 ? 'sev-critical' : g.worst === 1 ? 'sev-warning' : g.worst === 2 ? 'sev-info' : 'sev-ok')
                           : (g.rows.some(r => tagPill(r[ti] ? r[ti].t : '') === 'pill-red') ? 'sev-critical' : 'sev-warning');
  const keep = s.columns.map((_, j) => j).filter(j => j !== g1 && j !== g2);
  const numCol = keep.map(j => s.rows.every(r => ['money', 'num', 'pct'].includes(r[j].k) || r[j].t === ''));
  const projects = by(s.rows, g1);
  let nRes = 0;
  const body = projects.map(p => {
    const res = g2 >= 0 ? by(p.rows, g2) : [{ name: null, rows: p.rows, h: p.h }];
    nRes += g2 >= 0 ? res.length : 0;
    const pSub = (g2 >= 0 ? plural(res.length, 'resource') + ' · ' : '') + plural(p.rows.length, unit) +
      (si >= 0 ? (p.flag ? ` · ${p.flag} need action` : '') : '') + (hi >= 0 ? ' · ' + hrs(p.h) + ' scheduled' : '');
    const pCell = `<td class="g-cell g1 ${cls(p)}" rowspan="${p.rows.length}"><div class="g-name">${esc(p.name)}</div><div class="g-sub">${pSub}</div><div class="pgrp-pills">${pills(p.rows)}</div></td>`;
    return res.map((r, ri) => r.rows.map((row, xi) => {
      const first = ri === 0 && xi === 0;
      const rCell = g2 >= 0 && xi === 0 ? `<td class="g-cell g2 ${cls(r)}" rowspan="${r.rows.length}"><div class="g-name">${esc(r.name)}</div><div class="g-sub">${plural(r.rows.length, unit)}${hi >= 0 ? ' · ' + hrs(r.h) + ' scheduled' : ''}</div><div class="pgrp-pills">${pills(r.rows)}</div></td>` : '';
      return `<tr class="${first ? 'g-start' : xi === 0 ? 'g2-start' : ''}">${first ? pCell : ''}${rCell}${keep.map(j => cellHtml(row[j], s.columns[j])).join('')}</tr>`;
    }).join('')).join('');
  }).join('');
  const head = `<th>${esc(GROUP_LBL[lc(s.group)] || s.group)}</th>${g2 >= 0 ? `<th>${esc(GROUP_LBL[lc(s.group2)] || s.group2)}</th>` : ''}` +
    keep.map((j, k) => `<th class="${numCol[k] ? 'num' : ''}">${thL(s.columns[j])}</th>`).join('');
  const tbl = `<div class="tablewrap inner-table"><table class="gtable${opt.compact ? ' ctable' : ''}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
  if (opt.bare) return tbl;
  return `<div class="pgrp-bar"><span>${plural(projects.length, 'project')}${g2 >= 0 ? ' · ' + plural(nRes, 'resource') : ''} · ${plural(s.rows.length, unit)} · grouped by project${g2 >= 0 ? ', then resource' : ''}</span></div>
    ${tbl}`;
}
/* Clickable project cards, each opening ONE compact table (`groupView: "cards"`). */
function projectCardsHtml(s, a) {
  const lc = x => String(x || '').trim().toLowerCase(), ci = n => n ? s.columns.findIndex(c => lc(c) === lc(n)) : -1;
  const g1 = ci(s.group), g2 = ci(s.group2), hi = ci(s.groupSum), ti = ci(s.groupTag);
  if (g1 < 0) return tableHtml(s);
  const unit = a.unit || 'row';
  const num = r => hi >= 0 ? (parseFloat(String(r[hi].t).replace(/,/g, '')) || 0) : 0;
  const hrs = n => (+n.toFixed(2)).toLocaleString('en-US') + 'h';
  const tagPill = k => /^no timecard/i.test(k) ? 'pill-red' : /saved|not submitted/i.test(k) ? 'pill-yellow' : 'pill-blue';
  const pills = rows => { if (ti < 0) return ''; const c = {}; rows.forEach(r => { const t = r[ti].t; if (t) c[t] = (c[t] || 0) + 1; });
    return Object.entries(c).sort((x, y) => y[1] - x[1]).map(([k, v]) => `<span class="pill ${tagPill(k)}" title="${esc(k)}">${v} · ${esc(GAP_SHORT[lc(k)] || k)}</span>`).join(''); };
  const m = new Map(); s.rows.forEach(r => { const k = r[g1].t || '(No project name)'; if (!m.has(k)) m.set(k, []); m.get(k).push(r); });
  const projects = [...m].map(([name, rows]) => ({ name, rows, h: rows.reduce((t, r) => t + num(r), 0),
    nRes: g2 >= 0 ? new Set(rows.map(r => r[g2].t)).size : 0 })).sort((x, y) => y.rows.length - x.rows.length || x.name.localeCompare(y.name));
  const keep = s.columns.map((_, j) => j).filter(j => j !== g1);
  const chev = `<svg class="pgrp-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>`;
  const nRes = projects.reduce((t, p) => t + p.nRes, 0);
  const body = projects.map(p => {
    const sub = { columns: keep.map(j => s.columns[j]), rows: p.rows.map(r => keep.map(j => r[j])), group: g2 >= 0 ? s.group2 : null, groupSum: s.groupSum, groupTag: s.groupTag };
    const inner = g2 >= 0 ? groupTableHtml(sub, a, { compact: true, bare: true }) : tableHtml(sub);
    const cls = p.rows.some(r => ti >= 0 && tagPill(r[ti].t) === 'pill-red') ? 'sev-critical' : 'sev-warning';
    return `<div class="pgrp pcard ${cls}"><div class="pgrp-head" onclick="event.stopPropagation();this.parentElement.classList.toggle('open')" title="Click to show / hide this project's ${unit}s">
      <div class="pgrp-main"><div class="pgrp-name">${esc(p.name)}</div><div class="pgrp-sub">${g2 >= 0 ? plural(p.nRes, 'resource') + ' · ' : ''}${plural(p.rows.length, unit)}${hi >= 0 ? ' · ' + hrs(p.h) + ' scheduled' : ''}</div></div>
      <div class="pgrp-pills">${pills(p.rows)}</div>${chev}</div><div class="pgrp-body">${inner}</div></div>`;
  }).join('');
  return `<div class="pgrp-wrap"><div class="pgrp-bar"><span>${plural(projects.length, 'project')}${g2 >= 0 ? ' · ' + plural(nRes, 'resource') : ''} · ${plural(s.rows.length, unit)} · click a project to see its table</span><span class="spacer"></span>
    <button class="btn" onclick="event.stopPropagation();this.closest('.pgrp-wrap').querySelectorAll('.pgrp').forEach(x=>x.classList.add('open'))">Expand projects</button>
    <button class="btn" onclick="event.stopPropagation();this.closest('.pgrp-wrap').querySelectorAll('.pgrp').forEach(x=>x.classList.remove('open'))">Collapse projects</button></div>${body}</div>`;
}
/* `open` = this artifact is the selected sub-category; unselected artifacts stay hidden (class unsel) until their tile is clicked. */
function accordionHtml(a, i, open) {
  const isRaid = a.key === 'raid', status = artStatus(a);
  const tiered = a.state !== 'missing' && a.sections.length && a.sections.every(s => s.tierCol);
  const body = isRaid && a.state !== 'missing' ? raidBodyHtml(a) : tiered ? tierBodyHtml(a) : a.sections.map(s => {
    const head = s.title ? `<div class="sub-head">${esc(s.title)}${s.sub ? `<small>${esc(s.sub)}</small>` : ''}</div>` : '';
    if (a.state === 'missing') return head + noteHtml(s.empty, true);
    return head + (s.rows && s.rows.length ? (s.group ? (s.groupView === 'cards' ? projectCardsHtml(s, a) : s.groupView === 'table' ? groupTableHtml(s, a, { compact: !!s.compact }) : s.group2 ? nestedGroupHtml(s, a) : groupedHtml(s, a)) : tableHtml(s)) : noteHtml(s.empty, !!s.na));
  }).join('');
  return `<div class="accordion${open ? ' open' : ' unsel'}" id="acc-${a.key}" data-state="${a.state}">
    <div class="acc-head" onclick="toggleArt('${a.key}')" title="Click to close"><span class="phase-pill">${i + 1}</span>
      <div class="acc-content"><div><div class="acc-title">${esc(a.title)}</div><div class="acc-description">${esc(ARTIFACT_DESCRIPTIONS[a.key] || '')}</div>${a.key === 'eac' ? `<div class="acc-meta">Sheet: ${esc(a.sheet)} · Flag when: ${esc(a.rule)}${a.summary ? ' · ' + esc(a.summary) : ''}</div>` : ''}</div><span class="acc-status ${a.state}">${esc(status)}</span></div>${artRefreshBtn(a)}
      <svg class="acc-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg></div>
    <div class="acc-body"><div class="acc-body-inner">${body}</div></div></div>`;
}
function pmProjectList(p) {
  const columns = ['Project Name', 'Status', 'Start Date', 'End Date', 'Billing Type'];
  const rows = (p.projects || []).map(row => row.map(cell => cell.t === '' ? {t: '—', k: 'text'} : cell));
  return `<div class="section-title">${esc(String(p.name || '').trim().split(/\s+/)[0])}'s Project List</div><div class="card">${rows.length ? tableHtml({columns, rows}) : noteHtml('No projects found in Project Status.', true)}</div>`;
}
function viewPM(id, focus) {
  const p = D.pms[id]; if (!p) return viewOverview();
  const s = sevClass(p), clear = p.artifacts.filter(a => a.state === 'ok').length;
  const ringC = s === 'ok' ? 'hsl(160 70% 45%)' : s === 'crit' ? 'hsl(0 78% 58%)' : 'hsl(32 95% 52%)';
  const by = k => p.artifacts.find(a => a.key === k) || { count: 0 };
  const stat = (lbl, v, key) => `<button type="button" class="stat stat-link" data-target="${key}" onclick="openSummaryArtifact('${key}')" aria-label="${lbl}: ${v}. Open details"><div class="stat-label">${lbl}</div><div class="stat-value ${v ? 'crit' : 'ok'}">${v}</div></button>`;
  const nFlag = p.artifacts.filter(a => a.state === 'flag').length;
  return `<div class="page-head"><div><h1 class="page-title">${esc(D.meta.title)}</h1></div></div>
    <div class="phero ${s}">
      <span class="avatar lg">${esc(initials(p.name))}</span>
      <div class="phero-main"><span class="phero-badge">${s === 'ok' ? '🟢 All artifacts clear' : s === 'crit' ? '🔴 Multiple artifacts need action' : '🟠 Some artifacts need action'}</span>
        <h2 class="phero-title">${esc(p.name)}</h2>
        <p class="phero-sub">Team Member · Reports to ${esc((p.managers || []).join(', '))}</p></div>
      <div class="ring" style="--pct:${Math.round(clear * 100 / D.artifacts.length)};--ring-c:${ringC}"><div class="ring-inner"><div class="ring-num">${clear}<span>/${D.artifacts.length}</span></div><div class="ring-lbl">artifacts clear</div></div></div>
    </div>
    <div class="stat-strip">${stat('Crossed end date', by('crossed_end').count, 'crossed_end')}${stat('Status Yellow/Red', by('status').count, 'status')}${stat('WAR (At Risk)', by('war').count, 'war')}${stat('EAC exceptions', by('eac').count, 'eac')}${stat('Missed milestones', by('missed_ms').count, 'missed_ms')}${stat('Rate card exceptions', by('rate_card').count, 'rate_card')}${stat('Timecard exceptions', by('timecards').count, 'timecards')}${stat('PO exceptions', by('po').count, 'po')}${stat('Open RAID items', by('raid').count, 'raid')}${stat('High-severity RAID', by('raid').crit || 0, 'raid')}</div>
    ${pmProjectList(p)}
    <div class="chip-row">
      <button class="chip on" data-f="all" onclick="filterAcc('all',this)">All sub-categories <span class="chip-count">${D.artifacts.length}</span></button>
      <button class="chip" data-f="flag" onclick="filterAcc('flag',this)">Needs action <span class="chip-count">${nFlag}</span></button>
      <button class="chip" data-f="ok" onclick="filterAcc('ok',this)">Clear <span class="chip-count">${clear}</span></button>
      <span class="spacer"></span>
      <button class="btn" onclick="expandAllArts(true)" title="Open every sub-category">Expand all</button>
      <button class="btn" onclick="expandAllArts(false)" title="Close every sub-category">Collapse all</button>
    </div>
    <div id="catList">${D.categories.map((c, ci) => categoryHtml(c, ci, p, focus)).join('')}</div>`;
}
function subcatHtml(a, i, sel) {
  return `<button class="subcat${sel ? ' on' : ''}" data-state="${a.state}" data-art="${a.key}" onclick="toggleArt('${a.key}')" aria-expanded="${sel}" title="${esc(a.title)}: click to ${sel ? 'close' : 'view details'}">
    <span class="phase-pill">${i + 1}</span>
    <span class="sc-text"><span class="sc-title">${esc(a.title)}</span><span class="sc-status">${esc(artStatus(a))}</span></span>
    <svg class="sc-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg></button>`;
}
function categoryHtml(c, ci, p, focus) {
  const idx = c.artifacts.map(k => D.artifacts.findIndex(x => x.key === k)).filter(i => i >= 0);
  const arts = idx.map(i => p.artifacts[i]);
  const nFlag = arts.filter(a => a.state === 'flag').length, items = arts.reduce((s, a) => s + (a.state === 'flag' ? a.count : 0), 0);
  const state = nFlag ? 'flag' : arts.length && arts.every(a => a.state === 'missing') ? 'missing' : 'ok';
  const status = nFlag ? `${nFlag} of ${arts.length} need action` : state === 'missing' ? 'Data missing' : '✓ All clear';
  return `<section class="cat open" id="cat-${c.key}" data-state="${state}">
    <div class="cat-head" onclick="this.parentElement.classList.toggle('open')"><span class="cat-num">${ci + 1}</span>
      <div class="cat-main"><div class="cat-title">${esc(c.title)}</div><div class="cat-meta">${plural(arts.length, 'sub-category').replace('categorys', 'categories')} · ${nFlag ? items + ' to review' : 'nothing to review'}</div></div>
      <span class="acc-status ${state}">${esc(status)}</span>
      <svg class="acc-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg></div>
    <div class="cat-body"><div class="cat-hint">Click a sub-category to view its details</div>
      <div class="subcat-grid">${arts.map((a, j) => subcatHtml(a, idx[j], a.key === focus)).join('')}</div>
      <div class="cat-detail">${arts.map((a, j) => accordionHtml(a, idx[j], a.key === focus)).join('')}</div></div>
  </section>`;
}
/* Click a sub-category: show its detail (closing the other open one in the same category); click again to close. */
function toggleArt(key, scrollBlock = 'nearest') {
  const acc = $('acc-' + key); if (!acc) return;
  const cat = acc.closest('.cat'), show = acc.classList.contains('unsel');
  cat.querySelectorAll('.cat-detail .accordion').forEach(x => { x.classList.add('unsel'); x.classList.remove('open'); });
  cat.querySelectorAll('.subcat').forEach(b => { b.classList.remove('on'); b.setAttribute('aria-expanded', 'false'); });
  if (!show) return;
  acc.classList.remove('unsel'); acc.classList.add('open'); cat.classList.add('open');
  const b = cat.querySelector(`.subcat[data-art="${key}"]`); if (b) { b.classList.add('on'); b.setAttribute('aria-expanded', 'true'); }
  setTimeout(() => acc.scrollIntoView({ behavior: 'smooth', block: scrollBlock }), 40);
}
/* Summary tiles always reveal the requested artifact, including after filtering or collapsing. */
function openSummaryArtifact(key) {
  const acc = $('acc-' + key); if (!acc) return;
  const cat = acc.closest('.cat'); if (!cat) return;
  if (acc.classList.contains('hidden') || cat.classList.contains('hidden')) {
    const all = document.querySelector('.chip-row .chip[data-f="all"]');
    if (all) filterAcc('all', all);
  }
  cat.classList.add('open');
  if (acc.classList.contains('unsel')) toggleArt(key, 'start');
  else { acc.classList.add('open'); setTimeout(() => acc.scrollIntoView({ behavior: 'smooth', block: 'start' }), 40); }
}
function expandAllArts(on) {
  document.querySelectorAll('#catList .cat').forEach(c => c.classList.add('open'));
  document.querySelectorAll('#catList .cat-detail .accordion').forEach(x => { x.classList.toggle('unsel', !on); x.classList.toggle('open', on); });
  document.querySelectorAll('#catList .subcat').forEach(b => { b.classList.toggle('on', on); b.setAttribute('aria-expanded', String(on)); });
}
function filterAcc(f, btn) {
  document.querySelectorAll('.chip-row .chip').forEach(b => b.classList.toggle('on', b === btn));
  document.querySelectorAll('#catList .subcat, #catList .cat-detail .accordion').forEach(x => x.classList.toggle('hidden', f !== 'all' && x.dataset.state !== f));
  document.querySelectorAll('#catList .cat').forEach(c => c.classList.toggle('hidden', !c.querySelector('.subcat:not(.hidden)')));
}
function viewSearch(q) {
  const ql = q.toLowerCase(), out = [];
  Object.entries(D.pms).forEach(([id, p]) => {
    if (p.name.toLowerCase().includes(ql)) out.push({ id, pm: p.name, art: null, proj: '—' });
    p.artifacts.forEach(a => { if (a.raid) a.raid.projects.forEach(pj => { if (pj.name.toLowerCase().includes(ql)) out.push({ id, pm: p.name, art: a, proj: pj.name, sec: 'Project RAID' }); }); });
    p.artifacts.forEach(a => a.sections.forEach(s => (s.rows || []).forEach(r => { if (r[0] && r[0].t.toLowerCase().includes(ql)) out.push({ id, pm: p.name, art: a, proj: r[0].t, sec: s.title }); })));
  });
  const seen = new Set(), rows = out.filter(o => { const k = o.id + '|' + (o.art ? o.art.key : '') + '|' + o.proj + '|' + (o.sec || ''); if (seen.has(k)) return false; seen.add(k); return true; });
  return `<div class="page-head"><div><h1 class="page-title">Search</h1><div class="page-sub">${rows.length} result${rows.length === 1 ? '' : 's'} for “${esc(q)}”</div></div></div>
    <div class="card">${rows.length ? `<div class="tablewrap"><table><thead><tr><th>Project</th><th>Team Member</th><th>Artifact</th></tr></thead><tbody>
    ${rows.slice(0, 300).map(o => `<tr class="res-row" onclick="go('pm/${o.id}${o.art ? '/' + o.art.key : ''}')"><td class="pname">${esc(o.proj)}</td><td>${esc(o.pm)}</td><td>${o.art ? `<span class="pill ${o.art.state === 'flag' ? 'pill-red' : 'pill-grey'}">${esc(o.art.title)}${o.sec ? ' · ' + esc(o.sec) : ''}</span>` : '<span class="pill pill-grey">Team Member</span>'}</td></tr>`).join('')}
    </tbody></table></div>` : `<div class="empty-search">No matching team member or project.</div>`}</div>`;
}

/* Manager shortcuts never infer the viewer from the current page. */
let selectedNavigationManager = '';
let selectedBrowseManager = '';
const navNameKey = v => String(v || '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase();
function navigationContext() {
  const v = D.viewer || {}, managers = D.managers || [];
  if (v.role === 'reportee' || v.role === 'manual') return {visible:false};
  const matches = v.role === 'manager' ? managers.filter(m => navNameKey(m.name) === navNameKey(v.name)) : [];
  const identified = matches.length === 1 ? matches[0] : null;
  const m = identified || managers.find(x => x.id === selectedNavigationManager) || null;
  const pms = m ? Object.entries(D.pms || {}).filter(([id,p]) => navNameKey(p.name) === navNameKey(m.name) && (p.projects || []).length > 0) : [];
  return {visible:true, identified:!!identified, manager:m, pmId:pms.length === 1 ? pms[0][0] : null};
}
function updateManagerNav() {
  const wrap=$('managerNav'); if (!wrap || !D) return;
  const c=navigationContext(), picker=$('managerPicker'), team=$('myTeamBtn'), project=$('myProjectBtn'), hint=$('managerNavHint');
  wrap.hidden=!c.visible; if (!c.visible) return;
  const browse=$('browseManager');
  browse.innerHTML='<option value="">Choose Manager</option>'+(D.managers || []).map(m=>`<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('');
  browse.value=(D.managers || []).some(m=>m.id===selectedBrowseManager) ? selectedBrowseManager : '';
  picker.hidden=c.identified;
  if (!c.identified) {
    picker.innerHTML='<option value="">Choose a manager</option>'+(D.managers || []).map(m=>`<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('');
    picker.value=c.manager ? c.manager.id : '';
  }
  team.disabled=!c.manager; project.disabled=!c.pmId;
  hint.textContent=!c.manager ? 'Select a manager to use these shortcuts.' : !c.pmId ? 'No personal project dashboard is available for '+c.manager.name+'.' : '';
  team.title=!c.manager ? 'Select a manager first' : 'Open '+c.manager.name+"'s team dashboard";
  project.title=!c.manager ? 'Select a manager first' : !c.pmId ? 'No personal project dashboard is available for '+c.manager.name : 'Open '+c.manager.name+"'s project dashboard";
}
function chooseNavigationManager(id) {
  selectedNavigationManager=(D.managers || []).some(m=>m.id===id) ? id : '';
  if (selectedNavigationManager && D.viewer && D.viewer.role === 'unknown') {
    D.viewer={role:'manual-full'}; document.body.classList.remove('personal-mode');
    if (typeof setupPersonalControls === 'function') setupPersonalControls();
  }
  updateManagerNav();
}
function browseManagerDashboard(id) {
  if (!(D.managers || []).some(m => m.id === id)) { selectedBrowseManager = ''; return; }
  selectedBrowseManager = id;
  go('mgr/' + id);
}
function openMyTeam() { const c=navigationContext(); if(c.manager) go('mgr/'+c.manager.id); }
function openMyProject() { const c=navigationContext(); if(c.pmId) go('pm/'+c.pmId); }

/* ---------- Router ---------- */
function go(route) {
  ROUTE = route;
  setHash(route);
  render();
}
function render() {
  if (!D) return;
  let r = decodeURIComponent(ROUTE || '') || 'overview';
  const viewer = D.viewer || {role:'unknown'};
  if (viewer.role === 'unknown') r = 'identity';
  if ((viewer.role === 'reportee' || viewer.role === 'manual') &&
      !(r.startsWith('pm/') && D.pms[r.split('/')[1]])) r = 'pm/' + viewer.homeId;
  const [kind, id, focus] = r.split('/');
  let html, crumbs = `<a onclick="go('overview')">All Regions</a>`, navKey = 'overview';
  if (kind === 'identity') { html = identityPrompt(); navKey = ''; }
  else if (kind === 'region') { html = viewRegion(id); const region = REGIONS.find(x => regionId(x) === id); crumbs += `<span class="breadcrumb-sep">/</span><strong>${esc(region || '')}</strong>`; navKey = ''; }
  else if (kind === 'mgr') { html = viewManager(id); const m = D.managers.find(x => x.id === id); crumbs += `<span class="breadcrumb-sep">/</span><strong>${esc(m ? m.name : '')}</strong>`; navKey = 'mgr/' + id; }
  else if (kind === 'pm' && D.pms[id]) { const p = D.pms[id]; html = viewPM(id, focus); const m = D.managers.find(x => x.pms.includes(id));
    crumbs += (m ? `<span class="breadcrumb-sep">/</span><a onclick="go('mgr/${m.id}')">${esc(m.name)}</a>` : '') + `<span class="breadcrumb-sep">/</span><strong>${esc(p.name)}</strong>`; navKey = 'pm/' + id; }
  else if (kind === 'search') { html = viewSearch(id || ''); crumbs += `<span class="breadcrumb-sep">/</span><strong>Search</strong>`; navKey = ''; }
  else { html = viewOverview(kind === 'overview' ? id : null); const sm = kind === 'overview' && D.managers.find(x => x.id === id);
    crumbs += `<span class="breadcrumb-sep">/</span>` + (sm ? `<a onclick="go('overview')">Dashboard</a><span class="breadcrumb-sep">/</span><strong>${esc(sm.name)}</strong>` : `<strong>Dashboard</strong>`); }
  const c = $('content'); c.innerHTML = html; c.style.animation = 'none'; void c.offsetWidth; c.style.animation = '';
  $('crumbs').innerHTML = crumbs;
  updateManagerNav();
  document.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.view === navKey));
  // Keep only the relevant manager's team expanded in the sidebar
  const navMgr = kind === 'mgr' ? id : kind === 'pm' ? ((D.managers.find(x => x.pms.includes(id)) || {}).id) : kind === 'overview' ? id : null;
  if (navMgr) openNavGroup(navMgr); else if (kind !== 'search') openNavGroup(null);
  const selectedManager = D.managers.find(m => m.id === navMgr);
  const region = kind === 'region' ? id : selectedManager ? regionId(selectedManager.region) : null;
  if (region) { const all = $('navAll'); if (all) all.open = true; const detail = document.querySelector(`.nav-region[data-region="${region}"]`); if (detail) detail.open = true; }
  if (kind === 'overview' && id) { const tp = $('teamPanel'); if (tp) setTimeout(() => tp.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60); return; }
  if (focus) { const el = $('acc-' + focus); if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); }
  else window.scrollTo({ top: 0 });
}
let sTimer;
$('globalSearch').addEventListener('input', e => {
  const q = e.target.value.trim(); clearTimeout(sTimer);
  document.querySelectorAll('.nav-pm').forEach(n => n.classList.toggle('hidden', q.length > 0 && !n.dataset.name.includes(q.toLowerCase())));
  // While searching, expand groups that contain a matching team member
  if (q) { $('navAll').open = true; document.querySelectorAll('.nav-region').forEach(r => { r.open = !!r.querySelector('.nav-pm:not(.hidden)'); }); document.querySelectorAll('.nav-group').forEach(g => g.classList.toggle('open', !!g.querySelector('.nav-pm:not(.hidden)'))); }
  sTimer = setTimeout(() => { if (q.length >= 2) go('search/' + encodeURIComponent(q)); else if (!q && ROUTE.indexOf('search') === 0) go('overview'); }, 250);
});
function toggleSearch(force) {
  const panel=$('searchPanel'), btn=$('searchToggle');
  const open=typeof force === 'boolean' ? force : panel.hidden;
  panel.hidden=!open; btn.setAttribute('aria-expanded', String(open));
  if (open) $('globalSearch').focus(); else btn.focus();
}
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); toggleSearch(true); }
  else if (e.key === 'Escape' && !$('searchPanel').hidden) { e.preventDefault(); toggleSearch(false); }
});
document.addEventListener('click', e => { if (!$('searchPanel').hidden && !$('searchBox').contains(e.target)) { $('searchPanel').hidden=true; $('searchToggle').setAttribute('aria-expanded','false'); } });

/* Personalized landing is a display convenience; all eligible PM data is returned to the browser. */
function chooseInitialRoute() {
  const v = D.viewer || {role:'unknown'};
  document.body.classList.toggle('personal-mode', v.role !== 'manager' && v.role !== 'manual-full');
  if (v.role === 'manager' || v.role === 'manual-full') return 'overview';
  if (v.role === 'reportee' || v.role === 'manual') return 'pm/' + v.homeId;
  return 'identity';
}
function optionsForPms() {
  return Object.entries(D.pms).sort((a,b) => a[1].name.localeCompare(b[1].name))
    .map(([id,p]) => `<option value="${esc(id)}">${esc(p.name)}</option>`).join('');
}
function setupPersonalControls() {
  const controls = $('personalControls');
  const v = D.viewer || {};
  const isPersonal = v.role === 'reportee' || v.role === 'manual';
  $('personalFoot').hidden = !isPersonal;
  if (!isPersonal) { controls.innerHTML = ''; return; }
  controls.innerHTML = `<button class="btn btn-primary" type="button" onclick="go('pm/${esc(v.homeId)}')">My Homepage</button>
    <select id="switchPm" aria-label="Choose EL team member" title="Choose EL team member" onchange="if(this.value) go('pm/'+this.value); else go('pm/'+(D.viewer.homeId||''))"><option value="">Choose EL team member</option>${optionsForPms()}</select>`;
}
function identityPrompt() {
  return `<div class="identity-prompt"><h2>Choose a dashboard</h2><p>This sample has no signed-in user. Choose a PM below to open their dashboard, or open All Regions.</p>
    <div class="identity-actions"><label for="manualPm">PM</label><select id="manualPm"><option value="">Choose a PM</option>${optionsForPms()}</select>
    <button class="btn btn-primary" onclick="useManualPm()">Open PM dashboard</button>
    <button class="btn" onclick="useManualOverview()">Open All Regions</button></div>
    <p>Choosing a PM here only changes which page opens.</p></div>`;
}
function useManualPm() {
  const id = $('manualPm').value; if (!id || !D.pms[id]) return;
  D.viewer = {role:'manual', homeId:id, name:D.pms[id].name}; store.set('elpm-viewer', JSON.stringify(D.viewer));
  document.body.classList.add('personal-mode'); setupPersonalControls(); go('pm/' + id);
}
function useManualOverview() {
  D.viewer = {role:'manual-full'}; store.set('elpm-viewer', JSON.stringify(D.viewer)); document.body.classList.remove('personal-mode');
  setupPersonalControls(); go('overview');
}

/* ---- hash routing: routes use "--" between parts ---- */
const ART_KEYS = ['status', 'war', 'raid', 'crossed_end', 'overdue_start', 'open_rr', 'asg_start', 'asg_end', 'rate_card', 'fb_bill_rate',
  'billings', 'missed_ms', 'po', 'eac', 'fb_margin', 'timecards', 'missed_tc', 'fb_timecard'];
function routeToHash(r) {
  const p = String(r || '').split('/');
  if (p[0] === 'search' || p[0] === 'identity') return null;
  if (p[2]) p[2] = p[2].replace(/_/g, '-');
  return p.filter(Boolean).join('--') || 'overview';
}
function hashToRoute(h) {
  h = String(h || '').replace(/^#/, '');
  try { h = decodeURIComponent(h); } catch (e) {}
  if (!h || !/^[A-Za-z0-9-]+$/.test(h)) return '';
  const p = h.split('--');
  if (!['overview', 'region', 'mgr', 'pm'].includes(p[0])) return '';
  if (p[0] === 'pm' && p[2]) { const k = ART_KEYS.find(x => x.replace(/_/g, '-') === p[2]); p[2] = k || ''; }
  return p.filter(Boolean).join('/');
}
let lastHash = null;
function setHash(route) {
  const h = routeToHash(route);
  if (h === null || h === lastHash) return;
  lastHash = h;
  try { if (location.hash !== '#' + h) location.hash = h; } catch (e) {}
}
window.addEventListener('hashchange', () => {
  const h = location.hash.replace(/^#/, '');
  if (h === lastHash) return;
  lastHash = h;
  const r = hashToRoute(h);
  if (r && D) { ROUTE = r; render(); }
});

/* ---- small UI helpers ---- */
function toast(msg, kind) {
  const t = $('toast'); if (!t) return;
  t.textContent = msg; t.className = 'toast' + (kind ? ' ' + kind : ''); t.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(() => { t.hidden = true; }, 6000);
}
