/* Dashboard build engine: reads the workbook tabs (supplied by data.js) and applies the artifact rules,
   hierarchy and formats. Logic is unchanged from the original dashboard; only the sheet / drive / session
   objects it receives are local stand-ins (see data.js). */
function makeGsEngine(SpreadsheetApp, DriveApp, Utilities, Session) {

// ============================== CONFIG ======================================
const CONFIG = {
  TITLE: 'Engagement Leadership Dashboard',
  MANAGERS_TAB: 'EL Team Mapping',
  TEAM_TAB: 'EL Team Mapping',

  // --- Rules ---
  // Billings (by 'Billing Type'): Time and Materials -> Billings >= Bookings;
  // Fixed Deliverable / Fixed Capacity / Fixed Term -> Billings > Bookings;
  // blank or other types -> Billings >= Bookings, plus a data note.
  FIXED_TYPES: ['fixed deliverable', 'fixed capacity', 'fixed term'],
  TM_TYPES: ['time and materials', 'time materials', 't m'],
  EAC_UPPER: 1000,
  EAC_LOWER: -1000,

  // RAID Log: a Status equal to (or starting with) a RAID_CLOSED word is closed; anything else is open. Severity >= RAID_HIGH is High, >= RAID_MED is Medium, else Low.
  RAID_CLOSED: ['closed', 'resolved', 'completed', 'cancelled', 'canceled'],
  RAID_HIGH: 15,
  RAID_MED: 8
};

const RAID_TYPES = [['risk', 'Risk'], ['assumption', 'Assumption'], ['issue', 'Issue'], ['dependency', 'Dependency']];
const RAID_TYPE_ALIASES = { risk: 'risk', risks: 'risk', assumption: 'assumption', assumptions: 'assumption',
                            issue: 'issue', issues: 'issue', dependency: 'dependency', dependencies: 'dependency' };

const PS_COLS = ['Project Name', 'Start Date', 'Stage', 'Billing Type', 'Project Status', 'Project Status Notes'];

// Artifact definitions (display order = CATEGORIES order). `sheet` = tab name in the checklist workbook.
const ARTIFACTS = [
  // ---- Project Health ----
  { key: 'status',        title: 'Project Status (Yellow / Red)', short: 'Status Y/R',   sheet: 'Project Status',            rule: 'status_yr', cols: PS_COLS,
    ok: 'All Good!! Projects are not in amber or red status' },
  { key: 'war',           title: 'WAR Projects (At Risk)',       short: 'WAR',           sheet: 'Project Status',            rule: 'war', cols: PS_COLS,
    ok: 'All Good!! No Projects at WAR' },
  { key: 'raid', compact: true,          title: 'RAID Log',                     short: 'RAID',          sheet: 'RAID Log',                  rule: 'raid', unit: 'item',
    ok: 'All good!! No open RAID items to review' },
  // ---- Project Governance ----
  { key: 'crossed_end',   title: 'Projects Crossed End Date',    short: 'End Date',      sheet: 'Projects Crossed end date', rule: 'any',
    ok: 'Great Work!! No projects have crossed end date' },
  { key: 'overdue_start', title: 'Planned Overdue-Start',        short: 'Overdue Start', sheet: 'Planned Overdue-Start',     rule: 'any',
    ok: 'Great Work!! No projects are overdue start' },
  // ---- Resource Assignments ----
  { key: 'open_rr', compact: true,       title: 'Open Resource Requests',       short: 'Open RRs',      sheet: 'Open Resource Requests',    rule: 'any',
    ok: 'Great Work!! No open Request Requests for Review' },
  { key: 'asg_start',     title: 'Assignment Start Date',        short: 'Asgn Start',    sheet: 'Assignment Start Date',     rule: 'any',
    ok: 'Great Work!! No assignments starting before the project start date' },
  { key: 'asg_end', compact: true,       title: 'Assignment End Date',          short: 'Asgn End',      sheet: 'Assignment End Date',       rule: 'any',
    ok: 'Great Work!! No assignments ending after the project end date' },
  { key: 'rate_card', compact: true,     title: 'Rate Card Validation',         short: 'Rate Card',     sheet: 'Rate Card Validation',      rule: 'severity',
    sevCol: 'Status', unit: 'assignment', fullTitle: 'Rate Card Validation - all assignments',
    groupFull: true,
    cols: ['Project Name', 'Resource', 'Role', 'Assignment Start Date', 'Assignment End Date', 'Bill Rate', 'List Rate',
           'Opp OTD %', 'Expected Bill Rate', 'Rate Variance', 'Implied Discount %', 'Status', 'Finding'],
    reviewVal: 'review',
    ok: 'Great Work!! All rate cards are validated' },
  { key: 'fb_bill_rate', compact: true, title: 'FB Bill Rate Validation', short: 'FB Bill Rate', sheet: 'FB Bill Rate Validation', rule: 'severity',
    sevCol: 'Validation Result', unit: 'item', flagLabel: 'Fix required',
    needsSub: 'Validation Result = Fix required · fixed-bid assignments with a bill rate other than $0',
    groupFull: true,
    cols: ['Project Name', 'Account', 'Stage', 'Resource', 'Role', 'Assignment Name', 'Assignment Status', 'Is Billable',
           'Assignment Start', 'Assignment End', 'Bill Rate (should be 0)', 'Scheduled Hours', 'Validation Result',
           'Required Fix', 'Assignment Link', 'Project Link'],
    fullTitle: 'FB Bill Rate Validation - all fixed-bid projects',
    ok: 'All good!! No fixed-bid assignment carries a bill rate' },
  // ---- Finance ----
  { key: 'billings',      title: 'Project Billings Value',       short: 'Billings',      sheet: 'Project Billings',          rule: 'billings',
    ok: 'All good!! No action required' },
  { key: 'missed_ms',     title: 'Missed Milestone',             short: 'Milestones',    sheet: 'Missed milestone',          rule: 'any',
    ok: 'Great Work!! No missed milestones for your projects' },
  { key: 'po', compact: true,            title: 'Purchase Order Verification',  short: 'PO Verify',     sheet: 'PO',                        rule: 'severity',
    sevCol: 'Severity', unit: 'project', fullTitle: 'PO verification - all projects',
    cols: ['Project Name', 'Project ID', 'Stage', 'PO Uploaded', 'PO Received Date', 'Partner PO Uploaded', 'PO Status',
           'Budget PO # (Customer Reference)', 'Billing Method',
           'Customer Notes for Invoice', 'Invoice Config Check', 'Budget Check', 'Severity', 'Finding'],
    ok: 'Great Work!! All purchase orders are verified' },
  { key: 'eac',           title: 'EAC Variance',                 short: 'EAC',           sheet: 'EAC Variance',              rule: 'eac',
    ok: 'Excellent Work on keeping EAC on track for your projects' },
  { key: 'fb_margin', compact: true,     title: 'FB Margin',                    short: 'FB Margin',     sheet: 'FB Margin',                 rule: 'fb_margin',
    unit: 'project', tierCol: 'Margin Bridge', sortCol: 'Savings / (Loss) $',
    cols: ['Project Name', 'Margin Bridge', 'Sold Margin %', 'Current Planned Margin %', 'Margin Variance (pts)',
           'Savings / (Loss) $', 'Account', 'Billing Type', 'Stage', 'Start Date', 'End Date', 'Booking Amount',
           'Invoiced So Far', 'Budget Left', 'Sold Cost', 'Current Planned Cost', 'Actual Cost', 'Remaining Cost',
           'Forecasted Cost'],
    ok: 'Great Work!! All fixed-bid projects are holding or beating their sold margin' },
  // ---- Timecards ----
  { key: 'timecards',     title: 'Submitted Timecards Status',   short: 'Timecards',     sheet: 'Timecards',                 rule: 'severity',
    sevCol: 'Severity', unit: 'item', needsOnly: true,
    groupNeeds: true,
    groupView: 'table',
    cols: ['Project Name', 'Resource', 'Timecard', 'Week Start', 'Week End', 'TC Status', 'In Financials', 'Billed',
           'Classification', 'Severity', 'Notes'],
    exclude: { col: 'Check', values: ['Billing Gap'] },
    compact: true,
    ok: 'Great Work!! All timecards are clean' },
  { key: 'missed_tc',     title: 'Timecards Missed Submission',  short: 'Missed TC',     sheet: 'Missed Timecards',          rule: 'missed_tc',
    unit: 'missed day',
    cols: ['Project Name', 'Resource Name', 'Week Start', 'Week End', 'Date Timecard Not Submitted', 'Day',
           'Scheduled Hours', 'Gap Type', 'Timecard Status (Week)'],
    ok: 'Great Work!! No missed timecard submissions for your projects' },
  { key: 'fb_timecard', compact: true, title: 'FB Timecard Validation', short: 'FB Timecard', sheet: 'FB Timecard Validation', rule: 'severity',
    sevCol: 'Validation Result', unit: 'item', flagLabel: 'Fix required',
    needsSub: 'Validation Result = Fix required · fixed-bid timecards with a total billable amount other than $0',
    groupFull: true,
    cols: ['Project Name', 'Account', 'Stage', 'Resource', 'Assignment Status', 'Assignment Bill Rate', 'Timecard Name',
           'Timecard Status', 'Week Start', 'Week End', 'Total Hours', 'Timecard Bill Rate (should be 0)',
           'Total Billable Amount (should be 0)', 'Billed', 'Include In Financials', 'Validation Result',
           'Likely Root Cause', 'Required Fix', 'Timecard Link', 'Project Link'],
    fullTitle: 'FB Timecard Validation - all fixed-bid projects',
    ok: 'All good!! No fixed-bid timecard carries a billable amount' }
];

// Categories for the team member view (category -> clickable sub-categories).
const CATEGORIES = [
  { key: 'health', title: 'Project Health', artifacts: ['status', 'war', 'raid'] },
  { key: 'governance', title: 'Project Governance', artifacts: ['crossed_end', 'overdue_start'] },
  { key: 'resources', title: 'Resource Assignments', artifacts: ['open_rr', 'asg_start', 'asg_end', 'rate_card', 'fb_bill_rate'] },
  { key: 'finance', title: 'Finance', artifacts: ['billings', 'missed_ms', 'po', 'eac', 'fb_margin'] },
  { key: 'timecards', title: 'Timecards', artifacts: ['timecards', 'missed_tc', 'fb_timecard'] }
];
const CAT_OF = {}, CAT_TITLE = {};
CATEGORIES.forEach(c => { CAT_TITLE[c.key] = c.title; c.artifacts.forEach(k => { CAT_OF[k] = c.key; }); });

const MONEY_COLS = ['$ remaining', 'booking value', 'eac', 'eac variance', 'bookings', 'billings', 'milestone value', 'remaining',
                    'budget amount', 'in-month amount',
                    'booking amount', 'invoiced so far', 'budget left', 'sold cost', 'current planned cost', 'actual cost',
                    'remaining cost', 'forecasted cost', 'savings / (loss) $'];
const RATE_COLS = ['bill rate', 'list rate', 'expected bill rate', 'rate variance',
                   'bill rate (should be 0)', 'assignment bill rate', 'timecard bill rate (should be 0)',
                   'total billable amount (should be 0)'];
const NOTE_COLS = ['required fix', 'likely root cause'];
const ID_COLS = ['project id', 'timecard', 'budget po # (customer reference)', 'resource request'];
const SEV_COLS = ['status', 'severity', 'po status', 'validation result'];
const CHECK_COLS = ['invoice config check', 'budget check', 'hours check', 'rate check', 'finding'];
const SEV_VALUES = ['critical', 'warning', 'info', 'ok', 'skipped', 'fix required', 'all good'];
const SEV_FLAG = ['critical', 'warning', 'fix required'];
const SEV_CRIT = ['critical', 'fix required'];
const SEV_ORDER = { critical: 0, 'fix required': 0, warning: 1, info: 2, review: 2, ok: 3, 'all good': 3, skipped: 4 };
const sevRank_ = v => (norm_(v) in SEV_ORDER ? SEV_ORDER[norm_(v)] : 9);
const STATUS_FLAG = ['yellow', 'red', 'amber'];

// ============================== HELPERS =====================================
function norm_(s) {
  return String(s == null ? '' : s).normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}
function hnorm_(s) { return String(s == null ? '' : s).trim().toLowerCase().replace(/\s+/g, ' '); }
function slug_(s) { return norm_(s).replace(/ /g, '-') || 'x'; }
function isBlank_(v) { return v === null || v === undefined || v === ''; }
function plural_(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }

/** 8 -> '8h', 1.6 -> '1.6h', 1234.5 -> '1,234.5h' */
function hoursTxt_(v) {
  const t = fmtNum_(v, 2);
  return (t.indexOf('.') >= 0 ? t.replace(/0+$/, '').replace(/\.$/, '') : t) + 'h';
}

/** Thousands-separated, ROUND_HALF_UP; '-' only if the rounded value is non-zero. */
function fmtNum_(n, d) {
  const a = Math.abs(n), str = String(a);
  const r = str.indexOf('e') >= 0 ? a : Number(Math.round(Number(str + 'e' + d)) + 'e-' + d);
  const s = r.toFixed(d);
  const parts = s.split('.');
  const whole = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (n < 0 && Number(s) !== 0 ? '-' : '') + whole + (parts[1] ? '.' + parts[1] : '');
}

function num_(v) {
  if (typeof v === 'number') return isFinite(v) ? v : null;
  if (v === null || v === undefined) return null;
  const n = parseFloat(String(v).replace(/[,$]/g, '').trim());
  return isNaN(n) ? null : n;
}

function findSheet_(ss, wanted) {
  const w = norm_(wanted), sheets = ss.getSheets();
  for (const sh of sheets) if (norm_(sh.getName()) === w) return sh;
  for (const sh of sheets) {
    const n = norm_(sh.getName());
    if (n && (n.indexOf(w) === 0 || w.indexOf(n) === 0)) return sh;
  }
  return null;
}

/** Returns {hdr, rows} where rows are arrays of {v, f} cells. Header row = first row containing headerKey. */
function readTable_(sh, headerKey) {
  headerKey = headerKey || 'project name';
  const rng = sh.getDataRange();
  const vals = rng.getValues(), fmts = rng.getNumberFormats();
  for (let i = 0; i < Math.min(15, vals.length); i++) {
    if (vals[i].some(c => hnorm_(c) === headerKey)) {
      const hdrAll = vals[i].map(c => isBlank_(c) ? '' : String(c).trim());
      const keep = [];
      hdrAll.forEach((h, j) => { if (h) keep.push(j); });
      const rows = [];
      for (let r = i + 1; r < vals.length; r++) {
        const cells = keep.map(j => ({ v: vals[r][j], f: fmts[r][j] }));
        if (cells.some(c => !isBlank_(c.v))) rows.push(cells);
      }
      return { hdr: keep.map(j => hdrAll[j]), rows: rows };
    }
  }
  return { hdr: null, rows: [] };
}

function val_(c) { return c ? c.v : null; }

function col_(hdr, names) {
  const hn = (hdr || []).map(hnorm_);
  for (const n of [].concat(names)) { const i = hn.indexOf(n); if (i >= 0) return i; }
  return null;
}

function fmtCell_(cell, header, tz) {
  const v = val_(cell), h = hnorm_(header);
  if (isBlank_(v)) return { t: '', k: 'text' };
  if (v instanceof Date) return { t: Utilities.formatDate(v, tz, 'dd MMM yyyy'), k: 'date' };
  if (typeof v === 'boolean') return { t: v ? 'Yes' : 'No', k: 'text' };
  if (/ link$/.test(h) && typeof v === 'string' && /^https?:\/\//i.test(v.trim())) return { t: v.trim(), k: 'link' };
  if (NOTE_COLS.indexOf(h) >= 0) return { t: String(v), k: 'notes' };
  if (h === 'project status') return { t: String(v), k: 'status' };
  if (SEV_COLS.indexOf(h) >= 0 && SEV_VALUES.indexOf(norm_(v)) >= 0) return { t: String(v).trim(), k: 'sev' };
  if (CHECK_COLS.indexOf(h) >= 0)
    return SEV_VALUES.indexOf(norm_(v)) >= 0 ? { t: String(v).trim(), k: 'sev' } : { t: String(v), k: 'notes' };
  if (ID_COLS.indexOf(h) >= 0) return { t: String(v), k: 'text' };
  if (h === 'stage' || h === 'project stage') return { t: String(v), k: 'stage' };
  if (h === 'margin bridge') return { t: String(v).trim(), k: 'bridge' };
  if (h.indexOf('notes') >= 0) return { t: String(v), k: 'notes' };
  const n = (typeof v !== 'string' || /^[\s$,\-\d.]+$/.test(v)) ? num_(v) : null;
  if (n !== null && h.indexOf('%') >= 0) {
    const nf = (cell && cell.f) || '';
    const pct = (nf.indexOf('%') >= 0 || Math.abs(n) <= 10) ? (String(n).indexOf('e') >= 0 ? n * 100 : Number(String(n) + 'e2')) : n;
    return { t: fmtNum_(pct, 1) + '%', k: 'pct', neg: pct < 0 };
  }
  if (n !== null && RATE_COLS.indexOf(h) >= 0) {
    const s = '$' + fmtNum_(Math.abs(n), 2);
    return { t: n < 0 ? '-' + s : s, k: 'money', neg: n < 0 };
  }
  if (n !== null && MONEY_COLS.indexOf(h) >= 0) {
    const s = '$' + fmtNum_(Math.abs(n), 0);
    return { t: n < 0 ? '-' + s : s, k: 'money', neg: n < 0 };
  }
  if (n !== null) return { t: Number.isInteger(n) ? fmtNum_(n, 0) : fmtNum_(n, 2), k: 'num', neg: n < 0 };
  return { t: String(v), k: 'text' };
}

/** FB Margin 'Margin Bridge' -> 0 Critical, 1 Cost reduction needed, 2 Additional savings (good), 3 other. */
function fbTier_(v) {
  const t = norm_(v);
  return t.indexOf('critical') === 0 ? 0 : t.indexOf('cost reduction') >= 0 ? 1 : t.indexOf('saving') >= 0 ? 2 : 3;
}

/** Match sheet PM names to mapping names: exact (normalised), then token-prefix alias. */
function makeMatcher_(pmNames) {
  const pms = {};
  pmNames.forEach(n => { pms[norm_(n)] = n; });
  const cache = {}, aliases = {};
  const match = function (raw) {
    const key = norm_(raw);
    if (!key) return null;
    if (key in cache) return cache[key];
    let hit = pms[key] || null;
    if (!hit) {
      const t = key.split(' ');
      const candidates = [];
      for (const k of Object.keys(pms)) {
        const kt = k.split(' ');
        const short = kt.length <= t.length ? kt : t, long = kt.length <= t.length ? t : kt;
        if (short.length >= 2 && short.every((x, i) => long[i] === x)) candidates.push(pms[k]);
      }
      if (candidates.length > 1) throw new Error('Ambiguous project-manager alias: ' + raw);
      if (candidates.length) { hit = candidates[0]; aliases[String(raw).trim()] = hit; }
    }
    cache[key] = hit;
    return hit;
  };
  match.aliases = aliases;
  return match;
}

// ============================== HIERARCHY ===================================
function loadHierarchy_(onlyManagers, notes) {
  const ss = SpreadsheetApp.openById('mapping');
  const ws = findSheet_(ss, 'EL Team Mapping');
  if (!ws) throw new Error('EL Team Mapping tab not found');
  const t = readTable_(ws, 'reporting manager name');
  const cols = ['reporting manager name', 'reportee’s name', 'reportee’s region', 'reporting manager’s region'].map(x => col_(t.hdr, x));
  if (cols.some(x => x === null)) throw new Error('EL Team Mapping required columns missing');
  const groups = {}, regions = {}, valid = {us:'US', india:'India', latam:'Latam'};
  t.rows.forEach(r => {
    const [m, pm, pr, mr] = cols.map(i => String(val_(r[i]) || '').trim());
    if (!pm && !pr && !mr) return;
    if (!m || !pm || !pr || !mr) throw new Error('Incomplete EL Team Mapping row; correct source before building');
    const region = valid[norm_(mr)];
    if (!region) throw new Error('Unrecognized manager region: ' + mr);
    if (regions[m] && regions[m] !== region) throw new Error('Conflicting manager regions: ' + m);
    regions[m] = region;
    if (!groups[m]) groups[m] = [];
    if (!groups[m].includes(pm)) groups[m].push(pm);
  });
  // A manager who also runs projects is listed in their own team.
  const selfLed = Object.keys(groups).find(m => norm_(m) === 'avery collins');
  if (selfLed && !groups[selfLed].includes(selfLed)) groups[selfLed].push(selfLed);
  let names = Object.keys(groups);
  if (onlyManagers && onlyManagers.length) {
    const want = onlyManagers.map(norm_); names = names.filter(x => want.includes(norm_(x)));
    if (!names.length) throw new Error('Requested manager not found');
  }
  return names.map(name => ({name: name, region: regions[name], pms: groups[name]}));
}

// ============================== BUILD =======================================
function masterModifiedIso_() {
  try {
    const d = DriveApp.getFileById('checklist').getLastUpdated();
    return d && !isNaN(d.getTime()) ? d.toISOString() : null;
  } catch (e) {
    return null;
  }
}
function buildData_(onlyManagers) {
  const masterModifiedIso = masterModifiedIso_();
  const flatCats = [].concat.apply([], CATEGORIES.map(c => c.artifacts)), artKeys = ARTIFACTS.map(a => a.key);
  if (flatCats.join(',') !== artKeys.join(','))
    throw new Error('CATEGORIES must list every artifact exactly once, in ARTIFACTS order. categories=' + flatCats + ' artifacts=' + artKeys);
  const notes = [];
  const addNote = n => { if (notes.indexOf(n) < 0) notes.push(n); };
  const groups = loadHierarchy_(onlyManagers, notes);
  let pmNames = Array.from(new Set([].concat.apply([], groups.map(g => g.pms)))).sort();
  let match = makeMatcher_(pmNames);

  const ss = SpreadsheetApp.openById('checklist');
  const tz = ss.getSpreadsheetTimeZone() || Session.getScriptTimeZone();
  const sheetNames = ss.getSheets().map(s => s.getName());

  // Load each referenced tab once
  const sheets = {};
  ARTIFACTS.forEach(a => {
    if (a.sheet in sheets) return;
    const ws = findSheet_(ss, a.sheet);
    if (!ws) {
      sheets[a.sheet] = null;
      addNote("Sheet '" + a.sheet + "' not found in checklist (found: " + sheetNames.join(', ') + "). Artifact shown as 'Data missing'.");
      return;
    }
    let tb = readTable_(ws);
    if (tb.hdr === null) {
      addNote("Sheet '" + ws.getName() + "' is empty (no header/rows). Treated as no projects for every PM.");
      tb = { hdr: [], rows: [] };
    } else if (!tb.rows.length) {
      addNote("Sheet '" + ws.getName() + "' has headers but no data rows.");
    }
    sheets[a.sheet] = { name: ws.getName(), hdr: tb.hdr, rows: tb.rows };
  });

  // Only named Project Status projects establish reportee eligibility.
  const elig = sheets['Project Status'];
  if (!elig || !elig.hdr.length) throw new Error('Project Status missing or empty; cannot determine reportee eligibility');
  const emi = col_(elig.hdr, 'project manager'), epi = col_(elig.hdr, 'project name');
  if (emi === null || epi === null) throw new Error('Project Status requires Project Manager and Project Name columns');
  const projectFields = ['project name', 'project status', 'start date', 'project end date', 'billing type'];
  const projectIndices = projectFields.map(x => col_(elig.hdr, x));
  projectFields.forEach((label, i) => { if (projectIndices[i] === null) notes.push("Project list: column '" + label + "' missing in Project Status; shown blank."); });
  const eligible = new Set(elig.rows.filter(r => val_(r[epi])).map(r => match(val_(r[emi]))));
  groups.forEach(g => {
    const omitted = g.pms.filter(x => !eligible.has(x));
    if (omitted.length) notes.push('No Project Status project; omitted from ' + g.name + ': ' + omitted.join(', '));
    g.pms = g.pms.filter(x => eligible.has(x));
  });
  pmNames = Array.from(new Set([].concat.apply([], groups.map(g => g.pms)))).sort();
  match = makeMatcher_(pmNames);

  // Project Status lookup (for EAC check join)
  const statusLookup = {};
  const ps = sheets['Project Status'];
  if (ps) {
    const ipn = col_(ps.hdr, 'project name'), ist = col_(ps.hdr, 'project status'), inote = col_(ps.hdr, 'project status notes');
    ps.rows.forEach(r => {
      statusLookup[norm_(val_(r[ipn]))] = [ist !== null ? val_(r[ist]) : null, inote !== null ? val_(r[inote]) : null];
    });
  }

  function pmRows(sheetKey, pm) {
    const s = sheets[sheetKey];
    if (!s || !s.hdr.length) return { h: [], rows: [] };
    const ipm = col_(s.hdr, 'project manager');
    if (ipm === null) { addNote("Sheet '" + s.name + "' has no 'Project Manager' column."); return { h: s.hdr, rows: [] }; }
    return { h: s.hdr, rows: s.rows.filter(r => match(val_(r[ipm])) === pm) };
  }

  function table(h, rows, cols, sheetName) {
    const keep = [];
    (cols || []).forEach(c => {
      const j = col_(h, hnorm_(c));
      if (j === null) addNote("Column '" + c + "' not found in sheet '" + sheetName + "'; it is omitted from that artifact.");
      else if (keep.indexOf(j) < 0) keep.push(j);
    });
    h.forEach((x, j) => { if (keep.indexOf(j) < 0 && hnorm_(x) !== 'project manager') keep.push(j); });
    return { columns: keep.map(j => h[j]), kinds: [], rows: rows.map(r => keep.map(j => fmtCell_(r[j], h[j], tz))) };
  }

  const billTxt = 'Time and Materials: Billings >= Bookings; Fixed Deliverable / Fixed Capacity / Fixed Term: Billings > Bookings';
  const ruleText = {
    any: 'Any project listed for this PM',
    status_yr: 'Project Status is Yellow or Red',
    war: "Stage is 'At Risk'",
    eac: 'EAC Variance > ' + fmtNum_(CONFIG.EAC_UPPER, 0) + ' or < ' + fmtNum_(CONFIG.EAC_LOWER, 0),
    billings: billTxt,
    raid: 'RAID item Status is not Closed (Open / In Progress); Severity >= ' + CONFIG.RAID_HIGH + ' = High',
    missed_tc: "Any day a resource on the PM's projects has no timecard hours (one row per missed day)",
    fb_margin: "Margin Bridge is 'Critical - cost reduction needed' or 'Cost reduction needed'"
  };
  const rtext = a => a.rule === 'severity' ? a.sevCol + ' is ' + (a.flagLabel || 'Critical or Warning') +
    (a.exclude ? ' (' + a.exclude.col + " '" + a.exclude.values.join(', ') + "' excluded)" : '') : ruleText[a.rule];

  /** Only the listed columns, in order. 'Rate Variance' = Bill Rate - Expected Bill Rate (display only). */
  function pick(h, rows, cols, sheetName) {
    const outCols = [], idx = [];
    cols.forEach(c => {
      if (c === 'Rate Variance') {
        const ib = col_(h, 'bill rate'), ie = col_(h, 'expected bill rate');
        if (ib !== null && ie !== null) { outCols.push(c); idx.push({ v: [ib, ie] }); }
        return;
      }
      const j = col_(h, hnorm_(c));
      if (j === null) { addNote("Column '" + c + "' not found in sheet '" + sheetName + "'; it is omitted from that artifact."); return; }
      outCols.push(h[j]); idx.push(j);
    });
    const cell = (r, j) => {
      if (typeof j === 'object') {
        const b = num_(val_(r[j.v[0]])), e = num_(val_(r[j.v[1]]));
        if (b === null || e === null) return { t: '', k: 'text' };
        const d = b - e, t = fmtNum_(Math.abs(d), 2);
        if (t === '0.00') return { t: '—', k: 'num' };
        return { t: (d > 0 ? '+' : '-') + '$' + t, k: 'money', neg: d < 0 };
      }
      return fmtCell_(r[j], h[j], tz);
    };
    return { columns: outCols, rows: rows.map(r => idx.map(j => cell(r, j))) };
  }

  function sevCounts(rows, si) {
    const c = {}, order = [];
    rows.forEach(r => {
      const k = isBlank_(val_(r[si])) ? 'Blank' : String(val_(r[si])).trim();
      if (!(k in c)) { c[k] = 0; order.push(k); }
      c[k]++;
    });
    return order.sort((x, y) => sevRank_(x) - sevRank_(y)).map(k => [k, c[k]]);
  }

  function pluralItem_(n) { return n + ' item' + (n !== 1 ? 's' : ''); }

  /** RAID Log: project -> Risk / Assumption / Issue / Dependency drill-down. */
  function buildRaid_(pm, art, s, a) {
    const pr = pmRows(a.sheet, pm), h = pr.h, rows = pr.rows;
    if (s.hdr.length && col_(h, 'raid type') === null) {
      addNote("Sheet '" + s.name + "' has no 'RAID Type' column; artifact shown as 'Data missing'.");
      art.state = 'missing'; art.count = 0;
      art.sections.push({ title: '', empty: "Data missing: no 'RAID Type' column in '" + s.name + "'." });
      return;
    }
    const ix = {};
    ['project name', 'project id', 'project stage', 'raid type', 'raid number', 'name', 'description', 'mitigation / action plan',
     'likelihood', 'impact', 'priority', 'severity', 'status', 'date raised', 'closed date', 'owner', 'linked risk / issue', 'comments']
      .forEach(k => { ix[k] = col_(h, k); });
    const g = (r, k, header) => ix[k] !== null ? fmtCell_(r[ix[k]], header, tz).t : '';
    const projects = {}, order = [];
    const psr = pmRows('Project Status', pm), psh = psr.h;
    const ipn = col_(psh, 'project name'), ist = col_(psh, ['stage', 'project stage']);
    psr.rows.forEach(r => {
      const nm = isBlank_(val_(r[ipn])) ? '' : String(val_(r[ipn])).trim();
      if (nm && !(norm_(nm) in projects)) {
        projects[norm_(nm)] = { name: nm, id: '', stage: ist !== null ? fmtCell_(r[ist], 'Stage', tz).t : '', items: [] };
        order.push(norm_(nm));
      }
    });
    rows.forEach(r => {
      const nm = isBlank_(val_(r[ix['project name']])) ? '' : String(val_(r[ix['project name']])).trim();
      const t = RAID_TYPE_ALIASES[norm_(val_(r[ix['raid type']]))] || null;
      if (t === null) {
        addNote("RAID Log: row " + (g(r, 'raid number', 'RAID Number') || '?') + " (" + (nm || 'no project') + ") has RAID Type '" +
          (isBlank_(val_(r[ix['raid type']])) ? 'blank' : val_(r[ix['raid type']])) +
          "', which is not Risk / Assumption / Issue / Dependency; row ignored.");
        return;
      }
      const k = norm_(nm);
      if (!(k in projects)) {
        projects[k] = { name: nm, id: '', stage: g(r, 'project stage', 'Stage'), items: [] };
        order.push(k);
        addNote("RAID Log: project '" + nm + "' (" + pm + ") is not in the Project Status sheet; listed from the RAID Log.");
      }
      const pj = projects[k];
      pj.id = pj.id || g(r, 'project id', 'Project ID');
      pj.stage = pj.stage || g(r, 'project stage', 'Stage');
      const sev = ix['severity'] !== null ? num_(val_(r[ix['severity']])) : null;
      const stN = ix['status'] !== null ? norm_(val_(r[ix['status']])) : '';
      const isOpen = ix['status'] !== null ? !CONFIG.RAID_CLOSED.some(c => stN === c || stN.indexOf(c + ' ') === 0) : true;
      const band = sev === null ? '' : sev >= CONFIG.RAID_HIGH ? 'high' : sev >= CONFIG.RAID_MED ? 'med' : 'low';
      pj.items.push({ type: t, open: isOpen, band: band, _sev: sev, num: g(r, 'raid number', 'RAID Number'),
        name: g(r, 'name', 'Name'), desc: g(r, 'description', 'Description'),
        plan: g(r, 'mitigation / action plan', 'Mitigation / Action Plan'),
        status: g(r, 'status', 'Status'), sev: g(r, 'severity', 'Severity'), lik: g(r, 'likelihood', 'Likelihood'),
        imp: g(r, 'impact', 'Impact'), pri: g(r, 'priority', 'Priority'), raised: g(r, 'date raised', 'Date Raised'),
        closed: g(r, 'closed date', 'Closed Date'), owner: g(r, 'owner', 'Owner'),
        linked: g(r, 'linked risk / issue', 'Linked Risk / Issue'), comments: g(r, 'comments', 'Comments') });
    });
    let totOpen = 0, totAll = 0, totHigh = 0;
    const byType = {};
    RAID_TYPES.forEach(([t]) => { byType[t] = { open: 0, total: 0 }; });
    const out = order.map(k => {
      const pj = projects[k], by = {};
      RAID_TYPES.forEach(([t]) => {
        const its = pj.items.filter(i => i.type === t).sort((x, y) => {
          if (x.open !== y.open) return x.open ? -1 : 1;
          const sx = x._sev === null ? -1 : x._sev, sy = y._sev === null ? -1 : y._sev;
          if (sx !== sy) return sy - sx;
          const nx = norm_(x.num), ny = norm_(y.num);
          return nx < ny ? -1 : nx > ny ? 1 : 0;
        });
        by[t] = its;
        byType[t].open += its.filter(i => i.open).length;
        byType[t].total += its.length;
      });
      const nOpen = pj.items.filter(i => i.open).length, nHigh = pj.items.filter(i => i.open && i.band === 'high').length;
      totOpen += nOpen; totAll += pj.items.length; totHigh += nHigh;
      const counts = {}, items = {};
      RAID_TYPES.forEach(([t]) => {
        counts[t] = { open: by[t].filter(i => i.open).length, total: by[t].length };
        items[t] = by[t].map(i => { const c = Object.assign({}, i); delete c.type; delete c._sev; return c; });
      });
      return { name: pj.name, id: pj.id, stage: pj.stage, open: nOpen, total: pj.items.length, high: nHigh, counts: counts, items: items };
    });
    out.sort((x, y) => {
      if (x.high !== y.high) return y.high - x.high;
      if (x.open !== y.open) return y.open - x.open;
      const nx = norm_(x.name), ny = norm_(y.name);
      return nx < ny ? -1 : nx > ny ? 1 : 0;
    });
    const withRaid = out.filter(p => p.total).length;
    const summary = totOpen + ' open of ' + pluralItem_(totAll) + ' · ' + withRaid + ' of ' + out.length +
      ' project' + (out.length !== 1 ? 's' : '') + ' have RAID logged';
    const label = {}; RAID_TYPES.forEach(([t, l]) => { label[t] = l; });
    const flat = [];
    out.forEach(p => RAID_TYPES.forEach(([t]) => p.items[t].forEach(i => {
      if (i.open) flat.push([{ t: p.name, k: 'text' }, { t: label[t], k: 'text' }, { t: i.num, k: 'text' },
        { t: i.name, k: 'text' }, { t: i.status, k: 'text' }, { t: i.sev, k: 'num' }]);
    })));
    art.sections.push({ title: 'Open RAID items', check: true, sub: ruleText.raid,
      columns: ['Project Name', 'RAID Type', 'RAID #', 'Name', 'Status', 'Severity'], rows: flat, empty: a.ok });
    art.raid = { projects: out, byType: byType, totals: { open: totOpen, total: totAll, high: totHigh, projects: out.length, withRaid: withRaid } };
    art.count = totOpen; art.total = totAll; art.crit = totHigh; art.warn = totOpen - totHigh; art.summary = summary;
    art.state = totOpen ? 'flag' : 'ok';
  }

  const pms = {};
  pmNames.forEach(pm => {
    const arts = [];
    ARTIFACTS.forEach(a => {
      const s = sheets[a.sheet];
      const art = { key: a.key, title: a.title, short: a.short, sheet: s ? s.name : a.sheet,
                    rule: rtext(a), ok: a.ok, unit: a.unit || 'project', sections: [] };
      if (!s) {
        art.state = 'missing'; art.count = 0;
        art.sections.push({ title: '', empty: "Data missing: sheet '" + a.sheet + "' not found." });
        arts.push(art); return;
      }
      const pr = pmRows(a.sheet, pm), h = pr.h;
      let rows = pr.rows;
      if (a.exclude) {
        const ie = col_(h, hnorm_(a.exclude.col));
        if (ie === null) addNote("Sheet '" + s.name + "' has no '" + a.exclude.col + "' column; no rows were excluded.");
        else { const drop = a.exclude.values.map(norm_); rows = rows.filter(r => drop.indexOf(norm_(val_(r[ie]))) < 0); }
      }
      if (a.rule === 'status_yr') {
        const i = col_(h, 'project status');
        rows = rows.filter(r => i !== null && STATUS_FLAG.indexOf(norm_(val_(r[i]))) >= 0);
      } else if (a.rule === 'war') {
        const i = col_(h, ['stage', 'project stage']);
        rows = rows.filter(r => i !== null && norm_(val_(r[i])) === 'at risk');
      } else if (a.rule === 'billings') {
        const ib = col_(h, 'bookings'), il = col_(h, 'billings');
        const it = col_(h, ['billing type', 'project type']), ipn = col_(h, 'project name');
        if (it === null) addNote("Sheet '" + s.name + "' has no 'Billing Type' column; Billings >= Bookings applied to every project.");
        rows = rows.filter(r => {
          const b = num_(val_(r[ib])), l = num_(val_(r[il]));
          if (b === null || l === null) return false;
          const t = it === null ? '' : norm_(val_(r[it]));
          if (CONFIG.FIXED_TYPES.indexOf(t) >= 0) return l > b;
          if (it !== null && CONFIG.TM_TYPES.indexOf(t) < 0)
            addNote("Project Billings: '" + val_(r[ipn]) + "' (" + pm + ") has Billing Type '" + (val_(r[it]) || 'blank') + "'; the T&M rule (Billings >= Bookings) was applied.");
          return l >= b;
        });
      }

      if (a.rule === 'raid') { buildRaid_(pm, art, s, a); arts.push(art); return; }
      if (a.rule === 'severity') {
        const si = col_(h, hnorm_(a.sevCol));
        if (si === null) {
          addNote("Sheet '" + s.name + "' has no '" + a.sevCol + "' column; artifact shown as 'Data missing'.");
          art.state = 'missing'; art.count = 0;
          art.sections.push({ title: '', empty: "Data missing: no '" + a.sevCol + "' column in '" + s.name + "'." });
          arts.push(art); return;
        }
        const flagged = rows.filter(r => SEV_FLAG.indexOf(norm_(val_(r[si]))) >= 0)
          .sort((x, y) => sevRank_(val_(x[si])) - sevRank_(val_(y[si])));
        const counts = sevCounts(rows, si);
        const nCrit = flagged.filter(r => SEV_CRIT.indexOf(norm_(val_(r[si]))) >= 0).length;
        const summary = rows.length + ' ' + a.unit + (rows.length !== 1 ? 's' : '') + ' checked' +
          (counts.length ? ' · ' + counts.map(kv => kv[1] + ' ' + kv[0]).join(' · ') : '');
        const grp = { group: 'Project Name', groupSev: a.sevCol };
        if (a.groupView) grp.groupView = a.groupView;
        if (a.compact) grp.compact = true;
        art.sections.push(Object.assign({ title: 'Needs action', check: true, sub: a.needsSub || (a.sevCol + ' = Critical or Warning · Critical first') },
          pick(h, flagged, a.cols, s.name), { empty: a.ok }, a.groupNeeds ? grp : {}));
        if (!a.needsOnly) {
          art.sections.push(Object.assign({ title: a.fullTitle, na: true, sub: summary }, pick(h, rows, a.cols, s.name),
            { empty: "No rows for this team member in the '" + s.name + "' sheet." }, a.groupFull ? grp : {}));
        }
        art.count = flagged.length; art.total = rows.length; art.crit = nCrit; art.warn = flagged.length - nCrit;
        art.summary = summary; art.state = flagged.length ? 'flag' : 'ok';
        if (a.reviewVal) art.review = rows.filter(r => norm_(val_(r[si])) === a.reviewVal).length;
      } else if (a.rule === 'missed_tc') {
        const sec = pick(h, rows, a.cols, s.name);
        const ip = col_(h, 'project name'), ir = col_(h, 'resource name'), ih = col_(h, 'scheduled hours');
        const projs = new Set(), res = new Set(); let hrs = 0;
        rows.forEach(r => {
          if (ip !== null) projs.add(norm_(val_(r[ip])));
          if (ip !== null && ir !== null) res.add(norm_(val_(r[ip])) + '\u0001' + norm_(val_(r[ir])));
          if (ih !== null) hrs += num_(val_(r[ih])) || 0;
        });
        const idt = col_(h, 'date timecard not submitted');
        if (ip !== null && ir !== null && idt !== null) {
          const seen = new Map();
          rows.forEach(r => {
            const k = String(isBlank_(val_(r[ip])) ? '' : val_(r[ip])).trim() + '\u0001' + String(isBlank_(val_(r[ir])) ? '' : val_(r[ir])).trim();
            if (!seen.has(k)) seen.set(k, []);
            seen.get(k).push(fmtCell_(r[idt], 'Date', tz).t);
          });
          seen.forEach((ds, k) => {
            const u = new Set(ds).size, pr = k.split('\u0001');
            if (ds.length !== u) notes.push("Missed Timecards: '" + pr[1] + "' on '" + pr[0] + "' (" + pm + ") has " + ds.length + ' rows for ' + u +
              ' dates (same date listed more than once, e.g. several assignments); shown as listed.');
          });
        }
        const pl = (n, w) => n + ' ' + w + (n !== 1 ? 's' : '');
        const summary = rows.length ? pl(rows.length, 'missed day') + ' · ' + pl(res.size, 'resource') + ' · ' + pl(projs.size, 'project') +
          ' · ' + hoursTxt_(hrs) + ' scheduled' : '';
        art.sections.push(Object.assign({ title: 'Needs action', check: true, sub: 'Grouped by project, then resource' }, sec,
          { empty: a.ok, group: 'Project Name', group2: 'Resource Name', groupSum: 'Scheduled Hours', groupTag: 'Gap Type',
            groupView: 'cards' }));
        art.count = rows.length; art.summary = summary; art.state = rows.length ? 'flag' : 'ok';
      } else if (a.rule === 'fb_margin') {
        // One table per team member: Critical, then Cost reduction needed (worst loss first), then Additional savings
        const it = col_(h, hnorm_(a.tierCol)), isv = col_(h, hnorm_(a.sortCol));
        if (it === null) {
          addNote("Sheet '" + s.name + "' has no '" + a.tierCol + "' column; artifact shown as 'Data missing'.");
          art.state = 'missing'; art.count = 0;
          art.sections.push({ title: '', empty: "Data missing: no '" + a.tierCol + "' column in '" + s.name + "'." });
          arts.push(art); return;
        }
        const ipn = col_(h, 'project name');
        const tier = r => fbTier_(val_(r[it]));
        const sav = r => (isv !== null ? num_(val_(r[isv])) : null) || 0;
        const nm = r => norm_(val_(r[ipn]));
        const cmp = (x, y) => (x < y ? -1 : x > y ? 1 : 0);
        rows.forEach(r => {
          if (tier(r) === 3) addNote("FB Margin: '" + val_(r[ipn]) + "' (" + pm + ") has Margin Bridge '" + (val_(r[it]) || 'blank') +
            "'; not recognised, listed with the good projects and not flagged.");
        });
        const bad = rows.filter(r => tier(r) < 2).sort((x, y) => tier(x) - tier(y) || sav(x) - sav(y) || cmp(nm(x), nm(y)));
        const good = rows.filter(r => tier(r) >= 2).sort((x, y) => tier(x) - tier(y) || sav(y) - sav(x) || cmp(nm(x), nm(y)));
        const nCrit = bad.filter(r => tier(r) === 0).length, nGood = good.filter(r => tier(r) === 2).length;
        const net = rows.reduce((t, r) => t + sav(r), 0);
        const parts = [plural_(rows.length, 'FB project')];
        if (nCrit) parts.push(nCrit + ' Critical');
        if (bad.length - nCrit) parts.push((bad.length - nCrit) + ' Cost reduction needed');
        if (nGood) parts.push(nGood + ' Additional savings');
        if (isv !== null) parts.push((net >= 0 ? 'Net savings ' : 'Net loss ') + '$' + fmtNum_(Math.abs(net), 0));
        const noneMsg = "No fixed-bid projects for this team member in the '" + s.name + "' sheet.";
        art.sections.push(Object.assign({ title: 'Needs action', check: true, tierCol: a.tierCol,
          sub: 'Critical - cost reduction needed, then Cost reduction needed · biggest loss first' },
          pick(h, bad, a.cols, s.name), { empty: rows.length ? a.ok : noneMsg }));
        art.sections.push(Object.assign({ title: 'Good - Additional savings', na: true, tierCol: a.tierCol,
          sub: 'Margin Bridge = Additional savings · biggest savings first' },
          pick(h, good, a.cols, s.name), { empty: rows.length ? 'No projects with additional savings.' : noneMsg }));
        art.count = bad.length; art.total = rows.length; art.crit = nCrit; art.warn = bad.length - nCrit;
        art.summary = rows.length ? parts.join(' · ') : ''; art.state = bad.length ? 'flag' : 'ok';
      } else if (a.rule === 'eac') {
        let iv = col_(h, 'eac variance');
        if (iv === null && h.length > 6) iv = 6; // Column G per requirements
        const rep = table(h, rows, null, s.name);
        art.sections.push(Object.assign({ title: 'EAC Variance Report', na: true, sub: 'All projects for this PM in the EAC Variance sheet' }, rep,
          { empty: 'No projects listed for this PM in the EAC Variance sheet.' }));
        const ipn = col_(h, 'project name'), ipct = col_(h, 'eac variance %');
        const chk = [];
        rows.forEach(r => {
          const v = iv !== null ? num_(val_(r[iv])) : null;
          if (v !== null && (v > CONFIG.EAC_UPPER || v < CONFIG.EAC_LOWER)) {
            const key = norm_(val_(r[ipn])), found = key in statusLookup;
            const st = found ? statusLookup[key][0] : null, note = found ? statusLookup[key][1] : null;
            chk.push([
              fmtCell_(r[ipn], 'Project Name', tz),
              fmtCell_(r[iv], 'EAC Variance', tz),
              ipct !== null ? fmtCell_(r[ipct], 'EAC Variance %', tz) : { t: '', k: 'text' },
              { t: !isBlank_(st) ? String(st) : (found ? '' : 'Not found in Project Status sheet'), k: !isBlank_(st) ? 'status' : 'text' },
              { t: isBlank_(note) ? '' : String(note), k: 'notes' }
            ]);
          }
        });
        art.sections.push({ title: 'EAC Variance Check', check: true, sub: ruleText.eac + ' - with Project Status and Notes',
          columns: ['Project Name', 'EAC Variance', 'EAC Variance %', 'Project Status', 'Project Status Notes'],
          rows: chk, empty: a.ok });
        art.count = chk.length; art.total = rows.length; art.state = chk.length ? 'flag' : 'ok';
      } else {
        const tb = table(h, rows, a.cols, s.name);
        art.sections.push(Object.assign({ title: '', sub: '', check: true }, tb, { empty: a.ok }));
        art.count = rows.length; art.state = rows.length ? 'flag' : 'ok';
      }
      arts.push(art);
    });

    arts.forEach((art, i) => { if (ARTIFACTS[i].compact) art.sections.forEach(sec => { sec.compact = true; }); });
    const projectRows = pmRows('Project Status', pm).rows.filter(r => val_(r[epi]));
    const projects = projectRows.map(row => projectFields.map((name, j) => projectIndices[j] !== null
      ? fmtCell_(row[projectIndices[j]], name, tz) : {t: '', k: 'text'}));
    const portfolio = projectRows.length;
    const fp = new Set();
    arts.filter(a => a.state === 'flag').forEach(a => {
      a.sections.filter(sec => sec.check).forEach(sec => (sec.rows || []).forEach(r => fp.add(r[0].t)));
    });
    pms[slug_(pm)] = { name: pm, artifacts: arts, portfolio: portfolio, projects: projects,
      flags: arts.filter(a => a.state === 'flag').length,
      items: arts.reduce((s, a) => s + a.count, 0),
      flaggedProjects: fp.size };
  });

  Object.keys(match.aliases).sort().forEach(raw =>
    notes.push("Name alias: '" + raw + "' in the checklist was matched to '" + match.aliases[raw] + "' from the team mapping."));
  Object.keys(pms).forEach(id => {
    const p = pms[id];
    if (p.portfolio === 0 && p.items === 0) notes.push("'" + p.name + "' has no rows in any checklist sheet (check name spelling).");
  });

  const managers = groups.map(g => {
    g.pms.forEach(p => { (pms[slug_(p)].managers = pms[slug_(p)].managers || []).push(g.name); });
    return { id: slug_(g.name), name: g.name, region: g.region, pms: g.pms.map(slug_) };
  });

  // Full source sheets, not filtered by mapped reportees.
  function executiveTable(name, fields) {
    const src = sheets[name];
    if (!src || !src.hdr.length) throw new Error('Executive overview: missing sheet ' + name);
    const idx = fields.map(f => col_(src.hdr, f));
    const missing = fields.filter((f, i) => idx[i] === null);
    if (missing.length) throw new Error('Executive overview: missing columns in ' + name + ': ' + missing.join(', '));
    return { hdr: src.hdr, idx: idx, rows: src.rows.filter(r => val_(r[idx[0]])) };
  }
  const pfields = ['project name', 'project manager', 'stage', 'start date', 'project end date', 'billing type', 'project status notes', 'project status'];
  const ef = ['project name', 'project manager', 'project start date', 'project end date', 'booking value', 'eac', 'eac variance', 'eac variance %'];
  const pp = executiveTable('Project Status', pfields), ee = executiveTable('EAC Variance', ef);
  const red = pp.rows.filter(r => norm_(val_(r[pp.idx[7]])) === 'red').map(r => pp.idx.slice(0, 7).map(i => fmtCell_(r[i], pp.hdr[i], tz)));
  let invalid = 0;
  const eac = [];
  ee.rows.forEach(r => { const value = num_(val_(r[ee.idx[6]])); if (value === null) { invalid++; return; }
    if (value !== 0) eac.push({value: value, cells: ee.idx.map(i => fmtCell_(r[i], ee.hdr[i], tz))}); });
  eac.sort ( (a, b) => b.value - a.value );
  const tmTypes = ['time and materials', 'time and material'], fixedTypes = ['fixed capacity', 'fixed term', 'fixed deliverable', 'fixed deliverables'];
  const executive = {tm: pp.rows.filter(r => tmTypes.includes(norm_(val_(r[pp.idx[5]])))).length,
    fixed: pp.rows.filter(r => fixedTypes.includes(norm_(val_(r[pp.idx[5]])))).length, red: red,
    over: eac.filter(x => x.value > 0), under: eac.filter(x => x.value < 0), invalid: invalid,
    otherBilling: pp.rows.filter(r => !tmTypes.concat(fixedTypes).includes(norm_(val_(r[pp.idx[5]])))).length};

  const generatedAt = new Date();
  return {
    meta: {
      title: CONFIG.TITLE,
      generated: Utilities.formatDate(generatedAt, Session.getScriptTimeZone(), 'dd MMM yyyy, HH:mm'),
      generatedIso: generatedAt.toISOString(),
      masterModifiedIso: masterModifiedIso,
      checklist: '#',
      mapping: '#',
      rules: ARTIFACTS.map((a, i) => ({ n: i + 1, title: a.title, sheet: a.sheet, rule: rtext(a), ok: a.ok, cat: CAT_TITLE[CAT_OF[a.key]] }))
    },
    categories: CATEGORIES.map(c => ({ key: c.key, title: c.title, artifacts: c.artifacts.slice() })),
    artifacts: ARTIFACTS.map(a => ({ key: a.key, title: a.title, short: a.short, cat: CAT_OF[a.key] })),
    managers: managers, pms: pms, notes: notes, executive: executive
  };
}

return { buildData_: buildData_ };
}
