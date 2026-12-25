// Small tools the scenes share. Everything is a function of time, with no
// memory between frames, because frames are drawn out of order.
import { clamp, mix, svg } from "./art.js";
export { clamp, mix, svg };

export const T = location.hash === "#tall"; // the phone cut
export const W = T ? 1080 : 1920, H = T ? 1350 : 1080;
export const L = (wide, tall) => (T ? tall : wide);

export const E = {
  lin: (x) => x,
  out: (x) => 1 - (1 - x) ** 3,
  expo: (x) => (x >= 1 ? 1 : 1 - 2 ** (-10 * x)),
  in: (x) => x ** 3,
  io: (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2),
  back: (x) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2,
  spring: (x) => (x >= 1 ? 1 : 1 - Math.exp(-6.5 * x) * Math.cos(11 * x)),
};
/** 0 before a, 1 after b, eased in between */
export const k = (t, a, b, e = "out") => E[e](clamp((t - a) / (b - a)));
/** a bump that jumps to 1 at `a` and dies away over `d` */
export const hit = (t, a, d = 0.35) => (t < a ? 0 : Math.exp((-(t - a) * 4) / d));
export const steps = (t, fps) => Math.floor(t * fps + 1e-6) / fps;
export const rnd = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const blink = (t, at = 0) => { const p = (t + at) % 2.9; return p < 0.16 ? Math.abs(p - 0.08) / 0.08 : 1; };

export function h(tag, cls = "", html = "", css = "") {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  if (css) e.style.cssText = css;
  return e;
}
export const add = (parent, ...els) => { parent.append(...els); return els[0]; };

/** place an element: x, y, s(cale), sx, sy, r(otate), rx, ry, z, k (skew), o(pacity) */
export function put(e, { x = 0, y = 0, z = 0, s = 1, sx = 1, sy = 1, r = 0, rx = 0, ry = 0, k: sk = 0, o }) {
  e.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,${z.toFixed(1)}px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg) rotate(${r.toFixed(3)}deg) skewX(${sk.toFixed(2)}deg) scale(${(s * sx).toFixed(4)},${(s * sy).toFixed(4)})`;
  if (o !== undefined) { e.style.opacity = o; e.style.visibility = o <= 0.002 ? "hidden" : ""; }
}

/** text split into words (or letters), each in its own box */
export function words(cls, text, css = "", by = "word") {
  const e = h("div", cls, "", css);
  e.bits = [];
  for (const [i, w] of text.split(" ").entries()) {
    if (i) e.append(" ");
    if (w.includes("|")) { const [a, b] = w.split("|"); if (a) push(a); e.append(h("br")); if (b) push(b); } else push(w);
  }
  function push(w) {
    const box = h("span", "w");
    if (by === "word") { const b = h("i", "", w); box.append(b); e.bits.push(b); }
    else for (const c of w) { const b = h("i", "", c); box.append(b); e.bits.push(b); }
    e.append(box);
  }
  return e;
}

/** jagged comic-burst polygon around the middle, r from 0 (nothing) up */
export function burst(r, n = 18, seed = 1, cx = 50, cy = 50) {
  const p = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2 + 0.1, q = r * (i % 2 ? 0.7 : 1.05 + rnd(i + seed) * 0.35);
    p.push(`${(cx + (Math.cos(a) * q * 100 * H) / W * (T ? W / H : 1)).toFixed(2)}% ${(cy + Math.sin(a) * q * 100 * (T ? W / H : 1)).toFixed(2)}%`);
  }
  return `polygon(${p.join(",")})`;
}

/** anime speed lines: thin wedges pointing at the middle. Redrawn 12 times a second */
export function speedlines(color, opt = {}) {
  const { n = 90, inner = 0.42, w = 1.5 } = opt;
  const R = Math.hypot(W, H) / 2 + 60;
  const s = svg(`<path fill="${color}"/>`, `${-W / 2} ${-H / 2} ${W} ${H}`, "fill");
  const p = s.firstChild;
  let last = -1;
  s.draw = (t, open = 1) => {
    const f = Math.floor(t * 12); const key = f * 1000 + Math.round(open * 100);
    if (key === last) return; last = key;
    let d = "";
    for (let i = 0; i < n; i++) {
      const a = ((i + rnd(i + f * 7.3) * 0.9) / n) * Math.PI * 2, ww = ((0.3 + rnd(i * 3 + f)) * w * Math.PI) / 180;
      const r0 = R * (inner + rnd(i * 5 + f * 3) * 0.3) * open;
      d += `M${(Math.cos(a) * r0).toFixed(0)} ${(Math.sin(a) * r0).toFixed(0)}L${(Math.cos(a - ww) * R).toFixed(0)} ${(Math.sin(a - ww) * R).toFixed(0)}L${(Math.cos(a + ww) * R).toFixed(0)} ${(Math.sin(a + ww) * R).toFixed(0)}Z`;
    }
    p.setAttribute("d", d);
  };
  return s;
}

/** a turning sunburst */
export function rays(color, n = 14) {
  const R = Math.hypot(W, H) * 0.62;
  let d = "";
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = a + Math.PI / n; d += `M0 0L${Math.cos(a) * R} ${Math.sin(a) * R}L${Math.cos(b) * R} ${Math.sin(b) * R}Z`; }
  const s = svg(`<path fill="${color}" d="${d}"/>`, `${-W / 2} ${-H / 2} ${W} ${H}`, "fill");
  s.draw = (t) => s.firstChild.setAttribute("transform", `rotate(${t * 9})`);
  return s;
}

/** paper bits thrown out from a point */
export function confetti(n, colors, seed = 1) {
  const s = svg("", `${-W / 2} ${-H / 2} ${W} ${H}`, "fill");
  const bits = Array.from({ length: n }, (_, i) => {
    const r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    r.setAttribute("width", 14 + rnd(i) * 16); r.setAttribute("height", 9 + rnd(i + 9) * 12); r.setAttribute("rx", 3);
    r.setAttribute("fill", colors[i % colors.length]); s.append(r); return r;
  });
  s.draw = (lt, x = 0, y = 0, power = 1) => bits.forEach((b, i) => {
    const a = -Math.PI / 2 + (rnd(i + seed) - 0.5) * 2.6, v = (700 + rnd(i * 2 + seed) * 1100) * power;
    const px = x + Math.cos(a) * v * lt * 0.9, py = y + Math.sin(a) * v * lt + 1300 * lt * lt;
    b.setAttribute("transform", `translate(${px.toFixed(0)} ${py.toFixed(0)}) rotate(${(lt * 500 * (rnd(i) - 0.5)).toFixed(0)}) scale(1 ${Math.cos(lt * 9 + i).toFixed(2)})`);
    b.setAttribute("opacity", lt <= 0 ? 0 : clamp(3 - lt * 2));
  });
  return s;
}
