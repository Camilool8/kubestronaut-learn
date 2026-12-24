/*
 * Measures what lesson 4.4 draws, in a real browser, for tests/unit/bounds.test.ts: the camera frames a step from
 * geometry the shapes declare, and that test holds the declarations to these getBBox measurements. Run it again when the
 * form of a block changes, never to make a failing test pass without knowing why it moved.
 * Usage: pnpm build && node scripts/capture-4-4-frames.mjs [port]
 * Writes tests/unit/fixtures/4-4-frames.json (label scale 1) and 4-4-measure.json (fonts, text widths, and the frames at
 * the label scale a phone's stage has, 390x844).
 */
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const [port = "4393"] = process.argv.slice(2);
const [outFrames, outText] = ["tests/unit/fixtures/4-4-frames.json", "tests/unit/fixtures/4-4-measure.json"];
const base = `http://localhost:${port}/kubestronaut-learn/04-workloads/4-4-replicasets-deployments/`;
const server = spawn("pnpm", ["exec", "astro", "preview", "--port", port, "--ignore-lock"], { stdio: "ignore" });
for (let i = 0; !(await fetch(base).then((r) => r.ok, () => false)); i++) {
  if (i > 60) {
    server.kill();
    throw new Error(`no page at ${base}: run pnpm build first`);
  }
  await new Promise((r) => setTimeout(r, 500));
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(base);
const ids = await page.locator("[data-steps] > li[data-step-id]").evaluateAll((els) => els.map((e) => e.dataset.stepId));
const frames = {};
const scaledFrames = {};
let labelScale = 1;
const round = (r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Math.round(v * 1000) / 1000]));
for (const wide of [true, false]) for (let n = 1; n <= ids.length; n++) {
  await page.setViewportSize(wide ? { width: 1440, height: 900 } : { width: 390, height: 844 });
  await page.goto(`${base}#step-${n}`);
  await page.reload();
  await page.waitForFunction(() => !!document.querySelector("[data-lesson][data-ready]") && !document.querySelector("[data-lesson][data-busy]"));
  await page.evaluate(() => document.fonts.ready);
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
    const live = svg.querySelector(":scope > .scene-actors") ?? svg;
    const shown = () => [...live.querySelectorAll("[data-actor]:not([data-hidden])")];
    // The page is thrown away after each step, so the slides are undone for good: stickers lie where they were drawn.
    for (const st of live.querySelectorAll(".sticker")) {
      for (const p of st.children) p.removeAttribute("transform");
      const line = st.querySelector("line");
      if (line?.dataset.x2) {
        line.setAttribute("x2", line.dataset.x2);
        line.setAttribute("y2", line.dataset.y2);
      }
    }
    const labelScale = svg.style.getPropertyValue("--label-scale");
    const scaledAll = union(shown());
    svg.style.setProperty("--label-scale", "1");
    const all = union(shown());
    for (const st of live.querySelectorAll(".sticker")) st.style.display = "none";
    const objects = union(shown());
    return { all, objects, scaled: { all: scaledAll, objects }, labelScale };
  });
  if (wide) frames[ids[n - 1]] = { all: round(got.all), objects: round(got.objects) };
  else {
    scaledFrames[ids[n - 1]] = { all: round(got.scaled.all), objects: round(got.scaled.objects) };
    labelScale = Number(got.labelScale);
  }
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
server.kill();
writeFileSync(outFrames, JSON.stringify(frames, null, 2) + "\n");
writeFileSync(outText, JSON.stringify({ ...text, scaled: { labelScale, frames: scaledFrames } }, null, 2) + "\n");
