/*
 * The cast, drawn in SVG and posed from numbers, so every frame can be drawn
 * on its own. Each character returns { el, pose(p) }. Nothing here is a photo
 * or a character from an existing show.
 */
const NS = "http://www.w3.org/2000/svg";
export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
let uid = 0;

export function svg(html, viewBox, cls = "") {
  const s = document.createElementNS(NS, "svg");
  s.setAttribute("viewBox", viewBox);
  if (cls) s.setAttribute("class", cls);
  s.innerHTML = html;
  return s;
}

const LINE = "#241433";

/* ---------- eyes and mouths, shared by the people ---------- */
function eyeMarkup(id, side, c) {
  return `<g data-eye="${side}">
    <clipPath id="${id}c${side}"><path data-k="clip"/></clipPath>
    <path data-k="white" fill="#fff"/>
    <g clip-path="url(#${id}c${side})">
      <path data-k="shade" fill="#b9b4e0" opacity=".75"/>
      <g data-k="iris">
        <ellipse rx="25" ry="32" fill="url(#${id}iris)"/>
        <ellipse rx="25" ry="32" fill="none" stroke="${c.irisDark}" stroke-width="4"/>
        <ellipse cy="-2" rx="11" ry="15" fill="${c.irisDark}"/>
        <path d="M-17 13 Q0 34 17 13 Q0 24 -17 13Z" fill="#fff" opacity=".35"/>
        <ellipse cx="-9" cy="-13" rx="8.5" ry="10.5" fill="#fff"/>
        <circle cx="10" cy="11" r="4.6" fill="#fff"/>
      </g>
    </g>
    <path data-k="lash" fill="${LINE}"/>
    <path data-k="low" fill="none" stroke="${LINE}" stroke-width="3" stroke-linecap="round"/>
    <path data-k="crease" fill="none" stroke="${c.skinLine}" stroke-width="3" stroke-linecap="round"/>
  </g>`;
}

// m = 1 for the eye on the viewer's right, -1 for the left one (mirrored)
function setEye(g, m, x, y, p, w = 41) {
  const q = (k) => g.querySelector(`[data-k="${k}"]`);
  const o = clamp(p.open, 0, 1.25);
  const top = y - 40 * o + 8 * (1 - o), bot = y + 27 * Math.min(1, o) + 8 * (1 - Math.min(1, o));
  const X = (u) => x + m * u;
  const inY = y + 8, outY = y - 2 + 8 * (1 - Math.min(1, o));
  const shape = `M${X(-w)} ${inY} C${X(-w * 0.72)} ${top + 6} ${X(-w * 0.2)} ${top - 5} ${X(w * 0.32)} ${top + 1} C${X(w * 0.72)} ${top + 7} ${X(w)} ${mix(top, outY, 0.55)} ${X(w)} ${outY} C${X(w * 0.8)} ${bot - 5} ${X(w * 0.3)} ${bot + 3} ${X(-w * 0.15)} ${bot} C${X(-w * 0.6)} ${bot - 3} ${X(-w * 0.85)} ${inY + 8} ${X(-w)} ${inY}Z`;
  q("clip").setAttribute("d", shape);
  q("white").setAttribute("d", shape);
  q("shade").setAttribute("d", `M${X(-w - 4)} ${top - 12} H${X(w + 4)} V${top + 15 * o} Q${x} ${top + 25 * o} ${X(-w - 4)} ${top + 17 * o}Z`);
  const s = p.iris ?? 1;
  q("iris").setAttribute("transform", `translate(${x + (p.lookX ?? 0) * 13} ${y - 5 + (p.lookY ?? 0) * 10}) scale(${s})`);
  const t = 10 * (p.lash ?? 1);
  q("lash").setAttribute("d", `M${X(-w - 2)} ${inY + 1} C${X(-w * 0.76)} ${top + 3} ${X(-w * 0.2)} ${top - 9} ${X(w * 0.32)} ${top - 4} C${X(w * 0.78)} ${top + 1} ${X(w + 3)} ${mix(top, outY, 0.4)} ${X(w + 15)} ${outY - 13} C${X(w + 9)} ${outY - 1} ${X(w + 5)} ${outY + 5} ${X(w - 1)} ${outY + 5} C${X(w * 0.86)} ${mix(top, outY, 0.55) + t * 0.6} ${X(w * 0.66)} ${top + t + 4} ${X(w * 0.3)} ${top + t - 1} C${X(-w * 0.2)} ${top + t - 5} ${X(-w * 0.66)} ${top + t + 5} ${X(-w - 2)} ${inY + 1}Z`);
  q("low").setAttribute("d", o > 0.25 ? `M${X(w * 0.86)} ${outY + 9} C${X(w * 0.68)} ${bot - 1} ${X(w * 0.3)} ${bot + 4} ${X(-w * 0.12)} ${bot + 1}` : "");
  q("crease").setAttribute("d", o > 0.3 ? `M${X(-w * 0.55)} ${top - 6} C${X(-w * 0.1)} ${top - 17} ${X(w * 0.5)} ${top - 14} ${X(w * 0.9)} ${top + 1}` : "");
  // brow: lift moves it, tilt > 0 worries (inner end up), tilt < 0 angers
  const by = y - 74 - (p.brow ?? 0) * 16, ti = (p.tilt ?? 0) * 15;
  g.brow.setAttribute("d", `M${X(-w * 0.86)} ${by - ti + 9} C${X(-w * 0.3)} ${by - 7 - ti * 0.4} ${X(w * 0.5)} ${by - 9 + ti * 0.3} ${X(w * 1.12)} ${by + 7 + ti} C${X(w * 0.5)} ${by + 1 + ti * 0.3} ${X(-w * 0.3)} ${by + 5 - ti * 0.4} ${X(-w * 0.8)} ${by + 19 - ti}Z`);
}

