/* Puts the scenes on the clock, joins them, and writes the captions.
   window.film.seek(t) draws the frame at t seconds. */
import * as story from "./story.js";
import * as proof from "./proof.js";
import { h, add, put, k, mix, clamp, burst, hit, T, W, H } from "./lib.js";

const get = (f) => fetch(f).then((r) => r.json());
const [plan, spoken, script, map] = await Promise.all(["audio/plan.json", "audio/words.json", "audio/script.json", "pics/map.json"].map(get));
if (T) document.documentElement.classList.add("tall");
const stage = document.getElementById("stage");
/** the moment word n of a line is spoken */
const when = (line, n = 0) => plan.voice[line] + spoken[line][n][1];

// scene, from, to, how it comes in
const LIST = [
  [story.friday, 0, 6, "cut"], [story.monday, 6, 8, "whip", -1, 0], [story.nobody, 8, 10, "cut"], [story.rewind, 10, 12, "cut"],
  [story.joins, 12, 14, "burst", "#0d0d0f"], [story.morning, 14, 16, "whip", 0, 1], [story.sameDay, 16, 18.5, "punch"], [story.options, 18.5, 22, "whip", 1, 0],
  [proof.name, 22, 24, "burst", "#d7ff3f"], [proof.world, 24, 32, "punch"], [proof.doors, 32, 36, "whip", 0, 1], [proof.schedule, 36, 44, "cut"],
  [proof.stay, 44, 52, "cut"], [story.paperwork, 52, 60, "cut"], [proof.telecom, 60, 67, "burst", "#d7ff3f"], [proof.phdata, 67, 73.5, "whip", 1, 0],
  [proof.teach, 73.5, 80, "whip", 0, -1], [story.fridayAgain, 80, 86, "punch"], [proof.ask, 86, plan.end, "burst", "#d7ff3f"],
];
document.body.insertAdjacentHTML("beforeend", `<svg width="0" height="0" style="position:absolute"><filter id="bx" x="-10%" width="120%" y="0" height="100%"><feGaussianBlur stdDeviation="46 0"/></filter><filter id="by" y="-10%" height="120%" x="0" width="100%"><feGaussianBlur stdDeviation="0 46"/></filter></svg>`);
const scenes = LIST.map(([make, from, to, join, a, b], i) => {
  const el = add(stage, h("section", "scene")); el.style.zIndex = i + 1;
  return { el, from, to, join, a, b, draw: make(el, when, { map }) };
});
const rim = add(stage, h("div", "fill")); rim.style.zIndex = 0;

