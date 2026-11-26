import { test, expect, type Page } from "@playwright/test";
import { chapters } from "../../src/curriculum/chapters";
import { lessonPath } from "../../src/curriculum/urls";

/*
 * What a camera frame and a step's phases cost on a phone (spec "Engine", per-frame fixes): a camera frame writes the
 * viewBox, the floor fade and marker sizes only, with no layout reads; a step's DOM work never makes a long task, even
 * on a 4x slower CPU.
 */
const chapter = chapters.find((c) => c.id === "04")!;
const URL = lessonPath(chapter, chapter.lessons.find((l) => l.id === "4.4")!);

type Probe = { reads: number; vb: { reads: number; vb: string }[]; long: number[] };

/** [data-busy] cleared, read with a plain attribute query (no counted read, no Playwright style probe). */
const idle = (page: Page) =>
  page.waitForFunction(() => !!document.querySelector("[data-lesson][data-ready]") && !document.querySelector("[data-lesson][data-busy]"), null, {
    timeout: 20_000,
  });

test.use({ viewport: { width: 390, height: 844 } });

test("390x844: a camera move does no layout reads", async ({ page }) => {
  // Every layout read a camera frame could make counts; each viewBox change is logged with the count at that moment.
  await page.addInitScript(() => {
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
        for (const _ of records) w.__probe.vb.push({ reads: w.__probe.reads, vb: svg.getAttribute("viewBox")! });
      }).observe(svg, { attributes: true, attributeFilter: ["viewBox"] });
    });
  });
  await page.goto(`${URL}#step-1`);
  await idle(page);
  await page.evaluate(() => {
    (window as unknown as { __probe: Probe }).__probe.vb = [];
  });
  await page.locator('[data-controls] button[data-go="next"]').click();
  await idle(page);
  const { vb } = await page.evaluate(() => (window as unknown as { __probe: Probe }).__probe);
  const log = JSON.stringify(vb);
  expect(vb.length, log).toBeGreaterThanOrEqual(3); // the camera moved, over several frames
  // The first frame may follow the move's own set-up; every frame after it reads nothing.
  expect(vb.at(-1)!.reads - vb[1]!.reads, log).toBe(0);
});

test("4x CPU: no long task over 50ms while steps play", async ({ page }) => {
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
    await page.locator('[data-controls] button[data-go="next"]').click();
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
