import { test, expect, type Page } from "@playwright/test";
import { chapters } from "../../src/curriculum/chapters";
import { lessonPath } from "../../src/curriculum/urls";

/*
 * What a camera frame and a step's phases cost on a phone (per-frame fixes): a camera frame writes the
 * viewBox, the floor fade and marker sizes only, with no layout reads; a step's DOM work never makes a long task, even
 * on a 4x slower CPU.
 */
const chapter = chapters.find((c) => c.id === "04")!;
const URL = lessonPath(chapter, chapter.lessons.find((l) => l.id === "4.4")!);

type Probe = { reads: number; vb: { reads: number; t: number; vb: string }[]; long: number[] };

/** Frames of one camera move come every frame or so; a pause longer than this (the hold, a play) starts a new move. */
const MOVE_GAP_MS = 120;

/** [data-busy] cleared, read with a plain attribute query (no counted read, no Playwright style probe). */
const idle = (page: Page) =>
  page.waitForFunction(() => !!document.querySelector("[data-lesson][data-ready]") && !document.querySelector("[data-lesson][data-busy]"), null, {
    timeout: 20_000,
  });

/**
 * Counts every layout read the page makes (w.__probe.reads); each viewBox change is logged with the count at that
 * moment. Installed before the page's scripts.
 */
function readProbe() {
  const w = window as unknown as { __probe: Probe };
  w.__probe = { reads: 0, vb: [], long: [] };
  const wrap = (proto: object, name: string) => {
    const d = Object.getOwnPropertyDescriptor(proto, name)!;
    if (d.get) {
      const get = d.get;
      Object.defineProperty(proto, name, {
        ...d,
        get(this: unknown) {
          w.__probe.reads++;
          return get.call(this);
        },
      });
    } else {
      const fn = d.value as (...a: unknown[]) => unknown;
      Object.defineProperty(proto, name, {
        ...d,
        value(this: unknown, ...a: unknown[]) {
          w.__probe.reads++;
          return fn.apply(this, a);
        },
      });
    }
  };
  wrap(SVGGraphicsElement.prototype, "getScreenCTM");
  wrap(SVGGraphicsElement.prototype, "getBBox");
  wrap(Element.prototype, "getBoundingClientRect");
  wrap(Element.prototype, "clientWidth");
  wrap(Element.prototype, "clientHeight");
  wrap(HTMLElement.prototype, "offsetWidth");
  wrap(HTMLElement.prototype, "offsetHeight");
  const gcs = window.getComputedStyle;
  window.getComputedStyle = function (...a: Parameters<typeof gcs>) {
    w.__probe.reads++;
    return gcs.apply(window, a);
  };
  document.addEventListener("DOMContentLoaded", () => {
    const svg = document.querySelector("svg[data-scene]")!;
    new MutationObserver((records) => {
      for (const _ of records) w.__probe.vb.push({ reads: w.__probe.reads, t: performance.now(), vb: svg.getAttribute("viewBox")! });
    }).observe(svg, { attributes: true, attributeFilter: ["viewBox"] });
  });
}

test.use({ viewport: { width: 390, height: 844 } });

test("the scene has no measuring copy", async ({ page }) => {
  // The camera frames a step from declared geometry (src/engine/bounds.ts): the scene holds only the live actors.
  await page.goto(`${URL}#step-1`);
  await expect(page.locator("[data-lesson][data-ready]")).toBeAttached();
  const scene = await page.locator("svg[data-scene]").evaluate((svg) => ({
    measure: svg.querySelectorAll(".scene-measure").length,
    nodes: svg.querySelectorAll("*").length,
  }));
  expect(scene.measure).toBe(0);
  // A copy would double the count (555 on this lesson). A block is about nine nodes, five of them its shadow.
  expect(scene.nodes, JSON.stringify(scene)).toBeLessThan(620);
});

test("390x844: a camera move does no layout reads", async ({ page }) => {
  // Every layout read a camera frame could make counts; each viewBox change is logged with the count at that moment.
  await page.addInitScript(readProbe);
  // Forward and back over the pairs where the camera moves. A step that plays can make two moves, the widen before it
  // and the tighten after it (when something left); the phase flush, which reads, runs between them while the scene
  // plays, so the log is cut into moves at each pause and every move is checked on its own. (In lesson 4.4 every move
  // so far is a single pan, framed whole before the play; a later lesson's tighten is covered the same way.)
  const moves: { pair: string; frames: number; reads: number }[] = [];
  await page.goto(`${URL}#step-1`);
  await idle(page);
  for (const [go, pair] of [["next", "1->2"], ["next", "2->3"], ["back", "3->2"], ["back", "2->1"]] as const) {
    await page.evaluate(() => {
      (window as unknown as { __probe: Probe }).__probe.vb = [];
    });
    await page.locator(`[data-controls] button[data-go="${go}"]`).click();
    await idle(page);
    const { vb } = await page.evaluate(() => (window as unknown as { __probe: Probe }).__probe);
    const cut: Probe["vb"][] = [];
    for (const f of vb) {
      if (!cut.length || f.t - cut.at(-1)!.at(-1)!.t > MOVE_GAP_MS) cut.push([]);
      cut.at(-1)!.push(f);
    }
    // The first frame of a move may follow the move's own set-up; every frame after it reads nothing.
    for (const m of cut) moves.push({ pair, frames: m.length, reads: m.length > 1 ? m.at(-1)!.reads - m[1]!.reads : 0 });
  }
  const log = JSON.stringify(moves);
  expect(moves.filter((m) => m.frames >= 3).length, log).toBeGreaterThanOrEqual(4); // the camera moved, over several frames
  for (const m of moves) expect(m.reads, log).toBe(0);
});

