import { test, expect, type Page } from "@playwright/test";
import { chapters } from "../../src/curriculum/chapters";
import { lessonPath } from "../../src/curriculum/urls";
import lesson from "../../src/lessons/04-workloads/4-4-replicasets-deployments/lesson";
import { sidebarOpen } from "./helpers/sidebar";

/*
 * Review Focus 1 (plan "Production-grade foundation"): Next pressed again mid-step, or Back during the camera's widen.
 * Every actor carries on from where it is on screen: on no frame does an actor's opacity change by more than 0.15, or
 * its centre move by more than 12px beyond what the camera's own move that frame does to it; and the scene ends on
 * the latest step with its facts.
 */
const chapter = chapters.find((c) => c.id === "04")!;
const URL = lessonPath(chapter, chapter.lessons.find((l) => l.id === "4.4")!);
const N = (id: string) => lesson.steps.findIndex((s) => s.id === id) + 1;

/** The bounds of one frame. */
const MAX_OPACITY_STEP = 0.15;
const MAX_MOVE_PX = 12;
/** An actor this faint on both frames is not seen moving (an entrance starts invisible, already in its start place). */
const SEEN = 0.05;

type Frame = {
  t: number;
  /** The svg's viewBox and its box on screen. */
  vb: [number, number, number, number];
  box: [number, number, number, number];
  /** Per actor: computed opacity and its centre (stickers left out: their slides are the camera's, not the engine's). */
  a: Record<string, [number, number, number]>;
};

