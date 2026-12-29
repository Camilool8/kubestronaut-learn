import { test, expect, type Page } from "./helpers/test";
import { chapters } from "../../src/curriculum/chapters";
import { readyLessons } from "../../src/curriculum/progress";
import { lessonPath } from "../../src/curriculum/urls";

/*
 * "One idea, one picture, one move" (docs/visual-vocabulary.md), held on the page itself for every published lesson: no
 * label covers another at any step, the camera holds still, a click is over quickly, quick clicks go straight to the
 * last step, and traffic stops by itself.
 */
// Every test opens its own page and most of them wait for motion to end, so they run side by side.
test.describe.configure({ mode: "parallel" });

const READY = readyLessons(chapters).map((r) => ({ id: r.lesson.id, path: lessonPath(r.chapter, r.lesson) }));
/** Lessons told as pictures; 4.4 plays a controller's work and has its own tests. */
const PICTURES = READY.filter((l) => l.id !== "4.4");

/** The lesson has started and nothing is playing. Before it starts nothing is busy either, and a click is lost. */
const settled = async (page: Page) => {
  await page.locator("[data-lesson][data-ready]").waitFor({ state: "attached" });
  await page.locator("[data-busy]").waitFor({ state: "detached" });
};
const steps = (page: Page) => page.locator("[data-steps] > li[data-step-id]").count();
const next = (page: Page) => page.locator('[data-controls] [data-go="next"]').click();

/** From the next click on "next" until nothing plays, in ms. The page keeps the time: a stopwatch out here would add the delays of a busy test machine. */
const clock = (page: Page) =>
  page.evaluate(() => {
    const root = document.querySelector("[data-lesson]")!;
    const w = window as unknown as { took: Promise<number> };
    w.took = new Promise((done) => {
      document.querySelector('[data-controls] [data-go="next"]')!.addEventListener("click", (e) => {
        // When the click was made, not when the page got to it: a learner waits for both.
        const from = e.timeStamp;
        let played = false;
        // A click that plays nothing fails here, with the step's name.
        setTimeout(() => done(Infinity), 10_000);
        new MutationObserver((_, watch) => {
          if (root.hasAttribute("data-busy")) played = true;
          else if (played) {
            watch.disconnect();
            done(performance.now() - from);
          }
        }).observe(root, { attributeFilter: ["data-busy"] });
      }, { capture: true, once: true });
    });
  });
const took = (page: Page) => page.evaluate(() => (window as unknown as { took: Promise<number> }).took);

/** The most of an icon or a stamp that labels may hide, all together. */
const MOST_HIDDEN = 0.15;

/** Pairs of labels on screen that cover each other by more than a hair, and labels that hide a part of an icon, of a glyph (the window of a program, the loop of a controller) or of a stamp. */
const covered = (page: Page) =>
  page.evaluate((most) => {
    const onStage = (selector: string) => [...document.querySelectorAll<SVGGElement>(`svg[data-scene] > .scene-actors ${selector}`)].filter((s) => {
      for (let a = s.closest("[data-actor]"); a; a = a.parentElement?.closest("[data-actor]") ?? null) if (a.hasAttribute("data-hidden")) return false;
      return s.getClientRects().length > 0 && getComputedStyle(s).visibility !== "hidden" && getComputedStyle(s).display !== "none";
    });
    const boxes = onStage(".sticker").map((s) => ({ name: s.querySelector(".sticker-title")!.textContent, r: s.querySelector(".sticker-face")!.getBoundingClientRect() }));
    const out: string[] = [];
    boxes.forEach((a, i) =>
      boxes.slice(i + 1).forEach((b) => {
        const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (w > 1 && h > 1) out.push(`${a.name} / ${b.name}`);
      }),
    );
    // What tells an object apart is its icon, and a stamp is there to be read: a label may touch their edge, no more.
    for (const [kind, selector] of [["icon", ".decal, .mark--ink"], ["stamp", ".stamp-face"]] as const) {
      for (const el of onStage(selector)) {
        const r = el.getBoundingClientRect();
        const on = boxes.map((b) => {
          const w = Math.min(b.r.right, r.right) - Math.max(b.r.left, r.left);
          const h = Math.min(b.r.bottom, r.bottom) - Math.max(b.r.top, r.top);
          return { name: b.name, share: w > 0 && h > 0 ? (w * h) / (r.width * r.height) : 0 };
        }).filter((b) => b.share > 0);
        // Labels never cover each other, so what they hide adds up.
        const share = on.reduce((sum, b) => sum + b.share, 0);
        if (share > most) out.push(`${on.map((b) => b.name).join(" and ")} hides ${Math.round(share * 100)}% of the ${kind} of ${el.closest("[data-actor]")?.getAttribute("data-actor")}`);
      }
    }
    return out;
  }, MOST_HIDDEN);

