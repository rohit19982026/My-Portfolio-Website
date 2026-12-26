/* The meeting: sales wants more, engineering has no room, and Rohit gets both
   to one plan. Then how he runs it, what he builds, and what the business gets. */
import { nina, dev, late, bot, sales } from "./art.js";
import { h, add, put, svg, rnd, rays, confetti, W, H } from "./lib.js";

const LINE = "#241433", INK = "#0d0d0f", BLUE = "#0d22ee", LIME = "#d7ff3f", RED = "#f5384f", SUN = "#ffb52e", TEAL = "#17a398", PLUM = "#7d74c9";
/** a character standing at x, y (its top), w wide */
const stand = (parent, who, x, y, w) => { const b = add(parent, h("div", "", "", `position:absolute;left:${x - w / 2}px;top:${y}px;width:${w}px`)); b.append(who.el); return b; };
const abs = (x, y, more = "") => `position:absolute;left:${x}px;top:${y}px;${more}`;
/** comic speech bubble. tail: where its point sits (x along the bottom, dx = lean) */
function bubble(text, x, y, w, hh, { bg = "#fff", fg = INK, size = 62, tail = 0.2, lean = -50, up = false, thought = false } = {}) {
  const tx = w * tail, r = 46, y0 = up ? 60 : 0;
  const tp = up ? `M${tx} ${y0 + 12} L${tx + lean} 0 L${tx + 76} ${y0 + 12}Z` : `M${tx} ${hh - 12} L${tx + lean} ${hh + 62} L${tx + 76} ${hh - 12}Z`;
  const dots = `<circle cx="${tx + 10}" cy="${hh + 30}" r="20" fill="${bg}" stroke="${LINE}" stroke-width="8"/><circle cx="${tx + lean * 0.8}" cy="${hh + 72}" r="12" fill="${bg}" stroke="${LINE}" stroke-width="7"/>`;
  return h("div", "", `<svg viewBox="0 0 ${w} ${hh}" style="position:absolute;left:0;top:0;width:${w}px;height:${hh}px;overflow:visible"><g stroke="${LINE}" stroke-width="16" stroke-linejoin="round" fill="${bg}">${thought ? "" : `<path d="${tp}"/>`}<rect x="0" y="${y0}" width="${w}" height="${hh - y0}" rx="${thought ? hh / 2 : r}"/></g>${thought ? dots : `<path d="${tp}" fill="${bg}"/>`}<rect x="0" y="${y0}" width="${w}" height="${hh - y0}" rx="${thought ? hh / 2 : r}" fill="${bg}"/></svg><p style="position:absolute;left:0;right:0;top:${y0}px;height:${hh - y0}px;display:grid;place-items:center;text-align:center;font-weight:800;font-size:${size}px;line-height:1.06;letter-spacing:-.04em;color:${fg}">${text}</p>`, abs(x, y, `width:${w}px;height:${hh}px`));
}
const label = (text, x, y, bg, fg, size = 60, r = -3) => h("div", "slam", text, abs(x, y, `background:${bg};color:${fg};font-size:${size}px;padding:.12em .42em .16em;border:7px solid ${LINE};border-radius:18px;transform:rotate(${r}deg)`));
const photo = (x, bottom, w) => h("div", "", `<img src="pics/rohit-sticker.webp" style="width:100%;display:block">`, `position:absolute;left:${x - w / 2}px;bottom:${bottom}px;width:${w}px`);
/** the round photo used wherever Rohit speaks in a small space */
const face = (x, y, d, ring = "#fff") => h("div", "", "", abs(x - d / 2, y - d / 2, `width:${d}px;height:${d}px;border-radius:50%;border:${d * 0.05}px solid ${ring};background:${LIME} url(/hero.png) 50% 12%/132% no-repeat;box-shadow:0 0 0 7px ${LINE}`));