const mouthMarkup = (id) => `<g data-k="mouth"><clipPath id="${id}m"><path data-k="mclip"/></clipPath>
  <path data-k="mhole" fill="#5a1630"/><g clip-path="url(#${id}m)"><ellipse data-k="tongue" rx="26" ry="16" fill="#ff7d8a"/><rect data-k="teeth" height="9" fill="#fff"/></g>
  <path data-k="mline" fill="none" stroke="${LINE}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`;

// smile -1..1, open 0..1, w = half width
function setMouth(root, x, y, { smile = 0, mouth = 0, mw = 26 }) {
  const q = (k) => root.querySelector(`[data-k="${k}"]`);
  const c = smile * 15, h = mouth * 36;
  const a = `M${x - mw} ${y - c * 0.6} Q${x} ${y + c - h * 0.25} ${x + mw} ${y - c * 0.6}`;
  const full = `${a} Q${x + mw * 0.75} ${y + c + h * 1.5} ${x} ${y + c + h * 1.55} Q${x - mw * 0.75} ${y + c + h * 1.5} ${x - mw} ${y - c * 0.6}Z`;
  const open = mouth > 0.04;
  q("mclip").setAttribute("d", open ? full : "");
  q("mhole").setAttribute("d", open ? full : "");
  q("mline").setAttribute("d", open ? full : a);
  q("tongue").setAttribute("cx", x); q("tongue").setAttribute("cy", y + c + h * 1.45);
  q("teeth").setAttribute("x", x - mw); q("teeth").setAttribute("width", mw * 2); q("teeth").setAttribute("y", y - c * 0.6 - 2 + (smile > 0 ? 2 : -99));
}

