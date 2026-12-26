/* The proof half: who he is, what a viewer gets, where he has done it. */
import { late, bot, nina, dev } from "./art.js";
import { h, add, put, svg, words, rnd, clamp, mix, k, hit, blink, speedlines, rays, confetti, burst, T, L, W, H } from "./lib.js";

const LINE = "#241433", INK = "#0d0d0f", BLUE = "#0d22ee", LIME = "#d7ff3f";
const rise = (bit, t, a, d = 0.4, y = 120) => put(bit, { y: y * (1 - k(t, a, a + d, "expo")) , o: t < a ? 0 : 1 });

/* ---- 22 to 24 s: his name, in the site's own arch */
export function name(root, when) {
  root.style.background = "#fff";
  const cam = add(root, h("div", "cam"));
  const back = add(cam, h("div", "mid", "", `top:${L(42, 11)}%`));
  const big = add(back, words("head", "Rohit Singh", `font-size:${L(222, 186)}px;color:${INK};letter-spacing:-.06em;line-height:1`, "letter"));
  const mid = add(cam, h("div", "o"));
  const aw = L(470, 560), ah = L(700, 800), top = L(-158, -122), part = L(300, 0); // on the wide cut the two names stand either side of him
  const ring = add(mid, h("div", "", "", `left:${-aw / 2 - 30}px;top:${top - 30}px;width:${aw + 60}px;height:${ah + 200}px;border-radius:${aw}px ${aw}px 0 0;border:4px solid #a9d400`));
  const arch = add(mid, h("div", "", "", `left:${-aw / 2}px;top:${top}px;width:${aw}px;height:${ah + 200}px;border-radius:${aw}px ${aw}px 0 0;background:radial-gradient(circle at 50% 40%,#d7ff3f,#e6ff86);`));
  const clip = add(mid, h("div", "", `<img src="/hero.png" style="position:absolute;width:${L(560, 660)}px;left:${L(-45, -50)}px;bottom:${L(-60, -40)}px">`, `left:${-aw / 2}px;top:${top - 320}px;width:${aw}px;height:${ah + 320}px;overflow:hidden`));
  const im = clip.firstChild;
  const lab = add(root, h("div", "mid", "", `top:${L(76, 77)}%`)); const role = add(lab, h("div", "tag", L("Project manager, data and AI", "Project manager,<br>data and AI"), `background:${BLUE};color:#fff;font-size:${L(62, 74)}px;text-align:center;line-height:1.1`));
  return (t) => {
    const lt = t - 22;
    put(cam, { s: 1.0 + 0.05 * lt / 2 });
    const p = k(t, 22, 22.45, "back"); put(arch, { y: 900 * (1 - p) }); put(ring, { y: 1000 * (1 - k(t, 22.08, 22.6, "back")) });
    put(im, { y: 700 * (1 - k(t, 22.1, 22.55, "back")) });
    big.bits.forEach((b, i) => put(b, { x: i < 5 ? -part : part, y: 360 * (1 - k(t, 22.25 + i * 0.03, 22.65 + i * 0.03, "back")), r: 10 * (1 - k(t, 22.25 + i * 0.03, 22.65 + i * 0.03)), o: t < 22.25 + i * 0.03 ? 0 : 1 }));
    const q = k(t, 23.0, 23.3, "back"); put(role, { s: q, r: -2 * q, o: q <= 0 ? 0 : 1 });
  };
}

