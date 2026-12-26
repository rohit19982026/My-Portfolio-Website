/* One paused GSAP timeline. render.mjs steps it frame by frame; open index.html
   in a browser to watch it live (add #tall for the phone cut, #t=4.2 to freeze). */
const cut = location.hash.includes("tall") ? "tall" : "wide";
const tall = cut === "tall";
document.documentElement.classList.add(cut);
const W = tall ? 1080 : 1920;
const H = tall ? 1350 : 1080;
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const pick = (wide, phone) => (tall ? phone : wide);

/* ---------- when each scene starts, in seconds ---------- */
const at = { s1: 0, s2: 2.5, s3: 5.3, s4: 8.4, s5: 11.7, s6: 16.6, s7: 20.7, s8: 24.4 };
const END = 29;
const ids = Object.keys(at);
const TR = 0.56; // every camera move between scenes, centred on the cut

/* ---------- sound cues: [time, file, volume] ---------- */
const cues = [];
const cue = (t, file, vol = 1) => cues.push([t, file, vol]);

const tl = gsap.timeline({ paused: true });
const each = []; // functions of time, for things GSAP does not own
const smooth = "power3.inOut";

/* ---------- camera moves between scenes ----------
   Worked out from the time alone, never from the frame before, because the
   renderer draws frames out of order on several pages at once. */
const inOut = gsap.parseEase("power3.inOut");
const fall = gsap.parseEase("power2.in");
const settle = gsap.parseEase("power3.out");
const moves = [];
const move = (t, length, draw) => moves.push({ from: t - length / 2, length, draw });

// a fast swing sideways or down, with motion blur
function whip(a, b, t, axis, dir) {
  const size = axis === "x" ? W : H;
  const T = axis.toUpperCase();
  move(t, TR, (p, el) => {
    const e = inOut(p);
    el(a).style.transform = `translate${T}(${-size * dir * e}px)`;
    el(b).style.transform = `translate${T}(${size * dir * (1 - e)}px)`;
    const amount = 70 * (1 - (2 * p - 1) ** 2) ** 2;
    $(`#b${axis}`).setAttribute("stdDeviation", axis === "x" ? `${amount} 0` : `0 ${amount}`);
    for (const c of [...el(a).children, ...el(b).children]) c.style.filter = `url(#blur${axis})`;
  });
  cue(t - TR / 2, "03_whip_pan", 0.55);
}
// both scenes are sides of one box, and the box turns
function cube(a, b, t, axis, dir) {
  const half = (axis === "Y" ? W : H) / 2;
  const side = (deg) => `translateZ(${-half}px) rotate${axis}(${deg}deg) translateZ(${half}px)`;
  const limit = (Math.acos(half / (2200 + half)) * 180) / Math.PI - 3; // past this we'd see its back
  move(t, TR * 1.25, (p, el) => {
    const out = 90 * dir * inOut(p);
    const into = out - 90 * dir;
    el(a).style.transform = side(out);
    el(b).style.transform = side(into);
    el(a).style.opacity = Math.abs(out) < limit ? 1 : 0;
    el(b).style.opacity = Math.abs(into) < limit ? 1 : 0;
    // the space round the box takes the next scene's colour, so no gap shows
    $("#stage").style.background = getComputedStyle(el(b)).backgroundColor;
  });
  cue(t - TR * 0.6, "01_whoosh", 0.5);
}
// the old scene drops forward like a board and the next one is behind it
function flap(a, b, t) {
  move(t, TR * 1.2, (p, el) => {
    const q = Math.min(1, p * 1.2);
    el(a).style.transformOrigin = "50% 100%";
    el(a).style.transform = `rotateX(${-92 * fall(q)}deg)`;
    el(a).style.zIndex = 2;
    el(a).style.opacity = q < 1 ? 1 : 0;
    el(b).style.transform = `scale(${1.18 - 0.18 * settle(p)})`;
  });
  cue(t - TR / 2, "02_swish_fast", 0.6);
}
whip("s1", "s2", at.s2, "x", 1);
cube("s2", "s3", at.s3, "X", 1);
whip("s3", "s4", at.s4, "x", -1);
cube("s4", "s5", at.s5, "Y", -1);
whip("s5", "s6", at.s6, "y", 1);
cube("s6", "s7", at.s7, "Y", 1);
flap("s7", "s8", at.s8);

/* a slow drift inside every scene, so nothing is ever a still */
const drift = (id, from, to, end) =>
  tl.fromTo(`#${id} .cam`, { transformPerspective: 2200, ...from }, { ...to, duration: end - at[id] + TR, ease: "none" }, Math.max(0, at[id] - TR / 2)); // a negative start would shift the whole timeline