/* ---------- Nina: runs the project's budget, finds out too late ---------- */
export function nina() {
  const id = `nn${uid++}`;
  const c = { skin: "#e9a77c", skinSh: "#c97a62", skinLine: "#a4553f", irisDark: "#3a1a24", brow: "#2a1836" };
  const el = svg(`<defs>
    <linearGradient id="${id}iris" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a1f1c"/><stop offset=".55" stop-color="#a3512c"/><stop offset="1" stop-color="#f3a552"/></linearGradient>
    <linearGradient id="${id}hair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d2457"/><stop offset="1" stop-color="#2a1740"/></linearGradient>
    <clipPath id="${id}face"><path d="M166 238 C163 322 176 376 211 422 C238 459 275 489 300 491 C325 489 362 459 389 422 C424 376 437 322 434 238 C432 120 168 120 166 238Z"/></clipPath>
    <clipPath id="${id}body"><path d="M300 588 C240 588 214 590 190 600 C110 622 66 650 44 720 C26 780 16 850 12 960 H588 C584 850 574 780 556 720 C534 650 490 622 410 600 C386 590 360 588 300 588Z"/></clipPath>
  </defs>
  <g data-k="all">
    <g data-k="hairback"><path d="M300 62 C150 58 96 176 104 320 C108 420 92 486 66 548 C112 560 150 548 172 526 C186 560 236 572 300 570 C364 572 414 560 428 526 C450 548 488 560 534 548 C508 486 492 420 496 320 C504 176 450 58 300 62Z" fill="#23123a" stroke="${LINE}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M118 440 C112 490 100 520 88 540 M482 440 C488 490 500 520 512 540 M140 470 C138 500 132 520 126 540 M460 470 C462 500 468 520 474 540" stroke="#4b2f6d" stroke-width="5" fill="none" stroke-linecap="round"/></g>
    <g data-k="body">
      <path d="M254 440 V570 C254 606 230 616 214 622 L300 720 L386 622 C370 616 346 606 346 570 V440Z" fill="${c.skin}" stroke="${LINE}" stroke-width="5"/>
      <path d="M255 462 C280 506 322 508 345 464 V530 C316 560 280 552 255 520Z" fill="${c.skinSh}"/>
      <path d="M300 588 M206 606 C150 622 78 646 48 720 C26 780 16 850 12 960 H588 C584 850 574 780 552 720 C522 646 450 622 394 606 L300 760Z" fill="#ffb52e" stroke="${LINE}" stroke-width="6" stroke-linejoin="round"/>
      <g clip-path="url(#${id}body)">
        <path d="M12 960 C16 850 26 780 48 720 C60 690 80 668 104 654 C92 740 100 860 120 960Z M588 960 C584 850 574 780 552 720 C544 700 530 684 514 672 C500 760 470 860 420 960Z" fill="#e58a1c"/>
        <path d="M224 640 L300 960 H262 C240 860 216 760 196 668Z" fill="#e58a1c" opacity=".8"/>
      </g>
      <path d="M218 616 L300 742 L382 616 L402 640 L330 960 H270 L198 640Z" fill="#fdf6ee" stroke="${LINE}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M224 616 L300 742 L376 616Z" fill="${c.skin}"/><path d="M218 616 C246 660 276 690 300 700 C324 690 354 660 382 616 L346 596 C340 640 322 662 300 668 C278 662 260 640 254 596Z" fill="${c.skin}"/>
      <path d="M254 596 C260 640 278 662 300 668 C322 662 340 640 346 596" fill="none" stroke="${c.skinLine}" stroke-width="3" opacity=".6"/>
      <path d="M206 604 L170 628 L150 706 L196 716 L176 744 L278 958 L286 900 C262 800 240 700 214 622Z" fill="#ffc65a" stroke="${LINE}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M394 604 L430 628 L450 706 L404 716 L424 744 L322 958 L314 900 C338 800 360 700 386 622Z" fill="#ffc65a" stroke="${LINE}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M252 604 Q300 700 348 604" fill="none" stroke="#ffe08a" stroke-width="4"/><circle cx="300" cy="655" r="8" fill="#ffe08a" stroke="${LINE}" stroke-width="3"/>
      <g data-k="strap"><path d="M392 604 C440 680 500 800 520 960" fill="none" stroke="${LINE}" stroke-width="34"/><path d="M392 604 C440 680 500 800 520 960" fill="none" stroke="#7a3b8f" stroke-width="24"/></g>
    </g>
    <g data-k="head">
      <path d="M166 300 C140 286 130 318 142 350 C150 374 164 380 174 370Z M434 300 C460 286 470 318 458 350 C450 374 436 380 426 370Z" fill="${c.skinSh}" stroke="${LINE}" stroke-width="5"/>
      <path d="M166 238 C163 322 176 376 211 422 C238 459 275 489 300 491 C325 489 362 459 389 422 C424 376 437 322 434 238 C432 120 168 120 166 238Z" fill="${c.skin}" stroke="${LINE}" stroke-width="5"/>
      <g clip-path="url(#${id}face)">
        <path d="M150 150 H450 V262 C420 300 400 262 372 276 C340 292 318 262 286 280 C256 296 226 268 204 292 C190 306 180 330 178 360 L150 300Z" fill="${c.skinSh}" opacity=".6"/>
        <path d="M434 238 C438 330 420 390 380 432 C350 466 322 488 300 491 C350 480 420 440 450 360Z" fill="${c.skinSh}" opacity=".55"/>
        <path data-k="glow" d="M150 480 H450 V360 C400 440 200 440 150 360Z" fill="#fff" opacity="0"/>
      </g>
      <g data-k="face">
        <g data-k="blush"><ellipse cx="206" cy="396" rx="27" ry="13" fill="#ff6b6b" opacity=".42"/><ellipse cx="394" cy="396" rx="27" ry="13" fill="#ff6b6b" opacity=".42"/>
          <path d="M194 402 l8 -13 M207 402 l8 -13 M382 402 l8 -13 M395 402 l8 -13" stroke="#d9504f" stroke-width="3" stroke-linecap="round" opacity=".7"/></g>
        ${eyeMarkup(id, "l", c)}${eyeMarkup(id, "r", c)}
        <path d="M303 388 L296 403 L305 405" fill="none" stroke="${c.skinLine}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        ${mouthMarkup(id)}
        <g data-k="tear"><path d="M0 0 C-16 24 -15 42 0 43 C15 42 16 24 0 0Z" fill="#9fe3ff" stroke="${LINE}" stroke-width="4"/><path d="M-6 28 Q-5 35 1 36" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></g>
      </g>
      <g data-k="bangs">
        <path d="M300 70 C176 64 124 150 128 268 C130 330 124 372 116 410 C142 402 160 380 166 350 C172 316 176 286 186 262 C186 282 184 300 178 318 C214 300 236 262 246 226 C246 252 240 274 230 296 C276 272 306 236 322 190 C326 230 344 266 380 290 C374 270 372 252 374 238 C388 270 408 296 426 318 C420 296 418 278 420 262 C430 290 432 322 436 350 C442 380 460 402 486 410 C478 372 472 330 474 268 C478 150 426 64 300 70Z" fill="url(#${id}hair)" stroke="${LINE}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M168 182 C190 150 230 132 262 130 L252 150 L276 132 C300 128 320 130 336 134 L334 152 L352 138 C390 146 418 166 432 188 C400 172 372 166 350 166 L346 182 L330 164 C300 160 274 162 256 168 L244 188 L236 172 C208 178 186 188 168 204Z" fill="#8f6bd1" opacity=".75"/>
        <path d="M322 190 C318 140 306 104 290 78 M246 226 C244 170 250 120 268 84 M374 238 C380 180 366 120 338 84" stroke="#1c0e2e" stroke-width="4" fill="none" opacity=".65"/>
      </g>
      <g data-k="brows" fill="#1a0c28" opacity=".92"><path data-k="brow-l"/><path data-k="brow-r"/></g>
      <g data-k="gloom" opacity="0"><path d="M180 128 V214 M204 116 V238 M228 110 V222 M252 108 V200 M352 108 V204 M376 112 V226 M400 120 V240 M422 134 V214" stroke="#8ea2ff" stroke-width="5" stroke-linecap="round" opacity=".8"/></g>
      <g fill="#ffd45c" stroke="${LINE}" stroke-width="3"><circle cx="148" cy="392" r="9"/><circle cx="452" cy="392" r="9"/></g>
    </g>
    <g data-k="wave" opacity="0"><g data-k="hand">
      <path d="M-44 60 C-50 160 -40 260 -30 340 H60 C64 250 58 150 48 60Z" fill="#ffb52e" stroke="${LINE}" stroke-width="6"/><path d="M20 60 C30 160 34 250 30 340 H60 C64 250 58 150 48 60Z" fill="#e58a1c"/>
      <path d="M-46 74 Q2 96 50 72 L46 40 H-42Z" fill="#fdf6ee" stroke="${LINE}" stroke-width="5"/>
      <g fill="${c.skin}" stroke="${LINE}" stroke-width="5" stroke-linejoin="round">
        <path d="M-40 -36 C-74 -60 -92 -58 -92 -42 C-90 -24 -66 -6 -44 18Z"/>
        <path d="M-40 46 C-48 6 -46 -30 -48 -96 C-49 -118 -24 -120 -21 -98 L-15 -44 L-14 -122 C-14 -144 12 -144 12 -122 L13 -46 L22 -110 C26 -130 48 -126 46 -106 L40 -34 L54 -76 C62 -92 80 -84 76 -68 C66 -30 60 14 44 46 Q2 62 -40 46Z"/>
      </g>
      <path d="M-18 6 Q6 -14 34 4" fill="none" stroke="${c.skinLine}" stroke-width="4" stroke-linecap="round"/>
    </g></g>
  </g>`, "0 0 600 960", "char");
  const q = (k) => el.querySelector(`[data-k="${k}"]`);
  const eyes = ["l", "r"].map((s) => Object.assign(el.querySelector(`[data-eye="${s}"]`), { brow: q(`brow-${s}`) }));
  function pose(p = {}) {
    const t = p.t ?? 0, turn = p.turn ?? 0, nod = p.nod ?? 0;
    const breath = Math.sin(t * 1.9) * 2.2;
    q("body").setAttribute("transform", `translate(0 ${breath - 52})`);
    q("head").setAttribute("transform", `translate(${turn * 6} ${breath * 1.4 + nod * 8}) rotate(${p.tiltHead ?? 0} 300 520)`);
    q("hairback").setAttribute("transform", `translate(${-turn * 9} ${breath * 1.2 + nod * 4}) rotate(${(p.tiltHead ?? 0) * 0.85} 300 520) skewX(${Math.sin(t * 1.5) * 0.7 + (p.wind ?? 0)})`);
    q("face").setAttribute("transform", `translate(${turn * 20} ${nod * 16})`);
    q("brows").setAttribute("transform", `translate(${turn * 20} ${nod * 16})`);
    q("bangs").setAttribute("transform", `translate(${turn * 9} ${nod * 5}) skewX(${Math.sin(t * 1.7 + 1) * 0.5})`);
    const e = { open: 1, ...p };
    setEye(eyes[0], -1, 236, 342, e); setEye(eyes[1], 1, 364, 342, e);
    setMouth(el, 300, 440, p);
    q("blush").setAttribute("opacity", p.blush ?? 0.8);
    q("gloom").setAttribute("opacity", p.gloom ?? 0);
    q("glow").setAttribute("opacity", p.glow ?? 0); q("glow").setAttribute("fill", p.glowColor ?? "#fff");
    q("strap").setAttribute("opacity", p.bag ? 1 : 0);
    const sweat = p.sweat ?? 0;
    q("tear").setAttribute("opacity", sweat > 0 ? 1 : 0);
    q("tear").setAttribute("transform", `translate(${428} ${236 + sweat * 60}) scale(${clamp(sweat * 4)})`);
    q("wave").setAttribute("opacity", p.wave != null ? 1 : 0);
    if (p.wave != null) q("hand").setAttribute("transform", `translate(${70} ${mix(960, 540, p.wave)}) rotate(${-10 + Math.sin(t * 9) * 11 * p.wave} 0 330) scale(1.12)`);
  }
  pose();
  return { el, pose };
}