/* the plan as a shelf that is exactly full: more work has to push something past the date */
function shelf(x, y, w, hh, { over = 2 } = {}) {
  const n = 4, line = w * 0.67, bw = line / n, top = hh * 0.36, bh = hh * 0.4, names = ["Orders", "Stock", "Returns", "Prices"];
  const box = (i, fill, txt, fg, dy = 0, r = 0, size = 31) => `<g transform="translate(${i * bw + bw / 2} ${top + bh / 2 + dy}) rotate(${r})"><rect x="${-bw / 2 + 7}" y="${-bh / 2}" width="${bw - 14}" height="${bh}" rx="14" fill="${fill}" stroke="${LINE}" stroke-width="7"/><text text-anchor="middle" y="12" font-family="Space Grotesk" font-weight="700" font-size="${size}" letter-spacing="-1" fill="${fg}">${txt}</text></g>`;
  return svgAt(`<rect x="-34" y="0" width="${w + 68}" height="${hh}" rx="30" fill="#fffaf0" stroke="${LINE}" stroke-width="10"/>
    <text x="6" y="${hh * 0.22}" font-family="Inter" font-weight="800" font-size="${hh * 0.15}" letter-spacing="-2" fill="${INK}">The plan</text>
    ${names.map((t, i) => box(i, "#cdd3ff", t, INK)).join("")}
    ${over > 0 ? box(4, RED, "+1", "#fff", -12, 7, 64) : ""}${over > 1 ? box(5, RED, "+1", "#fff", 14, -8, 64) : ""}
    <path d="M${line + 3} ${hh * 0.2}V${hh - 14}" stroke="${BLUE}" stroke-width="12" stroke-linecap="round"/><rect x="${line - 250}" y="${hh * 0.05}" width="256" height="${hh * 0.2}" rx="12" fill="${BLUE}"/><text x="${line - 122}" y="${hh * 0.19}" text-anchor="middle" font-family="Inter" font-weight="800" font-size="${hh * 0.115}" letter-spacing="-1" fill="#fff">Launch date</text>`, `-44 -10 ${w + 88} ${hh + 20}`, x - 44, y - 10, w + 88, hh + 20);
}
function svgAt(html, vb, x, y, w, hh) { const s = svg(html, vb); s.style.cssText = abs(x, y, `width:${w}px;height:${hh}px;overflow:visible`); return s; }
function room(root, a, b, floor, table) {
  root.style.background = `linear-gradient(180deg,${a},${b})`;
  add(root, svgAt(`<g opacity=".16" fill="#fff"><path d="M160 -20 H520 L240 1100 H-120Z M640 -20 H760 L480 1100 H360Z"/></g>`, "0 0 1920 1080", 0, 0, W, H));
  return () => add(root, svgAt(`<path d="M-20 ${table}H1940V1100H-20Z" fill="${floor[0]}" stroke="${LINE}" stroke-width="9"/><path d="M-20 ${table + 54}H1940V1100H-20Z" fill="${floor[1]}"/>`, "0 0 1920 1080", 0, 0, W, H));
}

/* sales asks for two more reports, and the plan is already full */
export function ask2(root) {
  const table = room(root, "#5a3aa6", "#2b1a63", ["#8a4a5e", "#643348"], 850);
  add(root, shelf(610, 50, 810, 320));
  const s = sales(), d = dev(), m = late();
  stand(root, m, 1060, 610, 330); stand(root, s, 320, 190, 580); stand(root, d, 1640, 220, 560); table();
  add(root, bubble("Two more reports.<br>Same date.", 640, 415, 590, 200, { size: 66, tail: 0.06, lean: -86 }));
  add(root, label("Sales", 70, 890, TEAL, "#fff")); add(root, label("Engineering", 1500, 890, PLUM, "#fff", 60, 2));
  add(root, h("div", "sub", "4 weeks earlier", abs(70, 60, `font-size:64px;background:${INK};color:#fff;padding:12px 28px 16px;border-radius:16px`)));
  return (t) => { s.pose({ t, smile: 0.7, mouth: 0.55, mw: 32, brow: 0.7, turn: 0.4, lookX: 0.6 }); d.pose({ t, open: 1.05, brow: 0.7, tilt: 0.9, smile: -0.7, mw: 24, sweat: 0.5, lookX: -0.7, turn: -0.5 }); m.pose({ t, mad: 0.8, mouth: 0.2, lookY: -0.6 }); };
}

