/*
 * Historical fixture capture script for tests/unit/bounds.test.ts.
 *
 * Captured tests/unit/fixtures/4-4-frames.json and tests/unit/fixtures/4-4-measure.json
 * from a build of commit 8b1cf8e (the last build with the scene's hidden measuring copy,
 * .scene-measure, which foundation-grade Task 9 removed). Because later builds have no
 * .scene-measure element, this script is kept for provenance and cannot run against HEAD.
 *
 * Usage against an 8b1cf8e preview server:
 *   KS_E2E_PORT=4379 node scripts/capture-4-4-frames.mjs <repo-dir> <out-frames.json> <out-measure.json>
 */
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";

const [wt, outFrames, outText] = process.argv.slice(2);
if (!wt || !outFrames || !outText) {
  console.error("Usage: KS_E2E_PORT=<port> node scripts/capture-4-4-frames.mjs <repo-dir> <out-frames.json> <out-measure.json>");
  process.exit(1);
}
const { chromium } = createRequire(`${wt}/package.json`)("@playwright/test");
const base = `http://localhost:${process.env.KS_E2E_PORT}/kubestronaut-learn/04-workloads/4-4-replicasets-deployments/`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(base);
const ids = await page.locator("[data-steps] > li[data-step-id]").evaluateAll((els) => els.map((e) => e.dataset.stepId));
const frames = {};
const cross = {};
const scaledFrames = {};
let labelScale = 1;
const round = (r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Math.round(v * 1000) / 1000]));
for (let n = 1; n <= ids.length; n++) {
  await page.goto(`${base}#step-${n}`);
  await page.reload();
  await page.waitForFunction(() => !!document.querySelector("[data-lesson][data-ready]") && !document.querySelector("[data-lesson][data-busy]"));
  const got = await page.evaluate(() => {
    const svg = document.querySelector("svg[data-scene]");
    const union = (nodes) => {
      let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
      for (const n of nodes) {
        const b = n.getBBox();
        if (!(b.width > 0 || b.height > 0)) continue;
        x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y);
        x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
      }
      return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    };
    const measure = svg.querySelector(":scope > .scene-measure");
    const shown = (g) => [...g.querySelectorAll("[data-actor]:not([data-hidden])")];
    const at = (scale) => {
      const was = svg.style.getPropertyValue("--label-scale");
      if (scale) svg.style.setProperty("--label-scale", scale);
      const all = union(shown(measure));
      measure.setAttribute("data-objects", "");
      const objects = union(shown(measure));
      measure.removeAttribute("data-objects");
      svg.style.setProperty("--label-scale", was);
      return { all, objects };
    };
    const { all, objects } = at("1");
    const scaled = at(null);
    const live = svg.querySelector(":scope > .scene-actors");
    const undo = [];
    for (const st of live.querySelectorAll(".sticker")) {
      for (const p of st.children) if (p.hasAttribute("transform")) { undo.push([p, "transform", p.getAttribute("transform")]); p.removeAttribute("transform"); }
      const line = st.querySelector("line");
      if (line?.dataset.x2) {
        undo.push([line, "x2", line.getAttribute("x2")], [line, "y2", line.getAttribute("y2")]);
        line.setAttribute("x2", line.dataset.x2); line.setAttribute("y2", line.dataset.y2);
      }
    }
    const liveAll = union(shown(live));
    for (const [el, k, v] of undo) el.setAttribute(k, v);
    return { all, objects, scaled, liveAll, labelScale: svg.style.getPropertyValue("--label-scale"), small: svg.hasAttribute("data-small-labels"), viewBox: svg.getAttribute("viewBox") };
  });
  frames[ids[n - 1]] = { all: round(got.all), objects: round(got.objects) };
  scaledFrames[ids[n - 1]] = { all: round(got.scaled.all), objects: round(got.scaled.objects) };
  labelScale = Number(got.labelScale);
  cross[ids[n - 1]] = { liveAll: round(got.liveAll), labelScale: got.labelScale, small: got.small, viewBox: got.viewBox };
}
const text = await page.evaluate(() => {
  const svg = document.querySelector("svg[data-scene]");
  const font = (el) => { const s = getComputedStyle(el); return `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; };
  const fonts = { title: font(svg.querySelector(".sticker-title")), sub: font(svg.querySelector(".sticker-sub")) };
  const ctx = document.createElement("canvas").getContext("2d");
  const measure = (f, strings) => Object.fromEntries(strings.map((t) => { ctx.font = f; return [t, ctx.measureText(t).width]; }));
  const titles = [...new Set([...svg.querySelectorAll(".sticker-title")].map((t) => t.textContent))];
  const ips = [""];
  for (let rev = 0; rev <= 4; rev++) for (let i = 0; i < 3; i++) ips.push(`10.1.0.${rev * 10 + i + 1}`);
  const subs = [...new Set([...[...svg.querySelectorAll(".sticker-sub")].map((t) => t.textContent), ...ips])];
  return { fonts, widths: { [fonts.title]: measure(fonts.title, titles), [fonts.sub]: measure(fonts.sub, subs) } };
});
await browser.close();
writeFileSync(outFrames, JSON.stringify(frames, null, 2) + "\n");
writeFileSync(outText, JSON.stringify({ ...text, scaled: { labelScale, frames: scaledFrames } }, null, 2) + "\n");
console.log(JSON.stringify(cross, null, 1));