/* ---- 24 to 32 s: US clients, run from Kolkata */
export function world(root, when, data) {
  root.style.background = "radial-gradient(circle at 40% 40%,#16239c,#0a1158 60%,#070b36)";
  const m = data.map, cam = add(root, h("div", "cam d3")), w = add(cam, h("div", "o keep"));
  const plane = add(w, h("div", "", "", "left:-1000px;top:-600px;width:2000px;height:1000px"));
  const groups = [0, 1, 2].map((g) => m.dots.filter((d) => d[2] === g).map((d) => `<circle cx="${d[0]}" cy="${d[1]}" r="4.6"/>`).join(""));
  const map = svg(`<g fill="#5d74ff" opacity=".6">${groups[0]}</g><g data-k="us" fill="#fff">${groups[1]}</g><g data-k="in" fill="#fff">${groups[2]}</g><g data-k="arcs" fill="none" stroke="${LIME}" stroke-width="6" stroke-linecap="round"></g><g data-k="pk" fill="#fff"></g>`, "-1000 -600 2000 1000"); map.style.cssText = "width:2000px;height:1000px;overflow:visible"; plane.append(map);
  const q = (n) => map.querySelector(`[data-k="${n}"]`);
  const [kx, ky] = m.kolkata, [ux, uy] = m.us;
  const ends = [[ux - 105, uy - 14], [ux - 40, uy + 34], [ux + 18, uy - 42], [ux + 74, uy + 26], [ux + 120, uy - 28]];
  const arcs = ends.map(([x, y], i) => { const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", `M${kx} ${ky} C${mix(kx, x, 0.25)} ${ky - 300 - i * 42} ${mix(kx, x, 0.75)} ${y - 250 - i * 40} ${x} ${y}`); q("arcs").append(p); const c = document.createElementNS("http://www.w3.org/2000/svg", "circle"); c.setAttribute("r", 9); q("pk").append(c); return [p, c]; });
  const len = arcs.map(([p]) => p.getTotalLength());
  // skyscrapers grow out of the US
  const tw = [90, 150, 116, 186, 134, 104], towers = tw.map((hh, i) => { const x = ux - 150 + i * 56; const e = svg(`<g stroke="${LINE}" stroke-width="4"><path d="M0 0V${-hh}H34V0Z" fill="#ffb52e"/><path d="M34 0V${-hh}L46 ${-hh - 10}V${-8}Z" fill="#e58a1c"/><path d="M0 ${-hh}L12 ${-hh - 10}H46L34 ${-hh}Z" fill="#ffd77f"/></g>${Array.from({ length: Math.floor(hh / 22) }, (_, j) => `<path d="M7 ${-hh + 14 + j * 21}h7M20 ${-hh + 14 + j * 21}h7" stroke="${LINE}" stroke-width="7"/>`).join("")}`, "0 -220 60 220"); e.style.cssText = `position:absolute;left:${1000 + x}px;top:${600 + uy + 60 + (i % 2) * 16 - 220}px;width:60px;height:220px;transform-origin:50% 100%;overflow:visible`; plane.append(e); return e; });
  const pin = add(plane, h("div", "", `<div class="face" style="width:104px;height:104px;border:7px solid #fff"></div><i style="position:absolute;left:39px;top:96px;border:13px solid transparent;border-top:26px solid #fff"></i>`, `position:absolute;left:${1000 + kx - 52}px;top:${600 + ky - 126}px;transform-origin:50% 100%`));
  const t0 = add(root, h("div", "mid", "", `top:${L(16, 15)}%`)); const what = add(t0, words("head", L("Data and AI projects", "Data and|AI projects"), `font-size:${L(150, 150)}px;text-align:center`));
  const t1 = add(root, h("div", "mid", "", `top:${L(16, 15)}%`)); const f500 = add(t1, words("head", L("Fortune 500 companies in the US", "Fortune 500|companies in the US"), `font-size:${L(112, 106)}px;text-align:center`));
  const t2 = add(root, h("div", "mid", "", `top:${L(16, 15)}%`)); const four = add(t2, words("head", L("4–5 projects at a time", "4–5 projects|at a time"), `font-size:${L(150, 150)}px;text-align:center`));
  const t3 = add(root, h("div", "mid", "", `top:${L(16, 13)}%`)); const from = add(t3, words("head", "Kolkata, India", `font-size:${L(150, 142)}px`));
  const cards = [0, 1, 2, 3, 4].map((i) => add(root, h("div", "", `<b style="display:block;font-weight:800;letter-spacing:-.04em">Project ${i + 1}</b><span style="display:block;height:16px;border-radius:9px;background:#e4e2da;margin-top:18px;overflow:hidden"><i style="display:block;height:100%;border-radius:9px;background:${BLUE};transform-origin:0 50%"></i></span>`, `position:absolute;left:50%;top:50%;width:${L(300, 330)}px;margin-left:${L(-150, -165)}px;margin-top:-80px;background:#fff;color:${INK};border-radius:28px;padding:26px 28px 30px;font-size:${L(44, 48)}px;box-shadow:0 26px 60px rgba(3,5,50,.5)`)));
  const a = when("c2", 7), usT = when("c2", 13), c4 = when("c3", 0), kol = when("c3", 7);
  return (t) => {
    const back = k(t, 28.9, 29.6, "io"), toIndia = k(t, kol - 0.55, kol + 0.05, "io");
    const S0 = L(1.75, 1.5), S1 = L(0.95, 0.66), S2 = L(1.75, 1.75);
    const fx = mix(mix(ux + 20, L(110, 105), back), kx, toIndia), fy = mix(mix(uy + 10, L(-170, -170), back), ky - 40, toIndia);
    const s = mix(mix(mix(1.0, S0, k(t, 24, 25.2, "io")), S1, back), S2, toIndia) * (1 + 0.012 * (t - 24));
    put(w, { rx: mix(L(30, 26), 18, back), y: L(90, 60), x: 0 }); put(plane, { x: -fx * s, y: -fy * s, s }); plane.style.transformOrigin = "1000px 600px";
    q("us").setAttribute("opacity", 0.55 + 0.45 * k(t, a - 0.2, a + 0.2)); q("in").setAttribute("opacity", 0.5 + 0.5 * toIndia);
    towers.forEach((e, i) => put(e, { sy: k(t, a - 0.1 + i * 0.09, a + 0.35 + i * 0.09, "back") * (1 + 0.05 * Math.sin(t * 4 + i)), o: t < a - 0.1 + i * 0.09 ? 0 : 1 }));
    arcs.forEach(([p, c], i) => { const g = k(t, c4 - 0.25 + i * 0.1, c4 + 0.45 + i * 0.1, "io"); p.setAttribute("stroke-dasharray", `${len[i] * g} ${len[i] * 2}`); p.setAttribute("opacity", g > 0 ? 0.95 : 0); const pt = p.getPointAtLength(len[i] * ((t * 0.55 + i * 0.21) % 1)); c.setAttribute("cx", pt.x); c.setAttribute("cy", pt.y); c.setAttribute("opacity", g >= 1 ? 1 : 0); });
    put(pin, { y: -500 * (1 - k(t, kol - 0.1, kol + 0.2, "back")), s: 0.7, o: t < kol - 0.1 ? 0 : 1 });
    const o1 = 1 - k(t, 28.9, 29.15), o2 = 1 - k(t, kol - 0.5, kol - 0.2);
    what.bits.forEach((b, i) => rise(b, t, when("c2", 2 + i) - 0.06)); t0.style.opacity = 1 - k(t, a - 0.3, a - 0.1);
    f500.bits.forEach((b, i) => rise(b, t, a - 0.05 + i * 0.13)); t1.style.opacity = o1;
    four.bits.forEach((b, i) => rise(b, t, c4 - 0.05 + i * 0.1)); t2.style.opacity = o2;
    from.bits.forEach((b, i) => rise(b, t, kol - 0.05 + i * 0.42));
    cards.forEach((e, i) => {
      const at = c4 + 0.02 + i * 0.125, p = k(t, at, at + 0.3, "back");
      const x = L((i - 2) * 335, [-190, 190, -190, 190, 0][i]), y = L(270 - Math.abs(i - 2) * 26, [-20, 40, 180, 240, 400][i]);
      put(e, { x, y: y + 260 * (1 - p) + Math.sin(t * 2 + i) * 6 + 900 * k(t, kol - 0.55, kol - 0.15, "in"), s: mix(0.4, 1, p), r: L((i - 2) * 2, (i % 2 ? 2 : -2)), o: p <= 0 ? 0 : 1 });
      e.querySelector("i").style.transform = `scaleX(${k(t, at + 0.1, at + 1.0) * [0.8, 0.45, 0.62, 0.3, 0.9][i]})`;
    });
  };
}

/* pictures on the three doors */
const flag = (x, y, c = "#fff") => `<path d="M${x} ${y}v-92" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M${x + 4} ${y - 92} h62 l-18 22 l18 22 h-62Z" fill="${c}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
export const DOORS = [
  { bg: BLUE, fg: "#fff", text: "Projects on schedule", art: `<path d="M40 330 C120 200 220 380 300 250 S430 170 470 110" fill="none" stroke="#fff" stroke-width="16" stroke-dasharray="2 30" stroke-linecap="round"/>${flag(92, 262)}${flag(244, 300)}${flag(410, 170, LIME)}` },
  { bg: "#ffb52e", fg: INK, text: "Clients who stay", art: `<g stroke="${INK}" stroke-width="8" stroke-linejoin="round"><rect x="70" y="250" width="110" height="110" fill="#fff"/><rect x="195" y="170" width="110" height="190" fill="#fff"/><rect x="320" y="90" width="110" height="270" fill="#fff"/><path d="M70 250h110M195 270h110M195 170h110M320 270h110M320 180h110"/></g>` },
  { bg: LIME, fg: INK, text: "Less admin", art: `<g stroke="${INK}" stroke-width="8" stroke-linejoin="round"><rect x="150" y="100" width="200" height="150" rx="58" fill="#fff"/><rect x="172" y="126" width="156" height="94" rx="40" fill="${INK}"/><rect x="176" y="262" width="148" height="100" rx="34" fill="#fff"/><path d="M250 100V66"/><circle cx="250" cy="54" r="13" fill="${BLUE}"/></g><path d="M220 158v30M280 158v30" stroke="${LIME}" stroke-width="13" stroke-linecap="round"/><g stroke="${INK}" stroke-width="7" fill="#fff"><rect x="60" y="300" width="84" height="62" rx="6"/><rect x="66" y="276" width="84" height="62" rx="6"/><rect x="58" y="250" width="84" height="62" rx="6"/></g>` },
];
const doorHTML = (d) => `<svg viewBox="0 0 500 400">${d.art}</svg><p>${d.text}</p>`;

/* ---- 32 to 36 s: what do you need? */
export function doors(root, when) {
  root.style.background = "#efeee8";
  const tt = add(root, h("div", "mid", "", `top:${L(15, 12.5)}%`)); const q = add(tt, words("head", L("What do you need?", "What do|you need?"), `font-size:${L(178, 168)}px;color:${INK};text-align:center;line-height:.94`));
  const cam = add(root, h("div", "cam d3")), w = add(cam, h("div", "o keep"));
  const ds = DOORS.map((d) => add(w, h("div", "door", doorHTML(d), `left:-250px;top:-320px;background:${d.bg};color:${d.fg}`)));
  const go = 35.4;
  return (t) => {
    const z = k(t, go, 36, "in");
    q.bits.forEach((b, i) => { const a = when("d0", i + 1) - 0.06; rise(b, t, a, 0.35, 220); });
    put(q, { y: -500 * z });
    ds.forEach((e, i) => {
      const a = 33 + i * 0.5, p = k(t, a - 0.12, a + 0.3, "back");
      let x = L((i - 1) * 545, [-250, 250, 0][i]), y = L(84, 0), s = L(0.9, 1), r = L((i - 1) * 2.5, [-3, 3, 0][i]);
      if (T) { x = 0; y = -140 + i * 270; s = 1; }
      const pick = i === 0 ? k(t, when("d1", 0) - 0.05, when("d1", 0) + 0.25, "back") : 0;
      s *= 1 + 0.07 * pick;
      if (T) { e.style.height = "250px"; e.style.width = "900px"; e.style.left = "-450px"; e.style.top = "-125px"; const sv = e.querySelector("svg"); sv.style.cssText = "left:520px;top:-14px;width:350px;height:280px"; e.querySelector("p").style.cssText = "bottom:auto;top:44px;font-size:80px;width:470px;line-height:.98;white-space:normal"; }
      if (i === 0) { x = mix(x, 0, z); y = mix(y, 0, z); s = mix(s, L(4.4, 5.4), z); r = mix(r, 0, z); }
      put(e, { x, y: y + 900 * (1 - p) + Math.sin(t * 1.8 + i) * 5 * (1 - z), s, r, ry: (1 - p) * 70, z: i === 0 ? 300 * z : -400 * z, o: p <= 0 ? 0 : 1 });
      for (const c of e.children) c.style.opacity = i === 0 ? 1 - k(t, go + 0.15, 35.85) : 1;
    });
  };
}
/** the next door opens over the scene that is ending */
function nextDoor(root, d, line, open, when) {
  const e = add(root, h("div", "door", doorHTML(d), `position:absolute;left:50%;top:50%;margin:-320px 0 0 -250px;background:${d.bg};color:${d.fg};z-index:200`));
  const a = when(line, 0) - 0.1;
  return (t) => {
    const p = k(t, a, a + 0.35, "back"), z = k(t, open - 0.45, open, "in");
    put(e, { y: 1200 * (1 - p), s: mix(L(1.12, 1.3), L(5, 5.6), z), r: mix(-3, 0, z), o: t < a ? 0 : 1 });
    for (const c of e.children) c.style.opacity = 1 - k(t, open - 0.35, open - 0.1);
  };
}

/* ---- 36 to 44 s: 95% on schedule */
export function schedule(root, when) {
  root.style.background = BLUE;
  const cam = add(root, h("div", "cam d3")), w = add(cam, h("div", "o keep"));
  const board = add(w, h("div", "", `<img src="pics/dashboard.jpg" style="width:100%;display:block">`, `left:-800px;top:-500px;width:1600px;border-radius:30px;overflow:hidden;box-shadow:0 60px 120px rgba(2,4,60,.6)`));
  const shade = add(root, h("div", "fill", "", `background:linear-gradient(180deg,rgba(13,34,238,.55),rgba(13,34,238,.86) 45%,${BLUE} 80%)`));
  const note = add(root, h("div", "sub", "His working dashboard, sample data", `position:absolute;left:0;right:0;text-align:center;top:${L(60, 74)}px;font-size:${L(40, 48)}px;color:#fff`));
  const num = add(root, h("div", "mid", "", `top:${L(34, 23.5)}%`)); const big = add(num, h("div", "slam", "", `font-size:${L(430, 390)}px;color:#fff;font-variant-numeric:tabular-nums`));
  const lab = add(root, h("div", "mid", "", `top:${L(57, 44.5)}%`)); const l1 = add(lab, words("head", L("of milestones on schedule", "of milestones|on schedule"), `font-size:${L(104, 104)}px;text-align:center`));
  const path = add(root, svg("", `${-W / 2} ${-H / 2} ${W} ${H}`, "fill"));
  const pts = Array.from({ length: 20 }, (_, i) => T ? [-420 + (i % 7) * 140 + (i >= 14 ? 0 : 0), 130 + Math.floor(i / 7) * 128] : [-836 + i * 88, 262 + Math.sin(i * 0.62) * 52]);
  path.innerHTML = (T ? "" : `<path d="M${pts.map((p) => p.join(" ")).join("L")}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="8" stroke-dasharray="1 18" stroke-linecap="round"/>`) + pts.map(() => `<g><circle r="${T ? 48 : 36}" fill="#2a3dff" stroke="#fff" stroke-opacity=".6" stroke-width="5"/><g><circle r="${T ? 52 : 40}" fill="${LIME}" stroke="${INK}" stroke-width="6"/><path d="M-17 1 l12 13 l23 -26" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></g></g>`).join("");
  const gs = [...path.children].filter((e) => e.tagName === "g");
  const miss = 13, m = late(), mw = L(150, 180), mb = add(root, h("div", "", "", `position:absolute;left:50%;top:50%;margin-left:${-mw / 2}px;width:${mw}px;transform-origin:50% 90%`)); mb.append(m.el);
  const next = nextDoor(root, DOORS[1], "d2", 44, when);
  const n95 = when("d1b", 6);
  return (t) => {
    shade.style.opacity = 0.12 + 0.88 * k(t, 37.0, 37.9, "io");
    put(board, { rx: mix(L(34, 24), 50, k(t, 36.2, 38.2, "io")), r: -8 + (t - 36) * 1.6, y: mix(L(-20, -120), -170, k(t, 36.2, 38.2, "io")), s: L(1.08, 0.72) + 0.03 * (t - 36), o: k(t, 36, 36.3) });
    note.style.opacity = k(t, 36.1, 36.4) * (1 - k(t, 37.3, 37.6));
    const c = k(t, n95 - 1.9, n95 + 0.55, "out"); big.textContent = `${Math.round(95 * c)}%`;
    put(big, { s: mix(0.7, 1, k(t, n95 - 1.9, n95 - 1.6, "back")) + 0.1 * hit(t, n95 + 0.5, 0.4), o: t < n95 - 1.9 ? 0 : 1 });
    l1.bits.forEach((b, i) => rise(b, t, when("d1b", 9) - 0.2 + i * 0.14));
    gs.forEach((g, i) => {
      const a = 37 + i * 0.125, p = k(t, 37.2 + i * 0.012, 37.42 + i * 0.012, "back"), v = i === miss ? 0 : k(t, a + 0.4, a + 0.62, "back");
      g.setAttribute("transform", `translate(${pts[i][0]} ${pts[i][1]}) scale(${p})`); g.children[1].setAttribute("transform", `scale(${v})`);
    });
    const q = k(t, 39.1, 39.4, "back"); m.pose({ t, mad: 0.4, mouth: 0.1, spin: t }); put(mb, { x: pts[miss][0], y: pts[miss][1] - mw * 0.86 - 200 * (1 - q), s: q, o: q <= 0 ? 0 : 1 });
    next(t);
  };
}

/* ---- 44 to 52 s: three clients stayed */
export function stay(root, when) {
  root.style.background = "#ffb52e";
  const ry = add(root, rays("#ffc14f", 12));
  const cam = add(root, h("div", "cam")), w = add(cam, h("div", "o"));
  const bw = L(270, 280), bh = L(96, 84), baseY = L(330, 420), xs = L([-700, -390, -80], [-330, 0, 330]);
  const ground = add(w, svg(`<path d="M-1200 0H1200V500H-1200Z" fill="#e58a1c" stroke="${LINE}" stroke-width="8"/>`, "-1200 -10 2400 500")); ground.style.cssText = `left:-1200px;top:${baseY - 10}px;width:2400px;height:500px`;
  const block = (c, c2, txt, fg) => { const e = svg(`<g stroke="${LINE}" stroke-width="7" stroke-linejoin="round"><path d="M0 0L38 -30H${bw + 38}L${bw} 0Z" fill="${c}"/><path d="M${bw} 0L${bw + 38} -30V${bh - 30}L${bw} ${bh}Z" fill="${c2}"/><rect width="${bw}" height="${bh}" fill="${c}"/></g>${txt ? `<text x="${bw / 2}" y="${bh / 2 + 13}" text-anchor="middle" font-family="Space Grotesk" font-weight="700" font-size="38" letter-spacing="-1" fill="${fg}">${txt}</text>` : Array.from({ length: 4 }, (_, i) => `<rect x="${30 + i * ((bw - 60) / 4) + 6}" y="28" width="34" height="40" rx="5" fill="#fff" stroke="${LINE}" stroke-width="5"/>`).join("")}`, `-8 -40 ${bw + 60} ${bh + 50}`); e.style.cssText = `width:${bw + 60}px;height:${bh + 50}px;transform-origin:50% 100%;overflow:visible`; return e; };
  const grow = [2, 3, 4];
  const cols = xs.map((x, i) => { const g = add(w, h("div", "", "", `left:${x - bw / 2}px;top:${baseY}px`)); const base = block("#fff", "#cfd2ea", "Data move", INK); base.style.position = "absolute"; g.append(base); const ups = Array.from({ length: grow[i] }, () => { const e = block(BLUE, "#0716a3", "", "#fff"); e.style.position = "absolute"; g.append(e); return e; }); return [base, ups]; });
  const ttl = add(root, h("div", "", "", `position:absolute;${L("right:90px;top:120px;text-align:right", "left:0;right:0;top:70px;text-align:center")}`));
  const a1 = add(ttl, words("head", L("3 clients|stayed on", "3 clients stayed on"), `font-size:${L(150, 118)}px;color:${INK}`));
  const money = add(ttl, h("div", "slam", "", `font-size:${L(250, 310)}px;color:${BLUE};margin-top:${L(26, 6)}px;font-variant-numeric:tabular-nums;text-align:inherit`));
  const nw = add(ttl, words("head", "of new work", `font-size:${L(104, 104)}px;color:${INK};margin-top:4px`));
  const coins = Array.from({ length: 16 }, () => { const e = svg(`<circle r="34" fill="#ffe08a" stroke="${LINE}" stroke-width="7"/><path d="M8 -14 C-2 -20 -14 -14 -10 -6 C-6 2 12 -2 10 9 C8 18 -6 18 -12 11 M0 -22V22" fill="none" stroke="${LINE}" stroke-width="5" stroke-linecap="round"/>`, "-40 -40 80 80"); e.style.cssText = "left:-40px;top:-40px;width:80px;height:80px"; w.append(e); return e; });
  const next = nextDoor(root, DOORS[2], "d3", 52, when);
  const three = when("d2b", 0), brought = when("d2b", 10), sev = when("d2b", 13);
  const drops = []; cols.forEach(([, ups], c) => ups.forEach((_, r) => drops.push([c, r]))); drops.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  const dropAt = (c, r) => 47.5 + drops.findIndex((d) => d[0] === c && d[1] === r) * 0.25;
  return (t) => {
    ry.draw(t * 1.5); put(cam, { s: 1 + 0.012 * (t - 44) });
    cols.forEach(([base, ups], c) => {
      const a = three + 0.05 + c * 0.25, p = k(t, a - 0.22, a, "in"), sq = hit(t, a, 0.25);
      put(base, { y: -bh - 10 - 900 * (1 - p), sy: 1 - 0.25 * sq, sx: 1 + 0.1 * sq, o: p <= 0 ? 0 : 1 });
      ups.forEach((e, r) => { const b = dropAt(c, r), q = k(t, b - 0.22, b, "in"), s2 = hit(t, b, 0.25); put(e, { y: -bh * (r + 2) - 10 - 900 * (1 - q), sy: 1 - 0.25 * s2, sx: 1 + 0.1 * s2, o: q <= 0 ? 0 : 1 }); });
    });
    a1.bits.forEach((b, i) => rise(b, t, three - 0.05 + i * 0.16));
    const v = k(t, brought - 0.1, sev + 1.6); money.textContent = `$${Math.round(750 * v)}K${v >= 1 ? "+" : ""}`; put(money, { o: k(t, brought - 0.1, brought + 0.1), s: 1 + 0.08 * hit(t, sev + 1.55, 0.4) });
    nw.bits.forEach((b, i) => rise(b, t, when("d2b", 19) + i * 0.1));
    coins.forEach((e, i) => { const a = 47.6 + i * 0.17, lt = t - a, x0 = xs[i % 3]; put(e, { x: x0 + (rnd(i) - 0.5) * 300 * lt, y: baseY - bh * 2 - (820 * lt - 900 * lt * lt) - 60, sx: Math.cos(lt * 9 + i), o: lt < 0 || lt > 1.15 ? 0 : 1 }); });
    next(t);
  };
}

/* ---- 60 to 67 s: British Telecom */
export function telecom(root, when) {
  root.style.background = "linear-gradient(180deg,#0a1140,#0d1a66)";
  const cam = add(root, h("div", "cam d3")), w = add(cam, h("div", "o keep"));
  const cols = L(12, 7), rows = L(5, 8), cw = L(150, 146), rh = L(112, 112), N = cols * rows;
  const tiles = Array.from({ length: N }, (_, i) => { const x = (i % cols - (cols - 1) / 2) * cw, y = (Math.floor(i / cols) - (rows - 1) / 2) * rh; const e = svg(`<rect x="4" y="4" width="132" height="94" rx="14" fill="#1b2a86" stroke="#04082a" stroke-width="6"/><rect class="b" x="18" y="22" width="66" height="13" rx="6"/><rect class="b" x="18" y="45" width="52" height="13" rx="6"/><rect class="b" x="18" y="68" width="60" height="13" rx="6"/><circle cx="110" cy="50" r="12" fill="#5dff9b"/>`, "0 0 140 102"); e.style.cssText = `left:${x - 70}px;top:${y - 51}px;width:140px;height:102px`; w.append(e); return [e, x, y, [...e.querySelectorAll(".b")]]; });
  const ttl = add(root, h("div", "", "", `position:absolute;left:0;right:0;top:${L(70, 70)}px;text-align:center`));
  add(ttl, h("div", "sub", "British Telecom, 2020 to 2022", `font-size:${L(50, 56)}px;color:${LIME}`));
  const t1 = add(ttl, words("head", L("50+ live network changes a year", "50+ live network|changes a year"), `font-size:${L(110, 118)}px;margin-top:14px`));
  const st = add(root, h("div", "mid", "", `top:${L(57, 55)}%`)); const zero = add(st, h("div", "slam outl", "ZERO|DISRUPTIONS".replace("|", L(" ", "<br>")), `font-size:${L(230, 206)}px;color:${LIME}`));
  const none = when("e1", 14), dis = when("e1", 17);
  return (t) => {
    const lt = t - 60;
    put(w, { rx: 34, r: L(-10, -8) + lt * 1.1, y: L(190, 150), s: L(1.22, 1.2) + lt * 0.015, z: 0 });
    tiles.forEach(([e, x, y, b], i) => {
      const at = when("e1", 6) - 0.5 + ((i * 37) % N) * (2.7 / N), p = k(t, at, at + 0.34, "io"), f = Math.sin(p * Math.PI);
      put(e, { y: 0, z: f * 130 + 26 * k(t, 60 + (i % cols) * 0.03, 60.4 + (i % cols) * 0.03, "back"), rx: p * 360, s: 1 + 0.08 * f });
      const done = p > 0.5; b.forEach((r) => r.setAttribute("fill", done ? LIME : "#6f86ff"));
    });
    t1.bits.forEach((b, i) => rise(b, t, when("e1", 3) + i * 0.13));
    put(zero, { s: mix(2.6, 1, k(t, dis - 0.12, dis + 0.05, "in")) + 0.0, r: -4, o: t < dis - 0.12 ? 0 : 1 });
    w.style.opacity = 1 - 0.45 * k(t, dis - 0.1, dis + 0.1);
  };
}

/* a small face for crowds */
const SK = ["#e9a77c", "#c97a4a", "#8d5a3a", "#f3c39b", "#d99468"], HR = ["#2b1740", "#3a2416", "#17141f", "#6b3b1f", "#8a8494"], TP = ["#7d74c9", "#ff7a5c", "#46b3a0", "#ffb52e", "#5a8bff", "#e667a0"];
const head = (i) => { const s = SK[Math.floor(rnd(i * 3) * 5)], hc = HR[Math.floor(rnd(i * 5 + 1) * 5)], c = TP[i % 6], long = rnd(i * 11) > 0.55, gl = rnd(i * 17) > 0.68; return `<g stroke="${LINE}" stroke-width="5" stroke-linejoin="round">${long ? `<path d="M24 60 C20 14 100 14 96 60 V104 H24Z" fill="${hc}"/>` : ""}<path d="M8 160 C8 118 34 106 60 106 C86 106 112 118 112 160Z" fill="${c}"/><path d="M48 90h24v20c0 10-24 10-24 0Z" fill="${s}"/><ellipse cx="60" cy="66" rx="31" ry="35" fill="${s}"/><path d="${long ? "M26 66 C24 18 96 18 94 66 C84 58 80 46 78 42 C66 54 44 56 26 66Z" : "M26 62 C22 22 48 18 62 20 C92 18 98 38 94 62 C88 54 86 46 80 42 C66 50 40 46 34 44 C32 50 28 56 26 62Z"}" fill="${hc}"/></g><path d="M48 68v8M72 68v8" stroke="${LINE}" stroke-width="6" stroke-linecap="round"/><path d="M50 86 Q60 94 70 86" stroke="${LINE}" stroke-width="4" fill="none" stroke-linecap="round"/>${gl ? `<g fill="none" stroke="${LINE}" stroke-width="4"><circle cx="47" cy="72" r="11"/><circle cx="73" cy="72" r="11"/></g>` : ""}`; };

/* ---- 67 to 73.5 s: phData */
export function phdata(root, when) {
  root.style.background = "#efeee8";
  const lab = add(root, h("div", "mid", "", `top:${L(9, 8)}%`)); const who = add(lab, h("div", "head", "phData", `color:${BLUE};font-size:100px`));
  const yr = add(root, h("div", "mid", "", `top:${L(68, 60)}%`)); const since = add(yr, h("div", "tag", "2022 to now", `background:${INK};color:${LIME};font-size:${L(72, 80)}px`));
  const hd = add(root, h("div", "mid", "", `top:${L(21, 18)}%`)); const w1 = add(hd, words("head", "Projects worth up to", `font-size:${L(120, 106)}px;color:${INK}`));
  const st = add(root, h("div", "mid d3", "", `top:${L(54, 42)}%`));
  const stack = Array.from({ length: 9 }, (_, i) => add(st, h("div", "slam", "$2M", `position:absolute;font-size:500px;color:${i === 8 ? LIME : i === 0 ? INK : "#0716a3"};${i === 8 ? `-webkit-text-stroke:12px ${INK};paint-order:stroke fill` : ""}`)));
  const row = add(root, h("div", "o")), cols = L(15, 5), pw = L(116, 150);
  const ppl = Array.from({ length: 15 }, (_, i) => { const e = svg(head(i + 3), "0 0 120 164"); e.style.cssText = `width:${pw}px;height:${pw * 1.37}px;left:${((i % cols) - (cols - 1) / 2) * (pw + L(8, 36)) - pw / 2}px;top:${L(200, 80 + Math.floor(i / cols) * 120)}px;transform-origin:50% 100%;overflow:visible`; row.append(e); return e; });
  const cnt = add(root, h("div", "mid", "", `top:${L(62, 52)}%`)); const c15 = add(cnt, h("div", "tag", "Teams of up to 15 engineers", `background:${BLUE};color:#fff;font-size:${L(66, 66)}px`));
  const runs = when("e2", 3), two = when("e2", 8), fif = when("e2", 16), ph = when("e2", 0) - 0.05;
  return (t) => {
    const m = k(t, runs - 0.15, runs + 0.25, "io"), up = k(t, fif - 0.95, fif - 0.5, "io");
    put(who, { y: mix(L(390, 470), 0, m), s: mix(L(4.2, 3.1), 1, m) * mix(0.6, 1, k(t, ph - 0.1, ph + 0.25, "back")), o: t < ph - 0.1 ? 0 : 1 });
    const q0 = k(t, ph + 0.4, ph + 0.7, "back") * (1 - k(t, runs - 0.15, runs)); put(since, { s: q0, r: -3, o: q0 <= 0 ? 0 : 1 });
    w1.bits.forEach((b, i) => rise(b, t, when("e2", 4 + i) - 0.06, 0.35));
    const p = k(t, two - 0.12, two + 0.25, "back");
    stack.forEach((e, i) => put(e, { x: (8 - i) * 6 * (0.6 + 0.4 * Math.sin(t * 1.3)), y: (8 - i) * 6 + L(-150, -100) * up, s: mix(0.3, 1, p) * (1 - L(0.44, 0.34) * up), r: -3, ry: mix(-50, 0, p), o: p <= 0 ? 0 : 1 }));
    const q = k(t, fif - 0.55, fif - 0.2, "back"); put(c15, { s: q, r: -2 * q, o: q <= 0 ? 0 : 1 });
    ppl.forEach((e, i) => { const a = fif - 0.35 + i * 0.0625, j = k(t, a, a + 0.26, "back"); put(e, { y: 160 * (1 - j) - Math.abs(Math.sin((t - a) * 6.283)) * 12 * (t > a + 0.3 ? 1 : 0) * (i % 2 ? 1 : 0.6), sy: 0.4 + 0.6 * j, o: j <= 0 ? 0 : 1 }); });
  };
}

/* ---- 73.5 to 80 s: teaching 80 people, and the certificate */
export function teach(root, when) {
  root.style.background = "#1a1250";
  const cam = add(root, h("div", "cam")), w = add(cam, h("div", "o"));
  const glow = add(root, h("div", "fill", "", `background:radial-gradient(circle at 50% ${L(24, 24)}%,rgba(215,255,63,.38),rgba(215,255,63,0) 46%)`));
  const cols = L(16, 8), rows = L(5, 10), pw = L(104, 116);
  const seats = Array.from({ length: 80 }, (_, i) => { const r = Math.floor(i / cols), c = i % cols; const e = svg(head(i + 40), "0 0 120 164"); const x = (c - (cols - 1) / 2 + (r % 2) * 0.5 - 0.25) * (pw + L(8, 10)); e.style.cssText = `width:${pw}px;height:${pw * 1.37}px;left:${x - pw / 2}px;top:${L(-20 + r * 92, -170 + r * 80)}px;transform-origin:50% 100%;overflow:visible`; w.append(e); return [e, x, r]; });
  const b = bot(), bw = L(230, 250), be = add(root, h("div", "", "", `position:absolute;left:50%;margin-left:${L(-740, -500)}px;top:${L(70, 60)}px;width:${bw}px;transform-origin:50% 100%`)); be.append(b.el);
  const ttl = add(root, h("div", "", "", `position:absolute;${L("left:560px;top:96px", "left:300px;top:96px")}`)); const w1 = add(ttl, words("head", L("80 people learned|to work with AI", "80 people|learned to|work with AI"), `font-size:${L(128, 118)}px;line-height:.98`));
  const veil = add(root, h("div", "fill", "", "background:#0d22ee")); const ry = add(veil, rays("#1f37ff", 14));
  const conf = add(veil, confetti(60, [LIME, "#fff", "#ffb52e", "#ff7a5c"], 8));
  const mm = add(veil, h("div", "mid", "", `top:${L(41, 38)}%`));
  const medal = add(mm, svg(`<path d="M-90 120 L-150 330 L-78 296 L-40 366 L20 170Z M90 120 L150 330 L78 296 L40 366 L-20 170Z" fill="#ff7a5c" stroke="${LINE}" stroke-width="10" stroke-linejoin="round"/><path d="${Array.from({ length: 32 }, (_, i) => { const a = (i / 32) * 6.2832, r = i % 2 ? 196 : 224; return `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }).join("")}Z" fill="${LIME}" stroke="${LINE}" stroke-width="10" stroke-linejoin="round"/><circle r="158" fill="#fff" stroke="${LINE}" stroke-width="8"/><path d="M-70 6 L-20 58 L78 -52" fill="none" stroke="${BLUE}" stroke-width="36" stroke-linecap="round" stroke-linejoin="round"/>`, "-240 -240 480 620")); medal.style.cssText = `width:${L(430, 520)}px;overflow:visible;flex:none`;
  const ct = add(veil, h("div", "", "", `position:absolute;left:0;right:0;top:${L(770, 930)}px;text-align:center`)); const c1 = add(ct, words("head", L("Claude Certified Architect", "Claude Certified|Architect"), `font-size:${L(130, 112)}px`));
  const eighty = when("e3", 3), cl = when("e3", 12), flip = cl - 0.33;
  return (t) => {
    put(cam, { s: mix(1.18, 1, k(t, 73.5, 77, "out")), y: 10 });
    seats.forEach(([e, x, r], i) => {
      const d = Math.abs(x + L(600, 380)) / 1400 + r * 0.05, on = k(t, eighty + d, eighty + d + 0.25, "back");
      put(e, { y: -34 * Math.sin(clamp((t - eighty - d) / 0.4) * Math.PI), o: 1 });
      e.style.filter = on > 0.5 ? "" : "brightness(.42) saturate(.6)";
    });
    b.pose({ t, happy: 1, cheer: 0.5 + 0.5 * Math.sin(t * 6), run: 0 }); put(be, { y: -400 * (1 - k(t, 73.6, 74.0, "back")) });
    w1.bits.forEach((q, i) => rise(q, t, eighty - 0.1 + i * 0.13));
    const o = k(t, flip, flip + 0.3, "io"); veil.style.clipPath = burst(o * 1.7, 16, 3); veil.style.visibility = o > 0 ? "" : "hidden"; ry.draw(t * 2);
    const p = k(t, cl - 0.12, cl + 0.3, "back"); put(medal, { s: mix(0.2, 1, p), r: mix(-120, 0, p) + Math.sin(t * 2) * 3, y: L(40, 40) });
    c1.bits.forEach((q, i) => rise(q, t, cl - 0.03 + i * 0.42)); conf.draw(t - cl - 0.1, 0, L(-100, -160), 0.9);
  };
}