/* the engineer thinks it, Nina never hears it */
export function silence(root) {
  root.style.background = "#14041f";
  const a = add(root, h("div", "", "", abs(0, 0, `width:1920px;height:1080px;clip-path:polygon(0 0,53% 0,43% 78%,0 78%);background:linear-gradient(160deg,#0c1c4e,#1d4a94)`)));
  const b = add(root, h("div", "", "", abs(0, 0, `width:1920px;height:1080px;clip-path:polygon(54.2% 0,100% 0,100% 78%,44.2% 78%);background:linear-gradient(200deg,#ffce6b,#ff8f5a)`)));
  const d = dev(), n = nina(); stand(a, d, 330, 130, 660); stand(b, n, 1500, 110, 680);
  add(a, bubble("That won’t fit…", 480, 90, 440, 150, { size: 54, thought: true, tail: 0.12, lean: -40 }));
  add(b, bubble("All good?", 990, 150, 330, 140, { size: 60, tail: 0.7, lean: 130 }));
  add(root, h("div", "slam", "NOBODY TOLD NINA.", abs(0, 872, "width:1920px;font-size:176px;color:#fff")));
  return (t) => { d.pose({ t, open: 0.8, brow: 0.6, tilt: 1, smile: -0.7, mw: 22, sweat: 0.55, lookX: -1, turn: -0.6, glow: 0.2 }); n.pose({ t, smile: 0.8, brow: 0.5, lookX: -0.3, turn: -0.2, mouth: 0.25, mw: 28 }); };
}

/* both sides, and Rohit between them */
export function clash(root) {
  root.style.background = SUN;
  add(root, h("div", "", "", abs(0, 0, `width:1920px;height:1080px;background:#2b3bd6;clip-path:polygon(53% 0,48% 22%,54% 40%,47% 62%,53% 80%,48% 100%,100% 100%,100% 0)`)));
  add(root, h("div", "slam", "BUSINESS", abs(40, 40, `font-size:250px;color:#ff9a1f`))); add(root, h("div", "slam", "TECH", abs(1400, 40, `font-size:250px;color:#4a5bf5;width:480px;text-align:right`)));
  const s = sales(), d = dev(); stand(root, s, 330, 300, 660); stand(root, d, 1590, 310, 650);
  add(root, photo(960, -330, 620));
  add(root, bubble("I need both.", 520, 300, 370, 140, { size: 60, tail: 0.05, lean: -60 })); add(root, bubble("There’s no time.", 1000, 200, 470, 140, { size: 60, tail: 0.8, lean: 130 }));
  add(root, label("Sales", 60, 930, TEAL, "#fff")); add(root, label("Engineering", 1530, 930, PLUM, "#fff", 60, 2));
  return (t) => { s.pose({ t, smile: -0.2, mouth: 0.6, mw: 28, brow: 0.3, tilt: -0.9, turn: 0.6, lookX: 0.8 }); d.pose({ t, smile: -0.5, mouth: 0.45, mw: 26, brow: 0.2, tilt: -0.8, turn: -0.6, lookX: -0.8 }); };
}