/**
 * Counts the layout reads of each phase flush (stage/director.ts flush): a requestAnimationFrame callback that writes
 * the facts strip or the caption list. Mutations made outside a callback are dropped before it runs, so only the
 * callback's own writes mark it. Installed after readProbe.
 */
function flushProbe() {
  const w = window as unknown as { __probe: Probe; __flushes: number[] };
  w.__flushes = [];
  let mo: MutationObserver | null = null;
  document.addEventListener("DOMContentLoaded", () => {
    mo = new MutationObserver(() => {});
    for (const el of document.querySelectorAll("[data-facts], [data-captions]")) {
      mo.observe(el, { subtree: true, childList: true, characterData: true, attributes: true });
    }
  });
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb: FrameRequestCallback) =>
    raf((t) => {
      mo?.takeRecords();
      const before = w.__probe.reads;
      try {
        cb(t);
      } finally {
        if (mo?.takeRecords().length) w.__flushes.push(w.__probe.reads - before);
      }
    });
}

test.describe("markers mode", () => {
  test.use({ viewport: { width: 480, height: 320 }, isMobile: true, hasTouch: true });

  test("480x320 (markers mode): a phase flush does no layout reads", async ({ page }) => {
    await page.addInitScript(readProbe);
    await page.addInitScript(flushProbe);
    await page.goto(`${URL}#step-2`);
    await idle(page);
    await expect(page.locator("svg[data-scene]")).toHaveAttribute("data-small-labels", "");
    await expect(page.locator("[data-captions]")).toBeVisible();
    const flushes: Record<string, number[]> = {};
    const next = page.locator('[data-controls] button[data-go="next"]');
    for (const [pair, measured] of [["2->3", true], ["3->4", false], ["4->5", true]] as const) {
      await page.evaluate(() => {
        (window as unknown as { __flushes: number[] }).__flushes = [];
      });
      await next.click();
      await idle(page);
      if (measured) flushes[pair] = await page.evaluate(() => (window as unknown as { __flushes: number[] }).__flushes);
    }
    const log = JSON.stringify(flushes);
    for (const reads of Object.values(flushes)) {
      expect(reads.length, log).toBeGreaterThan(0); // the step's phases were flushed
      for (const n of reads) expect(n, log).toBe(0);
    }
  });
});

// Load-sensitive (a busy machine makes its own long tasks): tagged @quiet, so it runs in playwright.config.ts's "quiet"
// project, which `pnpm e2e` and `pnpm check` run on its own after the rest of the suite.
test("4x CPU: no long task over 50ms while steps play", { tag: "@quiet" }, async ({ page }) => {
  test.slow(); // three page loads, each step played on a throttled CPU
  const cdp = await page.context().newCDPSession(page);
  const long: { step: string; durations: number[] }[] = [];
  for (const from of [1, 3, 5]) {
    await page.goto(`${URL}#step-${from}`);
    await page.reload();
    await idle(page);
    await page.evaluate(() => document.fonts.ready);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.evaluate(() => {
      const w = window as unknown as { __long: number[] };
      w.__long = [];
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) w.__long.push(e.duration);
      }).observe({ type: "longtask" });
    });
    // Clicked from inside the page, in a task of its own: Playwright's mouse runs its hit check on the throttled CPU too,
    // up to 28ms in the same task as the click, and the test would count it as the page's.
    await page.evaluate(
      () =>
        new Promise<void>((done) =>
          setTimeout(() => {
            document.querySelector<HTMLElement>('[data-controls] button[data-go="next"]')!.click();
            done();
          }, 50),
        ),
    );
    await idle(page);
    // Long task entries are delivered after their task: let two frames pass.
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const durations = await page.evaluate(() => (window as unknown as { __long: number[] }).__long.map((d) => Math.round(d)));
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    expect(await page.locator('[data-tracker] button[data-step-dot][aria-current="step"]').getAttribute("data-step-dot")).toBe(String(from + 1));
    long.push({ step: `${from} -> ${from + 1}`, durations });
  }
  console.log(`frame-cost @390x844, CPU 4x, long tasks: ${JSON.stringify(long)}`);
  for (const { step, durations } of long) expect(Math.max(0, ...durations), `${step}: ${JSON.stringify(long)}`).toBeLessThanOrEqual(50);
});