/* captions: a few words at a time, the one being said in lime */
const COUNT = { "$2": 1, "million": 2, "500": 2, "95%": 3, "$750,000": 6, "80-person": 2 };
const HIDE = new Set(["a4", "d0", "f2", "f3"]); // already on screen as big type
const chunks = [];
for (const [id, text] of script) {
  if (HIDE.has(id)) continue;
  let n = 0;
  const line = text.split(" ").map((tok) => { const c = COUNT[tok.replace(/[.,?]$/, "")] ?? 1, w = { tok, a: when(id, n), b: plan.voice[id] + spoken[id][n + c - 1][2] }; n += c; return w; });
  const size = (ws) => ws.map((x) => x.tok).join(" ").length, max = T ? 34 : 46;
  // whole sentences if they fit, else at a comma, else in even parts
  const cut = (ws, end) => ws.reduce((out, w) => { out.at(-1).push(w); if (end.test(w.tok)) out.push([]); return out; }, [[]]).filter((x) => x.length);
  const even = (ws) => { if (size(ws) <= max) return [ws]; let best = 1, gap = 1e9; for (let i = 1; i < ws.length; i++) { const g = Math.abs(size(ws.slice(0, i)) - size(ws.slice(i))); if (g < gap) { gap = g; best = i; } } return [...even(ws.slice(0, best)), ...even(ws.slice(best))]; };
  for (const s of cut(line, /[^m][.?]$/)) {
    const parts = [[]]; // comma pieces, joined again while they fit
    for (const c of cut(s, /,$/)) if (size([...parts.at(-1), ...c]) <= max) parts.at(-1).push(...c); else parts.push(c);
    for (const c of parts) if (c.length) chunks.push(...even(c));
  }
  if (n !== spoken[id].length) throw new Error(`caption words do not match the voice in ${id}: ${n} and ${spoken[id].length}`);
}
const cap = add(stage, h("div")); cap.id = "cap"; const capBox = add(cap, h("div"));
function caption(t) {
  let i = -1; chunks.forEach((c, j) => { if (t >= c[0].a - 0.06) i = j; });
  const c = chunks[i], next = chunks[i + 1];
  const end = c?.at(-1).b, until = c && Math.min(end + 0.35, Math.max(end, scenes.find((s) => s.from > end - 0.1)?.from ?? 1e9), next ? next[0].a - 0.06 : 1e9);
  if (!c || t > until) { cap.style.visibility = "hidden"; return; }
  cap.style.visibility = "";
  capBox.innerHTML = c.map((w, j) => { const on = t >= w.a - 0.03 && (j === c.length - 1 || t < c[j + 1].a - 0.03); return on ? `<b>${w.tok}</b>` : w.tok; }).join(" ");
  put(capBox, { y: 18 * (1 - k(t, c[0].a - 0.06, c[0].a + 0.08)) });
}

function seek(t) {
  t = clamp(t, 0, plan.end - 1e-4);
  const show = new Set();
  for (const s of scenes) { s.el.style.filter = ""; s.el.style.clipPath = ""; s.el.style.opacity = ""; s.el.style.transform = ""; }
  rim.style.clipPath = "circle(0)";
  const cur = scenes.findIndex((s) => t >= s.from && t < s.to);
  show.add(cur);
  // the join nearest in time
  for (const i of [cur, cur + 1]) {
    const s = scenes[i], p = scenes[i - 1]; if (!s || !p) continue;
    if (s.join === "whip") {
      const D = 0.2, x = (t - (s.from - D)) / (D * 2); if (x <= 0 || x >= 1) continue;
      const e = x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2; show.add(i); show.add(i - 1);
      put(p.el, { x: -s.a * W * e, y: -s.b * H * e }); put(s.el, { x: s.a * W * (1 - e), y: s.b * H * (1 - e) });
      if (Math.abs(x - 0.5) < 0.24) p.el.style.filter = s.el.style.filter = `url(#${s.a ? "bx" : "by"})`;
    } else if (s.join === "burst") {
      const D = 0.3, x = (t - (s.from - 0.21)) / D; if (x <= 0 || x >= 1) continue;
      show.add(i); show.add(i - 1); const e = x ** 1.7;
      s.el.style.clipPath = burst(e * 1.55, 17, i); rim.style.clipPath = burst(e * 1.55 + 0.16, 17, i); rim.style.background = s.a; rim.style.zIndex = i; // under the new scene, over the old
      p.el.style.zIndex = i - 0; s.el.style.zIndex = i + 1; put(p.el, { s: 1 + 0.06 * e });
    } else if (s.join === "punch") {
      const D = 0.16; if (t < s.from - D || t > s.from + 0.3) continue;
      if (t < s.from) put(p.el, { s: 1 + 0.9 * k(t, s.from - D, s.from, "in") }); else put(s.el, { s: 1 + 0.35 * (1 - k(t, s.from, s.from + 0.3, "expo")) });
    }
  }
  scenes.forEach((s, i) => { const on = show.has(i); s.el.style.visibility = on ? "visible" : "hidden"; s.el.style.display = on ? "" : "none"; if (on) s.draw(clamp(t, s.from - 0.3, s.to + 0.3)); });
  caption(t);
}
window.film = { seek, END: plan.end, cuts: scenes.map((s) => s.from), when, plan };
document.body.dataset.ready = 1;
