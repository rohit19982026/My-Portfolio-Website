/* Nina's office. The same room at dusk and in the morning, in layers, so the
   camera can move through it. World units are px around the middle of the frame. */
import { nina, late } from "./art.js";
import { h, add, put, svg, rnd, clamp, mix, T, L, W, H } from "./lib.js";

const LINE = "#241433";
const PAL = {
  dusk: { sky: ["#2a1463", "#7b2d8b", "#ff6f61", "#ffc46b"], sun: "#ffe7a1", far: "#6b2f86", near: "#35195f", lit: "#ffd76a", wall: "#3a2272", wall2: "#2a1758", frame: "#1c0f3f", desk: "#5b2f63", desk2: "#40204b", glow: "#ffb06b" },
  night: { sky: ["#0b0d3a", "#1d1f6b", "#4a2d8f", "#8c3f93"], sun: "#e8ecff", far: "#23256b", near: "#12133f", lit: "#ffd76a", wall: "#1f1c56", wall2: "#141240", frame: "#0b0a2a", desk: "#3a2a63", desk2: "#241a47", glow: "#7f8cff" },
  morning: { sky: ["#4fb4ff", "#9ad9ff", "#d8f1ff", "#fff3cf"], sun: "#fffbe0", far: "#a9cdf2", near: "#6fa0dc", lit: "#f4fbff", wall: "#ffe9c4", wall2: "#ffd79a", frame: "#ffffff", desk: "#c9834f", desk2: "#a5633a", glow: "#ffffff" },
  gold: { sky: ["#3b2a8f", "#c2568f", "#ff9a62", "#ffe08a"], sun: "#fff3bf", far: "#a4518f", near: "#5a2f78", lit: "#ffe08a", wall: "#5b3486", wall2: "#43266c", frame: "#2a1753", desk: "#8a4a5e", desk2: "#643348", glow: "#ffc46b" },
};

function skyline(color, lit, base, seed, step, hmin, hmax, share) {
  let x = -1150, out = "", i = seed;
  while (x < 1150) {
    const w = step * (0.7 + rnd(i) * 0.8), hh = hmin + rnd(i + 5) * (hmax - hmin), y = base - hh;
    out += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${(w + 2).toFixed(0)}" height="${hh.toFixed(0)}" fill="${color}"/>`;
    if (rnd(i + 2) > 0.6) out += `<rect x="${(x + w * 0.45).toFixed(0)}" y="${(y - 46).toFixed(0)}" width="7" height="48" fill="${color}"/>`;
    for (let yy = y + 20; yy < base - 20; yy += 30) for (let xx = x + 13; xx < x + w - 20; xx += 26) if (rnd(xx * 1.7 + yy * 3.1 + i) < share) out += `<rect x="${xx.toFixed(0)}" y="${yy.toFixed(0)}" width="12" height="15" fill="${lit}"/>`;
    x += w; i++;
  }
  return out;
}