drift("s1", { scale: 1 }, { scale: 1.035 }, at.s2);
drift("s2", { rotationY: 5, scale: 0.98 }, { rotationY: -3, scale: 1.02 }, at.s3);
drift("s3", { scale: 1.03 }, { scale: 1 }, at.s4);
drift("s4", { rotationY: -4 }, { rotationY: 3 }, at.s5);
drift("s5", { rotationX: 3, scale: 0.99 }, { rotationX: -2, scale: 1.02 }, at.s6);
drift("s8", { scale: 0.97 }, { scale: 1.01 }, END);

/* ---------- 1. Your project is late. ---------- */
{
  const box = (el) => {
    let x = 0, y = 0, n = el;
    while (n && !n.classList.contains("cam")) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight };
  };
  const late = box($("#s1 .late"));
  const left = pick(150, 80);
  const line = late.x - pick(20, 24);
  const plan = line - left;
  const over = late.x + late.w - line - 10;
  gsap.set("#s1 .deadline", { left: line - 5 });
  gsap.set("#s1 .plan", { width: plan });
  gsap.set("#s1 .over", { left: plan, width: over });

  tl.fromTo("#s1 .plan", { scaleX: 0.55 }, { scaleX: 1, duration: 0.5, ease: "power2.in" }, 0);
  tl.fromTo("#s1 .late", { x: -pick(360, 300), opacity: 0, skewX: -14 }, { x: 0, skewX: 0, duration: 0.42, ease: "back.out(1.5)" }, 0.45);
  tl.to("#s1 .late", { opacity: 1, duration: 0.08 }, 0.5);
  // the overrun jumps past the line, then keeps creeping
  tl.fromTo("#s1 .over", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 28% 0 0)", duration: 0.4, ease: "power3.out" }, 0.5);
  tl.to("#s1 .over", { clipPath: "inset(0 0% 0 0)", duration: 1.5, ease: "none" }, 0.9);
  tl.fromTo("#s1 .deadline", { rotation: 0 }, { rotation: 5, duration: 0.09, ease: "power2.out" }, 0.52);
  tl.to("#s1 .deadline", { rotation: 0, duration: 0.9, ease: "elastic.out(1.1,0.28)" }, 0.61);
  cue(0.5, "05_boom_impact", 0.8);
}

/* ---------- 2. You found out on Friday. ---------- */
{
  const t = at.s2;
  tl.from("#s2 .ln", { rotationX: -95, y: 60, opacity: 0, transformOrigin: "50% 0%", transformPerspective: 900, duration: 0.45, stagger: 0.12, ease: "back.out(1.4)" }, t + 0.05);
  tl.from("#s2 .fill", { [pick("scaleX", "scaleY")]: 0, duration: 1.05, ease: "power1.inOut" }, t + 0.4);
  $$("#s2 .day").forEach((d, i) => {
    const s = t + [0.4, 0.88, 1.36][i];
    tl.from(d.querySelector("b"), { scale: 0, duration: 0.3, ease: "back.out(2.5)" }, s);
    tl.from(d.querySelector("em"), { opacity: 0, duration: 0.2 }, s);
    tl.from(d.querySelector(".chip"), { scale: 0.4, opacity: 0, y: 30, transformOrigin: "10% 0%", duration: 0.34, ease: "back.out(1.9)" }, s + 0.04);
    cue(s, "06_pop", 0.55 + i * 0.15);
  });
}

/* ---------- 3. I'd have told you on Monday. ---------- */
{
  const t = at.s3;
  tl.from("#s3 .arch", { scaleY: 0.2, transformOrigin: "50% 100%", duration: 0.7, ease: "power4.out" }, t - 0.1);
  tl.from("#s3 .me", { y: H * 0.55, duration: 0.75, ease: "power4.out" }, t);
  tl.from("#s3 .ln", { x: -W * 0.6, skewX: 18, duration: 0.55, stagger: 0.1, ease: "power4.out" }, t + 0.1);
  tl.from("#s3 .msg", { scale: 0.2, rotation: -8, opacity: 0, transformOrigin: pick("100% 60%", "50% 0%"), duration: 0.42, ease: "back.out(1.7)" }, t + 0.95);
  cue(t + 1, "06_pop", 0.9);
}