/* ---------- Dev: the engineer who knew on Monday ---------- */
export function dev() {
  const id = `dv${uid++}`;
  const c = { skin: "#d99468", skinSh: "#b56a52", skinLine: "#8c4836", irisDark: "#14202e", brow: "#1d1626" };
  const face = "M170 240 C168 326 180 384 216 428 C244 462 276 484 300 485 C324 484 356 462 384 428 C420 384 432 326 430 240 C428 124 172 124 170 240Z";
  const el = svg(`<defs>
    <linearGradient id="${id}iris" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2c3e"/><stop offset=".6" stop-color="#2f6f7e"/><stop offset="1" stop-color="#8fe0d2"/></linearGradient>
    <clipPath id="${id}face"><path d="${face}"/></clipPath></defs>
  <g data-k="all">
    <g data-k="body">
      <path d="M212 560 H388 V690 H212Z" fill="#efeaff"/><path d="M252 440 V610 Q300 660 348 610 V440Z" fill="${c.skinSh}" stroke="${LINE}" stroke-width="5"/>
      <path d="M212 572 C130 604 74 640 50 720 C28 790 18 860 14 960 H586 C582 860 572 790 550 720 C526 640 470 604 388 572 C376 640 330 664 300 664 C270 664 224 640 212 572Z" fill="#7d74c9" stroke="${LINE}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M14 960 C18 860 28 790 50 720 C62 690 78 668 98 652 C92 760 104 860 128 960Z M586 960 C582 860 572 790 550 720 C538 690 522 668 502 652 C490 780 460 880 430 960Z" fill="#5a51a6"/>
      <path d="M212 572 C196 590 186 622 200 650 C226 700 270 716 300 716 C330 716 374 700 400 650 C414 622 404 590 388 572 C376 640 330 664 300 664 C270 664 224 640 212 572Z" fill="#9a92dd" stroke="${LINE}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M262 706 C258 760 262 800 256 840 M338 706 C342 760 338 790 344 822" stroke="#efeaff" stroke-width="8" stroke-linecap="round" fill="none"/>
    </g>
    <g data-k="head">
      <path d="M170 300 C146 288 134 320 146 352 C154 374 166 380 178 370Z M430 300 C454 288 466 320 454 352 C446 374 434 380 422 370Z" fill="${c.skinSh}" stroke="${LINE}" stroke-width="5"/>
      <path d="${face}" fill="${c.skin}" stroke="${LINE}" stroke-width="5"/>
      <g clip-path="url(#${id}face)"><path d="M150 130 H450 V268 C424 300 396 268 372 284 C340 300 306 262 276 284 C250 300 226 276 206 300 C190 320 184 340 182 366 L150 300Z" fill="${c.skinSh}" opacity=".6"/>
        <path d="M430 240 C434 340 412 400 372 440 C344 470 320 484 300 485 C360 476 424 430 446 350Z" fill="${c.skinSh}" opacity=".55"/>
        <path data-k="glow" d="M150 490 H450 V350 C400 440 200 440 150 350Z" fill="#ff5a4e" opacity="0"/></g>
      <g data-k="face">
        <path d="M208 404 q14 6 30 3 M362 407 q16 3 30 -3" stroke="${c.skinLine}" stroke-width="3.5" fill="none" opacity=".7"/>
        ${eyeMarkup(id, "l", c)}${eyeMarkup(id, "r", c)}
        <g fill="none" stroke="${LINE}" stroke-width="8"><rect x="178" y="288" width="112" height="100" rx="46"/><rect x="310" y="288" width="112" height="100" rx="46"/><path d="M290 330 Q300 322 310 330 M178 326 L160 318 M422 326 L440 318"/></g>
        <g data-k="glare" fill="#fff" opacity=".28"><path d="M196 366 L236 292 H262 L214 380Z M330 368 L368 292 H380 L342 382Z"/></g>
        <path d="M302 384 L294 402 L305 405" fill="none" stroke="${c.skinLine}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        ${mouthMarkup(id)}
        <g data-k="tear"><path d="M0 0 C-16 24 -15 42 0 43 C15 42 16 24 0 0Z" fill="#9fe3ff" stroke="${LINE}" stroke-width="4"/></g>
      </g>
      <g data-k="bangs"><path d="M146 330 C120 240 122 160 168 116 L150 104 C186 100 200 88 214 70 L222 86 C250 56 290 48 326 54 L318 70 C360 62 400 80 420 108 L444 104 C470 160 480 250 456 330 C446 306 440 286 432 262 C420 252 410 240 404 222 C398 244 390 258 376 272 C376 250 370 232 360 214 C342 246 318 268 286 282 C292 262 292 244 288 226 C268 254 244 272 214 284 C220 264 220 250 216 234 C204 254 186 268 172 274 C160 292 152 310 146 330Z" fill="#2b2140" stroke="${LINE}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M190 172 C220 134 262 118 300 118 L286 140 L324 120 C366 122 396 140 414 168 C380 150 350 146 322 150 L308 172 L300 152 C262 152 226 164 190 190Z" fill="#6a5aa8" opacity=".8"/></g>
      <g data-k="brows" fill="#130b1c"><path data-k="brow-l"/><path data-k="brow-r"/></g>
    </g>
  </g>`, "0 0 600 960", "char");
  const q = (k) => el.querySelector(`[data-k="${k}"]`);
  const eyes = ["l", "r"].map((s) => Object.assign(el.querySelector(`[data-eye="${s}"]`), { brow: q(`brow-${s}`) }));
  function pose(p = {}) {
    const t = p.t ?? 0, turn = p.turn ?? 0, nod = p.nod ?? 0, breath = Math.sin(t * 2.1) * 2;
    q("body").setAttribute("transform", `translate(0 ${breath - 52})`);
    q("head").setAttribute("transform", `translate(${turn * 6} ${breath * 1.4 + nod * 10}) rotate(${p.tiltHead ?? 0} 300 520)`);
    q("face").setAttribute("transform", `translate(${turn * 20} ${nod * 18})`);
    q("brows").setAttribute("transform", `translate(${turn * 20} ${nod * 16})`);
    q("bangs").setAttribute("transform", `translate(${turn * 9} ${nod * 6})`);
    const e = { open: 0.9, ...p };
    setEye(eyes[0], -1, 236, 340, e, 37); setEye(eyes[1], 1, 364, 340, e, 37);
    setMouth(el, 300, 440, p);
    q("glow").setAttribute("opacity", p.glow ?? 0); q("glow").setAttribute("fill", p.glowColor ?? "#ff5a4e");
    const sweat = p.sweat ?? 0;
    q("tear").setAttribute("opacity", sweat > 0 ? 1 : 0);
    q("tear").setAttribute("transform", `translate(420 ${226 + sweat * 70}) scale(${clamp(sweat * 4)})`);
  }
  pose();
  return { el, pose };
}