let rooms = 0;
export function office(mood, opt = {}) {
  const c = PAL[mood], id = `of${++rooms}`;
  const root = h("div", "cam"), layers = [];
  const vb = "-1200 -800 2400 1600", css = "left:-1200px;top:-800px;width:2400px;height:1600px;";
  const layer = (html, depth) => { const o = add(root, h("div", "o")); const s = svg(html, vb); s.style.cssText = css; o.append(s); layers.push([o, depth]); return o; };

  layer(`<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1">${c.sky.map((q, i) => `<stop offset="${i / 3}" stop-color="${q}"/>`).join("")}</linearGradient><radialGradient id="${id}g"><stop offset="0" stop-color="${c.sun}" stop-opacity=".9"/><stop offset="1" stop-color="${c.sun}" stop-opacity="0"/></radialGradient></defs>
    <rect x="-1200" y="-800" width="2400" height="1200" fill="url(#${id}s)"/><circle cx="${opt.sunX ?? -330}" cy="${mood === "morning" ? -330 : 60}" r="430" fill="url(#${id}g)"/><circle cx="${opt.sunX ?? -330}" cy="${mood === "morning" ? -330 : 60}" r="104" fill="${c.sun}"/>
    ${[[-820, -430, 1.2], [260, -520, 1], [760, -330, 1.5], [-120, -300, 0.7]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-150 20 C-150 -10 -110 -22 -84 -12 C-70 -56 -4 -62 18 -24 C50 -46 96 -26 96 6 C130 4 150 14 150 28 Z" fill="#fff" opacity="${mood === "morning" ? 0.85 : 0.16}"/>`).join("")}`, 0.12);
  layer(skyline(c.far, c.lit, 420, 3, 120, 150, 420, mood === "morning" ? 0.2 : 0.26), 0.22);
  const city = add(root, h("div", "o")); layers.push([city, 0.3]);
  layer(skyline(c.near, c.lit, 460, 40, 165, 90, 330, mood === "morning" ? 0.25 : 0.4), 0.36);
  // the wall, with a wide window cut out of it
  const wx = L(-820, -470), ww = L(1640, 940), wy = L(-470, -560), wh = L(760, 860);
  const posts = L([-410, 0, 410], [0]);
  layer(`<path fill-rule="evenodd" fill="${c.wall}" d="M-1200 -800H1200V800H-1200Z M${wx} ${wy}v${wh}h${ww}v${-wh}Z"/><path d="M-1200 ${wy + wh + 34}H1200V800H-1200Z" fill="${c.wall2}"/>
    <g fill="${c.frame}" stroke="${LINE}" stroke-width="5"><path fill-rule="evenodd" d="M${wx - 24} ${wy - 24}h${ww + 48}v${wh + 48}h${-ww - 48}Z M${wx} ${wy}v${wh}h${ww}v${-wh}Z"/>${posts.map((x) => `<rect x="${x - 11}" y="${wy}" width="22" height="${wh}"/>`).join("")}<rect x="${wx - 50}" y="${wy + wh + 12}" width="${ww + 100}" height="34" rx="6"/></g>
    <path d="M${wx + 60} ${wy} L${wx + 330} ${wy} L${wx + 40} ${wy + wh} L${wx} ${wy + wh} V${wy + 180}Z" fill="#fff" opacity=".10"/>`, 0.5);
  const back = add(root, h("div", "o")); layers.push([back, 0.62]);
  const people = add(root, h("div", "o")); layers.push([people, 0.8]);
  const front = add(root, h("div", "o")); layers.push([front, 1]);

  const who = nina();
  const nw = opt.ninaWidth ?? L(600, 640);
  const nx = opt.ninaX ?? L(0, 0), ny = opt.ninaY ?? L(-400, -330);
  const nb = add(people, h("div", "", "", `left:${-nw / 2}px;top:0;width:${nw}px;transform-origin:50% 60%`)); nb.append(who.el);

  const dy = opt.deskY ?? L(262, 420);
  const desk = svg(`<path d="M-1200 ${dy}H1200V820H-1200Z" fill="${c.desk}" stroke="${LINE}" stroke-width="6"/><path d="M-1200 ${dy + 58}H1200V820H-1200Z" fill="${c.desk2}"/>
    <g transform="translate(${nx} ${dy + 4})"><path d="M-218 0 L-196 -186 Q-194 -204 -176 -204 H176 Q194 -204 196 -186 L218 0Z" fill="#c9cbe2" stroke="${LINE}" stroke-width="6" stroke-linejoin="round"/><path d="M60 -204 H176 Q194 -204 196 -186 L218 0 H110Z" fill="#a4a7c9"/><circle cx="0" cy="-104" r="20" fill="#eef0ff" stroke="${LINE}" stroke-width="5"/><path d="M-262 0 H262 L236 26 H-236Z" fill="#e4e6f6" stroke="${LINE}" stroke-width="6" stroke-linejoin="round"/></g>
    <g transform="translate(${nx - L(430, 370)} ${dy + 6})"><path d="M-46 -98 H46 L38 0 H-38Z" fill="#fff" stroke="${LINE}" stroke-width="6" stroke-linejoin="round"/><path d="M44 -78 C84 -84 84 -30 40 -32" fill="none" stroke="${LINE}" stroke-width="13"/><path d="M18 -98 H46 L38 0 H16Z" fill="#cfd2ea"/><path d="M-46 -62 H42 L41 -40 H-44Z" fill="#0d22ee"/></g>
    ${T ? "" : `<g transform="translate(${nx + 480} ${dy + 6})"><path d="M-44 0 L-54 -84 H54 L44 0Z" fill="#ff7a5c" stroke="${LINE}" stroke-width="6" stroke-linejoin="round"/><g stroke="${LINE}" stroke-width="5" fill="#46b37a"><path d="M0 -84 C-20 -150 -80 -170 -104 -160 C-96 -120 -50 -90 0 -84Z"/><path d="M0 -84 C10 -170 66 -220 98 -214 C102 -160 56 -104 0 -84Z"/><path d="M0 -84 C-26 -160 -14 -240 16 -262 C44 -220 34 -140 0 -84Z"/></g></g>`}`, vb);
  desk.style.cssText = css; front.append(desk);
  // clock on the wall
  const cx = L(660, 330), cy = L(-300, -400);
  const clock = svg(`<circle r="92" fill="#fffaf0" stroke="${LINE}" stroke-width="12"/>${Array.from({ length: 12 }, (_, i) => `<rect x="-4" y="-78" width="8" height="${i % 3 ? 12 : 22}" fill="${LINE}" transform="rotate(${i * 30})"/>`).join("")}<g data-k="m"><rect x="-5" y="-64" width="10" height="72" rx="5" fill="${LINE}"/></g><g data-k="h"><rect x="-7" y="-44" width="14" height="52" rx="7" fill="${LINE}"/></g><g data-k="s"><rect x="-2.5" y="-70" width="5" height="88" fill="#f5384f"/></g><circle r="9" fill="${LINE}"/>`, "-110 -110 220 220");
  clock.style.cssText = `left:${cx - 110}px;top:${cy - 110}px;width:220px;height:220px`; back.append(clock);
  const hand = (n, a) => clock.querySelector(`[data-k="${n}"]`).setAttribute("transform", `rotate(${a})`);

  function draw(t, { cam = [0, 0, 0], pose = {}, hours = 18, bob = 0 }) {
    const [x, y, z] = cam;
    for (const [o, d] of layers) o.style.transform = `translate(${(-x * d).toFixed(2)}px,${(-y * d).toFixed(2)}px) scale(${(1 + z * d).toFixed(4)})`;
    put(nb, { x: nx, y: ny + bob });
    who.pose({ t, ...pose });
    hand("h", (hours % 12) * 30); hand("m", (hours % 1) * 360); hand("s", Math.floor(t) * 6 + 180);
  }
  return { root, city, back, people, front, nina: who, box: nb, nx, ny, nw, dy, draw };
}