/* ---------- 4. With three ways to fix it. ---------- */
{
  const t = at.s4;
  tl.from("#s4 .ln", { opacity: 0, filter: "blur(18px)", duration: 0.3, stagger: 0.12 }, t + 0.1);
  tl.from("#s4 .opt", { rotationY: pick(-75, 0), rotationX: pick(0, -70), opacity: 0, z: -400, duration: 0.5, stagger: 0.13, ease: "back.out(1.3)" }, t + 0.4);
  for (let i = 0; i < 3; i++) cue(t + 0.5 + i * 0.13, "06_pop", 0.45);
  // one gets picked
  const c = t + 1.9;
  tl.to("#s4 .o2", { scale: 1.035, duration: 0.3, ease: "back.out(2)" }, c);
  tl.to("#s4 .o2", { backgroundColor: "#d7ff3f", duration: 0.12 }, c);
  tl.to("#s4 .o2 u", { backgroundColor: "#0d0d0f", duration: 0.12 }, c);
  tl.to("#s4 .o2", { "--ok": 1, duration: 0.1 }, c + 0.06);
  tl.to(["#s4 .o1", "#s4 .o3"], { opacity: 0.45, duration: 0.25 }, c);
  cue(c, "07_mouse_click", 0.9);
}

/* ---------- 5. 95%, then $750K+ ---------- */
{
  const t = at.s5, b = t + 2.6;
  const tiles = $("#s5 .tiles");
  for (let i = 0; i < 20; i++) tiles.append(Object.assign(document.createElement("i"), { className: i === 18 ? "miss" : "" }));
  tl.from("#s5 .tiles i", { rotationX: -100, scale: 0.6, opacity: 0, duration: 0.32, stagger: 0.035, ease: "back.out(1.6)" }, t + 0.15);
  each.push((now) => {
    const p = gsap.utils.clamp(0, 1, (now - t - 0.05) / 0.95);
    $("#pct").textContent = Math.round(95 * (1 - (1 - p) ** 3));
  });
  tl.from("#s5 .pa .say", { y: 70, opacity: 0, duration: 0.4, ease: "power3.out" }, t + 0.4);
  tl.from("#s5 .note", { opacity: 0, duration: 0.3 }, t + 0.75);
  for (let i = 0; i < 6; i++) cue(t + 0.2 + i * 0.12, "06_pop", 0.25);

  tl.to("#s5 .pa", { x: -W, duration: 0.45, ease: smooth }, b - 0.2);
  tl.from("#s5 .pb", { x: W, duration: 0.45, ease: smooth }, b - 0.2);
  tl.from("#s5 .money", { scale: 1.7, opacity: 0, transformOrigin: "20% 50%", duration: 0.38, ease: "power4.out" }, b - 0.04);
  tl.from("#s5 .pb .say", { y: 60, opacity: 0, duration: 0.4, ease: "power3.out" }, b + 0.4);
  cue(b - 0.2, "02_swish_fast", 0.45);
  cue(b + 0.02, "05_boom_impact", 0.6);
}

/* ---------- 6. 10 hours, then under 30 minutes ---------- */
{
  const t = at.s6;
  const ruler = $(".ruler");
  const full = pick(1620, 920);
  const cell = full / 10;
  for (let i = 0; i < 10; i++) {
    const c = document.createElement("i");
    c.textContent = `${i + 1}h`;
    Object.assign(c.style, { left: `${i * cell}px`, width: `${cell - 5}px` });
    ruler.append(c);
  }
  const zoom = pick(3.5, 4.1);
  // travel along all ten hours, then pull back to see the whole thing
  tl.fromTo(".ruler", { scale: zoom, x: 0 }, { x: -(full * zoom) + pick(1500, 860), duration: 1.35, ease: "power1.inOut" }, t);
  tl.to(".ruler", { scale: 1, x: 0, duration: 0.45, ease: "power3.inOut" }, t + 1.35);
  tl.from("#s6 .t1", { opacity: 0, duration: 0.2 }, t + 1.7);
  tl.to("#s6 .one", { yPercent: -40, opacity: 0, duration: 0.22, ease: "power2.in" }, t + 1.75);
  const n = t + 1.95;
  tl.from("#s6 .stub", { scaleY: 0, transformOrigin: "50% 0%", duration: 0.3, ease: "back.out(2.2)" }, n);
  tl.from("#s6 .t2", { x: -60, opacity: 0, duration: 0.3, ease: "power3.out" }, n + 0.1);
  tl.from("#s6 .two .ln", { yPercent: 70, opacity: 0, duration: 0.36, stagger: 0.08, ease: "back.out(1.6)" }, n);
  tl.to("#s6 .ruler", { opacity: 0.5, duration: 0.3 }, n);
  for (let i = 0; i < 8; i++) cue(t + 0.12 + i * 0.15, "07_mouse_click", 0.4);
  cue(t + 1.35, "02_swish_fast", 0.45);
  cue(n + 0.02, "06_pop", 0.9);
}