/* ---------- Sales: wants more, and has a good reason ---------- */
export function sales() {
  const id = `sl${uid++}`;
  const c = { skin: "#f3c39b", skinSh: "#dd9a78", skinLine: "#b4664d", irisDark: "#12291f" };
  const face = "M168 240 C165 324 178 380 213 425 C240 461 276 487 300 489 C324 487 360 461 387 425 C422 380 435 324 432 240 C430 122 170 122 168 240Z";
  const el = svg(`<defs>
    <linearGradient id="${id}iris" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#173a2b"/><stop offset=".6" stop-color="#2f8a5c"/><stop offset="1" stop-color="#b6f08a"/></linearGradient>
    <linearGradient id="${id}hair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c4472f"/><stop offset="1" stop-color="#8e2a2c"/></linearGradient>
    <clipPath id="${id}face"><path d="${face}"/></clipPath>
    <clipPath id="${id}body"><path d="M206 606 C150 622 78 646 48 720 C26 780 16 850 12 960 H588 C584 850 574 780 552 720 C522 646 450 622 394 606 L300 760Z"/></clipPath></defs>
  <g data-k="all">
    <path data-k="hairback" d="M300 66 C140 60 104 180 112 300 C116 372 112 420 96 462 C140 480 190 474 214 452 H386 C410 474 460 480 504 462 C488 420 484 372 488 300 C496 180 460 60 300 66Z" fill="#74202a" stroke="${LINE}" stroke-width="6" stroke-linejoin="round"/>
    <g data-k="body">
      <path d="M254 440 V570 C254 606 230 616 214 622 L300 720 L386 622 C370 616 346 606 346 570 V440Z" fill="${c.skin}" stroke="${LINE}" stroke-width="5"/>
      <path d="M255 462 C280 506 322 508 345 464 V530 C316 560 280 552 255 520Z" fill="${c.skinSh}"/>
      <path d="M206 606 C150 622 78 646 48 720 C26 780 16 850 12 960 H588 C584 850 574 780 552 720 C522 646 450 622 394 606 L300 760Z" fill="#17a398" stroke="${LINE}" stroke-width="6" stroke-linejoin="round"/>
      <g clip-path="url(#${id}body)"><path d="M12 960 C16 850 26 780 48 720 C60 690 80 668 104 654 C92 740 100 860 120 960Z M588 960 C584 850 574 780 552 720 C544 700 530 684 514 672 C500 760 470 860 420 960Z" fill="#0d7a75"/></g>
      <path d="M222 622 L300 730 L378 622 L396 640 L326 960 H274 L204 640Z" fill="#ff7a5c" stroke="${LINE}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M218 616 C246 660 276 690 300 700 C324 690 354 660 382 616 L346 596 C340 640 322 662 300 668 C278 662 260 640 254 596Z" fill="${c.skin}"/>
      <path d="M206 604 L166 632 L146 712 L194 720 L172 748 L278 958 L286 900 C262 800 240 700 214 622Z M394 604 L434 632 L454 712 L406 720 L428 748 L322 958 L314 900 C338 800 360 700 386 622Z" fill="#3cc4b6" stroke="${LINE}" stroke-width="5" stroke-linejoin="round"/>
    </g>
    <g data-k="head">
      <path d="${face}" fill="${c.skin}" stroke="${LINE}" stroke-width="5"/>
      <g clip-path="url(#${id}face)"><path d="M150 130 H450 V262 C420 292 392 262 366 280 C336 298 306 262 276 284 C250 300 226 276 206 300 C190 320 184 340 180 366 L150 300Z" fill="${c.skinSh}" opacity=".6"/>
        <path d="M432 240 C436 336 416 396 376 438 C346 470 322 487 300 489 C356 480 422 434 446 354Z" fill="${c.skinSh}" opacity=".55"/></g>
      <g data-k="face">
        <g><ellipse cx="206" cy="400" rx="27" ry="13" fill="#ff6b6b" opacity=".36"/><ellipse cx="394" cy="400" rx="27" ry="13" fill="#ff6b6b" opacity=".36"/></g>
        ${eyeMarkup(id, "l", c)}${eyeMarkup(id, "r", c)}
        <path d="M303 388 L296 403 L305 405" fill="none" stroke="${c.skinLine}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        ${mouthMarkup(id)}
      </g>
      <g data-k="bangs">
        <path d="M352 74 C214 40 118 122 122 262 C122 330 118 372 108 430 C142 422 164 396 170 352 C176 312 196 272 236 244 C288 208 340 190 366 140 C376 196 404 232 424 262 C434 296 434 326 440 356 C446 396 462 422 492 430 C482 372 480 330 478 262 C480 150 440 86 352 74Z" fill="url(#${id}hair)" stroke="${LINE}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M156 214 C170 166 214 132 268 122 L254 144 L292 122 C314 118 328 118 342 120 C322 150 278 170 238 188 C204 204 176 224 156 250Z" fill="#f08a5a" opacity=".6"/>
        <path d="M366 140 C364 116 358 96 350 80 M400 150 C424 172 440 206 446 250" stroke="#5e1720" stroke-width="4" fill="none" opacity=".6"/>
      </g>
      <g data-k="brows" fill="#5e1720"><path data-k="brow-l"/><path data-k="brow-r"/></g>
      <g fill="#fff" stroke="${LINE}" stroke-width="4"><circle cx="158" cy="402" r="11"/><circle cx="442" cy="402" r="11"/></g>
    </g>
  </g>`, "0 0 600 960", "char");
  const q = (k) => el.querySelector(`[data-k="${k}"]`);
  const eyes = ["l", "r"].map((s) => Object.assign(el.querySelector(`[data-eye="${s}"]`), { brow: q(`brow-${s}`) }));
  function pose(p = {}) {
    const t = p.t ?? 0, turn = p.turn ?? 0, nod = p.nod ?? 0, breath = Math.sin(t * 2) * 2;
    q("body").setAttribute("transform", `translate(0 ${breath - 52})`);
    q("head").setAttribute("transform", `translate(${turn * 6} ${breath * 1.4 + nod * 8}) rotate(${p.tiltHead ?? 0} 300 520)`);
    q("hairback").setAttribute("transform", `translate(${-turn * 9} ${breath * 1.2 + nod * 4}) rotate(${(p.tiltHead ?? 0) * 0.85} 300 520)`);
    q("face").setAttribute("transform", `translate(${turn * 20} ${nod * 16})`);
    q("brows").setAttribute("transform", `translate(${turn * 20} ${nod * 16})`);
    q("bangs").setAttribute("transform", `translate(${turn * 9} ${nod * 5})`);
    const e = { open: 1, ...p };
    setEye(eyes[0], -1, 236, 342, e, 39); setEye(eyes[1], 1, 364, 342, e, 39);
    setMouth(el, 300, 440, p);
  }
  pose();
  return { el, pose };
}