/* ---- 86 to 92 s: the question, and what to do */
export function ask(root, when) {
  root.style.background = BLUE;
  const ry = add(root, rays("#1a31f5", 12));
  const conf = add(root, confetti(70, [LIME, "#fff", "#ffb52e", "#ff7a5c"], 12));
  const cam = add(root, h("div", "cam"));
  const q = add(cam, words("head", L("What’s running|late on your side?", "What’s|running late|on your side?"), `position:absolute;left:${L(120, 70)}px;top:${L(180, 90)}px;font-size:${L(142, 150)}px;line-height:1.0`));
  const aw = L(560, 440), ax = L(1280, 600);
  const mask = add(cam, h("div", "", `<div style="position:absolute;inset:0;border-radius:${aw}px ${aw}px 0 0;background:${LIME}"></div>`, `position:absolute;left:${ax}px;bottom:0;width:${aw}px;height:${L(820, 405)}px`));
  const face = add(cam, h("div", "", `<img src="/hero.png" style="position:absolute;left:0;bottom:0;width:100%">`, `position:absolute;left:${ax - L(40, 30)}px;bottom:${L(-190, -350)}px;width:${aw + L(80, 60)}px;height:${L(1150, 1050)}px`));
  const btn = add(cam, h("div", "head", "Tell Rohit", `position:absolute;left:${L(120, 70)}px;top:${L(590, 620)}px;background:${LIME};color:${INK};border-radius:200px;padding:${L("44px 86px 52px", "42px 60px 50px")};font-size:${L(130, 112)}px;transform-origin:50% 50%`));
  const mail = add(cam, h("div", "sub", "singhrohit.25119@gmail.com", `position:absolute;left:${L(128, 72)}px;top:${L(860, 836)}px;font-size:${L(54, 58)}px`));
  const cur = add(cam, svg(`<path d="M6 4 L6 74 L24 57 L37 88 L53 81 L40 51 L64 49Z" fill="#fff" stroke="#0d0d0f" stroke-width="6" stroke-linejoin="round"/>`, "0 0 70 95")); cur.style.cssText = "position:absolute;left:0;top:0;width:110px";
  const click = 89.5;
  return (t) => {
    ry.draw(t * 2);
    q.bits.forEach((b, i) => rise(b, t, when("f2", i) - 0.06, 0.35, 190));
    put(mask, { y: 900 * (1 - k(t, 86.3, 86.75, "back")) }); put(face, { y: 1100 * (1 - k(t, 86.4, 86.9, "back")) });
    const p = k(t, 87.96, 88.25, "back"); put(btn, { s: mix(0.3, 1, p) * (1 - 0.09 * hit(t, click, 0.18)) * (1 + 0.012 * Math.sin(t * 6)), o: t < 87.96 ? 0 : 1 });
    btn.style.boxShadow = `0 0 0 ${26 * k(t, click, click + 0.5)}px rgba(215,255,63,${0.5 * (t >= click ? 1 - k(t, click, click + 0.6) : 0)})`;
    put(mail, { y: 30 * (1 - k(t, 88.5, 88.8)), o: k(t, 88.5, 88.8) });
    const c = k(t, 88.8, 89.35, "io"); put(cur, { x: mix(L(1100, 900), L(690, 575), c), y: mix(L(1150, 1450), L(700, 690), c), s: 1 - 0.2 * hit(t, click, 0.2), o: t < 88.8 ? 0 : 1 - k(t, 90.2, 90.5) });
    conf.draw(t - click, L(-440, -250), L(130, 130), 0.8);
  };
}
