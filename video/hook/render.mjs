// Renders the home page video from index.html.
//   node video/hook/render.mjs                 both cuts, into public/video
//   node video/hook/render.mjs stills DIR 1.2 4 ...   only these moments, as JPEGs, to look at
// Needs Playwright's Chromium, ffmpeg, and `npm install` (GSAP comes from node_modules).
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const FPS = 60;
const WORKERS = 2; // pages per cut; the two cuts render side by side
const POSTER_AT = 1.7;

// starts ffmpeg reading JPEG frames from stdin
function ffmpeg(args) {
  const p = spawn("ffmpeg", ["-hide_banner", "-v", "error", "-y", ...args], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((ok, no) => p.on("close", (c) => (c ? no(new Error(`ffmpeg exited with ${c}`)) : ok())));
  return { stdin: p.stdin, done };
}

async function open(browser, cut) {
  const page = await browser.newPage({ viewport: cut === "tall" ? { width: 1080, height: 1350 } : { width: 1920, height: 1080 } });
  page.on("pageerror", (e) => { throw e; });
  await page.goto(`${pathToFileURL(path.join(here, "index.html"))}#${cut}`, { waitUntil: "load" });
  await page.evaluate(async () => {
    await document.fonts.ready;
    if (!document.fonts.check('800 40px Inter') || !document.fonts.check('700 40px "Space Grotesk"')) throw new Error("fonts did not load");
    await Promise.all([...document.images].map((i) => i.decode()));
  });
  // measured after the fonts are in, so the deadline line sits in the right place
  await page.reload({ waitUntil: "load" });
  await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode())); });
  return page;
}

const [mode, dir, ...times] = process.argv.slice(2);
const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });

if (mode === "stills") {
  mkdirSync(dir, { recursive: true });
  await Promise.all(["wide", "tall"].map(async (cut) => {
    const page = await open(browser, cut);
    for (const t of times) {
      await page.evaluate((x) => window.film.seek(x), +t);
      await page.screenshot({ path: path.join(dir, `${cut}-${(+t).toFixed(2).padStart(5, "0")}.jpg`), type: "jpeg", quality: 85 });
    }
  }));
} else {
  const out = path.join(here, "../../public/video");
  mkdirSync(out, { recursive: true });
  await Promise.all(["wide", "tall"].map((cut) => film(cut, out)));
}
await browser.close();

async function film(cut, out) {
  const pages = await Promise.all(Array.from({ length: WORKERS }, () => open(browser, cut)));
  const { END, cues } = await pages[0].evaluate(() => ({ END: window.film.END, cues: window.film.cues }));
  const total = Math.round(END * FPS);
  const size = cut === "tall" ? "864:1080" : "1600:900";

  // sound: each cue is one short effect, placed and mixed
  const files = [...new Set(cues.map((c) => c[1]))];
  const uses = files.map((f) => cues.filter((c) => c[1] === f));
  const split = uses.map((u, i) => `[${i + 1}:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=${u.length}${u.map((_, k) => `[a${i}_${k}]`).join("")}`);
  const place = uses.flatMap((u, i) => u.map(([t, , v], k) => `[a${i}_${k}]volume=${v},adelay=${Math.max(0, Math.round(t * 1000))}:all=1[b${i}_${k}]`));
  const names = uses.flatMap((u, i) => u.map((_, k) => `[b${i}_${k}]`));
  const mix = `${names.join("")}amix=inputs=${names.length}:normalize=0,alimiter=limit=0.8,apad,atrim=0:${END}[mix]`;

  const video = ffmpeg([
    "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(FPS), "-i", "-",
    ...files.flatMap((f) => ["-i", path.join(here, "sfx", `${f}.wav`)]),
    "-filter_complex", [...split, ...place, mix].join(";"),
    "-map", "0:v", "-map", "[mix]",
    "-vf", `scale=${size}:flags=lanczos:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p`,
    "-c:v", "libx264", "-preset", "slow", "-tune", "animation", "-crf", "26", "-profile:v", "high", "-g", "240",
    "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-color_range", "tv",
    "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart",
    path.join(out, `hook-${cut}.mp4`),
  ]);
  const poster = ffmpeg(["-f", "image2pipe", "-c:v", "mjpeg", "-i", "-", "-vf", `scale=${size}`, "-c:v", "libwebp", "-quality", "82", "-frames:v", "1", path.join(out, `hook-${cut}.webp`)]);

  // every page draws one frame of the batch, then the batch is written in order
  for (let first = 0; first < total; first += WORKERS) {
    const batch = await Promise.all(pages.map(async (page, i) => {
      const f = first + i;
      if (f >= total) return null;
      await page.evaluate((x) => window.film.seek(x), f / FPS);
      return page.screenshot({ type: "jpeg", quality: 96 });
    }));
    for (const [i, frame] of batch.entries()) {
      if (!frame) continue;
      if (first + i === Math.round(POSTER_AT * FPS)) poster.stdin.end(frame);
      if (!video.stdin.write(frame)) await new Promise((ok) => video.stdin.once("drain", ok));
    }
  }
  video.stdin.end();
  await Promise.all([video.done, poster.done]);
}
