/*
 * Close-ups of a built lesson's scene, so edges, corners and icons are judged at the pixel, not from a whole page.
 * Usage: pnpm build && node scripts/zoom-lesson.mjs <lesson id> <out dir> [steps, e.g. 1,4] [theme] [width] [port]
 * Writes <out>/<id>-<theme>-<width>-zoom<N>.png: the stage alone, drawn at 3 device pixels per CSS pixel.
 */
import { spawn } from "node:child_process";
import { mkdirSync, readdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const [id, out, list = "1", theme = "dark", width = "1440", port = "4391"] = process.argv.slice(2);
if (!id || !out) throw new Error("usage: node scripts/zoom-lesson.mjs <lesson id> <out dir> [steps] [theme] [width] [port]");
const prefix = `${id.replace(".", "-")}-`;
const path = readdirSync("src/lessons", { withFileTypes: true })
  .filter((c) => c.isDirectory())
  .flatMap((c) => readdirSync(`src/lessons/${c.name}`).map((l) => `${c.name}/${l}`))
  .find((p) => p.split("/")[1].startsWith(prefix));
if (!path) throw new Error(`no lesson folder for ${id} under src/lessons`);
mkdirSync(out, { recursive: true });
const server = spawn("pnpm", ["exec", "astro", "preview", "--port", port, "--ignore-lock"], { stdio: "ignore" });
const url = `http://localhost:${port}/kubestronaut-learn/${path}/`;
let browser;
try {
  for (let i = 0; !(await fetch(url).then((r) => r.ok, () => false)); i++) {
    if (i > 60) throw new Error(`no page at ${url}: run pnpm build first`);
    await new Promise((r) => setTimeout(r, 500));
  }
  browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: Number(width), height: 900 }, deviceScaleFactor: 3, colorScheme: theme });
  const page = await ctx.newPage();
  await page.addInitScript((t) => localStorage.setItem("ks-theme", t), theme);
  for (const step of list.split(",")) {
    await page.goto(`${url}#step-${step}`);
    await page.reload();
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(700);
    await page.locator("svg.scene").first().screenshot({ path: `${out}/${id}-${theme}-${width}-zoom${step}.png` });
  }
} finally {
  await browser?.close();
  server.kill();
}
