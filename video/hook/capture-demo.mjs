// Takes the dashboard stills used in the "one page" scene from the real live demo.
// Usage: node video/hook/capture-demo.mjs http://localhost:3000
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { writeFileSync } from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const base = process.argv[2] ?? "http://localhost:3000";
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "screens");

const sizes = { wide: { width: 1360, height: 850 }, tall: { width: 820, height: 1000 } };
const tab = "Account intelligence";

const browser = await chromium.launch();
const spots = {};
await Promise.all(
  Object.entries(sizes).map(async ([name, viewport]) => {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 1.5 });
    await page.goto(`${base}/demos/program-overview/index.html`, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1500);
    const shot = (n) => page.screenshot({ path: path.join(out, `${name}-${n}.jpg`), type: "jpeg", quality: 90 });
    await shot("overview");
    const link = page.getByText(tab, { exact: true }).first();
    const box = await link.boundingBox();
    // where the cursor clicks, as a fraction of the screen
    spots[name] = { x: (box.x + box.width / 2) / viewport.width, y: (box.y + box.height / 2) / viewport.height };
    await link.click();
    await page.mouse.move(5, viewport.height - 5);
    await page.waitForTimeout(1200);
    await shot("intel");
  }),
);
await browser.close();
writeFileSync(path.join(out, "spots.json"), JSON.stringify(spots, null, 2) + "\n");
console.log(spots);