// 390x664 is what a phone's browser leaves of 390x844 while its own bars show; 874x330 and 874x293 are what Safari
// leaves an iPhone 18 Pro in landscape, without and with its tab strip.
for (const { id, path } of READY) {
  for (const [width, height] of [[1440, 900], [1280, 720], [1024, 768], [820, 1180], [390, 844], [390, 664], [360, 640], [844, 390], [874, 330], [874, 293]] as const) {
    test(`${id} at ${width}x${height}: no label covers another or an icon, at any step`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(path);
      await settled(page);
      const n = await steps(page);
      for (let s = 1; s <= n; s++) {
        await page.goto(`${path}#step-${s}`);
        await settled(page);
        await page.waitForTimeout(80);
        expect(await covered(page), `step ${s}`).toEqual([]);
      }
    });
  }
}

for (const { id, path } of PICTURES) {
  test(`${id}: the camera holds still and every click is over within 1.5s`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(path);
    await settled(page);
    const view = () => page.locator("svg[data-scene]").getAttribute("viewBox");
    const first = await view();
    const n = await steps(page);
    for (let s = 1; s < n; s++) {
      await clock(page);
      await next(page);
      await expect(page).toHaveURL(new RegExp(`#step-${s + 1}$`));
      await settled(page);
      expect(await took(page), `step ${s} to ${s + 1}`).toBeLessThan(1500);
      expect(await view(), `step ${s + 1}`).toBe(first);
    }
  });

  test(`${id}: three quick clicks show no picture in between, and end on the fourth`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${path}#step-4`);
    await settled(page);
    const shown = () =>
      page.evaluate(() => [...document.querySelectorAll("svg[data-scene] > .scene-actors [data-actor]:not([data-hidden])")].map((e) => e.getAttribute("data-actor")).sort());
    const last = await shown();
    await page.goto(`${path}#step-1`);
    await page.reload();
    await settled(page);
    const firstShown = await shown();
    // Every actor that is more than half visible on any frame belongs to the first picture or to the last.
    await page.evaluate(() => {
      const w = window as unknown as { seen: Set<string>; on: boolean };
      w.seen = new Set();
      w.on = true;
      const tick = () => {
        for (const e of document.querySelectorAll("svg[data-scene] > .scene-actors [data-actor]")) if (Number(getComputedStyle(e).opacity) > 0.5) w.seen.add(e.getAttribute("data-actor")!);
        if (w.on) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      const go = document.querySelector<HTMLElement>('[data-controls] [data-go="next"]')!;
      go.click();
      setTimeout(() => go.click(), 60);
      setTimeout(() => go.click(), 120);
    });
    await expect(page).toHaveURL(/#step-4$/);
    await page.waitForTimeout(150);
    await settled(page);
    expect(await shown()).toEqual(last);
    const seen = await page.evaluate(() => {
      const w = window as unknown as { seen: Set<string>; on: boolean };
      w.on = false;
      return [...w.seen];
    });
    expect(seen.filter((a) => !firstShown.includes(a) && !last.includes(a))).toEqual([]);
  });
}

test("2.1: requests travel to the API server on the hub step, and stop by themselves within 5 seconds", async ({ page }) => {
  const { path } = READY.find((l) => l.id === "2.1")!;
  await page.goto(`${path}#step-4`);
  await settled(page);
  const beads = page.locator("svg[data-scene] .bead");
  await expect.poll(() => beads.count()).toBeGreaterThan(0);
  await expect(beads).toHaveCount(0, { timeout: 5000 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await settled(page);
  await page.waitForTimeout(400);
  await expect(beads).toHaveCount(0);
});
