/*
 * Films a built lesson: presses Next through every step, then Back twice, then Next three times quickly, and writes the
 * frames of each move as one contact sheet, so motion is judged by eye before a lesson is published.
 * Usage: pnpm build && node scripts/film-lesson.mjs <lesson id> <out dir> [port] [width] [theme]
 */
import { spawn } from "node:child_process";
import { mkdirSync, readdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const [id, out, port = "4395", width = "1440", theme = "dark"] = process.argv.slice(2);
if (!id || !out) throw new Error("usage: node scripts/film-lesson.mjs <lesson id> <out dir> [port] [width] [theme]");
const prefix = `${id.replace(".", "-")}-`;
let path;
for (const c of readdirSync("src/lessons", { withFileTypes: true })) {
  const hit = c.isDirectory() && readdirSync(`src/lessons/${c.name}`).find((l) => l.startsWith(prefix));
  if (hit) path = `${c.name}/${hit}`;
}
if (!path) throw new Error(`no lesson folder for ${id}`);
mkdirSync(out, { recursive: true });
const server = spawn("node_modules/.bin/astro", ["preview", "--port", port, "--ignore-lock"], { stdio: "ignore" });
const url = `http://localhost:${port}/kubestronaut-learn/${path}/`;
for (let i = 0; ; i++) {
  if (await fetch(url).then((r) => r.ok, () => false)) break;
  if (i > 60) {
    server.kill();
    throw new Error(`no page at ${url}: run pnpm build first`);
  }
  await new Promise((r) => setTimeout(r, 500));
}
const browser = await chromium.launch();
const errors = [];
try {
  const W = Number(width);
  const page = await (await browser.newContext({ viewport: { width: W, height: W < 700 ? 844 : 900 }, colorScheme: theme })).newPage();
  await page.addInitScript((t) => localStorage.setItem("ks-theme", t), theme);
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(url);
  await page.waitForTimeout(2000);
  const clip = await page.locator("svg[data-scene]").boundingBox();
  const next = page.getByRole("button", { name: /^Next/ }).first();
  const back = page.getByRole("button", { name: /^(Back|Previous)/ }).first();
  const sheet = await (await browser.newContext({ viewport: { width: 1840, height: 400 } })).newPage();
  const film = async (name, act, ms, frames) => {
    const shots = [];
    const t0 = Date.now();
    await act();
    for (let i = 0; i < frames; i++) {
      const wait = t0 + (ms * i) / (frames - 1) - Date.now();
      if (wait > 0) await page.waitForTimeout(wait);
      shots.push([Date.now() - t0, (await page.screenshot({ clip, scale: "css" })).toString("base64")]);
    }
    await sheet.setContent(
      `<body style="margin:0;background:#000;color:#fff;font:13px sans-serif;display:grid;grid-template-columns:repeat(4,455px);gap:5px">` +
        shots.map(([t, png]) => `<div>${name} ${t}ms<br><img width="455" src="data:image/png;base64,${png}"></div>`).join(""),
    );
    await sheet.screenshot({ path: `${out}/${id}-${name}.png`, fullPage: true });
  };
  const steps = await page.locator("[data-steps] > li[data-step-id]").count();
  for (let s = 1; s < steps; s++) await film(`next-${s}-${s + 1}`, () => next.click(), 2400, 8);
  await film("back-1", () => back.click(), 1500, 8);
  await film("back-2", () => back.click(), 1500, 8);
  await page.goto(`${url}#step-1`);
  await page.reload();
  await page.waitForTimeout(1500);
  await film("fast", async () => { for (let i = 0; i < 3; i++) { await next.click(); await page.waitForTimeout(120); } }, 1800, 8);
} finally {
  await browser.close();
  server.kill();
}
console.log(errors.length ? `page errors:\n${[...new Set(errors)].join("\n")}` : "no page errors");
