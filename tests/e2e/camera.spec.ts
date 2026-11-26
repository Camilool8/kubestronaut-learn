import { test, expect, type Page } from "@playwright/test";
import { chapters } from "../../src/curriculum/chapters";
import { lessonPath } from "../../src/curriculum/urls";
import { CAMERA } from "../../src/engine/camera";
import lesson from "../../src/lessons/04-workloads/4-4-replicasets-deployments/lesson";

/*
 * The automatic camera (spec "Automatic camera (all widths)"): the scene's viewBox frames the actors a step shows,
 * widens before a newcomer appears, cuts under reduced motion and refits at once on resize.
 */
const chapter = chapters.find((c) => c.id === "04")!;
const URL = lessonPath(chapter, chapter.lessons.find((l) => l.id === "4.4")!);
const N = (id: string) => lesson.steps.findIndex((s) => s.id === id) + 1;
const SERVICE = N("service");
const NEW_TEMPLATE = N("new-template");
const SURGE = N("surge");
const RETIRE = N("ready-retire");
const CYCLE2 = N("cycle-2");
const TOTAL = lesson.steps.length;

type Rect = { x: number; y: number; w: number; h: number };

/** The scene has settled: no step (or camera move) in flight. */
async function settled(page: Page) {
  await expect(page.locator("[data-lesson][data-ready]")).toBeAttached();
  await expect(page.locator("[data-lesson][data-busy]")).toHaveCount(0, { timeout: 10_000 });
}

async function current(page: Page): Promise<number> {
  return Number(await page.locator('[data-tracker] button[data-step-dot][aria-current="step"]').getAttribute("data-step-dot"));
}

async function viewBox(page: Page): Promise<Rect> {
  const v = (await page.locator("svg[data-scene]").getAttribute("viewBox"))!.split(/[\s,]+/).map(Number);
  return { x: v[0]!, y: v[1]!, w: v[2]!, h: v[3]! };
}

/** The svg's own box aspect (width / height): the stage's room for the scene. */
const stageAspect = (page: Page) =>
  page.locator("svg[data-scene]").evaluate((svg) => svg.clientWidth / svg.clientHeight);

/**
 * The whole-scene fit, measured independently: every actor's box (shown or not, stickers at their drawn size), padded
 * 24 as the build's fitViewBox does, grown to the stage aspect. Read on the camera's measuring copy, whose stickers
 * never slide.
 */
const wholeFit = (page: Page) =>
  page.locator("svg[data-scene]").evaluate((svg: SVGSVGElement) => {
    const scale = svg.style.getPropertyValue("--label-scale");
    svg.style.setProperty("--label-scale", "1");
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const a of svg.querySelectorAll<SVGGElement>(":scope > .scene-measure [data-actor]")) {
      const b = a.getBBox();
      x0 = Math.min(x0, b.x);
      y0 = Math.min(y0, b.y);
      x1 = Math.max(x1, b.x + b.width);
      y1 = Math.max(y1, b.y + b.height);
    }
    svg.style.setProperty("--label-scale", scale);
    const w = x1 - x0 + 48;
    const h = y1 - y0 + 48;
    const aspect = svg.clientWidth / svg.clientHeight;
    return { w: Math.max(w, h * aspect), h: Math.max(h, w / aspect) };
  });

const near = (a: Rect, b: Rect, tol: number) =>
  Math.abs(a.x - b.x) <= tol * b.w &&
  Math.abs(a.y - b.y) <= tol * b.h &&
  Math.abs(a.w - b.w) <= tol * b.w &&
  Math.abs(a.h - b.h) <= tol * b.h;