/* one question to each side */
export function asks(root) {
  root.style.background = LIME; const ry = add(root, rays("#c2ec1f", 13));
  add(root, svgAt(`<path d="M330 560 C520 760 700 800 960 800 S1400 760 1590 560" fill="none" stroke="${LINE}" stroke-width="40" stroke-linecap="round"/><path d="M330 560 C520 760 700 800 960 800 S1400 760 1590 560" fill="none" stroke="${BLUE}" stroke-width="22" stroke-linecap="round"/>`, "0 0 1920 1080", 0, 0, W, H));
  const d = dev(), s = sales();
  for (const [who, x, bg] of [[d, 300, "#4a5bf5"], [s, 1620, SUN]]) { const c = add(root, h("div", "", "", abs(x - 230, 440, `width:460px;height:460px;border-radius:50%;background:${bg};border:14px solid ${LINE};overflow:hidden`))); stand(c, who, 216, 20, 470); }
  add(root, photo(960, -250, 640));
  const o = { bg: BLUE, fg: "#fff", size: 58 };
  add(root, bubble("What fits by<br>the launch date?", 300, 60, 520, 190, { ...o, tail: 0.86, lean: 110 })); add(root, bubble("Which one<br>can’t wait?", 1140, 60, 460, 190, { ...o, tail: 0.06, lean: -110 }));
  add(root, bubble("One report.", 110, 330, 380, 126, { size: 60, tail: 0.4, lean: 10 })); add(root, bubble("Renewals.", 1440, 330, 340, 126, { size: 60, tail: 0.4, lean: 20 }));
  add(root, label("Engineering", 110, 920, PLUM, "#fff", 56)); add(root, label("Sales", 1530, 920, TEAL, "#fff", 56, 2));
  return (t) => { ry.draw(t); d.pose({ t, smile: 0.35, brow: 0.4, turn: 0.4, lookX: 0.7, mouth: 0.25 }); s.pose({ t, smile: 0.6, brow: 0.5, turn: -0.4, lookX: -0.7, mouth: 0.35 }); };
}

/* three choices, each with its price */
export function choices(root) {
  root.style.background = BLUE; const ry = add(root, rays("#1f37ff", 12));
  add(root, h("div", "head", "Three ways to do it", abs(0, 66, "width:1920px;text-align:center;font-size:124px")));
  const C = [["More time", ["Both reports", "3 weeks later", "Pay for 3 more weeks"], [1, 2]], ["More money", ["Both reports", "On the date", "2 more engineers"], [2]], ["Two steps", ["One now, one later", "On the date", "Same for now"], []]];
  C.forEach(([name, rows, bad], i) => {
    const on = i === 2, c = add(root, h("div", "", `<b style="display:block;font:400 90px/1 Anton;text-transform:uppercase;white-space:nowrap;color:${on ? BLUE : INK}">${name}</b>${["Scope", "Time", "Budget"].map((r, j) => `<div style="margin-top:${j ? 26 : 34}px;padding-top:20px;border-top:5px solid #e4e2da"><small style="display:block;font:700 34px 'Space Grotesk';color:#6b6b74">${r}</small><span style="font-weight:800;font-size:47px;letter-spacing:-.045em;white-space:nowrap;color:${bad.includes(j) ? RED : INK}">${rows[j]}</span></div>`).join("")}`, abs(100 + i * 590, on ? 226 : 262, `width:540px;height:620px;background:#fff;border-radius:44px;padding:42px 38px;box-shadow:0 40px 80px rgba(5,8,60,.4);transform:rotate(${[-2.5, 0, 2][i]}deg);${on ? `outline:18px solid ${LIME}` : "opacity:.93"}`)));
  });
  add(root, h("div", "slam", "Rohit’s pick", abs(1440, 896, `background:${LIME};color:${INK};font-size:70px;padding:.1em .4em .14em .95em;border:8px solid ${LINE};border-radius:20px;transform:rotate(-3deg)`)));
  add(root, face(1420, 945, 150, "#fff"));
  return (t) => ry.draw(t);
}

