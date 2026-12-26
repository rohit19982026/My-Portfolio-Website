// Draws the explainer video from index.html, frame by frame.
//   node video/explainer/render.mjs stills DIR 1.2 4 ...   only these moments, to look at
//   node video/explainer/render.mjs board DIR              the storyboard, one picture for each line
//   node video/explainer/render.mjs SOUND.wav              both cuts, into public/video
// Needs Playwright's Chromium, ffmpeg and the internet for the three typefaces.
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { mkdirSync, readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = path.dirname(fileURLToPath(import.meta.url)), repo = path.join(here, "../..");
const FPS = 60, WORKERS = 3, POSTER_AT = 5.2;
const TYPE = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg" };
const server = createServer((q, r) => {
  const u = decodeURIComponent(q.url.split("?")[0]);
  const f = u === "/hero.png" ? path.join(repo, "public/hero/rohit-portrait-cutout.png") : path.join(here, path.normalize(u));
  if (!existsSync(f)) { r.statusCode = 404; return r.end(); }
  r.setHeader("content-type", TYPE[path.extname(f)] ?? "application/octet-stream"); r.end(readFileSync(f));
}).listen(0, "127.0.0.1");
await new Promise((ok) => server.once("listening", ok));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();

async function open(cut, file = "index.html") {
  const page = await browser.newPage({ viewport: cut === "tall" ? { width: 1080, height: 1350 } : { width: 1920, height: 1080 } });
  page.on("pageerror", (e) => { console.error(cut, e); process.exit(1); });
  await page.goto(`${base}/${file}#${cut}`, { waitUntil: "load" });
  await page.waitForSelector("[data-ready]", { state: "attached", timeout: 20000 });
  await page.evaluate(async () => {
    await Promise.all(['800 40px Inter', '400 40px Anton', '700 40px "Space Grotesk"', '500 40px "Space Grotesk"'].map((f) => document.fonts.load(f)));
    if (!document.fonts.check("400 40px Anton")) throw new Error("fonts did not load");
    await Promise.all([...document.images].map((i) => i.decode()));
  });
  return page;
}
const shoot = async (page, t, quality) => { await page.evaluate((x) => window.film.seek(x), t); return page.screenshot({ type: "jpeg", quality }); };

const [mode, dir, ...times] = process.argv.slice(2);
if (mode === "stills") {
  mkdirSync(dir, { recursive: true });
  const { writeFileSync } = await import("node:fs");
  await Promise.all((process.env.CUT ? [process.env.CUT] : ["wide", "tall"]).map(async (cut) => {
    const page = await open(cut);
    for (const t of times) writeFileSync(path.join(dir, `${cut}-${(+t).toFixed(2).padStart(5, "0")}.jpg`), await shoot(page, +t, 85));
  }));
} else if (mode === "board") {
  mkdirSync(dir, { recursive: true });
  const page = await open("wide", "board.html"), n = await page.evaluate(() => window.board.frames.length);
  for (let i = 0; i < n; i++) if (!times.length || times.includes(String(i + 1))) {
    await page.evaluate(async (x) => { window.board.show(x); await Promise.all([...document.images].map((e) => e.decode())); }, i);
    await page.screenshot({ path: path.join(dir, `${String(i + 1).padStart(2, "0")}.jpg`), type: "jpeg", quality: 90 });
  }
} else {
  const out = path.join(repo, "public/video"); mkdirSync(out, { recursive: true });
  await Promise.all(["wide", "tall"].map((cut) => film(cut, mode, out)));
}
await browser.close(); server.close();

function ffmpeg(args) {
  const p = spawn("ffmpeg", ["-hide_banner", "-v", "error", "-y", ...args], { stdio: ["pipe", "inherit", "inherit"] });
  return { stdin: p.stdin, done: new Promise((ok, no) => p.on("close", (c) => (c ? no(new Error(`ffmpeg exited with ${c}`)) : ok()))) };
}
async function film(cut, sound, out) {
  const pages = await Promise.all(Array.from({ length: WORKERS }, () => open(cut)));
  const total = Math.round((await pages[0].evaluate(() => window.film.END)) * FPS), size = cut === "tall" ? "864:1080" : "1600:900";
  const video = ffmpeg(["-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(FPS), "-i", "-", "-i", sound, "-map", "0:v", "-map", "1:a",
    "-vf", `scale=${size}:flags=lanczos:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p`,
    "-c:v", "libx264", "-preset", "slow", "-tune", "animation", "-crf", "27", "-profile:v", "high", "-g", "240",
    "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-color_range", "tv",
    "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", path.join(out, `explainer-${cut}.mp4`)]);
  const poster = ffmpeg(["-f", "image2pipe", "-c:v", "mjpeg", "-i", "-", "-vf", `scale=${size}`, "-c:v", "libwebp", "-quality", "82", "-frames:v", "1", path.join(out, `explainer-${cut}.webp`)]);
  for (let first = 0; first < total; first += WORKERS) {
    const batch = await Promise.all(pages.map((page, i) => (first + i < total ? shoot(page, (first + i) / FPS, 95) : null)));
    for (const [i, frame] of batch.entries()) {
      if (!frame) continue;
      if (first + i === Math.round(POSTER_AT * FPS)) poster.stdin.end(frame);
      if (!video.stdin.write(frame)) await new Promise((ok) => video.stdin.once("drain", ok));
    }
    if (first % 600 === 0) console.log(cut, first, "of", total);
  }
  video.stdin.end(); await Promise.all([video.done, poster.done]);
}