/* ---------- Late: the delay, as a monster ---------- */
export function late() {
  const id = `lt${uid++}`;
  const el = svg(`<defs>
    <radialGradient id="${id}b" cx=".42" cy=".28" r=".9"><stop offset="0" stop-color="#ff8a5c"/><stop offset=".45" stop-color="#f5384f"/><stop offset="1" stop-color="#8d1250"/></radialGradient>
    <clipPath id="${id}c"><path data-k="bclip"/></clipPath></defs>
  <g data-k="all">
    <g data-k="arms" fill="none" stroke-linecap="round"><path data-k="a1o" stroke="${LINE}" stroke-width="58"/><path data-k="a1" stroke="#d92752" stroke-width="44"/><path data-k="a2o" stroke="${LINE}" stroke-width="58"/><path data-k="a2" stroke="#b91b52" stroke-width="44"/></g>
    <path data-k="bodyp" fill="url(#${id}b)" stroke="${LINE}" stroke-width="9" stroke-linejoin="round"/>
    <g data-k="shine" clip-path="url(#${id}c)"><path data-k="shade" fill="#5e0b45" opacity=".45"/><ellipse cx="260" cy="190" rx="90" ry="34" fill="#ffd0a6" opacity=".55" transform="rotate(-24 260 190)"/></g>
    <g data-k="f">
      <g data-k="e1"><circle r="66" fill="#fff8ea" stroke="${LINE}" stroke-width="9"/><g data-k="ticks1"></g><path data-k="h1" stroke="${LINE}" stroke-width="10" stroke-linecap="round"/><path data-k="m1" stroke="#f5384f" stroke-width="7" stroke-linecap="round"/><circle r="9" fill="${LINE}"/></g>
      <g data-k="e2"><circle r="52" fill="#fff8ea" stroke="${LINE}" stroke-width="9"/><g data-k="ticks2"></g><path data-k="h2" stroke="${LINE}" stroke-width="9" stroke-linecap="round"/><path data-k="m2" stroke="#f5384f" stroke-width="6" stroke-linecap="round"/><circle r="8" fill="${LINE}"/></g>
      <path data-k="shut" d="M210 356 Q268 404 326 356 M388 350 Q436 390 486 350 M318 470 Q350 492 384 468" fill="none" stroke="${LINE}" stroke-width="13" stroke-linecap="round"/>
      <path data-k="b1" fill="${LINE}"/><path data-k="b2" fill="${LINE}"/>
      <path data-k="mouth" fill="#3b0630" stroke="${LINE}" stroke-width="8" stroke-linejoin="round"/>
      <path data-k="teeth" fill="#fff8ea" stroke="${LINE}" stroke-width="5" stroke-linejoin="round"/>
    </g>
  </g>`, "0 0 700 700", "char");
  const q = (k) => el.querySelector(`[data-k="${k}"]`);
  for (const [k, r] of [["ticks1", 52], ["ticks2", 40]])
    q(k).innerHTML = Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return `<circle cx="${Math.sin(a) * r}" cy="${-Math.cos(a) * r}" r="${i % 3 ? 3 : 5}" fill="${LINE}"/>`; }).join("");
  function pose(p = {}) {
    const t = p.t ?? 0, mad = p.mad ?? 1, reach = p.reach ?? 0;
    const N = 17, pts = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2 - Math.PI / 2;
      const flame = Math.max(0, -Math.sin(a)) ** 2;
      const wob = Math.sin(t * 5.2 + i * 2.4) * 12 + Math.sin(t * 8.3 + i * 1.3) * 7;
      const r1 = 208 + wob + flame * (i % 2 ? 250 : -40) * (0.6 + 0.4 * mad);
      pts.push([350 + Math.cos(a) * r1, 400 + Math.sin(a) * r1 * (Math.sin(a) > 0 ? 0.92 : 1)]);
    }
    const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let d = `M${m(pts[N - 1], pts[0])}`;
    for (let i = 0; i < N; i++) d += ` Q${pts[i]} ${m(pts[i], pts[(i + 1) % N])}`;
    d += "Z";
    q("bodyp").setAttribute("d", d); q("bclip").setAttribute("d", d);
    q("shade").setAttribute("d", `M100 460 C200 560 480 560 620 330 L700 700 H60Z`);
    const sway = Math.sin(t * 3) * 22;
    const A1 = `M190 430 C${110 - reach * 60} ${420 - reach * 40 + sway} ${70 - reach * 70} ${360 - reach * 60 + sway} ${40 - reach * 60} ${430 - reach * 180 + sway}`;
    const A2 = `M510 430 C${590 + reach * 60} ${420 - reach * 40 - sway} ${630 + reach * 70} ${360 - reach * 60 - sway} ${660 + reach * 60} ${430 - reach * 180 - sway}`;
    for (const [k, v] of [["a1o", A1], ["a1", A1], ["a2o", A2], ["a2", A2]]) q(k).setAttribute("d", v);
    const lx = (p.lookX ?? 0) * 26, ly = (p.lookY ?? 0) * 20;
    q("f").setAttribute("transform", `translate(${lx} ${ly})`);
    q("e1").setAttribute("transform", `translate(268 350)`); q("e2").setAttribute("transform", `translate(436 342)`);
    const hand = (r, a) => `M0 0 L${Math.sin(a) * r} ${-Math.cos(a) * r}`;
    const sp = p.spin ?? t;
    q("h1").setAttribute("d", hand(28, sp * 1.2 + 3)); q("m1").setAttribute("d", hand(43, sp * 7));
    q("h2").setAttribute("d", hand(21, sp * 1.4 + 2)); q("m2").setAttribute("d", hand(33, sp * 8 + 1));
    const k = mad * 26, only = p.only === "eyes";
    for (const [n, off] of [["bodyp", only], ["shine", only], ["arms", only], ["mouth", only || p.sleep], ["teeth", only || p.sleep], ["b1", only || p.sleep], ["b2", only || p.sleep]]) q(n).style.display = off ? "none" : "";
    q("shut").style.display = p.sleep ? "" : "none"; q("e1").style.display = q("e2").style.display = p.sleep ? "none" : "";
    q("b1").setAttribute("d", `M186 ${276 - k * 0.6} L340 ${300 + k} L334 ${324 + k} L190 ${300 - k * 0.6}Z`);
    q("b2").setAttribute("d", `M508 ${274 - k * 0.6} L372 ${300 + k} L380 ${322 + k} L506 ${298 - k * 0.6}Z`);
    const o = p.mouth ?? 0.6, s = mad > 0 ? 1 : -1, y0 = 470;
    q("mouth").setAttribute("d", `M240 ${y0} Q350 ${y0 + 30 * s} 466 ${y0 - 6} Q450 ${y0 + 40 + o * 90} 350 ${y0 + 46 + o * 96} Q256 ${y0 + 40 + o * 90} 240 ${y0}Z`);
    q("teeth").setAttribute("d", mad > 0 ? `M256 ${y0 + 6} L276 ${y0 + 36} L298 ${y0 + 13} L320 ${y0 + 44} L346 ${y0 + 15} L370 ${y0 + 44} L394 ${y0 + 12} L416 ${y0 + 36} L446 ${y0} Q350 ${y0 + 28} 256 ${y0 + 6}Z` : "");
  }
  pose();
  return { el, pose };
}

