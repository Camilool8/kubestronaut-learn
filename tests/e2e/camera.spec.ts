import { test, expect, type Page } from "@playwright/test";
import { chapters } from "../../src/curriculum/chapters";
import { lessonPath } from "../../src/curriculum/urls";
import { CAMERA, CAMERA_SETTLE_MS } from "../../src/engine/camera";
import { MAX_STEP_MS } from "../../src/engine/timeline";
import lesson from "../../src/lessons/04-workloads/4-4-replicasets-deployments/lesson";
import { sidebarOpen } from "./helpers/sidebar";

/*
 * The automatic camera: the scene's viewBox frames the actors a step shows,
 * widens before a newcomer appears, cuts under reduced motion and refits at once on resize.
 */
const chapter = chapters.find((c) => c.id === "04")!;
const URL = lessonPath(chapter, chapter.lessons.find((l) => l.id === "4.4")!);
const N = (id: string) => lesson.steps.findIndex((s) => s.id === id) + 1;
const FIRST = N("one-rs");
const SERVICE = N("service");
const NEW_TEMPLATE = N("new-template");
const SURGE = N("surge");
const RETIRE = N("ready-retire");
const CYCLE2 = N("cycle-2");
const CYCLE3 = N("cycle-3");
const ROLLBACK = N("rollback");
const TOTAL = lesson.steps.length;

type Rect = { x: number; y: number; w: number; h: number };

