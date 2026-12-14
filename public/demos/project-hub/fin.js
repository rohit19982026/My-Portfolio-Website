/* Financials maths. No model and no network: every figure comes from the records handed in (here, randomly generated sample records)
   or from a shown calculation. Field names are plain; the original logic is unchanged. */
(function (root) {
  const DAYMS = 86400000;
  const T = s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
  const D = t => new Date(t).toISOString().slice(0, 10);
  const dow = s => new Date(T(s)).getUTCDay();
  const num = v => (typeof v === 'number' && isFinite(v) ? v : (typeof v === 'string' && v.trim() !== '' && isFinite(+v) ? +v : 0));
  const r2 = n => Math.round(n * 100) / 100;
  const isD = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(T(s));
  const mondayOf = s => { const d = dow(s); return D(T(s) - ((d + 6) % 7) * DAYMS); };
  const usd = n => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');
  const longD = s => new Date(T(s)).toLocaleDateString('en-GB', {day: 'numeric', month: 'short', timeZone: 'UTC'});

  /* hours on one day for one assignment. A schedule exception on date E sets the weekday pattern from E to the end of that calendar week,
     unless a later exception in the same week replaces it. */
  function dayHours(a, day, exs, hols) {
    if (hols.has(day)) return 0;
    const wk = mondayOf(day), mine = exs.filter(e => e.sched === a.sched && e.date <= day && e.date >= wk).sort((x, y) => (x.date < y.date ? 1 : -1))[0];
    const src = mine ? mine.h : a.h;
    return num(src[dow(day)]);
  }

  /* raw = {project, assignments, timecards, exceptions, holidays}. today = 'YYYY-MM-DD'. */
  function build(raw, today) {
    const p = raw.project;
    if (!p) throw new Error('the project was not found');
    const budget = num(p.budget), billings = num(p.billings);
    if (!(budget > 0)) throw new Error('no budget was recorded for the project');
    const start = p.start, end = p.end;
    if (!isD(start) || !isD(end)) throw new Error('no start or end date was recorded for the project');
    const cutoff = mondayOf(today);                       // timecards before this Monday are actuals; this week and later are forecast
    const asg = (raw.assignments || []).map(a => ({id: a.id, name: a.name || 'Unknown', cal: a.cal, rate: num(a.rate), planned: num(a.planned), start: a.start, end: a.end, sched: a.sched, h: (a.h || []).map(num)})).filter(a => isD(a.start) && isD(a.end));
    if (!asg.length) throw new Error('no assignments were recorded for the project');
    const exs = (raw.exceptions || []).filter(e => isD(e.date)).map(e => ({sched: e.sched, date: e.date, h: (e.h || []).map(num)}));
    const holByCal = {}; (raw.holidays || []).forEach(h => { if (isD(h.date) && num(h.hours) === 0) (holByCal[h.cal] = holByCal[h.cal] || new Map()).set(h.date, h.name); });
    const holFor = a => { const m = holByCal[a.cal]; return m ? new Set(m.keys()) : new Set(); };

    /* actuals: approved timecards only, for weeks ending before this Monday */
    const tcs = (raw.timecards || []).filter(t => isD(t.end));
    const appr = tcs.filter(t => t.status === 'Approved' && t.include !== false);
    const act = appr.filter(t => t.end < cutoff);
    const byWeek = {}; act.forEach(t => { byWeek[t.end] = (byWeek[t.end] || 0) + num(t.amount); });
    const weeks = Object.keys(byWeek).sort();
    const actualAmt = r2(act.reduce((s, t) => s + num(t.amount), 0));
    const burned = billings > 0 ? billings : actualAmt;
    const burnedHours = r2(appr.reduce((s, t) => s + num(t.hours), 0));
    const notApproved = tcs.filter(t => t.status !== 'Approved');
    const plannedHours = r2(asg.reduce((s, a) => s + a.planned, 0));

    /* forecast, day by day, from this Monday to the last assignment end */
    const lastEnd = asg.reduce((m, a) => (a.end > m ? a.end : m), end);
    const days = []; for (let t = T(cutoff); t <= T(lastEnd); t += DAYMS) days.push(D(t));
    const per = {}; asg.forEach(a => { per[a.name] = {planned: 0, doneHrs: 0, fcHrs: 0}; });
    asg.forEach(a => { per[a.name].planned += a.planned; });
    appr.forEach(t => { const n = t.name; if (per[n]) per[n].doneHrs += num(t.hours); });
    const sched = days.map(day => { let amt = 0; asg.forEach(a => { if (day >= a.start && day <= a.end) { const h = dayHours(a, day, exs, holFor(a)); amt += h * a.rate; per[a.name].fcHrs += h; } }); return amt; });
    const remainingSched = r2(sched.reduce((s, v) => s + v, 0));
    const eacScheduled = r2(burned + remainingSched);

    /* current pace: average of the last two completed weeks, spread over the working days left (holidays of the team's calendar removed) */
    const last2 = weeks.slice(-2), avgWeek = last2.length ? last2.reduce((s, w) => s + byWeek[w], 0) / last2.length : 0;
    const cal0 = asg.find(a => a.cal) || {}, hol0 = holFor(cal0);
    const wdays = days.filter(d => d <= end && dow(d) >= 1 && dow(d) <= 5 && !hol0.has(d));
    const paceDaily = avgWeek / 5, remainingPace = r2(paceDaily * wdays.length);
    const eacPace = r2(burned + remainingPace);

    /* series for the chart: budget left over time */
    const left0 = r2(budget - burned);
    const lastActual = weeks.length ? weeks[weeks.length - 1] : start;
    let c = 0; const cumS = days.map((d, i) => (c += sched[i], r2(left0 - c)));
    let c2 = 0; const cumP = days.map(d => { if (d <= end && dow(d) >= 1 && dow(d) <= 5 && !hol0.has(d)) c2 += paceDaily; return r2(left0 - c2); });
    const pts = (cum) => { const out = [[lastActual, left0]]; days.forEach((d, i) => { if (d <= end && (dow(d) === 5 || d === end)) out.push([d, cum[i]]); }); if (out[out.length - 1][0] !== end) { const i = days.indexOf(end); if (i >= 0) out.push([end, cum[i]]); } return out; };
    const firstNeg = cum => { const i = cum.findIndex(v => v < 0); return i >= 0 ? days[i] : null; };
    let ca = budget; const actual = [[start, budget]]; weeks.forEach(w => { ca = r2(ca - byWeek[w]); actual.push([w, ca]); });
    if (actual[actual.length - 1][1] !== left0 && Math.abs(actual[actual.length - 1][1] - left0) < 1) actual[actual.length - 1][1] = left0;

    /* who is driving an overrun: hours scheduled in total against hours sold */
    const rows = Object.entries(per).map(([name, v]) => ({name, planned: v.planned, total: r2(v.doneHrs + v.fcHrs)}));
    const over = rows.map(r => ({...r, over: r2(r.total - r.planned)})).filter(r => r.over >= 1).sort((a, b) => b.over - a.over);
    const overBy = r2(eacScheduled - budget), paceOver = r2(eacPace - budget);
    let headsUp = null;
    if (overBy > 0.5) headsUp = {title: 'The budget runs short if the schedule is not cut', text: `If the schedule stays as set, the project ends ${usd(overBy)} over.${over[0] ? ` Most of it is ${over[0].name}: ${Math.round(over[0].total)} hours are scheduled against ${Math.round(over[0].planned)} sold.` : ''}`, fix: 'Cut that schedule in the resource plan, or raise the hours with a change order. Moving the end date does not lower the cost.'};
    else if (paceOver > 0.5) headsUp = {title: 'At the current pace the budget runs short', text: `The schedule fits the budget, but the last two weeks were billed faster than that. At that pace the project ends ${usd(paceOver)} over.`, fix: 'Check whether the hours being logged match the plan, and adjust the schedule if they do not.'};

    /* checks, shown to the reader only when something is off */
    const foot = [];
    foot.push(weeks.length ? `Approved timecards are counted to the week ending ${longD(lastActual)}${Math.abs(actualAmt - billings) <= 1 ? ' and match the billings on record.' : `, but they total ${usd(actualAmt)} while billings on record show ${usd(billings)}. Check which timecards are not approved or not included in financials.`}` : 'No approved timecards are counted yet.');
    const nextHol = [...new Set(asg.flatMap(a => [...holFor(a)]))].filter(d => d >= cutoff).sort()[0];
    foot.push(nextHol && nextHol <= lastEnd ? `A holiday on ${longD(nextHol)} falls before the end and is taken out of the forecast.` : `No holidays fall before the end date. The next one is after it.`);
    if (notApproved.length) foot.push(`${notApproved.length} ${notApproved.length === 1 ? 'timecard is' : 'timecards are'} not approved yet (${r2(notApproved.reduce((s, t) => s + num(t.hours), 0))} hours), so ${notApproved.length === 1 ? 'it is' : 'they are'} not counted.`);
    const sold = r2(asg.reduce((s, a) => s + a.planned * a.rate, 0));
    if (Math.abs(sold - budget) > Math.max(50, budget * 0.02)) foot.push(`The hours sold times the rates come to ${usd(sold)}, not the ${usd(budget)} budget. Check the assignments.`);
    if (Math.abs(plannedHours - num(p.plannedHours)) > 0.5) foot.push(`Planned hours on the project (${num(p.plannedHours)}) differ from the assignments (${plannedHours}).`);
    if (lastEnd > end) foot.push(`Some assignments run past the project end date (${longD(end)}).`);
    foot.push('Team leave is not in these figures.');

    return {
      asOf: today, project: p.name, projectId: p.id || '', projectUrl: '', source: 'Sample finance records (randomly generated)',
      budget, burned: r2(burned), burnedHours, plannedHours, start, plannedEnd: end, billingType: p.billingType || '',
      paceEnd: firstNeg(cumP), asScheduledEnd: firstNeg(cumS), eacScheduled, eacPace,
      series: {ideal: [[start, budget], [end, 0]], actual, scheduled: pts(cumS), pace: pts(cumP)},
      headsUp, foot
    };
  }
  root.HubFin = {build, dayHours, T, D, dow, mondayOf, r2};
  if (typeof module !== 'undefined') module.exports = root.HubFin;
})(typeof window !== 'undefined' ? window : globalThis);