/* ---------- an AI agent: lime means Rohit's agents ---------- */
export function bot() {
  const id = `bt${uid++}`;
  const el = svg(`<defs><linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1ffb0"/><stop offset=".45" stop-color="#d7ff3f"/><stop offset="1" stop-color="#93bf12"/></linearGradient></defs>
  <g data-k="all">
    <g data-k="legs" stroke="${LINE}" stroke-width="6" fill="#0d22ee"><rect data-k="l1" x="146" y="352" width="42" height="60" rx="18"/><rect data-k="l2" x="212" y="352" width="42" height="60" rx="18"/></g>
    <g data-k="armL"><rect x="60" y="244" width="38" height="96" rx="19" fill="#93bf12" stroke="${LINE}" stroke-width="6"/><circle cx="79" cy="340" r="24" fill="#f1ffb0" stroke="${LINE}" stroke-width="6"/></g>
    <rect x="104" y="230" width="192" height="146" rx="46" fill="url(#${id}b)" stroke="${LINE}" stroke-width="7"/>
    <rect x="152" y="280" width="96" height="58" rx="14" fill="#0d0d0f"/><path data-k="tick" d="M178 310 l16 15 l30 -32" fill="none" stroke="#d7ff3f" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
    <g data-k="armR"><rect x="302" y="244" width="38" height="96" rx="19" fill="#93bf12" stroke="${LINE}" stroke-width="6"/><circle cx="321" cy="340" r="24" fill="#f1ffb0" stroke="${LINE}" stroke-width="6"/></g>
    <g data-k="head"><path d="M200 60 V28" stroke="${LINE}" stroke-width="8"/><circle cx="200" cy="22" r="15" fill="#0d22ee" stroke="${LINE}" stroke-width="6"/>
      <rect x="72" y="56" width="256" height="184" rx="74" fill="url(#${id}b)" stroke="${LINE}" stroke-width="7"/>
      <rect x="98" y="88" width="204" height="118" rx="50" fill="#0d0d0f"/><path d="M118 118 Q128 98 156 98" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".5"/>
      <g data-k="eyes" fill="none" stroke="#d7ff3f" stroke-width="13" stroke-linecap="round"><path data-k="ey1"/><path data-k="ey2"/></g>
      <path data-k="bm" d="M184 176 Q200 190 216 176" fill="none" stroke="#d7ff3f" stroke-width="8" stroke-linecap="round"/></g>
  </g>`, "0 0 400 420", "char");
  const q = (k) => el.querySelector(`[data-k="${k}"]`);
  function pose(p = {}) {
    const t = p.t ?? 0, run = p.run ?? 0, bob = Math.abs(Math.sin(t * 9)) * 14 * run + Math.sin(t * 2.4) * 4 * (1 - run);
    q("all").setAttribute("transform", `translate(0 ${-bob}) rotate(${(p.lean ?? 0) * 12} 200 400)`);
    q("head").setAttribute("transform", `translate(${(p.lookX ?? 0) * 8} ${Math.sin(t * 3) * 3}) rotate(${Math.sin(t * 2.2) * 3} 200 240)`);
    const s = Math.sin(t * 18) * 26 * run;
    q("l1").setAttribute("transform", `rotate(${s} 167 356)`); q("l2").setAttribute("transform", `rotate(${-s} 233 356)`);
    q("armL").setAttribute("transform", `rotate(${mix(-s * 1.3 + 8, 160, p.cheer ?? 0)} 79 256)`);
    q("armR").setAttribute("transform", `rotate(${mix(s * 1.3 - 8, -160, p.cheer ?? 0)} 321 256)`);
    const happy = p.happy ?? 0, blink = p.open ?? 1;
    const ey = (x) => (happy ? `M${x - 17} 152 Q${x} 128 ${x + 17} 152` : `M${x} ${150 - 14 * blink} V${150 + 14 * blink}`);
    q("ey1").setAttribute("d", ey(158)); q("ey2").setAttribute("d", ey(242));
  }
  pose();
  return { el, pose };
}
