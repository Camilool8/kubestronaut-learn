/*
 * Films page changes: opens one page, follows a link to another, and writes the frames the browser really painted as a
 * contact sheet, so the transition and the scene's first moments are judged by eye.
 * Usage: pnpm build && node scripts/film-nav.mjs <out dir> [port] [width] [theme] [slow]
 * `slow` holds every script back 400 ms, as a phone on a poor connection does.
 */
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const [out, port = "4397", width = "1440", theme = "dark", slow = ""] = process.argv.slice(2);
if (!out) throw new Error("usage: node scripts/film-nav.mjs <out dir> [port] [width] [theme] [slow]");
mkdirSync(out, { recursive: true });
const base = `http://localhost:${port}/kubestronaut-learn/`;
const L = {
  "2.1": "02-cluster/2-1-anatomy-cluster/",
  "3.2": "03-api-evolution/3-2-names-namespaces-labels/",
  "4.1": "04-workloads/4-1-pod/",
  "4.4": "04-workloads/4-4-replicasets-deployments/",
};
/** [name, start path, end path]: the link on the first page whose href is the second is clicked. */
const MOVES = [
  ["home-to-lesson", "", null],
  ["lesson-to-lesson", L["4.1"], L["4.4"]],
  ["lesson-to-home", L["4.1"], ""],
  ["open-lesson", null, L["3.2"]],
  // From the open course drawer (below 1260px).
  ["drawer-to-lesson", L["4.1"], L["2.1"]],
];
const server = spawn("node_modules/.bin/astro", ["preview", "--port", port, "--ignore-lock"], { stdio: "ignore" });
for (let i = 0; !(await fetch(base).then((r) => r.ok, () => false)); i++) {
  if (i > 60) {
    server.kill();
    throw new Error("no preview server: run pnpm build first");
  }
  await new Promise((r) => setTimeout(r, 500));
}
const browser = await chromium.launch();
try {
  const W = Number(width);
  const H = W < 700 ? 844 : 900;
  for (const [name, from, to] of MOVES) {
    const drawer = name.startsWith("drawer");
    if (drawer && W >= 1260) continue;
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, colorScheme: theme, hasTouch: W < 700, isMobile: W < 700 });
    await ctx.addInitScript((t) => localStorage.setItem("ks-theme", t), theme);
    if (slow) await ctx.route(/\.js$/, async (r) => (await new Promise((d) => setTimeout(d, 400)), r.continue()));
    const page = await ctx.newPage();
    page.on("pageerror", (e) => console.log(name, String(e)));
    if (from !== null) {
      await page.goto(base + from);
      await page.waitForTimeout(1800);
      if (drawer) {
        await page.locator("[data-menu]").click();
        await page.waitForTimeout(600);
      }
    }
    const cdp = await ctx.newCDPSession(page);
    const frames = [];
    cdp.on("Page.screencastFrame", (f) => {
      frames.push([f.metadata.timestamp * 1000, f.data]);
      cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
    });
    await cdp.send("Page.startScreencast", { format: "jpeg", quality: 80, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
    const t0 = Date.now();
    if (from === null) await page.goto(base + to);
    else
      await page.evaluate((href) => {
        const links = [...document.querySelectorAll("main a, a")];
        const a = href === null ? document.querySelector(".hero-cta") : links.find((x) => x.href === href);
        if (!a) throw new Error(`no link to ${href}`);
        a.click();
      }, to === null ? null : base + to);
    await page.waitForTimeout(1800);
    await cdp.send("Page.stopScreencast");
    // At most 20 frames, denser at the start.
    const shots = frames.filter(([t]) => t >= t0 - 40).slice(0, 20);
    const col = W < 700 ? 200 : 460;
    const cols = Math.floor(1880 / (col + 5));
    const sheet = await (await browser.newContext({ viewport: { width: 1880, height: 400 } })).newPage();
    await sheet.setContent(
      `<body style="margin:0;background:#555;color:#fff;font:13px sans-serif;display:grid;grid-template-columns:repeat(${cols},${col}px);gap:5px">` +
        shots.map(([t, d]) => `<div>${Math.round(t - t0)}ms<br><img width="${col}" src="data:image/jpeg;base64,${d}"></div>`).join(""),
    );
    await sheet.screenshot({ path: `${out}/${name}-${width}-${theme}${slow && "-slow"}.png`, fullPage: true });
    console.log(name, `${frames.length} frames`);
    await ctx.close();
  }
} finally {
  await browser.close();
  server.kill();
}