test.describe("automatic camera", () => {
  test("390x844: step 1 frames the Deployment and ReplicaSet a, tighter than the whole scene, with readable stickers", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${URL}#step-1`);
    await settled(page);
    const vb = await viewBox(page);
    const fit = await wholeFit(page);
    expect(vb.w, JSON.stringify({ vb, fit })).toBeLessThan(fit.w * 0.95);
    await expect(page.locator("svg[data-scene]")).not.toHaveAttribute("data-small-labels", "");
    // The framed actors are inside the frame, sticker and all.
    const inside = await page.locator("svg[data-scene]").evaluate((svg: SVGSVGElement) => {
      const [x, y, w, h] = svg.getAttribute("viewBox")!.split(/[\s,]+/).map(Number) as [number, number, number, number];
      return ["deploy", "rs-a"].map((id) => {
        const b = svg.querySelector<SVGGElement>(`:scope > .scene-actors [data-actor="${id}"]`)!.getBBox();
        return b.x >= x - 0.5 && b.y >= y - 0.5 && b.x + b.width <= x + w + 0.5 && b.y + b.height <= y + h + 0.5;
      });
    });
    expect(inside).toEqual([true, true]);
    // The caption list is for small stickers only.
    await expect(page.locator("[data-captions]")).toBeHidden();
  });

  test("a newcomer outside the frame moves the frame out before it appears (Service web: Next 1 -> 2, jump 1 -> 3)", async ({ page }) => {
    const actor = "svc";
    for (const { size, to, go } of [
      { size: { width: 390, height: 844 }, to: SERVICE, go: () => page.locator('[data-controls] button[data-go="next"]').click() },
      { size: { width: 390, height: 844 }, to: NEW_TEMPLATE, go: () => page.evaluate((n) => (location.hash = `#step-${n}`), NEW_TEMPLATE) },
      { size: { width: 1440, height: 900 }, to: SERVICE, go: () => page.locator('[data-controls] button[data-go="next"]').click() },
    ]) {
      const from = 1;
      await page.setViewportSize(size);
      await page.goto(`${URL}#step-${from}`);
      await page.reload();
      await settled(page);
      const before = await viewBox(page);
      // Records the viewBox at the first moment the newcomer moves or shows (its first runner event).
      await page.evaluate((actor) => {
        const svg = document.querySelector("svg[data-scene]")!;
        const rsB = svg.querySelector<SVGGElement>(`:scope > .scene-actors [data-actor="${actor}"]`)!;
        const w = window as unknown as { __first: string | null };
        w.__first = null;
        const seen = () => {
          if (w.__first === null && (!rsB.hasAttribute("data-hidden") || rsB.getAnimations().length > 0)) w.__first = svg.getAttribute("viewBox");
        };
        new MutationObserver(seen).observe(rsB, { attributes: true });
        const tick = () => {
          seen();
          if (w.__first === null) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }, actor);
      await go();
      await settled(page);
      expect(await current(page)).toBe(to);
      const first = (await page.evaluate(() => (window as unknown as { __first: string | null }).__first))!;
      expect(first, actor).not.toBeNull();
      const at = (v: string): Rect => {
        const [x, y, w, h] = v.split(/[\s,]+/).map(Number) as [number, number, number, number];
        return { x, y, w, h };
      };
      // The newcomer itself (its sticker slides into whatever frame there is): outside the old frame, inside the one
      // the camera had moved to before its first event.
      const box = await page
        .locator(`svg[data-scene] > .scene-actors [data-actor="${actor}"]`)
        .evaluate((el: SVGGElement) => {
          const sticker = el.querySelector<SVGGElement>(".sticker")!;
          sticker.style.display = "none";
          const b = el.getBBox();
          sticker.style.display = "";
          return { x: b.x, y: b.y, w: b.width, h: b.height };
        });
      const within = (r: Rect) => box.x >= r.x - 1 && box.y >= r.y - 1 && box.x + box.w <= r.x + r.w + 1 && box.y + box.h <= r.y + r.h + 1;
      expect(within(before), `${actor}: starts outside the frame`).toBe(false);
      expect(within(at(first)), `${actor}: ${first} holds ${JSON.stringify(box)}`).toBe(true);
    }
  });

  test("a step whose frame changes by under 1.5% writes no viewBox change (1280x800 service -> new-template: 0.8%)", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    // The two steps' own frames (fresh loads) differ, but by less than CAMERA.minChange.
    const frameAt = async (n: number) => {
      await page.goto(`${URL}#step-${n}`);
      await page.reload();
      await settled(page);
      return viewBox(page);
    };
    const to = await frameAt(NEW_TEMPLATE);
    const from = await frameAt(SERVICE);
    const shift = Math.max(
      Math.abs(to.x - from.x) / from.w,
      Math.abs(to.y - from.y) / from.h,
      Math.abs(to.x + to.w - from.x - from.w) / from.w,
      Math.abs(to.y + to.h - from.y - from.h) / from.h,
    );
    expect(shift, JSON.stringify({ from, to })).toBeGreaterThan(0.001);
    expect(shift, JSON.stringify({ from, to })).toBeLessThan(CAMERA.minChange);
    await page.evaluate(() => {
      const w = window as unknown as { __writes: string[] };
      w.__writes = [];
      new MutationObserver((rs) => {
        for (const r of rs) w.__writes.push((r.target as Element).getAttribute("viewBox")!);
      }).observe(document.querySelector("svg[data-scene]")!, { attributes: true, attributeFilter: ["viewBox"] });
    });
    await page.locator('[data-controls] button[data-go="next"]').click();
    await settled(page);
    expect(await current(page)).toBe(NEW_TEMPLATE);
    expect(await page.evaluate(() => (window as unknown as { __writes: string[] }).__writes)).toEqual([]);
  });

  test("a step whose frame does not change writes no viewBox change (surge -> ready-retire)", async ({ page }) => {
    for (const size of [
      { width: 390, height: 844 },
      { width: 1440, height: 900 },
    ]) {
      await page.setViewportSize(size);
      await page.goto(`${URL}#step-${SURGE}`);
      await page.reload();
      await settled(page);
      await page.evaluate(() => {
        const w = window as unknown as { __writes: string[] };
        w.__writes = [];
        new MutationObserver((rs) => {
          for (const r of rs) w.__writes.push((r.target as Element).getAttribute("viewBox")!);
        }).observe(document.querySelector("svg[data-scene]")!, { attributes: true, attributeFilter: ["viewBox"] });
      });
      await page.locator('[data-controls] button[data-go="next"]').click();
      await settled(page);
      expect(await current(page)).toBe(RETIRE);
      expect(await page.evaluate(() => (window as unknown as { __writes: string[] }).__writes), JSON.stringify(size)).toEqual([]);
    }
  });

  test("reduced motion: every camera change is a cut, applied in one frame", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${URL}#step-${SERVICE}`);
    await settled(page);
    const record = () =>
      page.evaluate(() => {
        const w = window as unknown as { __writes: { vb: string; frame: number }[]; __frame: number };
        w.__writes = [];
        w.__frame = 0;
        const tick = () => {
          w.__frame++;
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        new MutationObserver((rs) => {
          for (const r of rs) w.__writes.push({ vb: (r.target as Element).getAttribute("viewBox")!, frame: w.__frame });
        }).observe(document.querySelector("svg[data-scene]")!, { attributes: true, attributeFilter: ["viewBox"] });
      });
    const writes = () => page.evaluate(() => (window as unknown as { __writes: { vb: string; frame: number }[] }).__writes);
    // Out (ReplicaSet b arrives) and back in: at most a widening cut and a settling cut, never a run of frames.
    await record();
    await page.locator('[data-controls] button[data-go="next"]').click();
    await settled(page);
    const out = await writes();
    expect(out.length, JSON.stringify(out)).toBeGreaterThanOrEqual(1);
    expect(out.length, JSON.stringify(out)).toBeLessThanOrEqual(2);
    await page.locator('[data-controls] button[data-go="back"]').click();
    await settled(page);
    const back = (await writes()).slice(out.length);
    expect(back.length, JSON.stringify(back)).toBe(1);
  });

  /**
   * Steps through every step (Next from step 1) with the code panel scrolled into view, and checks at each one: the
   * label mode, the caption list, and that neither the code panel nor the page moved.
   */
  async function everyStep(page: Page, size: { width: number; height: number }, markers: boolean) {
    await page.setViewportSize(size);
    await page.goto(`${URL}#step-1`);
    await page.reload();
    await settled(page);
    const code = page.locator("[data-code]");
    await code.evaluate((el) => el.scrollIntoView({ block: "end" }));
    const where = () => page.evaluate(() => ({ y: scrollY, code: Math.round(document.querySelector("[data-code]")!.getBoundingClientRect().top) }));
    const start = await where();
    const svg = page.locator("svg[data-scene]");
    const captions = page.locator("[data-captions]");
    for (let n = 1; n <= TOTAL; n++) {
      if (n > 1) {
        await page.locator('[data-controls] button[data-go="next"]').click();
        await settled(page);
      }
      const at = `${size.width}x${size.height} step ${n}`;
      if (markers) {
        await expect(svg, at).toHaveAttribute("data-small-labels", "");
        await expect(captions, at).toBeVisible();
      } else {
        await expect(svg, at).not.toHaveAttribute("data-small-labels", "");
        await expect(captions, at).toBeHidden();
        // Real stickers: every shown sticker's text renders at 12px or more.
        const smallest = await svg.evaluate((el) =>
          Math.min(
            ...[...el.querySelectorAll<SVGTextElement>(":scope > .scene-actors [data-actor]:not([data-hidden]) .sticker text")].map((t) => {
              const m = t.getScreenCTM()!;
              return parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.a, m.b);
            }),
          ),
        );
        expect(smallest, at).toBeGreaterThanOrEqual(12);
      }
      expect(await where(), at).toEqual(start);
    }
  }

  test("390x844 and 768x1024: real stickers on every step, no caption list and no room kept for it", async ({ page }) => {
    for (const size of [
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
    ]) {
      await everyStep(page, size, false);
      // Nothing between the tracker and the code panel but the column's own gap.
      const gap = await page.evaluate(
        () => document.querySelector(".code-panel")!.getBoundingClientRect().top - document.querySelector('[data-region="tracker"]')!.getBoundingClientRect().bottom,
      );
      expect(gap, JSON.stringify(size)).toBeLessThanOrEqual(24);
    }
  });

  test("320x640: markers and the caption list on every step", async ({ page }) => {
    await everyStep(page, { width: 320, height: 640 }, true);
  });

  test("Review Focus 2: five quick Nexts end on step 6 with step 6's frame, text and facts", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${URL}#step-${CYCLE2}`);
    await settled(page);
    const fresh = await viewBox(page);

    await page.goto(`${URL}#step-1`);
    await page.reload();
    await settled(page);
    await page.evaluate(async () => {
      const next = document.querySelector('[data-controls] button[data-go="next"]') as HTMLButtonElement;
      for (let i = 0; i < 5; i++) {
        next.click();
        await new Promise((r) => setTimeout(r, 90));
      }
    });
    await settled(page);
    expect(await current(page)).toBe(CYCLE2);
    const vb = await viewBox(page);
    expect(near(vb, fresh, CAMERA.minChange), JSON.stringify({ vb, fresh })).toBe(true);
    const shown = page.locator("ol[data-steps] > li[data-step-id]:not([hidden])");
    await expect(shown).toHaveCount(1);
    await expect(shown).toHaveAttribute("data-step-id", "cycle-2");
    const facts = await page.locator("[data-facts] [data-fact-id]").evaluateAll((els) =>
      Object.fromEntries(els.map((el) => [el.getAttribute("data-fact-id"), Number(el.querySelector("[data-value]")!.textContent)])),
    );
    expect(facts).toEqual(Object.fromEntries(lesson.facts(lesson.steps[CYCLE2 - 1]!.state).map((f) => [f.id, f.value])));
  });

  test("Review Focus 3: resizing 1440 -> 390 -> 844x390 -> 1440 refits at once and keeps the step", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${URL}#step-${SURGE}`);
    await settled(page);
    for (const size of [
      { width: 390, height: 844 },
      { width: 844, height: 390 },
      { width: 1440, height: 900 },
    ]) {
      await page.setViewportSize(size);
      // A ResizeObserver refits before the next paint: two frames are plenty, no animation to wait for.
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      const vb = await viewBox(page);
      const aspect = await stageAspect(page);
      expect(Math.abs(vb.w / vb.h / aspect - 1), JSON.stringify({ size, vb, aspect })).toBeLessThan(0.01);
      expect(await current(page)).toBe(SURGE);
      await expect(page.locator("ol[data-steps] > li[data-step-id]:not([hidden])")).toHaveAttribute("data-step-id", "surge");
    }
  });
});
