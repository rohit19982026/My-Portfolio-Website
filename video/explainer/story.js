/* The story half: Nina, her engineer, the monster called Late, and the robots. */
import { nina, dev, late, bot } from "./art.js";
import { office } from "./office.js";
import { h, add, put, svg, words, rnd, clamp, mix, k, hit, steps, blink, speedlines, rays, confetti, T, L, W, H } from "./lib.js";

const LINE = "#241433";
const shake = (t, amp, seed = 0) => [(rnd(Math.floor(t * 30) + seed) - 0.5) * 2 * amp, (rnd(Math.floor(t * 30) + seed + 50) - 0.5) * 2 * amp];
/** one word after another slams in: big, then settles */
const slamIn = (bit, t, a, from = 2.6) => put(bit, { s: mix(from, 1, k(t, a, a + 0.16, "in")), o: t < a ? 0 : 1, y: hit(t, a + 0.16, 0.25) * 8 });

/* ---- 0 to 6 s: Friday, 6 p.m. */
export function friday(root, when, taped = false) {
  const o = office("dusk", { ninaX: L(0, 0) });
  root.append(o.root);
  // the viewer sees it before she does: Late climbs up behind the city
  const m = late(), mw = L(900, 900), far = L(430, 360);
  const mb = add(o.city, h("div", "", "", `left:${-far / 2}px;top:0;width:${far}px;transform-origin:50% 60%`)); mb.append(m.el);
  const red = add(root, h("div", "fill", "", "background:radial-gradient(circle at 50% 45%,#ff4a55 0,#c0123f 45%,#4a0630 100%)"));
  const lines = add(red, speedlines("#2a0420", { inner: 0.44, w: 1.7 }));
  const fg = add(root, h("div", "cam"));
  const big = add(fg, h("div", "o")), mb2 = add(big, h("div", "", "", `left:${-mw * 0.62}px;top:0;width:${mw * 1.24}px;transform-origin:50% 60%`)); const m2 = late(); mb2.append(m2.el);
  const nb = add(big, h("div", "", "", `left:${-o.nw / 2}px;top:0;width:${o.nw}px;transform-origin:50% 70%`)); const n2 = nina(); nb.append(n2.el);
  const title = add(root, words("slam", L("FRIDAY 6:00 PM", "FRIDAY|6:00 PM"), `position:absolute;left:${L(90, 60)}px;top:${L(74, 60)}px;font-size:${L(134, 158)}px;text-align:left;text-shadow:0 8px 0 rgba(20,6,50,.55)`));
  const ping = add(root, h("div", "", `<div class="face" style="background:#ff5a4e;display:grid;place-items:center;width:92px;height:92px;border-radius:28px"><svg viewBox="0 0 40 40" width="56"><path d="M20 7v17M20 31v.5" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg></div><div>Project update<small>Go-live has moved</small></div>`, `position:absolute;left:${L(1130, 160)}px;top:${L(560, 900)}px;display:flex;gap:24px;align-items:center;background:#fff;color:#0d0d0f;border-radius:44px;padding:26px 46px 26px 28px;font-weight:800;font-size:${L(50, 58)}px;letter-spacing:-.04em;line-height:1.1;box-shadow:0 26px 60px rgba(20,4,40,.5)`));
  ping.querySelector("small").style.cssText = "display:block;font:500 .68em 'Space Grotesk';color:#5d5d68;letter-spacing:-.01em;margin-top:6px";
  const three = when("a2", 7), weeks = when("a2", 8), lateW = when("a2", 9);
  const slam = add(root, words("slam outl", "3 WEEKS|LATE", `position:absolute;${L("right:110px", "left:0;right:0")};bottom:${L(250, 118)}px;font-size:${L(236, 206)}px;color:#fff`));
  slam.bits[2].style.cssText = "color:#ffd76a;font-size:1.42em;line-height:.98";

  return (t) => {
    const after = t >= three;
    red.style.visibility = fg.style.visibility = slam.style.visibility = after ? "" : "hidden";
    o.root.style.visibility = ping.style.visibility = after ? "hidden" : ""; title.style.visibility = after || taped ? "hidden" : "";
    if (!after) {
      const look = k(t, 2.75, 3.0) - k(t, 3.3, 3.5), shock = k(t, 3.35, 3.55);
      o.draw(t, {
        cam: [mix(-60, 20, k(t, 0, 4, "io")), mix(L(-20, -10), 10, k(t, 0, 4)), 0.02 + 0.10 * k(t, 0, 4, "io") + 0.08 * k(t, 3.4, 4, "in")],
        pose: { open: mix(0.82 * blink(t, 1.3) - 0.2 * look, 1.2, shock), iris: mix(1, 0.72, shock), lookX: L(0.8, 0.4) * look, lookY: 0.6 * look + 0.15 * (1 - look), turn: 0.25 * look, nod: 0.3 * look, brow: 0.9 * shock, tilt: 0.7 * shock, smile: mix(0.25, -0.3, k(t, 2.8, 3.3)), mouth: 0.35 * shock, mw: mix(26, 18, shock), glow: 0.16 + 0.03 * Math.sin(t * 7), glowColor: "#8fb4ff", blush: 1 - shock },
      });
      m.pose({ t, spin: t * 1.6, lookX: 0.7, mad: 1, mouth: 0.15 + 0.35 * k(t, 3.2, 3.8), reach: 0 });
      put(mb, { y: mix(300, L(-190, -130), k(t, 0.5, 3.6, "out")) + Math.sin(t * 5) * 5, x: L(-560, -330), r: Math.sin(t * 2.5) * 3 });
      title.bits.forEach((b, i) => put(b, { y: 210 * (1 - k(t, -0.1 + i * 0.16, 0.25 + i * 0.16, "expo")) }));
      const p = k(t, 2.4, 2.75, "back"), z = hit(t, 2.45, 0.7);
      put(ping, { s: mix(0.5, 1, p), y: 90 * (1 - p), r: Math.sin(t * 70) * 3 * z, o: t < 2.4 ? 0 : 1 });
    } else {
      const lt = t - three, [sx, sy] = shake(t, 26 * hit(t, three, 0.4) + 24 * hit(t, lateW, 0.5));
      lines.draw(t, 1 - 0.14 * k(t, three, 6));
      put(fg, { x: sx, y: sy, s: 1.12 - 0.09 * k(lt, 0, 0.5, "expo") + 0.05 * lt / 2 });
      m2.pose({ t, mad: 1.2, mouth: 0.55 + 0.35 * Math.sin(t * 9), reach: k(lt, 0.05, 0.6, "back"), spin: t * 4, lookY: 0.4 });
      put(mb2, { x: L(-330, 0), y: mix(500, L(-760, -950), k(lt, 0, 0.3, "back")), s: 1 });
      n2.pose({ t: t * 3, open: 1.24, iris: 0.6, brow: 1, tilt: 1, mouth: 0.75, mw: 21, smile: -0.4, gloom: k(lt, 0.2, 0.5), sweat: k(lt, 0.3, 1.6, "lin"), blush: 0, glow: 0.4, glowColor: "#ff3c4a", wind: 1.2 * Math.sin(t * 11) });
      put(nb, { x: L(-430, 0), y: L(-330, -480) + 26 * hit(t, three, 0.3), s: L(0.95, 0.9) });
      slam.bits.forEach((b, i) => slamIn(b, t, [three - 0.12, weeks - 0.1, lateW - 0.12][i]));
    }
  };
}

