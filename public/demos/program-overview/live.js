/* Simulated "living data" for the Program Overview demo.
   The original Refresh button queried the team's connected sources and saved a shared snapshot.
   This demo has no connectors, no database and no network calls: pressing Refresh plays the same progress states,
   then generates a new set of random sample data client-side (new seed) and hands it to the page to re-render.
   The helpers that describe "what changed" (facts, diff) are the original logic, unchanged. */
const Live = (() => {
  const YEAR = TODAY.getFullYear();
  const STEPS = [['projects', 'projects and dates'], ['crew', 'teams'], ['deals', 'open deals'], ['booked', `${YEAR} bookings`], ['billed', 'billing to date'], ['invoiced', `${YEAR} invoicing`]];
  let snap = null;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const when = ts => new Date(ts).toLocaleString('en-GB', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'});
  const money = n => '$' + Math.round(n).toLocaleString('en-US');
  const clone = o => JSON.parse(JSON.stringify(o));

  /* Demo stub: nothing is stored, so there is never a saved snapshot to load. */
  async function load() { return null; }

  /* Simulated refresh: short pause per step, then a new random seed. */
  async function refresh(progress) {
    progress(0, STEPS.length);
    for (let i = 0; i < STEPS.length; i++) { await sleep(380 + Math.random() * 220); progress(i + 1, STEPS.length); }
    const seed = (Math.random() * 2 ** 31) >>> 0;
    const bundle = Gen.activate(seed, {refreshed: true});
    snap = {v: 1, ts: Date.now(), seed, bundle};
    return {snap, saved: true};
  }

  /* Lay the new sample data over the page data (the generated bundle replaces the old one as a whole). */
  function applyD(D0, s) {
    if (!s) return clone(D0);
    const D = clone(s.bundle.D);
    const old = new Set(D0.projects.map(p => p.id));
    D.gone = [];
    D.source = `Source: sample project records (randomly generated, refreshed ${when(s.ts)}), sample meeting summaries (checked ${fmt(pd(D.asOf))}).`;
    return D;
  }
  function applyI(I0, s, D) {
    if (!s) return clone(I0);
    const I = clone(s.bundle.I);
    I.liveTs = s.ts;
    return I;
  }

  /* ---------- what changed, in plain words (original logic) ---------- */
  function facts(D, I) {
    const f = {};
    D.projects.forEach(p => {
      const n = p.name.replace(/^Harborline Group - /, '');
      f['p:' + p.id] = {kind: 'project', n, stage: p.stage, start: p.start, end: p.end, pm: p.pm, crew: p.crew.length};
    });
    const M = (I && I.money) || {};
    (M.live || []).forEach(x => { f['m:' + x.name] = {kind: 'money', n: x.name, booked: x.booked, billed: x.billed}; });
    (M.deals || []).forEach(x => { f['d:' + x.name] = {kind: 'deal', n: x.name, amount: x.amount, close: x.close}; });
    f.total = {kind: 'total', booked2026: M.booked2026 || 0, life: M.lifetimeBilled || 0};
    return f;
  }
  function diff(a, b) {
    const out = [], D = s => fmt(pd(s));
    Object.keys(b).forEach(k => {
      const x = a[k], y = b[k];
      if (!x) { if (y.kind === 'project') out.push(`New project: ${y.n}`); else if (y.kind === 'deal') out.push(`New open deal: ${y.n}`); return; }
      if (y.kind === 'project') {
        if (x.stage !== y.stage) out.push(`${y.n}: stage is now ${y.stage} (was ${x.stage})`);
        if (x.start !== y.start) out.push(`${y.n}: start date is now ${D(y.start)}`);
        if (x.end !== y.end) out.push(`${y.n}: end date is now ${D(y.end)} (was ${D(x.end)})`);
        if (x.pm !== y.pm) out.push(`${y.n}: program manager is now ${y.pm}`);
        if (x.crew !== y.crew) out.push(`${y.n}: team is now ${y.crew} ${plural(y.crew, 'person', 'people')} (was ${x.crew})`);
      } else if (y.kind === 'money') {
        if (Math.round(x.billed) !== Math.round(y.billed)) out.push(`${y.n}: billed to date is now ${money(y.billed)} (was ${money(x.billed)})`);
        if (Math.round(x.booked) !== Math.round(y.booked)) out.push(`${y.n}: contract value is now ${money(y.booked)} (was ${money(x.booked)})`);
      } else if (y.kind === 'deal') {
        if (Math.round(x.amount) !== Math.round(y.amount)) out.push(`${y.n}: deal value is now ${money(y.amount)} (was ${money(x.amount)})`);
        if (x.close !== y.close) out.push(`${y.n}: expected close is now ${D(y.close)} (was ${D(x.close)})`);
      } else if (y.kind === 'total') {
        if (Math.round(x.booked2026) !== Math.round(y.booked2026)) out.push(`Booked this year is now ${money(y.booked2026)}`);
      }
    });
    Object.keys(a).forEach(k => { if (!b[k]) { if (a[k].kind === 'project') out.push(`Left the live list: ${a[k].n}`); else if (a[k].kind === 'deal') out.push(`No longer open: ${a[k].n}`); } });
    return out;
  }
  const explain = e => (e && e.message) || 'The refresh did not finish. Try again.';

  return {STEPS, load, refresh, applyD, applyI, facts, diff, explain, when, get snap() { return snap; }};
})();
