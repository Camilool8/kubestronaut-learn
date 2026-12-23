/*
 * Puts the screenshots of scripts/shoot-lesson.mjs side by side, one sheet per theme and width, cropped to the stage, so
 * a whole lesson is judged at a glance: does every picture say one thing, and do they look like one set?
 * Usage: node scripts/sheet-lesson.mjs <shots dir> <lesson id>...
 */
import { readdirSync, readFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const [dir, ...ids] = process.argv.slice(2);
if (!dir || !ids.length) throw new Error("usage: node scripts/sheet-lesson.mjs <shots dir> <lesson id>...");
const CROPS = { 1440: { x: 24, y: 105, w: 902, h: 675, page: 1440, show: 620, cols: 3 }, 390: { x: 0, y: 100, w: 390, h: 400, page: 390, show: 400, cols: 4 } };
const browser = await chromium.launch();
for (const id of ids) {
  for (const theme of ["dark", "light"]) {
    for (const [width, c] of Object.entries(CROPS)) {
      const name = `${id}-${theme}-${width}-step`;
      const files = readdirSync(dir).filter((f) => f.startsWith(name)).sort((a, b) => parseInt(a.slice(name.length)) - parseInt(b.slice(name.length)));
      if (!files.length) continue;
      const k = c.show / c.w;
      const page = await (await browser.newContext({ viewport: { width: c.cols * (c.show + 6), height: 400 } })).newPage();
      const cell = (f, i) =>
        `<div>${id} step ${i + 1}<div style="width:${c.show}px;height:${c.h * k}px;overflow:hidden;position:relative"><img style="position:absolute;left:${-c.x * k}px;top:${-c.y * k}px;width:${c.page * k}px" src="data:image/png;base64,${readFileSync(`${dir}/${f}`).toString("base64")}"></div></div>`;
      await page.setContent(`<body style="margin:0;background:#000;color:#fff;font:13px sans-serif;display:grid;grid-template-columns:repeat(${c.cols},${c.show}px);gap:6px">${files.map(cell).join("")}`);
      await page.screenshot({ path: `${dir}/sheet-${id}-${theme}-${width}.png`, fullPage: true });
    }
  }
}
await browser.close();