/** Samples every animation frame until stop(); each sample is what the frame before it painted. */
async function record(page: Page) {
  await page.evaluate(() => {
    const svg = document.querySelector<SVGSVGElement>("svg[data-scene]")!;
    const actors = [...svg.querySelectorAll<SVGGElement>(":scope > .scene-actors [data-actor]")];
    const w = window as unknown as { __ix: { frames: Frame[]; on: boolean } };
    w.__ix = { frames: [], on: true };
    const centre = (el: SVGGElement): [number, number] => {
      let x0 = Infinity;
      let y0 = Infinity;
      let x1 = -Infinity;
      let y1 = -Infinity;
      for (const part of el.children) {
        if (part.classList.contains("sticker")) continue;
        const r = part.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) continue;
        x0 = Math.min(x0, r.left);
        y0 = Math.min(y0, r.top);
        x1 = Math.max(x1, r.right);
        y1 = Math.max(y1, r.bottom);
      }
      return Number.isFinite(x0) ? [(x0 + x1) / 2, (y0 + y1) / 2] : [NaN, NaN];
    };
    const tick = () => {
      if (!w.__ix.on) return;
      const b = svg.getBoundingClientRect();
      const a: Frame["a"] = {};
      for (const el of actors) {
        const [cx, cy] = centre(el);
        // Centres relative to the svg's box: a page scroll moves the stage, not the actors in it.
        a[el.getAttribute("data-actor")!] = [Number(getComputedStyle(el).opacity), cx - b.left, cy - b.top];
      }
      const vb = svg.getAttribute("viewBox")!.split(/[\s,]+/).map(Number) as Frame["vb"];
      w.__ix.frames.push({ t: performance.now(), vb, box: [0, 0, b.width, b.height], a });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  return {
    stop: () =>
      page.evaluate(() => {
        const w = window as unknown as { __ix: { frames: Frame[]; on: boolean } };
        w.__ix.on = false;
        return w.__ix.frames;
      }),
  };
}

/** Screen scale and offset of the viewBox inside the svg's box (preserveAspectRatio="xMidYMid meet"). */
function mapping(f: Frame) {
  const [vx, vy, vw, vh] = f.vb;
  const [, , bw, bh] = f.box;
  const k = Math.min(bw / vw, bh / vh);
  return { k, ox: (bw - vw * k) / 2 - vx * k, oy: (bh - vh * k) / 2 - vy * k };
}

type Worst = { opacity: number; move: number; at: string };

/** The largest one-frame opacity change and the largest centre move beyond the camera's own shift, over every actor. */
function worst(frames: Frame[]): Worst {
  const out: Worst = { opacity: 0, move: 0, at: "" };
  let moveAt = "";
  let opacityAt = "";
  for (let i = 1; i < frames.length; i++) {
    const a = frames[i - 1]!;
    const b = frames[i]!;
    const ma = mapping(a);
    const mb = mapping(b);
    for (const [id, [o1, x1, y1]] of Object.entries(b.a)) {
      const [o0, x0, y0] = a.a[id]!;
      const dO = Math.abs(o1 - o0);
      if (dO > out.opacity) {
        out.opacity = dO;
        opacityAt = `${id} frame ${i} ${o0}->${o1}`;
      }
      if (Math.min(o0, o1) <= SEEN || [x0, y0, x1, y1].some(Number.isNaN)) continue;
      // Where the camera alone would have put last frame's centre: same scene point, this frame's viewBox. The actor's
      // own move is its distance from that point (a difference of lengths would hide a move across the camera's).
      const sx = (x0 - ma.ox) / ma.k;
      const sy = (y0 - ma.oy) / ma.k;
      const [px, py] = [mb.ox + sx * mb.k, mb.oy + sy * mb.k];
      const camera = Math.hypot(px - x0, py - y0);
      const beyond = Math.hypot(x1 - px, y1 - py);
      if (beyond > out.move) {
        out.move = beyond;
        moveAt = `${id} frame ${i} (${x0.toFixed(1)},${y0.toFixed(1)})->(${x1.toFixed(1)},${y1.toFixed(1)}) camera ${camera.toFixed(1)}`;
      }
    }
  }
  out.at = `opacity: ${opacityAt}; move: ${moveAt}`;
  return out;
}

async function settled(page: Page) {
  await expect(page.locator("[data-lesson][data-ready]")).toBeAttached();
  await expect(page.locator("[data-lesson][data-busy]")).toHaveCount(0, { timeout: 20_000 });
}

async function current(page: Page): Promise<number> {
  return Number(await page.locator('[data-tracker] button[data-step-dot][aria-current="step"]').getAttribute("data-step-dot"));
}

async function facts(page: Page): Promise<Record<string, number>> {
  return page.locator("[data-facts] [data-fact-id]").evaluateAll((els) =>
    Object.fromEntries(els.map((el) => [el.getAttribute("data-fact-id"), Number(el.querySelector("[data-value]")!.textContent)])),
  );
}

const expected = (n: number) => Object.fromEntries(lesson.facts(lesson.steps[n - 1]!.state).map((f) => [f.id, f.value]));

async function open(page: Page, size: { width: number; height: number }, n: number) {
  await page.setViewportSize(size);
  await page.goto(`${URL}#step-${n}`);
  await page.reload();
  await settled(page);
  await page.evaluate(() => document.fonts.ready);
}

function check(frames: Frame[], label: string) {
  const w = worst(frames);
  // The measurement itself, for the task report (worst over the run, base against the tween loop).
  console.log(`interrupt ${label}: worst opacity step ${w.opacity.toFixed(3)}, worst move beyond the camera ${w.move.toFixed(1)}px (${w.at})`);
  expect(frames.length, label).toBeGreaterThan(20);
  expect(w.opacity, `${label}: ${w.at}`).toBeLessThanOrEqual(MAX_OPACITY_STEP);
  expect(w.move, `${label}: ${w.at}`).toBeLessThanOrEqual(MAX_MOVE_PX);
}

const SIZES = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
];

// The geometry here was tuned with the course sidebar showing (helpers/sidebar.ts).
test.beforeEach(async ({ page }) => sidebarOpen(page));

test.describe("Review Focus 1: an interrupt carries on from what is on screen", { tag: "@quiet" }, () => {
  for (const size of SIZES) {
    test(`${size.width}x${size.height}: Next on 2 -> 3 just after ReplicaSet b's link starts to show; 3 -> 4 pulses it at once`, async ({ page }) => {
      // The phase on the link (a pulse, which names only its scale) starts while the link is still easing from the
      // interrupt: it must carry the link's opacity and place to rest itself, not hold them and snap at its end.
      const from = N("service");
      await open(page, size, from);
      const rec = await record(page);
      await page.evaluate(
        () =>
          new Promise<void>((resolve) => {
            const next = document.querySelector('[data-controls] button[data-go="next"]') as HTMLButtonElement;
            const link = document.querySelector('svg[data-scene] > .scene-actors [data-actor="link-b"]')!;
            next.click();
            const wait = () => {
              const o = link.getAttribute("opacity");
              if (o !== null && o !== "0") {
                setTimeout(() => {
                  next.click();
                  resolve();
                }, 96);
                return;
              }
              requestAnimationFrame(wait);
            };
            requestAnimationFrame(wait);
          }),
      );
      await settled(page);
      await page.evaluate(() => new Promise((r) => setTimeout(r, 300)));
      const frames = await rec.stop();
      expect(await current(page)).toBe(from + 2);
      expect(await facts(page)).toEqual(expected(from + 2));
      check(frames, `${size.width}x${size.height} ${from}->${from + 1}->${from + 2}, link-b part-shown`);
    });

    // 2 -> 3 at 250ms: the second Next comes during the camera's widen, before 2 -> 3 plays, so the page plays 3 -> 4
    // from a step the scene never showed. 5 -> 6 at 500ms interrupts later in the step.
    for (const [from, after] of [
      [N("service"), 250],
      [N("new-template"), 250],
      [N("ready-retire"), 250],
      [N("ready-retire"), 500],
    ] as const) {
      test(`${size.width}x${size.height}: Next on ${from} -> ${from + 1}, Next again ${after}ms in`, async ({ page }) => {
        await open(page, size, from);
        const rec = await record(page);
        const next = page.locator('[data-controls] button[data-go="next"]');
        await page.evaluate(
          (ms) =>
            new Promise<void>((resolve) => {
              const next = document.querySelector('[data-controls] button[data-go="next"]') as HTMLButtonElement;
              next.click();
              setTimeout(() => {
                next.click();
                resolve();
              }, ms);
            }),
          after,
        );
        await settled(page);
        // A few still frames after the settle: nothing may jump once [data-busy] clears either.
        await page.evaluate(() => new Promise((r) => setTimeout(r, 300)));
        const frames = await rec.stop();
        expect(await current(page)).toBe(from + 2);
        expect(await facts(page)).toEqual(expected(from + 2));
        await expect(next).toBeVisible();
        check(frames, `${size.width}x${size.height} ${from}->${from + 1}->${from + 2} at ${after}ms`);
      });
    }

    test(`${size.width}x${size.height}: Back during the widen (1 -> 2, back to 1)`, async ({ page }) => {
      await open(page, size, 1);
      const rec = await record(page);
      const vb = await page.locator("svg[data-scene]").getAttribute("viewBox");
      await page.locator('[data-controls] button[data-go="next"]').click();
      await page.waitForFunction((v) => document.querySelector("svg[data-scene]")!.getAttribute("viewBox") !== v, vb);
      await page.locator('[data-controls] button[data-go="back"]').click();
      await settled(page);
      await page.evaluate(() => new Promise((r) => setTimeout(r, 300)));
      const frames = await rec.stop();
      expect(await current(page)).toBe(1);
      expect(await facts(page)).toEqual(expected(1));
      check(frames, `${size.width}x${size.height} back during the widen`);
    });
  }
});