/* ---- 6 to 8 s: the engineer knew on Monday */
export function monday(root, when) {
  const bg = add(root, h("div", "fill", "", "background:linear-gradient(160deg,#0c1c4e,#123a7a 60%,#0a1740)"));
  const cam = add(root, h("div", "cam"));
  const w = add(cam, h("div", "o"));
  const screens = svg(`${[-880, -420, 420, 880].map((x, i) => `<g transform="translate(${x} ${i % 2 ? -150 : -110}) rotate(${(i - 1.5) * 3})"><rect x="-200" y="-140" width="400" height="260" rx="18" fill="#0a1030" stroke="${LINE}" stroke-width="10"/><rect x="-182" y="-122" width="364" height="224" rx="8" fill="${i === 2 ? "#5d1130" : "#122a63"}"/>${Array.from({ length: 7 }, (_, j) => `<rect x="-160" y="${-100 + j * 28}" width="${70 + rnd(i * 9 + j) * 230}" height="11" rx="5" fill="${i === 2 ? "#ff6a78" : "#4f8bf0"}" opacity="${0.5 + rnd(j + i) * 0.5}"/>`).join("")}</g>`).join("")}`, "-1200 -800 2400 1600");
  screens.style.cssText = "left:-1200px;top:-800px;width:2400px;height:1600px"; w.append(screens);
  const d = dev(), dw = L(660, 700), db = add(w, h("div", "", "", `left:${-dw / 2}px;top:0;width:${dw}px;transform-origin:50% 60%`)); db.append(d.el);
  const desk = svg(`<path d="M-1200 330H1200V820H-1200Z" fill="#1c2560" stroke="${LINE}" stroke-width="7"/><path d="M-1200 392H1200V820H-1200Z" fill="#121845"/>`, "-1200 -800 2400 1600"); desk.style.cssText = `left:-1200px;top:${L(-800, -660)}px;width:2400px;height:1600px`; w.append(desk);
  const tab = add(root, h("div", "slam", "MONDAY", `position:absolute;left:${L(90, 60)}px;top:${L(74, 60)}px;font-size:${L(150, 190)}px;color:#fff;text-shadow:0 8px 0 rgba(4,8,40,.6)`));
  const bub = add(root, h("div", "", `<svg viewBox="0 0 620 300" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><path d="M60 6 H560 Q614 6 614 60 V190 Q614 244 560 244 H190 L96 312 L120 244 H60 Q6 244 6 190 V60 Q6 6 60 6Z" fill="#fff" stroke="${LINE}" stroke-width="9" stroke-linejoin="round"/></svg><p style="position:relative;padding:52px 30px 0;text-align:center;font-weight:800;font-size:64px;line-height:1.04;letter-spacing:-.045em;color:#0d0d0f">The data didn’t<br>come in…</p>`, `position:absolute;left:${L(1200, 420)}px;top:${L(150, 250)}px;width:620px;height:300px;transform-origin:15% 100%`));
  return (t) => {
    const lt = t - 6;
    put(cam, { x: mix(-40, 40, lt / 2), s: 1.06 + 0.05 * lt / 2 });
    const away = k(t, 7.0, 7.25, "io");
    d.pose({ t, open: 0.95 * blink(t, 1.0), brow: 0.6, tilt: 0.95, smile: -0.7, mw: 24, mouth: 0.12 * (1 - away), sweat: k(lt, 0.3, 1.9, "lin"), lookX: mix(0.5, -1, away), turn: mix(0.2, -0.7, away), glow: 0.35, tiltHead: mix(0, -4, away) });
    put(db, { y: L(-400, -330), x: L(-60, -40) });
    put(tab, { x: -900 * (1 - k(lt, 0.02, 0.3, "expo")) });
    const p = k(t, 6.35, 6.65, "back"); put(bub, { s: p, r: -4 + 4 * p, o: t < 6.35 ? 0 : 1 });
  };
}

/* ---- 8 to 10 s: nobody told her */
export function nobody(root, when) {
  root.style.background = "#14041f";
  const strip = add(root, h("div", "", "", `position:absolute;left:0;right:0;top:${L(150, 330)}px;height:${L(560, 560)}px;overflow:hidden;background:linear-gradient(100deg,#7c1244,#d32a4e 50%,#5a0d3c);border-top:12px solid #fff;border-bottom:12px solid #fff`));
  const inner = add(strip, h("div", "o")); const nw = L(1500, 1500), n = nina(), nb = add(inner, h("div", "", "", `left:${-nw / 2}px;top:0;width:${nw}px;transform-origin:50% 36%`)); nb.append(n.el);
  const line = add(root, words("slam", "NOBODY TOLD HER.", `position:absolute;left:0;right:0;bottom:${L(100, 170)}px;font-size:${L(170, 142)}px`));
  return (t) => {
    const lt = t - 8, open = k(lt, 0, 0.22, "expo");
    strip.style.clipPath = `inset(${50 * (1 - open)}% 0)`;
    put(strip, { r: -2.2 });
    const quiver = (rnd(Math.floor(t * 24)) - 0.5) * 0.12;
    n.pose({ t: t * 1.5, open: mix(1.1, 0.86, k(lt, 0.9, 1.5)), iris: 0.8, brow: 0.6, tilt: 0.95, smile: -0.5, lookX: quiver, lookY: 0.1 + quiver, gloom: 1, blush: 0, glow: 0.3, glowColor: "#ff3c4a", sweat: k(lt, 0.2, 2, "lin") });
    put(nb, { y: -nw * 0.545, x: mix(30, -30, lt / 2), s: 1 + 0.05 * lt / 2 });
    line.bits.forEach((b, i) => { const a = when("a4", i) - 0.05; put(b, { y: 40 * (1 - k(t, a, a + 0.2, "expo")), o: k(t, a, a + 0.08) }); });
  };
}

/* ---- 10 to 12 s: the tape goes back to Monday */
export function rewind(root, when) {
  const inside = add(root, h("div", "cam")); const play = friday(inside, when, true);
  const tint = add(root, h("div", "fill", "", "background:#0d22ee;mix-blend-mode:color;opacity:.8"));
  const scan = add(root, h("div", "fill", "", "background:repeating-linear-gradient(0deg,rgba(6,4,40,.34) 0 4px,transparent 4px 10px)"));
  const bars = [0, 1, 2].map(() => add(root, h("div", "", "", "position:absolute;left:-5%;width:110%;height:70px;background:linear-gradient(rgba(255,255,255,0),rgba(255,255,255,.55),rgba(255,255,255,0))")));
  const day = add(root, h("div", "mid")); const days = ["FRIDAY", "THURSDAY", "WEDNESDAY", "TUESDAY", "MONDAY"].map((d) => add(day, h("div", "slam", d, `position:absolute;font-size:${L(330, 224)}px;color:#fff;text-shadow:0 14px 0 rgba(8,6,60,.75);transform-origin:50% 50%`)));
  const ic = add(root, svg(`<path d="M52 10 L10 40 L52 70Z M98 10 L56 40 L98 70Z" fill="#fff"/>`, "0 0 110 80")); ic.style.cssText = `position:absolute;left:${L(90, 60)}px;top:${L(80, 80)}px;width:${L(150, 170)}px`;
  return (t) => {
    const p = k(t, 10, 12, "lin"); play(mix(5.9, 0.2, p ** 0.8));
    const jump = rnd(Math.floor(t * 20)); put(inside, { x: (jump - 0.5) * 50, y: jump > 0.8 ? 40 : 0, sx: 1.06, s: 1.04 });
    bars.forEach((b, i) => put(b, { y: ((1 - ((t * (0.9 + i * 0.4) + i * 0.37) % 1)) * 1.2 - 0.1) * H }));
    const f = (t - 10) / 0.4;
    days.forEach((d, i) => {
      const x = f - i, inn = clamp((x + 0.25) / 0.25), out = i === 4 ? 0 : clamp((x - 0.72) / 0.28);
      put(d, { y: (1 - inn) * -260 + out * 260, o: x > -0.25 && (i === 4 || x < 1) ? Math.min(inn, 1 - out) : 0, sy: 1 + 0.5 * (1 - inn) + 0.5 * out, s: i === 4 ? 1 + 0.12 * hit(t, 11.6, 0.4) : 1 });
    });
    ic.style.opacity = t % 0.5 < 0.34 ? 1 : 0.15;
  };
}

/* ---- 12 to 14 s: put Rohit on the project (his real photo, untouched) */
export function joins(root, when) {
  root.style.background = "#d7ff3f";
  const ry = add(root, rays("#c2ec1f", 13));
  const lines = add(root, speedlines("#0d0d0f", { n: 70, inner: 0.6, w: 1.1 }));
  const back = add(root, h("div", "mid", "", `top:${L(33, 18)}%`)); const name = add(back, words("slam", "ROHIT", `font-size:${L(640, 430)}px;color:#0d22ee`, "letter"));
  const ph = add(root, h("div", "", `<img src="pics/rohit-sticker.webp" style="width:100%;display:block">`, `position:absolute;left:50%;bottom:${L(-440, -400)}px;width:${L(720, 860)}px;margin-left:${L(-360, -430)}px;transform-origin:50% 100%`));
  const lab = add(root, h("div", "mid", "", `left:${L(74, 50)}%;top:${L(70, 79)}%`)); const tag = add(lab, h("div", "tag", "joins the project", `background:#0d0d0f;color:#d7ff3f;font-size:${L(84, 92)}px`));
  return (t) => {
    const a = when("b1", 8) - 0.18;
    ry.draw(t * 3); lines.draw(t, 1.35 - 0.35 * hit(t, a, 1.2));
    lines.style.opacity = 0.9;
    name.bits.forEach((b, i) => put(b, { y: 700 * (1 - k(t, 12.0 + i * 0.045, 12.4 + i * 0.045, "back")) }));
    const p = k(t, a - 0.05, a + 0.35, "back"); put(ph, { y: 1000 * (1 - p), s: 1 + 0.03 * k(t, a, 14, "lin"), r: 5 * (1 - p) });
    const q = k(t, when("b1", 9), when("b1", 9) + 0.3, "back"); put(tag, { s: q, r: -4 * q, o: t < when("b1", 9) ? 0 : 1 });
  };
}

/* ---- 14 to 16 s: Monday morning, and the data is still late */
export function morning(root, when) {
  const o = office("morning", { ninaX: L(-330, -150), ninaY: L(-400, -300) }); root.append(o.root);
  const m = late(), mw = L(620, 600), mb = add(o.front, h("div", "", "", `left:0;top:0;width:${mw}px;transform-origin:50% 90%`)); mb.append(m.el);
  const crate = svg(`<path d="M0 40 L60 0 H360 L300 40Z" fill="#f0c58a" stroke="${LINE}" stroke-width="8" stroke-linejoin="round"/><path d="M300 40 L360 0 V230 L300 280Z" fill="#a86a3b" stroke="${LINE}" stroke-width="8" stroke-linejoin="round"/><rect y="40" width="300" height="240" fill="#d99a5b" stroke="${LINE}" stroke-width="8"/><path d="M0 92H300M0 228H300" stroke="${LINE}" stroke-width="6" opacity=".5"/><text x="150" y="190" font-family="Anton" font-size="98" fill="${LINE}" text-anchor="middle">DATA</text>`, "-10 -10 380 300");
  crate.style.cssText = `left:0;top:0;width:${L(350, 340)}px;overflow:visible`; o.front.append(crate);
  const tag = add(o.front, h("div", "tag", "4 days late", `background:#f5384f;color:#fff;font-size:${L(64, 72)}px;transform-origin:0 0;box-shadow:0 10px 0 rgba(36,20,51,.3)`));
  const tab = add(root, h("div", "slam", "MONDAY", `position:absolute;left:${L(90, 60)}px;top:${L(74, 60)}px;font-size:${L(150, 190)}px;color:#0d22ee;text-shadow:0 7px 0 #fff`));
  return (t) => {
    const p = k(t, 14.05, 14.85, "out"), step = Math.abs(Math.sin(t * 13)) * 26 * (1 - k(t, 14.6, 14.9));
    const x = mix(1150, L(190, 40), p), y = L(-150, -30);
    o.draw(t, { cam: [mix(-60, 60, k(t, 14, 16, "io")), 0, 0.03 + 0.06 * k(t, 14, 16, "io")], hours: 9.6, pose: { open: 1.05 * blink(t, 0.4), lookX: 0.9 * k(t, 14.4, 14.7), turn: 0.7 * k(t, 14.4, 14.7), brow: 0.5 * k(t, 14.5, 14.8), tilt: 0.35, smile: -0.05, mw: 22 } });
    m.pose({ t, mad: 0.7, mouth: 0.25 + 0.2 * Math.sin(t * 6), lookX: -0.7, spin: t * 2 });
    put(mb, { x: x + 40, y: y - step, r: Math.sin(t * 13) * 5 * (1 - p) });
    put(crate, { x: x - 130, y: y + L(300, 290) - step * 0.6 });
    const q = k(t, when("b2", 5) - 0.05, when("b2", 5) + 0.25, "back"); put(tag, { x: x - 210, y: y + L(196, 176), s: q, r: -7 * q, o: q <= 0 ? 0 : 1 });
    put(tab, { x: -900 * (1 - k(t, 14.05, 14.4, "expo")) });
  };
}

/* ---- 16 to 18.5 s: she hears the same day */
export function sameDay(root, when) {
  const o = office("morning", { ninaX: L(-420, 0), ninaY: L(-370, -600), ninaWidth: L(640, 640), deskY: L(300, 240) }); root.append(o.root);
  const st = add(root, h("div", "mid d3", "", `left:${L(70, 50)}%;top:${L(56, 79)}%`));
  const ph = add(st, h("div", "phone", `<div><div class="bar"><span class="face"></span><span>Rohit<small>Monday, 9:40 am</small></span></div>
    <div class="msg" style="top:${L(172, 212)}px">Morning Nina. The data will be 4 days late.</div><div class="msg" style="top:${L(388, 440)}px">Here are 3 ways<br>to fix it.</div></div>`));
  const [m1, m2] = ph.querySelectorAll(".msg");
  const a = when("b2", 9), b = when("b2", 13);
  return (t) => {
    const p = k(t, 16.0, 16.45, "back");
    const happy = k(t, b + 0.1, b + 0.4);
    o.draw(t, { cam: [mix(0, 70, k(t, 16, 18.5, "io")), 0, 0.12], hours: 9.67, pose: { open: mix(1.05, 0.95, happy) * blink(t, 2.2), lookX: L(0.8, 0.1), lookY: L(0.2, 0.7), turn: L(0.5, 0), nod: L(0.1, 0.45), smile: mix(0, 0.75, happy), mouth: 0.2 * happy, brow: 0.5, mw: mix(22, 30, happy), glow: 0.3, glowColor: "#dff0ff" } });
    put(ph, { y: 1000 * (1 - p), ry: mix(-32, L(-13, -8), p) + 2 * Math.sin(t * 1.4), rx: 6, r: L(3, 4), s: L(0.98, 1) + 0.02 * hit(t, a, 0.3) + 0.02 * hit(t, b, 0.3) });
    for (const [e, at] of [[m1, a - 0.12], [m2, b - 0.1]]) put(e, { s: k(t, at, at + 0.28, "back"), o: t < at ? 0 : 1 });
  };
}

/* ---- 18.5 to 22 s: three ways, she picks one, and Late gets it */
export function options(root, when) {
  root.style.background = "#0d22ee";
  const ry = add(root, rays("#1f37ff", 12));
  const cam = add(root, h("div", "cam d3")), w = add(cam, h("div", "o keep"));
  const m = late(), mw = L(520, 560), mb = add(w, h("div", "", "", `left:${-mw / 2}px;top:0;width:${mw}px;transform-origin:50% 92%`)); mb.append(m.el);
  const icon = [
    `<g stroke="${LINE}" stroke-width="7" stroke-linejoin="round"><rect x="20" y="120" width="44" height="70" fill="#d7ff3f"/><rect x="84" y="76" width="44" height="114" fill="#d7ff3f"/><rect x="148" y="30" width="44" height="160" fill="#d7ff3f"/></g>`,
    `<g stroke="${LINE}" stroke-width="7" stroke-linejoin="round"><circle cx="84" cy="66" r="42" fill="#e9a77c"/><path d="M10 192 C10 130 48 116 84 116 C120 116 158 130 158 192Z" fill="#7d74c9"/><path d="M170 20 v60 M140 50 h60" stroke="#0d22ee" stroke-width="20" stroke-linecap="round"/></g>`,
    `<g stroke="${LINE}" stroke-width="7" stroke-linejoin="round"><rect x="14" y="34" width="180" height="158" rx="18" fill="#fff"/><path d="M14 52 Q14 34 32 34 H176 Q194 34 194 52 V80 H14Z" fill="#ffb52e"/><path d="M56 14V52M152 14V52" stroke-width="12" stroke-linecap="round"/><path d="M58 136 H140 M112 108 L142 136 L112 164" fill="none" stroke="#0d22ee" stroke-width="13" stroke-linecap="round"/></g>`];
  const cards = ["Load the sales data first", "Add an engineer for a week", "Move go-live by 4 days"].map((s, i) => add(w, h("div", "opt", `<em>${i + 1}</em><svg viewBox="0 0 210 210">${icon[i]}</svg><p>${s}</p>`, L("left:-235px;top:-280px", "left:-440px;top:-140px"))));
  const cur = add(w, svg(`<path d="M6 4 L6 74 L24 57 L37 88 L53 81 L40 51 L64 49Z" fill="#fff" stroke="#0d0d0f" stroke-width="6" stroke-linejoin="round"/>`, "0 0 70 95")); cur.style.cssText = "left:0;top:0;width:100px";
  const conf = add(root, confetti(70, ["#d7ff3f", "#fff", "#ffb52e", "#ff7a5c", "#7f8cff"], 4));
  const word = add(root, h("div", "mid", "", `top:${L(22, 17)}%`)); const fixed = add(word, h("div", "slam outl", "FIXED ON MONDAY", `font-size:${L(200, 148)}px;color:#d7ff3f`));
  const pick = 20.5, land = 21.0;
  return (t) => {
    ry.draw(t * 2);
    const [sx, sy] = shake(t, 24 * hit(t, land, 0.45)); put(w, { x: sx, y: sy });
    cards.forEach((c, i) => {
      const a = 18.62 + i * 0.25, p = k(t, a, a + 0.42, "back");
      let x = L((i - 1) * 545, (i - 1) * 60), y = L(-60, -360 + i * 270), s = 1, r = L((i - 1) * 3, (i - 1) * 3), ry_ = mix(110, L((1 - i) * 9, 0), p), z = 0, o = p <= 0 ? 0 : 1, x0 = L(900, 800);
      if (T) { x = 0; y = -400 + i * 305; }
      x = mix(x0, x, p); y = mix(700, y, p);
      if (i === 0) { const c1 = k(t, pick, pick + 0.1), up = k(t, pick + 0.05, land - 0.12, "out"), dn = k(t, land - 0.14, land, "in");
        s *= 1 + 0.09 * c1 - 0.04 * dn; x = mix(x, 0, up); y = mix(mix(y, L(-190, -330), up), L(80, 250), dn); r = mix(r, -4, up) + 6 * dn; z = 5 * up; }
      else { const f = k(t, pick + 0.08, pick + 0.6, "in"); y += 1500 * f; r += (i * 26 - 20) * f; x += (i === 1 ? 60 : 220) * f; }
      put(c, { x, y, s, r, ry: ry_, z, o });
      c.style.outline = i === 0 && t >= pick ? "16px solid #d7ff3f" : "none";
    });
    // the monster peeks in from below, then is flattened
    const up = k(t, 19.6, 20.1, "back"), sq = k(t, land, land + 0.07) - 0.45 * k(t, land + 0.1, land + 0.5, "spring");
    m.pose({ t, mad: t < land ? mix(0.8, -1, k(t, pick, pick + 0.3)) : -1, mouth: t < land ? 0.25 : 0.5, lookY: t < land ? -1 : 0, spin: t * (t < land ? 2 : 14), reach: t < land ? 0 : 0.7 });
    put(mb, { y: mix(H / 2 + 120, L(130, 250), up), sy: 1 - 0.62 * sq, sx: 1 + 0.42 * sq });
    const cx = L(-545, 120), cy = L(60, -330), cp = k(t, 19.95, 20.4, "io");
    put(cur, { x: mix(700, cx, cp), y: mix(500, cy, cp), s: (1 - 0.22 * hit(t, pick, 0.2)) * 1.15, o: t < 19.9 || t > pick + 0.22 ? 0 : 1 });
    conf.draw(t - land, 0, L(200, 260), 1.05);
    put(fixed, { s: mix(2.4, 1, k(t, land + 0.02, land + 0.2, "in")), r: -3, o: t < land + 0.02 ? 0 : 1 });
  };
}

/* ---- 52 to 60 s: the paperwork fight */
export function paperwork(root, when) {
  root.style.background = "#15103f";
  const bg = add(root, h("div", "fill", "", "background:radial-gradient(circle at 50% 38%,#4b3aa8,#1b1450 65%,#0f0b36)"));
  const lines = add(root, speedlines("#d7ff3f", { n: 60, inner: 0.5, w: 1.0 }));
  const cam = add(root, h("div", "cam")), w = add(cam, h("div", "o"));
  // clock behind him
  const clock = add(w, svg(`<circle r="200" fill="#fffaf0" stroke="${LINE}" stroke-width="20"/>${Array.from({ length: 12 }, (_, i) => `<rect x="-7" y="-172" width="14" height="${i % 3 ? 22 : 42}" fill="${LINE}" transform="rotate(${i * 30})"/>`).join("")}<g data-k="h"><rect x="-13" y="-96" width="26" height="112" rx="13" fill="${LINE}"/></g><g data-k="m"><rect x="-9" y="-150" width="18" height="170" rx="9" fill="#f5384f"/></g><circle r="18" fill="${LINE}"/>`, "-215 -215 430 430"));
  clock.style.cssText = "left:-215px;top:-215px;width:430px;height:430px";
  const d = dev(), dw = L(560, 580), db = add(w, h("div", "", "", `left:${-dw / 2}px;top:0;width:${dw}px;transform-origin:50% 60%`)); db.append(d.el);
  // sheets: a messy pile that becomes a neat stack
  const N = 46, sheets = Array.from({ length: N }, (_, i) => {
    const e = svg(`<rect x="3" y="3" width="164" height="214" rx="9" fill="${i % 5 ? "#fff" : "#ffeec9"}" stroke="${LINE}" stroke-width="6"/><path d="M24 40H110M24 70H146M24 96H132M24 122H146M24 148H118" stroke="#8d86b8" stroke-width="9" stroke-linecap="round"/><path d="M96 178H146" stroke="${i % 3 ? "#0d22ee" : "#f5384f"}" stroke-width="12" stroke-linecap="round"/>`, "0 0 170 220");
    e.style.cssText = "left:-85px;top:-110px;width:170px;height:220px"; w.append(e); return e;
  });
  const bots = [0, 1, 2].map(() => { const b = bot(), bw = L(300, 300), e = add(w, h("div", "", "", `left:${-bw / 2}px;top:0;width:${bw}px;transform-origin:50% 100%`)); e.append(b.el); return [b, e]; });
  const flash = add(root, h("div", "fill", "", "background:#fff"));
  const word = add(root, h("div", "mid", "", `top:${L(16, 13)}%`));
  const ten = add(word, h("div", "slam outl", "10 HOURS", `position:absolute;font-size:${L(230, 230)}px;color:#ff6a5c`));
  const thirty = add(word, h("div", "slam outl", "UNDER 30 MINUTES", `position:absolute;font-size:${L(200, 144)}px;color:#d7ff3f`));
  const bar = add(root, h("div", "", `<i></i>`, `position:absolute;left:${L(360, 90)}px;right:${L(360, 90)}px;top:${L(292, 296)}px;height:${L(38, 46)}px;border-radius:30px;background:rgba(255,255,255,.2);box-shadow:0 0 0 6px ${LINE};overflow:hidden`)); const fill = bar.firstChild; fill.style.cssText = "position:absolute;inset:0;border-radius:30px;transform-origin:0 50%";
  const landAt = 54.0, slamTen = when("d3c", 6), go = 57.5, done = when("d3d", 6);
  return (t) => {
    const land = hit(t, landAt, 0.5), [sx, sy] = shake(t, 26 * land + 10 * hit(t, slamTen, 0.4) + 16 * hit(t, done, 0.4) + (t > go && t < 59.2 ? 3 : 0));
    put(cam, { x: sx, y: sy, s: 1.0 + 0.05 * k(t, 52, 54, "in") + 0.03 * k(t, 57.5, 60, "lin") });
    const energy = k(t, landAt, landAt + 0.1) * (1 - k(t, 54.6, 55)) + k(t, go, go + 0.1) * (1 - k(t, 59.0, 59.4));
    lines.style.opacity = energy * 0.9; if (energy > 0) lines.draw(t, 1.1);
    flash.style.opacity = 0.85 * hit(t, landAt, 0.14);
    const spin = t < slamTen ? (t - 52) * 260 : t < go ? (slamTen - 52) * 260 + (t - slamTen) * 900 : 0;
    clock.querySelector('[data-k="m"]').setAttribute("transform", `rotate(${t < go ? spin : 180 * k(t, go, done, "io")})`); clock.querySelector('[data-k="h"]').setAttribute("transform", `rotate(${t < go ? spin / 12 + 120 : 270 + 15 * k(t, go, done)})`);
    put(clock, { x: L(-560, -290), y: L(-90, -170), s: L(1, 0.86) + 0.06 * hit(t, slamTen, 0.3), r: Math.sin(t * 20) * (t < go ? 3 : 0) });
    const relief = k(t, done - 0.1, done + 0.25), notice = k(t, 54.1, 54.35) * (1 - relief);
    d.pose({ t, open: mix(mix(0.42, 1.2, notice), 0.06, relief), iris: mix(1, 0.8, notice), brow: mix(-0.1, 0.9, notice + relief), tilt: mix(1, 0.2, relief), smile: mix(-0.8, 1, relief), mouth: mix(mix(0.05, 0.45, notice), 0.45, relief), mw: mix(22, 32, relief), sweat: relief > 0 ? 0 : k((t - 52) % 1.6, 0, 1.6, "lin"), nod: mix(0.7, 0, Math.max(notice, relief)), turn: Math.sin(t * 2.2) * 0.3 * (1 - relief) });
    put(db, { x: L(0, 60), y: L(-300, -240) });
    sheets.forEach((e, i) => {
      const a = rnd(i * 3.1), b = rnd(i * 7.7 + 2), c = rnd(i * 1.9 + 5);
      const row = Math.floor(i / 12), px = L(0, 60) + ((i % 12) / 11 - 0.5) * L(1120, 900) * (1 - row * 0.14) + (a - 0.5) * 60, pile = 1 - Math.min(1, Math.abs(px - L(0, 60)) / 700) * 0.35;
      const y0 = L(500, 640) - row * 105 * pile - 30 + (b - 0.5) * 40, r0 = (c - 0.5) * 60;
      const drop = k(t, 51.7 + (i / N) * 1.5, 52.0 + (i / N) * 1.5, "in");
      const f = k(t, go + 0.05 + (i / N) * 1.35, go + 0.42 + (i / N) * 1.35, "io");
      const sx_ = L(640, 370), sy_ = L(440, 560) - i * L(7.5, 7.5);
      const jig = land * (a - 0.5) * 60;
      const arc = Math.sin(f * Math.PI) * -(260 + a * 200);
      const flat = f;
      put(e, { x: mix(px, sx_, f) + jig, y: mix(y0 - 1100 * (1 - drop) - Math.abs(jig) * 2, sy_, f) + arc, r: mix(r0 + (1 - drop) * 180, 0, f) + f * (1 - f) * 900, sy: mix(1, 0.16, flat * flat), s: L(1.05, 1.05) });
      e.style.zIndex = f > 0.5 ? 60 + i : 20 + i;
    });
    bots.forEach(([b, e], i) => {
      const tx = L([-520, 330, 690][i], [-360, 390, -90][i]), ty = L([90, 120, -80][i], [150, 40, 230][i]);
      const p = k(t, landAt - 0.34 + i * 0.09, landAt + i * 0.09, "in"), run = t > go && t < 59.1 ? 1 : 0;
      const zip = run ? Math.sin((t - go) * (7 + i * 1.7) + i * 2) : 0;
      b.pose({ t: t + i, happy: t > done || (t > 54.1 && t < 55) ? 1 : 0, cheer: k(t, done, done + 0.2, "back") + (t > landAt && t < 54.7 ? 0.8 * hit(t, landAt + i * 0.09, 1.2) : 0), run, lean: zip * 1.2, open: blink(t, i), lookX: tx > 0 ? -1 : 1 });
      put(e, { x: tx + zip * L(210, 120), y: mix(-1400, ty, p) - Math.abs(zip) * 40, sy: 1 - 0.28 * hit(t, landAt + i * 0.09, 0.22), sx: 1 + 0.2 * hit(t, landAt + i * 0.09, 0.22), o: p > 0 ? 1 : 0 });
      e.style.zIndex = 140 + i;
    });
    const out = t >= go;
    put(ten, { s: mix(2.4, 1, k(t, slamTen - 0.12, slamTen + 0.04, "in")), o: t < slamTen - 0.12 || t > done - 0.1 ? 0 : 1, r: -2 });
    put(thirty, { s: mix(2.4, 1, k(t, done - 0.12, done + 0.04, "in")), o: t < done - 0.12 ? 0 : 1, r: -2 });
    // to scale: 30 minutes is a twentieth of 10 hours
    const len = t < go ? k(t, slamTen - 0.1, slamTen + 0.7, "io") : mix(1, 0.05, k(t, go, done, "io"));
    fill.style.transform = `scaleX(${len})`; fill.style.background = out ? "#d7ff3f" : "#ff6a5c"; bar.style.opacity = k(t, slamTen - 0.1, slamTen);
  };
}

/* ---- 80 to 86 s: Friday again, and she goes home on time */
export function fridayAgain(root, when) {
  const o = office("gold", { ninaX: L(80, 60), sunX: L(-420, -250) }); root.append(o.root);
  const m = late(), mw = 210, mb = add(o.front, h("div", "", "", `left:${-mw / 2}px;top:0;width:${mw}px;transform-origin:50% 90%`)); mb.append(m.el);
  const title = add(root, words("slam", L("FRIDAY 6:00 PM", "FRIDAY|6:00 PM"), `position:absolute;left:${L(90, 60)}px;top:${L(74, 60)}px;font-size:${L(134, 158)}px;text-align:left;text-shadow:0 8px 0 rgba(20,6,50,.45)`));
  const z = [0, 1, 2].map(() => add(o.front, h("div", "slam", "z", "left:0;top:0;font-size:70px;color:#fff;text-transform:none")));
  const ok = add(root, h("div", "tag", "On track", `position:absolute;left:${L(1330, 345)}px;top:${L(470, 965)}px;background:#d7ff3f;color:#0d0d0f;font-size:${L(92, 96)}px;box-shadow:0 14px 0 rgba(36,20,51,.35)`));
  const lights = add(root, h("div", "fill", "", "background:#1a0d3a"));
  const a = when("f1", 7), home = when("f1", 11);
  return (t) => {
    const up = k(t, home - 0.35, home + 0.15, "io"), wave = k(t, home - 0.1, home + 0.35, "back"), bye = k(t, 85.35, 86, "in");
    o.draw(t, { cam: [mix(40, -30, k(t, 80, 86, "io")) - 20 * bye, 0, 0.12 - 0.08 * k(t, 80, 85, "io")], hours: 18, bob: -46 * up,
      pose: { open: mix(blink(t, 1.7), 0.06, k(t, home, home + 0.2)), smile: mix(0.55, 1, up), mouth: mix(0.0, 0.5, k(t, home, home + 0.2)), mw: mix(28, 34, up), brow: 0.4, bag: t > home - 0.3, wave: t > home - 0.12 ? wave : undefined, tiltHead: -3 * up + Math.sin(t * 2) * 0.6, glow: 0.25, glowColor: "#ffcf7a" } });
    title.bits.forEach((b, i) => put(b, { y: 210 * (1 - k(t, 80.1 + i * 0.14, 80.45 + i * 0.14, "expo")) }));
    m.pose({ t: t * 0.35, mad: -1, mouth: 0, sleep: true });
    const mx = L(-560, -350), my = o.dy - 190; put(mb, { x: mx, y: my, sy: 1 + 0.05 * Math.sin(t * 2.4) });
    z.forEach((e, i) => { const p = (t * 0.55 + i / 3) % 1; put(e, { x: mx + 70 + p * 70, y: my - 10 - p * 130, s: 0.5 + p * 0.8, o: Math.sin(p * Math.PI) }); });
    const q = k(t, a - 0.06, a + 0.24, "back"); put(ok, { s: q, r: 4 * q, o: q <= 0 ? 0 : 1 });
    lights.style.opacity = 0.0;
  };
}