/** The scene has settled: no step (or camera move) in flight. */
async function settled(page: Page) {
  await expect(page.locator("[data-lesson][data-ready]")).toBeAttached();
  await expect(page.locator("[data-lesson][data-busy]")).toHaveCount(0, { timeout: 15_000 });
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
 * 24 as the engine's sceneBounds does, grown to the stage aspect. Read on the live actors with the stickers as drawn: at
 * label scale 1, shown, and their slides (a transform on the box, the leader's end) undone for the read.
 */
const wholeFit = (page: Page) =>
  page.locator("svg[data-scene]").evaluate((svg: SVGSVGElement) => {
    const scale = svg.style.getPropertyValue("--label-scale");
    const small = svg.hasAttribute("data-small-labels");
    svg.style.setProperty("--label-scale", "1");
    svg.removeAttribute("data-small-labels");
    const undo: [Element, string, string | null][] = [];
    const set = (el: Element, k: string, v: string | null) => {
      undo.push([el, k, el.getAttribute(k)]);
      if (v === null) el.removeAttribute(k);
      else el.setAttribute(k, v);
    };
    for (const st of svg.querySelectorAll<SVGGElement>(":scope > .scene-actors .sticker")) {
      for (const part of st.children) if (part.hasAttribute("transform")) set(part, "transform", null);
      const line = st.querySelector<SVGLineElement>("line");
      if (line?.dataset.x2 !== undefined) {
        set(line, "x2", line.dataset.x2);
        set(line, "y2", line.dataset.y2 ?? null);
      }
    }
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const a of svg.querySelectorAll<SVGGElement>(":scope > .scene-actors [data-actor]")) {
      const b = a.getBBox();
      x0 = Math.min(x0, b.x);
      y0 = Math.min(y0, b.y);
      x1 = Math.max(x1, b.x + b.width);
      y1 = Math.max(y1, b.y + b.height);
    }
    for (const [el, k, v] of undo.reverse()) {
      if (v === null) el.removeAttribute(k);
      else el.setAttribute(k, v);
    }
    svg.toggleAttribute("data-small-labels", small);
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

/** One sample per animation frame where something changed: the viewBox, or how many scene actors are animating. */
type Sample = { t: number; vb: string; moving: number; frame: number };

/**
 * The scene's motion, seen the way a reader sees it: the engine (src/engine/tween.ts) moves an actor by writing its
 * `transform` and `opacity` attributes, and a status light's, once per animation frame. `read` takes those attributes
 * for every such node, in document order; `diff` lists the nodes whose attributes differ between two reads. Installed
 * before the page's scripts on every page of this file (test.beforeEach below), so each probe can use it.
 */
type MotionProbe = { nodes(): Element[]; read(nodes: Element[]): string[]; diff(a: string[], b: string[]): number[] };

function installProbe() {
  (window as unknown as { __motion: MotionProbe }).__motion = {
    nodes() {
      const svg = document.querySelector("svg[data-scene]");
      return svg ? [...svg.querySelectorAll(":scope > .scene-actors [data-actor], :scope > .scene-actors .status-light")] : [];
    },
    read(nodes) {
      return nodes.map((n) => `${n.getAttribute("transform") ?? ""}|${n.getAttribute("opacity") ?? ""}`);
    },
    diff(a, b) {
      const out: number[] = [];
      for (let i = 0; i < b.length; i++) if (a[i] !== b[i]) out.push(i);
      return out;
    },
  };
}

// The geometry here was tuned with the course sidebar showing (helpers/sidebar.ts).
test.beforeEach(async ({ page }) => sidebarOpen(page));

test.beforeEach(async ({ page }) => {
  await page.addInitScript(installProbe);
});

/**
 * How many scene nodes are moving now: changed between one animation frame and the next, and again on the frame after.
 * A node that changed once and then held still was set (a jump renders without motion), not moved.
 */
const movingNow = (page: Page) =>
  page.evaluate(async () => {
    const m = (window as unknown as { __motion: MotionProbe }).__motion;
    const frame = () => new Promise((r) => requestAnimationFrame(r));
    const nodes = m.nodes();
    await frame();
    const a = m.read(nodes);
    await frame();
    const b = m.read(nodes);
    await frame();
    const c = m.read(nodes);
    const first = m.diff(a, b);
    return m.diff(b, c).filter((i) => first.includes(i)).length;
  });

/**
 * Samples, on every animation frame, the scene's viewBox and which engine-moved nodes changed since the frame before
 * (the motion probe above), until stop() is called. A node counts as moving on a frame when it changed on that frame
 * and on the frame before or after: motion runs over frames, while a jump sets values once. (CSS transitions, such as
 * the Service outline's fade, write no attribute and are not phases.)
 */
async function record(page: Page): Promise<{ stop: () => Promise<{ samples: Sample[]; t0: number }> }> {
  await page.evaluate(() => {
    const svg = document.querySelector("svg[data-scene]")!;
    const m = (window as unknown as { __motion: MotionProbe }).__motion;
    type Raw = { t: number; vb: string; changed: number[]; frame: number };
    const w = window as unknown as { __rec: { raw: Raw[]; t0: number; on: boolean } };
    w.__rec = { raw: [], t0: performance.now(), on: true };
    const nodes = m.nodes();
    let prev = m.read(nodes);
    let frame = 0;
    const tick = () => {
      if (!w.__rec.on) return;
      frame++;
      const cur = m.read(nodes);
      w.__rec.raw.push({ t: performance.now(), vb: svg.getAttribute("viewBox")!, changed: m.diff(prev, cur), frame });
      prev = cur;
      requestAnimationFrame(tick);
    };
    tick();
  });
  return {
    stop: () =>
      page.evaluate(() => {
        type Raw = { t: number; vb: string; changed: number[]; frame: number };
        const w = window as unknown as { __rec: { raw: Raw[]; t0: number; on: boolean } };
        w.__rec.on = false;
        const raw = w.__rec.raw;
        const samples: Sample[] = [];
        raw.forEach((r, i) => {
          const near = new Set([...(raw[i - 1]?.changed ?? []), ...(raw[i + 1]?.changed ?? [])]);
          const s = { t: r.t, vb: r.vb, moving: r.changed.filter((n) => near.has(n)).length, frame: r.frame };
          const last = samples.at(-1);
          if (!last || last.vb !== s.vb || last.moving !== s.moving) samples.push(s);
        });
        return { samples, t0: w.__rec.t0 };
      }),
  };
}

/** When the viewBox changed, and the first and last frames on which a scene actor was animating. */
function timeline(samples: Sample[]) {
  const changes = samples.filter((s, i) => i > 0 && s.vb !== samples[i - 1]!.vb);
  const moving = samples.filter((s) => s.moving > 0);
  // The last frame with a moving actor is followed by the sample where the count drops to 0.
  const lastMoving = moving.at(-1);
  const stillAfter = lastMoving ? samples.find((s) => s.t > lastMoving.t && s.moving === 0) : undefined;
  return { changes, firstMove: moving[0], lastMove: lastMoving, movesEnd: stillAfter };
}

const rectOf = (v: string): Rect => {
  const [x, y, w, h] = v.split(/[\s,]+/).map(Number) as [number, number, number, number];
  return { x, y, w, h };
};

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

  test("a newcomer outside the frame moves the frame out before it appears (Service web: Next onto it, and a jump past it)", async ({ page }) => {
    const actor = "svc";
    for (const { size, to, go } of [
      { size: { width: 390, height: 844 }, to: SERVICE, go: () => page.locator('[data-controls] button[data-go="next"]').click() },
      { size: { width: 390, height: 844 }, to: NEW_TEMPLATE, go: () => page.evaluate((n) => (location.hash = `#step-${n}`), NEW_TEMPLATE) },
      { size: { width: 1440, height: 900 }, to: SERVICE, go: () => page.locator('[data-controls] button[data-go="next"]').click() },
    ]) {
      const from = FIRST;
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
        // Its first motion is the engine's first write to it (it starts transparent, at rest).
        const start = `${rsB.getAttribute("transform")}|${rsB.getAttribute("opacity")}`;
        const moved = () => `${rsB.getAttribute("transform")}|${rsB.getAttribute("opacity")}` !== start;
        const seen = () => {
          if (w.__first === null && (!rsB.hasAttribute("data-hidden") || moved())) w.__first = svg.getAttribute("viewBox");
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

  test("the camera settles before a newcomer moves (1440x900, service -> new-template)", async ({ page }) => {
    // 1680 wide (amended 2026-11-28): the stage is taller since the lesson-focus pass, and at 1440 its frame already
    // holds the newcomers, so the camera has no move to make there.
    await page.setViewportSize({ width: 1680, height: 900 });
    await page.goto(`${URL}#step-${SERVICE}`);
    await page.reload();
    await settled(page);
    const rec = await record(page);
    await page.locator('[data-controls] button[data-go="next"]').click();
    await settled(page);
    const { samples } = await rec.stop();
    expect(await current(page)).toBe(NEW_TEMPLATE);
    const { changes, firstMove, movesEnd } = timeline(samples);
    const log = JSON.stringify(samples);
    expect(changes.length, log).toBeGreaterThan(1); // the camera moved, over several frames
    expect(firstMove, log).toBeDefined();
    const lastChange = changes.at(-1)!;
    // Camera, then a pause, then the actors: the last viewBox change comes before the first actor animation.
    expect(lastChange.t, log).toBeLessThan(firstMove!.t);
    expect(firstMove!.t - lastChange.t, log).toBeGreaterThanOrEqual(CAMERA_SETTLE_MS - 20);
    // Nothing left, so the step ends where the actors land: no viewBox change after them.
    expect(changes.filter((c) => c.t >= (movesEnd?.t ?? Infinity)), log).toEqual([]);
  });

  test("a step that only adds things ends without a camera move; one where something leaves tightens after it", async ({ page }) => {
    // 1680 wide (amended 2026-11-28): the stage is taller since the lesson-focus pass, and at 1440 its frame already
    // holds the newcomers, so the camera has no move to make there.
    await page.setViewportSize({ width: 1680, height: 900 });
    for (const { from, to, leaves } of [
      { from: FIRST, to: SERVICE, leaves: false },
      { from: SERVICE, to: NEW_TEMPLATE, leaves: false },
      { from: NEW_TEMPLATE, to: SURGE, leaves: false },
      { from: NEW_TEMPLATE, to: SERVICE, leaves: true },
    ]) {
      await page.goto(`${URL}#step-${from}`);
      await page.reload();
      await settled(page);
      const rec = await record(page);
      await page.locator(`[data-controls] button[data-go="${to > from ? "next" : "back"}"]`).click();
      await settled(page);
      const { samples } = await rec.stop();
      expect(await current(page)).toBe(to);
      const { changes, firstMove } = timeline(samples);
      const at = `${from} -> ${to}: ${JSON.stringify(samples)}`;
      expect(firstMove, at).toBeDefined();
      const after = changes.filter((c) => c.t > firstMove!.t);
      if (leaves) expect(after.length, at).toBeGreaterThan(0);
      else expect(after, at).toEqual([]);
    }
  });

  test("Review Focus 1: Back during the widen carries on from where the camera is and ends on the latest step", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const fresh = async (n: number) => {
      await page.goto(`${URL}#step-${n}`);
      await page.reload();
      await settled(page);
      return viewBox(page);
    };
    const wide = await fresh(SERVICE);
    const start = await fresh(FIRST);
    const span = Math.max(Math.abs(wide.x - start.x), Math.abs(wide.y - start.y), Math.abs(wide.w - start.w), Math.abs(wide.h - start.h));
    expect(span).toBeGreaterThan(start.w * CAMERA.minChange);
    const rec = await record(page);
    await page.locator('[data-controls] button[data-go="next"]').click();
    // Mid-widen: the viewBox has started to change, and no actor has moved yet.
    await page.waitForFunction(
      (vb) => document.querySelector("svg[data-scene]")!.getAttribute("viewBox") !== vb,
      await page.locator("svg[data-scene]").getAttribute("viewBox"),
    );
    await page.locator('[data-controls] button[data-go="back"]').click();
    await settled(page);
    const { samples } = await rec.stop();
    expect(await current(page)).toBe(FIRST);
    const log = JSON.stringify(samples);
    // Every frame continues from the one before: never a jump back to an earlier frame.
    const frames = samples.map((s) => rectOf(s.vb));
    for (let i = 1; i < frames.length; i++) {
      const a = frames[i - 1]!;
      const b = frames[i]!;
      const jump = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y), Math.abs(b.w - a.w), Math.abs(b.h - a.h));
      expect(jump, `frame ${i}: ${log}`).toBeLessThan(span * 0.3);
    }
    expect(near(await viewBox(page), start, CAMERA.minChange), log).toBe(true);
    await expect(page.locator("ol[data-steps] > li[data-step-id]:not([hidden])")).toHaveAttribute("data-step-id", "one-rs");
  });

  test("Back during the widen never shows the step that was not played (the Service stays at opacity 0)", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${URL}#step-${FIRST}`);
    await page.reload();
    await settled(page);
    const start = await viewBox(page);
    const run = await page.evaluate(
      () =>
        new Promise<{ backAt: number; opacities: number[]; maxOpacity: number; svcMoved: boolean }>((resolve) => {
          const svg = document.querySelector("svg[data-scene]")!;
          const root = document.querySelector("[data-lesson]")!;
          const svc = svg.querySelector<SVGGElement>(':scope > .scene-actors [data-actor="svc"]')!;
          const still = `${svc.getAttribute("transform")}|${svc.getAttribute("opacity")}`;
          const opacities: number[] = [];
          let svcMoved = false;
          let backAt = -1;
          let frame = 0;
          let quiet = -1;
          // Back on the first frame of the widen: the camera is moving and the scene has not started.
          const mo = new MutationObserver(() => {
            mo.disconnect();
            backAt = frame;
            (document.querySelector('[data-controls] button[data-go="back"]') as HTMLButtonElement).click();
          });
          mo.observe(svg, { attributes: true, attributeFilter: ["viewBox"] });
          (document.querySelector('[data-controls] button[data-go="next"]') as HTMLButtonElement).click();
          const tick = () => {
            frame++;
            opacities.push(Number(getComputedStyle(svc).opacity));
            if (`${svc.getAttribute("transform")}|${svc.getAttribute("opacity")}` !== still) svcMoved = true;
            // Watched until three frames after the page settles: the engine writes on its own frames, so motion that
            // starts at the settle shows up a frame or two later.
            if (backAt >= 0 && !root.hasAttribute("data-busy") && quiet < 0) quiet = frame + 3;
            if (quiet >= 0 && frame >= quiet) {
              mo.disconnect();
              return resolve({ backAt, opacities, maxOpacity: Math.max(...opacities), svcMoved });
            }
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }),
    );
    const log = JSON.stringify(run);
    expect(run.backAt, log).toBeGreaterThanOrEqual(0);
    expect(run.maxOpacity, log).toBe(0);
    expect(run.svcMoved, log).toBe(false);
    expect(await current(page)).toBe(FIRST);
    await expect(page.locator("ol[data-steps] > li[data-step-id]:not([hidden])")).toHaveAttribute("data-step-id", "one-rs");
    await expect(page.locator('svg[data-scene] > .scene-actors [data-actor="svc"]')).toHaveAttribute("data-hidden", "");
    expect(near(await viewBox(page), start, CAMERA.minChange), log).toBe(true);
  });

  test("Next, a tracker jump back, then Next during the jump's camera move: the scene ends on the page's step", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    // 1680 wide (amended 2026-11-28): the stage is taller since the lesson-focus pass, and at 1440 its frame already
    // holds the newcomers, so the camera has no move to make there.
    await page.setViewportSize({ width: 1680, height: 900 });
    await page.goto(`${URL}#step-${NEW_TEMPLATE}`);
    await page.reload();
    await settled(page);
    // Next (new-template -> surge starts playing), 200ms later the tracker's step 2, and Next on the first frame of
    // that jump's camera move (while the surge is still playing).
    const nextDuringJump = await page.evaluate(
      (dot) =>
        new Promise<boolean>((resolve) => {
          const svg = document.querySelector("svg[data-scene]")!;
          const next = document.querySelector('[data-controls] button[data-go="next"]') as HTMLButtonElement;
          next.click();
          setTimeout(() => {
            const mo = new MutationObserver(() => {
              mo.disconnect();
              next.click();
              resolve(true);
            });
            mo.observe(svg, { attributes: true, attributeFilter: ["viewBox"] });
            (document.querySelector(`[data-tracker] button[data-step-dot="${dot}"]`) as HTMLButtonElement).click();
            setTimeout(() => resolve(false), 3000);
          }, 200);
        }),
      SERVICE,
    );
    expect(nextDuringJump, "the jump moved the camera").toBe(true);
    await settled(page);
    // [data-busy] alone is not enough here: the bug left the surge playing after the page called it settled.
    expect(await movingNow(page), "an actor still moves after the page settled").toBe(0);
    expect(await current(page)).toBe(NEW_TEMPLATE);
    const facts = await page.locator("[data-facts] [data-fact-id]").evaluateAll((els) =>
      Object.fromEntries(els.map((el) => [el.getAttribute("data-fact-id"), Number(el.querySelector("[data-value]")!.textContent)])),
    );
    expect(facts).toEqual(Object.fromEntries(lesson.facts(lesson.steps[NEW_TEMPLATE - 1]!.state).map((f) => [f.id, f.value])));
    // The scene itself: ReplicaSet b shown, none of its Pods yet.
    const actor = (id: string) => page.locator(`svg[data-scene] > .scene-actors [data-actor="${id}"]`);
    await expect(actor("rs-b")).not.toHaveAttribute("data-hidden", "");
    for (const i of [0, 1, 2]) await expect(actor(`pod-b-${i}`)).toHaveAttribute("data-hidden", "");
    expect(errors).toEqual([]);
  });

  // cycle-3 shares surge's frame (no camera move); one-rs does not, so the jump moves the camera for about 860ms first.
  for (const [target, framed] of [[CYCLE3, "in the same frame"], [FIRST, "with a camera move"]] as const) {
    test(`a tracker jump during a step's play stops the play at once, then ends on the jump's step (step ${target}, ${framed})`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(`${URL}#step-${NEW_TEMPLATE}`);
      await page.reload();
      await settled(page);
      const start = await viewBox(page);
      // Next (new-template -> surge); once an actor moves (changed on two frames in a row), the tracker's target; then
      // count the actors still moving between the frame after the click's frame and the next one.
      const counts = await page.evaluate((dot) => {
        const m = (window as unknown as { __motion: MotionProbe }).__motion;
        const nodes = m.nodes();
        const frame = () => new Promise((r) => requestAnimationFrame(r));
        return new Promise<{ before: number; after: number } | null>((resolve) => {
          (document.querySelector('[data-controls] button[data-go="next"]') as HTMLButtonElement).click();
          const t0 = performance.now();
          let prev = m.read(nodes);
          let last: number[] = [];
          const wait = async () => {
            const cur = m.read(nodes);
            const changed = m.diff(prev, cur);
            prev = cur;
            const before = changed.filter((i) => last.includes(i)).length;
            last = changed;
            if (before === 0) {
              if (performance.now() - t0 > 4000) resolve(null);
              else requestAnimationFrame(wait);
              return;
            }
            (document.querySelector(`[data-tracker] button[data-step-dot="${dot}"]`) as HTMLButtonElement).click();
            await frame(); // the click's frame
            const a = m.read(nodes);
            await frame(); // plus one
            resolve({ before, after: m.diff(a, m.read(nodes)).length });
          };
          requestAnimationFrame(wait);
        });
      }, target);
      expect(counts, "the surge started playing").not.toBeNull();
      expect(counts!.before).toBeGreaterThan(0);
      // The jump stops the play that was running and starts the path to its own step, so actors may still be moving.
      await settled(page);
      expect(await current(page)).toBe(target);
      if (target === CYCLE3) expect(near(await viewBox(page), start, 0.001)).toBe(true);
      else expect(near(await viewBox(page), start, CAMERA.minChange)).toBe(false);
      const facts = await page.locator("[data-facts] [data-fact-id]").evaluateAll((els) =>
        Object.fromEntries(els.map((el) => [el.getAttribute("data-fact-id"), Number(el.querySelector("[data-value]")!.textContent)])),
      );
      expect(facts).toEqual(Object.fromEntries(lesson.facts(lesson.steps[target - 1]!.state).map((f) => [f.id, f.value])));
      // The scene itself: cycle-3 shows every Pod of b and none of a; step 1 the reverse.
      const actor = (id: string) => page.locator(`svg[data-scene] > .scene-actors [data-actor="${id}"]`);
      const [gone, there] = target === CYCLE3 ? ["a", "b"] : ["b", "a"];
      for (const i of [0, 1, 2]) {
        await expect(actor(`pod-${gone}-${i}`)).toHaveAttribute("data-hidden", "");
        await expect(actor(`pod-${there}-${i}`)).not.toHaveAttribute("data-hidden", "");
      }
      expect(errors).toEqual([]);
    });
  }

  test("Review Focus 2: a tracker jump plays the change and ends on the target's frame", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${URL}#step-${CYCLE2}`);
    await page.reload();
    await settled(page);
    const target = await viewBox(page);
    await page.goto(`${URL}#step-1`);
    await page.reload();
    await settled(page);
    const rec = await record(page);
    await page.locator(`[data-tracker] button[data-step-dot="${CYCLE2}"]`).click();
    await settled(page);
    const { samples } = await rec.stop();
    expect(await current(page)).toBe(CYCLE2);
    const log = JSON.stringify(samples);
    expect(samples.some((s) => s.moving > 0), log).toBe(true);
    const frames = samples.map((s) => rectOf(s.vb));
    expect(frames.length, log).toBeGreaterThan(1);
    expect(near(frames.at(-1)!, target, CAMERA.minChange), log).toBe(true);
  });

  test("Review Focus 3: under reduced motion the camera cuts and the actors start at once, with no settle pause", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${URL}#step-${FIRST}`);
    await page.reload();
    await settled(page);
    const rec = await record(page);
    await page.locator('[data-controls] button[data-go="next"]').click();
    await settled(page);
    const { samples } = await rec.stop();
    expect(await current(page)).toBe(SERVICE);
    const { changes, firstMove } = timeline(samples);
    const log = JSON.stringify(samples);
    expect(changes.length, log).toBe(1); // one cut out to take in the Service
    expect(firstMove, log).toBeDefined();
    // The cut and the first actor animation land together: no settle pause. What says so is the time: within 50ms
    // of the cut, where a settle pause would add CAMERA_SETTLE_MS (120ms, seven frames or more).
    // The frame count is only a second guard, and a loose one (amended 2026-11-28, it was 2). The probe counts a node
    // as moving once it has changed on two frames running, so it sees a move a frame late; and when the browser runs
    // two animation frames close together, the opacity step between them rounds to nothing and the probe starts
    // counting again. Measured directly (a MutationObserver, 25 runs each on main and on this branch), the first actor
    // write comes 4 to 12ms after the cut on both, two frames on, every time: the page is not later, the probe is.
    expect(firstMove!.t - changes[0]!.t, log).toBeLessThanOrEqual(50);
    expect(firstMove!.frame - changes[0]!.frame, log).toBeLessThanOrEqual(4);
    expect(firstMove!.frame - changes[0]!.frame, log).toBeGreaterThanOrEqual(0);
  });

  test("Review Focus 4: Roll back, the longest step, ends within the cap and clears [data-busy]", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${URL}#step-${CYCLE3}`);
    await page.reload();
    await settled(page);
    const rec = await record(page);
    const t0 = await page.evaluate(() => {
      (document.querySelector('[data-controls] button[data-go="next"]') as HTMLButtonElement).click();
      return performance.now();
    });
    await expect(page.locator("[data-lesson][data-busy]")).toHaveCount(1);
    const cleared = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          const root = document.querySelector("[data-lesson]")!;
          const check = () => (root.hasAttribute("data-busy") ? requestAnimationFrame(check) : resolve(performance.now()));
          check();
        }),
    );
    const { samples } = await rec.stop();
    expect(await current(page)).toBe(ROLLBACK);
    const { firstMove, movesEnd } = timeline(samples);
    const log = JSON.stringify(samples);
    // The scene's own plan stays within the cap.
    expect(movesEnd!.t - firstMove!.t, log).toBeLessThanOrEqual(MAX_STEP_MS);
    // Busy covers the camera too, but nothing more: widen, settle, the plan, tighten.
    expect(cleared - t0, log).toBeLessThanOrEqual(CAMERA.zoomOutMs + CAMERA_SETTLE_MS + MAX_STEP_MS + CAMERA.zoomInMs + 500);
    // Settled for good: no phase still running, and [data-busy] stays clear.
    expect(samples.at(-1)!.moving, log).toBe(0);
    await page.waitForTimeout(500);
    await expect(page.locator("[data-lesson][data-busy]")).toHaveCount(0);
  });

  /**
   * Plays Next onto step `n` (from a page opened on the step before; step 1 is only opened) with the code panel
   * scrolled into view, and checks: the label mode, the caption list, and the reader's place. Amended 2026-11-27
   * (controller ruling; the card is now as tall as its step): a reader past the card (steps.ts readerPast) keeps the
   * code panel still and the page scrolls by the card's height change; a reader on the card keeps scrollY. It used to
   * check that neither the code panel nor the page moved, which held only while the card never changed height. One test per step: one test that played every step at two sizes spent about 37s of real-time motion, and a
   * loaded machine pushed it past its timeout while settled() waited (the report then blamed [data-busy], which was
   * still clearing normally).
   */
  async function stepOnto(page: Page, size: { width: number; height: number }, n: number, markers: boolean) {
    await page.setViewportSize(size);
    await page.goto(`${URL}#step-${Math.max(n - 1, 1)}`);
    await settled(page);
    const code = page.locator("[data-code]");
    await code.evaluate((el) => el.scrollIntoView({ block: "end" }));
    const where = () =>
      page.evaluate(() => {
        const list = document.querySelector("[data-steps]")!;
        const card = list.getBoundingClientRect();
        const li = list.querySelector(":scope > li:not([hidden])")!;
        const text = Math.max(...[...li.children].filter((c) => c.getClientRects().length).map((c) => c.getBoundingClientRect().bottom));
        let edge = 0;
        for (const el of [document.querySelector("[data-stage]"), document.querySelector('[data-region="bar"]')]) {
          const st = el && getComputedStyle(el);
          if (!el || st!.position !== "sticky" || st!.top === "auto") continue;
          const r = el.getBoundingClientRect();
          if (r.right > card.left && r.left < card.right) edge = Math.max(edge, r.bottom);
          // The bar counts only together with the stage (steps.ts judge): in landscape the stage is the other column.
          else if (el.matches("[data-stage]")) break;
        }
        // Past the card: its top above the pinned edge and under 64px (CARD_MIN_SHOWN) of its text below it.
        const past = card.top < edge && text - edge < 64;
        return { y: scrollY, code: document.querySelector("[data-code]")!.getBoundingClientRect().top, card: card.height, past };
      });
    const start = await where();
    const svg = page.locator("svg[data-scene]");
    const captions = page.locator("[data-captions]");
    if (n > 1) {
      await page.locator('[data-controls] button[data-go="next"]').click();
      await settled(page);
    }
    if (markers) {
      await expect(svg).toHaveAttribute("data-small-labels", "");
      await expect(captions).toBeVisible();
    } else {
      await expect(svg).not.toHaveAttribute("data-small-labels", "");
      await expect(captions).toBeHidden();
      // Real stickers: every shown sticker's text renders at 12px or more.
      const smallest = await svg.evaluate((el) =>
        Math.min(
          ...[...el.querySelectorAll<SVGTextElement>(":scope > .scene-actors [data-actor]:not([data-hidden]) .sticker text")].map((t) => {
            const m = t.getScreenCTM()!;
            return parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.a, m.b);
          }),
        ),
      );
      expect(smallest).toBeGreaterThanOrEqual(12);
    }
    const end = await where();
    const log = JSON.stringify({ start, end });
    if (start.past) {
      expect(Math.abs(end.code - start.code), log).toBeLessThanOrEqual(1);
      expect(Math.abs(end.y - start.y - (end.card - start.card)), log).toBeLessThanOrEqual(1);
    } else {
      // The reader stays put, or (a step change that finds the card's top under the pinned stage) the page brings the
      // new card's top back under it: never further down. Amended 2026-11-28 for the taller pinned stage.
      expect(end.y, log).toBeLessThanOrEqual(start.y);
    }
  }

  for (const size of [
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
  ]) {
    for (let n = 1; n <= TOTAL; n++) {
      test(`${size.width}x${size.height} step ${n}: real stickers, no caption list and no room kept for it`, async ({ page }) => {
        await stepOnto(page, size, n, false);
        // Nothing between the stage and the tracker but the column's own gap: the hidden caption list keeps no room.
        // (Amended 2026-11-28: this measured from the tracker to the code panel, which the step card now sits between.)
        const gap = await page.evaluate(
          () => document.querySelector('[data-region="tracker"]')!.getBoundingClientRect().top - document.querySelector("[data-stage]")!.getBoundingClientRect().bottom,
        );
        expect(gap).toBeLessThanOrEqual(24);
        expect(await page.locator("[data-stage]").evaluate((el) => getComputedStyle(el).getPropertyValue("--key-row").trim())).toBe("0px");
      });
    }
  }

  for (let n = 1; n <= TOTAL; n++) {
    test(`480x320 step ${n}: markers and the caption list`, async ({ page }) => {
      await stepOnto(page, { width: 480, height: 320 }, n, true);
    });
  }

  test("Review Focus 2: five quick Nexts end on cycle-2 with its frame, text and facts", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${URL}#step-${CYCLE2}`);
    await settled(page);
    const fresh = await viewBox(page);

    await page.goto(`${URL}#step-${CYCLE2 - 5}`);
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

test.describe("phone framing", () => {
  test("390x844 step 1: the actors fill at least 60% of the stage's height, with no empty floor under them", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${URL}#step-1`);
    await settled(page);
    const m = await page.evaluate(() => {
      const svg = document.querySelector("svg[data-scene]")!.getBoundingClientRect();
      const stage = document.querySelector("[data-stage]")!.getBoundingClientRect();
      let top = Infinity;
      let bottom = -Infinity;
      // What the stage shows of each shown actor, stickers included (clipped to the scene's box).
      for (const a of document.querySelectorAll("svg[data-scene] > .scene-actors [data-actor]:not([data-hidden])")) {
        const r = a.getBoundingClientRect();
        if (!r.height) continue;
        top = Math.min(top, Math.max(r.top, svg.top));
        bottom = Math.max(bottom, Math.min(r.bottom, svg.bottom));
      }
      return { fill: (bottom - top) / stage.height, floor: (svg.bottom - bottom) / svg.height };
    });
    expect(m.fill, JSON.stringify(m)).toBeGreaterThanOrEqual(0.6);
    expect(m.floor, JSON.stringify(m)).toBeLessThanOrEqual(0.25);
  });

  test("390x844: the boosted stamp stays inside the stage", async ({ page }) => {
    // On a phone the revision stamp grows (--stamp-boost) so its text stays 12px or more; it grows rightwards from its
    // left edge, and the camera frames it at that size.
    await page.setViewportSize({ width: 390, height: 844 });
    const seen: { step: number; boost: string; face: Rect; stage: Rect }[] = [];
    for (let n = 1; n <= TOTAL; n++) {
      await page.goto(`${URL}#step-${n}`);
      await page.reload();
      await settled(page);
      const got = await page.evaluate(() => {
        const svg = document.querySelector<SVGSVGElement>("svg[data-scene]")!;
        const box = (r: DOMRect) => ({ x: r.left, y: r.top, w: r.width, h: r.height });
        const faces = [...svg.querySelectorAll(":scope > .scene-actors .stamp:not([data-hidden]) .stamp-face")];
        return {
          boost: svg.style.getPropertyValue("--stamp-boost"),
          stage: box(svg.getBoundingClientRect()),
          faces: faces.map((f) => box(f.getBoundingClientRect())),
        };
      });
      for (const face of got.faces) seen.push({ step: n, boost: got.boost, face, stage: got.stage });
    }
    const log = JSON.stringify(seen);
    expect(seen.length, log).toBeGreaterThan(0);
    expect(Number(seen[0]!.boost), log).toBeGreaterThan(1); // the stamp is boosted at this width
    for (const { face, stage } of seen) {
      expect(face.x, log).toBeGreaterThanOrEqual(stage.x - 0.5);
      expect(face.y, log).toBeGreaterThanOrEqual(stage.y - 0.5);
      expect(face.x + face.w, log).toBeLessThanOrEqual(stage.x + stage.w + 0.5);
      expect(face.y + face.h, log).toBeLessThanOrEqual(stage.y + stage.h + 0.5);
    }
  });

  // One test per step: the Service's first step is opened; each later one is played onto (a hash change) from the
  // step before, as a walk through them did.
  for (let n = SERVICE; n <= TOTAL; n++) {
    test(`360x780 step ${n}: the Service sticker never covers the Service's top face and has no blank line under its addresses`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 780 });
      if (n > SERVICE) {
        await page.goto(`${URL}#step-${n - 1}`);
        await settled(page);
      }
      await page.goto(`${URL}#step-${n}`);
      await settled(page);
      await expect(page.locator("svg[data-scene]")).not.toHaveAttribute("data-small-labels", "");
      const m = await page.evaluate(() => {
        const svc = document.querySelector('svg[data-scene] > .scene-actors [data-actor="svc"]')!;
        const box = (el: Element) => el.getBoundingClientRect();
        const subs = [...svc.querySelectorAll(".sticker--svc .sticker-sub")];
        const shown = subs.filter((t) => t.textContent);
        return {
          topFace: box(svc.querySelector(".face-top")!).bottom,
          sticker: box(svc.querySelector(".sticker--svc .sticker-face")!).top,
          lines: shown.length,
          // From the last address down to the sticker's bottom edge, and one line's pitch.
          under: box(svc.querySelector(".sticker--svc .sticker-face")!).bottom - box(shown.at(-1)!).bottom,
          pitch: box(subs[1]!).top - box(subs[0]!).top,
        };
      });
      expect(m.sticker, `step ${n}: ${JSON.stringify(m)}`).toBeGreaterThanOrEqual(m.topFace - 0.5);
      expect(m.lines, `step ${n}`).toBe(3);
      expect(m.under, `step ${n}: ${JSON.stringify(m)}`).toBeLessThan(m.pitch);
    });
  }
});