/* ---------- 7. The live demo ---------- */
const spots = { wide: { x: 0.3208, y: 0.1565 }, tall: { x: 0.4614, y: 0.098 } };
{
  const t = at.s7;
  $("#s7 .sa").src = `screens/${cut}-overview.jpg`;
  $("#s7 .sb").src = `screens/${cut}-intel.jpg`;
  const s = $(".screen");
  const w = pick(1240, 820), h = pick(775, 1000);
  const px = spots[cut].x * w, py = spots[cut].y * h;
  gsap.set(s, { transformPerspective: 1900, transformOrigin: "50% 50%" });
  tl.fromTo(s, { scale: pick(1.6, 1.4), x: pick(-590, 0), y: pick(20, -290), rotationY: 0, rotationX: 0 },
    { scale: 1, x: 0, y: 0, rotationY: pick(-20, -10), rotationX: pick(5, 8), duration: 0.75, ease: "power3.inOut" }, t + 0.4);
  tl.to(s, { rotationY: pick(-13, 6), rotationX: pick(3, 5), scale: 1.04, duration: 2.4, ease: "none" }, t + 1.15);
  tl.from("#s7 .ln", { x: -90, opacity: 0, filter: "blur(14px)", duration: 0.4, stagger: 0.12, ease: "power3.out" }, t + 0.85);
  tl.from("#s7 .note", { opacity: 0, duration: 0.3 }, t + 1.25);
  const c = t + 1.8;
  tl.fromTo(".cursor", { x: w * 0.75, y: h * 0.85 }, { x: px - 18, y: py - 8, duration: 0.75, ease: "power2.inOut" }, c - 0.8);
  tl.to(".cursor", { scale: 0.8, duration: 0.09, yoyo: true, repeat: 1 }, c);
  gsap.set("#s7 .ring", { left: px, top: py });
  tl.fromTo("#s7 .ring", { scale: 0.2, opacity: 0 }, { opacity: 1, duration: 0.03 }, c + 0.05);
  tl.to("#s7 .ring", { scale: 1.8, opacity: 0, duration: 0.45, ease: "power2.out" }, c + 0.08);
  tl.fromTo("#s7 .sb", { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.4, ease: "power3.inOut" }, c + 0.12);
  cue(c, "07_mouse_click", 1);
}

/* ---------- 8. Tell me what's running late. ---------- */
{
  const t = at.s8;
  $$("#s8 .asks span").forEach((a, i) => {
    tl.from(a, { scale: 0.3, rotation: [-10, 8, -7][i], opacity: 0, duration: 0.32, ease: "back.out(2)" }, t + 0.15 + i * 0.3);
    cue(t + 0.17 + i * 0.3, "06_pop", 0.6);
  });
  tl.from("#s8 .ln", { scale: 2.2, opacity: 0, transformOrigin: "30% 50%", duration: 0.36, stagger: 0.13, ease: "power4.out" }, t + 1.05);
  tl.from("#s8 .dot", { scale: 0, transformOrigin: "50% 86%", duration: 0.4, ease: "back.out(3)" }, t + 1.55);
  tl.from("#s8 .say", { y: 40, opacity: 0, duration: 0.4, ease: "power3.out" }, t + 1.7);
  cue(t + 1.1, "05_boom_impact", 0.8);
  cue(t + 1.58, "06_pop", 0.8);
}

/* ---------- seeking ---------- */
function seek(now) {
  tl.time(now, true);
  for (const f of each) f(now);

  const active = moves.find((m) => now > m.from && now < m.from + m.length);
  const current = ids.findLast((id) => now >= at[id]);
  $("#stage").style.background = "";
  const used = new Set(active ? [] : [current]);
  for (const id of ids) {
    const el = $("#" + id);
    el.style.transform = el.style.transformOrigin = el.style.zIndex = el.style.opacity = "";
    for (const c of el.children) c.style.filter = "";
  }
  active?.draw((now - active.from) / active.length, (id) => { used.add(id); return $("#" + id); });
  for (const id of ids) $("#" + id).style.visibility = used.has(id) ? "visible" : "hidden";
}
tl.time(END).time(0); // record every start value once, in order
window.film = { W, H, END, cues: cues.sort((a, b) => a[0] - b[0]), seek };
seek(0);

if (!navigator.webdriver) {
  const frozen = location.hash.match(/t=([\d.]+)/);
  const t0 = performance.now();
  const loop = () => { seek(((performance.now() - t0) / 1000) % END); requestAnimationFrame(loop); };
  if (frozen) seek(+frozen[1]); else loop();
}
