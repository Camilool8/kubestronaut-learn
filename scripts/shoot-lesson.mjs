/*
 * Screenshots every step of a built lesson, so a scene is judged by eye before it is published.
 * Usage: pnpm build && node scripts/shoot-lesson.mjs <lesson id> <out dir> [port]
 * Writes <out>/<id>-<theme>-<width>-step<N>.png for the dark and light themes at 1440 and 390 pixels wide, and prints
 * any page error. It starts its own preview server on `port` (4390 when left out) and stops it.
 */
import { spawn } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { parse } from "yaml";

const [id, out, port = "4390"] = process.argv.slice(2);
if (!id || !out) throw new Error("usage: node scripts/shoot-lesson.mjs <lesson id> <out dir> [port]");
const prefix = `${id.replace(".", "-")}-`;
let path;
for (const chapter of readdirSync("src/lessons", { withFileTypes: true })) {
  if (!chapter.isDirectory()) continue;
  const hit = readdirSync(`src/lessons/${chapter.name}`).find((l) => l.startsWith(prefix));
  if (hit) path = `${chapter.name}/${hit}`;
}
if (!path) throw new Error(`no lesson folder for ${id} under src/lessons`);
const steps = Object.keys(parse(readFileSync(`src/lessons/${path}/en.yaml`, "utf8")).steps).length;
mkdirSync(out, { recursive: true });

const server = spawn("pnpm", ["exec", "astro", "preview", "--port", port, "--ignore-lock"], { stdio: "ignore" });
const url = `http://localhost:${port}/kubestronaut-learn/${path}/`;
for (let i = 0; ; i++) {
  try {
    if ((await fetch(url)).ok) break;
  } catch {}
  if (i > 60) {
    server.kill();
    throw new Error(`no page at ${url}: run pnpm build first, and check the lesson is in READY`);
  }
  await new Promise((r) => setTimeout(r, 500));
}
const browser = await chromium.launch();
const errors = [];
try {
  for (const theme of ["dark", "light"]) {
    for (const [width, height] of [[1440, 900], [390, 844]]) {
      const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: theme });
      const page = await ctx.newPage();
      await page.addInitScript((t) => localStorage.setItem("ks-theme", t), theme);
      page.on("pageerror", (e) => errors.push(String(e)));
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      for (let s = 1; s <= steps; s++) {
        await page.goto(`${url}#step-${s}`);
        await page.reload();
        await page.waitForLoadState("networkidle");
        await page.waitForTimeout(700);
        await page.screenshot({ path: `${out}/${id}-${theme}-${width}-step${s}.png` });
      }
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  server.kill();
}
console.log(errors.length ? `page errors:\n${[...new Set(errors)].join("\n")}` : "no page errors");