/* everyone signs the same page */
export function agreed(root) {
  root.style.background = "#1b1450"; const ry = add(root, rays("#241a66", 14)); const conf = add(root, confetti(80, [LIME, "#fff", SUN, "#ff7a5c", "#7f8cff"], 4));
  const s = sales(), n = nina(), d = dev(); stand(root, s, 290, 330, 560); stand(root, d, 1630, 340, 540); stand(root, n, 960, -10, 470);
  const p = add(root, h("div", "", `<b style="display:block;font-weight:800;font-size:66px;letter-spacing:-.045em">One plan</b>
    ${[["Renewals report", "by launch"], ["Second report", "next month, own budget"]].map(([a, b]) => `<div style="display:flex;align-items:center;gap:22px;margin-top:20px;padding-top:18px;border-top:5px solid #e4e2da"><svg viewBox="0 0 60 60" width="58" style="flex:none"><circle cx="30" cy="30" r="27" fill="${LIME}" stroke="${LINE}" stroke-width="5"/><path d="M17 31l10 10 18-21" fill="none" stroke="${LINE}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg><span style="font-weight:800;font-size:50px;letter-spacing:-.04em;line-height:1.05;white-space:nowrap">${a}<small style="display:block;font:700 38px 'Space Grotesk';letter-spacing:-.02em;color:#55555f">${b}</small></span></div>`).join("")}
    <div style="display:flex;justify-content:space-between;margin-top:26px;padding-top:12px;border-top:5px solid ${INK}">${["Sales", "Nina", "Engineering"].map((w, i) => `<span style="font:700 34px 'Space Grotesk';color:#55555f"><svg viewBox="0 0 170 56" width="170" style="display:block"><path d="${["M8 40 C30 0 40 60 58 24 S90 50 104 20 S140 44 160 22", "M10 44 V12 L44 44 V12 M60 40 C80 20 86 50 104 30 S140 40 158 26", "M10 14 C60 6 60 50 12 44 V14 M64 36 C84 16 92 52 112 28 S142 42 160 20"][i]}" fill="none" stroke="${BLUE}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>${w}</span>`).join("")}</div>`, abs(600, 400, `width:720px;height:590px;background:#fff;color:${INK};border:9px solid ${LINE};border-radius:26px;padding:28px 44px`)));
  add(root, h("div", "slam", "AGREED", abs(1050, 362, `font-size:108px;color:${RED};border:12px solid ${RED};border-radius:20px;padding:0 26px 6px;transform:rotate(9deg);background:rgba(255,255,255,.9)`)));
  return (t) => { ry.draw(t); conf.draw(0.62, 0, 60, 1); s.pose({ t, smile: 1, mouth: 0.4, mw: 32, open: 0.07, brow: 0.6, turn: 0.4 }); d.pose({ t, smile: 0.9, mouth: 0.35, mw: 30, brow: 0.5, turn: -0.4, lookX: -0.5 }); n.pose({ t, smile: 0.9, mouth: 0.3, mw: 30, brow: 0.4, lookY: 0.7, nod: 0.3 }); };
}

/* scope, time, budget and people on one desk */
export function desk(root) {
  root.style.background = "linear-gradient(180deg,#241a66,#0f0b36)"; const ry = add(root, rays("#2c2178", 14));
  add(root, h("div", "head", "Every week until launch", abs(720, 90, "font-size:104px")));
  add(root, photo(345, -190, 690));
  const F = [["Scope", "what’s in", LIME, 0.62], ["Time", "when it lands", "#7fd4ff", 0.35], ["Budget", "what it costs", SUN, 0.5], ["People", "who’s on it", "#ff8d73", 0.24]];
  const x0 = 720, w = 1120, y = 260, hh = 660, cw = w / 4;
  add(root, svgAt(`<path d="M30 0 H${w - 30} Q${w} 0 ${w} 30 V${hh - 30} Q${w} ${hh} ${w - 30} ${hh} H30 Q0 ${hh} 0 ${hh - 30} V30 Q0 0 30 0Z" fill="#f4f3ee" stroke="${LINE}" stroke-width="10"/>${F.map(([a, b, c, v], i) => {
    const cx = cw * i + cw / 2, t0 = 60, t1 = 430, ky = t0 + (t1 - t0) * v;
    return `${i ? `<path d="M${cw * i} 40V${hh - 40}" stroke="#d9d6cb" stroke-width="5"/>` : ""}<rect x="${cx - 13}" y="${t0}" width="26" height="${t1 - t0}" rx="13" fill="#cfccc0" stroke="${LINE}" stroke-width="5"/><rect x="${cx - 13}" y="${ky}" width="26" height="${t1 - ky}" rx="13" fill="${c}" stroke="${LINE}" stroke-width="5"/>${Array.from({ length: 8 }, (_, j) => `<path d="M${cx - 74} ${t0 + 14 + j * 49}h30M${cx + 44} ${t0 + 14 + j * 49}h30" stroke="#b9b5a7" stroke-width="5" stroke-linecap="round"/>`).join("")}<g transform="translate(${cx} ${ky})"><rect x="-66" y="-38" width="132" height="76" rx="18" fill="${c}" stroke="${LINE}" stroke-width="8"/><path d="M-40 0H40" stroke="${LINE}" stroke-width="8" stroke-linecap="round"/></g><text x="${cx}" y="538" text-anchor="middle" font-family="Inter" font-weight="800" font-size="68" letter-spacing="-3" fill="${INK}">${a}</text><text x="${cx}" y="592" text-anchor="middle" font-family="Space Grotesk" font-weight="700" font-size="36" letter-spacing="-.5" fill="#55555f">${b}</text>`;
  }).join("")}`, `-10 -10 ${w + 20} ${hh + 20}`, x0 - 10, y - 10, w + 20, hh + 20));
  return (t) => ry.draw(t);
}

/* he builds too */
export function builds(root) {
  root.style.background = "radial-gradient(circle at 60% 40%,#1c2a8f,#0a1158 60%,#070b36)";
  add(root, h("div", "slam", "15+", abs(1080, 60, `font-size:420px;color:${LIME}`))); add(root, h("div", "head", "agents and<br>automations", abs(1090, 490, "font-size:96px;text-align:left")));
  add(root, h("div", "sub", "Built with Claude and Glean", abs(1094, 700, "font-size:54px")));
  const bars = (n, seed, c) => Array.from({ length: n }, (_, i) => `<i style="display:block;height:20px;border-radius:10px;margin-top:20px;margin-left:${[0, 40, 40, 80, 40, 0][(i + seed) % 6]}px;width:${180 + rnd(i * 7 + seed) * 380}px;background:${c[Math.floor(rnd(i + seed * 3) * c.length)]}"></i>`).join("");
  const win = (name, x, y, w, hh, n, seed, c, r) => add(root, h("div", "", `<div style="height:92px;background:#2a2a35;display:flex;align-items:center;gap:14px;padding:0 28px"><i style="width:22px;height:22px;border-radius:50%;background:#ff6a5c"></i><i style="width:22px;height:22px;border-radius:50%;background:${SUN}"></i><i style="width:22px;height:22px;border-radius:50%;background:#5dff9b"></i><b style="font-size:52px;letter-spacing:-.04em;margin-left:16px">${name}</b></div><div style="padding:20px 36px">${bars(n, seed, c)}</div>`, abs(x, y, `width:${w}px;height:${hh}px;background:#14141c;border:9px solid ${LINE};border-radius:30px;overflow:hidden;box-shadow:0 40px 90px rgba(0,0,20,.55);transform:rotate(${r}deg)`)));
  win("Codex", 330, 80, 680, 420, 7, 2, ["#8ea2ff", "#fff", "#5dff9b"], 2.5); win("Claude Code", 80, 300, 700, 470, 8, 5, ["#ff9a6b", "#ffd9c4", LIME, "#8ea2ff"], -2);
  const bs = [[250, 640, 300, 1], [560, 690, 260, 0], [850, 640, 290, 1], [1160, 800, 200, 0], [1420, 780, 215, 1], [1690, 800, 200, 0]].map(([x, y, w, c]) => { const b = bot(); stand(root, b, x, y, w); return [b, c]; });
  return (t) => bs.forEach(([b, c], i) => b.pose({ t: t + i * 0.7, happy: c, cheer: c ? 0.9 : 0.1, lookX: i % 2 ? 1 : -1, lean: i % 2 ? 0.3 : -0.3 }));
}

/* what the business got out of it */
export function value(root) {
  room(root, "#ffe9c4", "#ffd079", ["#c9834f", "#a5633a"], 900)();
  const s = sales(); stand(root, s, 400, 100, 720);
  add(root, h("div", "slam", "FRIDAY", abs(90, 40, `font-size:120px;color:${BLUE};text-shadow:0 7px 0 #fff`)));
  add(root, svgAt(`<path d="M0 0H1920V200H0Z" fill="#c9834f" stroke="${LINE}" stroke-width="9"/><path d="M0 54H1920V200H0Z" fill="#a5633a"/>`, "0 0 1920 180", 0, 900, 1920, 180));
  const rows = [["Contract ends in 9 days", 1], ["Contract ends in 14 days", 0], ["Contract ends in 21 days", 0]];
  add(root, h("div", "", `<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-weight:800;font-size:78px;letter-spacing:-.05em">Renewals</b><span class="tag" style="background:${LIME};font-size:50px;border:6px solid ${LINE}">Live today</span></div>${rows.map(([a, on], i) => `<div style="display:flex;align-items:center;gap:24px;margin-top:24px;padding-top:24px;border-top:5px solid #e4e2da"><svg viewBox="0 0 120 120" width="92" style="flex:none"><circle cx="60" cy="60" r="55" fill="${["#ffd9c4", "#cdd3ff", "#d6f5e6"][i]}" stroke="${LINE}" stroke-width="6"/><path d="M28 100 C28 70 92 70 92 100" fill="${LINE}"/><circle cx="60" cy="48" r="20" fill="${LINE}"/></svg><span style="font-weight:800;font-size:54px;letter-spacing:-.045em;white-space:nowrap;flex:1">${a}</span><span style="font:700 46px 'Space Grotesk';color:${on ? "#fff" : BLUE};background:${on ? BLUE : "#e6e9ff"};border-radius:40px;padding:12px 34px 16px">Call</span></div>`).join("")}`, abs(800, 130, `width:1040px;height:690px;background:#fff;color:${INK};border:10px solid ${LINE};border-radius:40px;padding:44px 50px;transform:rotate(1.5deg);box-shadow:0 34px 0 rgba(36,20,51,.18)`)));
  add(root, label("Sales", 60, 940, TEAL, "#fff"));
  return (t) => s.pose({ t, smile: 1, mouth: 0.5, mw: 34, brow: 0.8, turn: 0.4, lookX: 0.8, lookY: -0.1 });
}

/* the close: name the viewer's problem, then the button */
export function room4you(root) {
  root.style.background = BLUE; const ry = add(root, rays("#1a31f5", 12));
  const line = (a, b, y) => { add(root, h("div", "head", `${a}<br><span style="color:${LIME}">${b}</span>`, abs(110, y, "font-size:102px;text-align:left;line-height:1.06"))); };
  line("Your business wants more.", "Your engineers say it won’t fit.", 120);
  add(root, h("div", "sub", "He gets you to one plan: scope, date, budget.", abs(116, 400, "font-size:58px")));
  add(root, h("div", "", "", abs(1330, 390, `width:520px;height:760px;border-radius:520px 520px 0 0;background:${LIME}`)));
  add(root, h("div", "", `<img src="/hero.png" style="position:absolute;left:0;bottom:0;width:100%">`, abs(1290, 240, "width:600px;height:1090px")));
  add(root, h("div", "head", "Put Rohit in the room", abs(110, 560, `background:${LIME};color:${INK};border-radius:200px;padding:42px 74px 50px;font-size:104px`)));
  add(root, h("div", "sub", "singhrohit.25119@gmail.com", abs(122, 810, "font-size:58px")));
  return (t) => ry.draw(t);
}
