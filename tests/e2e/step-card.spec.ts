import { test, expect, type Browser, type Page } from "@playwright/test";
import { chapters } from "../../src/curriculum/chapters";
import { lessonPath } from "../../src/curriculum/urls";

/*
 * The step card is as tall as its current step (owner request, 2026-11-27; it replaces "the card is as tall as its
 * longest step and never changes height while stepping"). Only the current step is in flow; the others sit at the
 * card's top, out of flow. A step change eases the card's height over the swap, with the outgoing step held at the
 * card's top; reduced motion snaps it.
 *
 * Before (045f46e, reduced motion, settled; blank = the card's bottom minus the step's lowest child, its bottom padding
 * and border), lesson 4.4:
 *
 *   Viewport          Card height (every step)   Blank per step 1..9 (px)                         Worst
 *   390x844 touch     909                        284, 146, 213, 366, 1, 459, 365, 332, 102        459 (step 6)
 *   768x1024 touch    594                        136, 92, 113, 290, 1, 241, 241, 171, 149         290 (step 4)
 *   1440x900 rail     464 (the cap)              steps 4, 6, 7: 91, 93, 70; the rest scroll       93 (step 6)
 */
const chapter = chapters.find((c) => c.id === "04")!;
const URL = lessonPath(chapter, chapter.lessons.find((l) => l.id === "4.4")!);
/** Step 5 (ready-retire) is 4.4's tallest step and step 6 (cycle-2) its shortest at 390x844. */
const TALL = 5;
const SHORT = 6;
/** The card's height change runs over the swap (cards/steps.ts SWAP_MS, 430ms); sampled a little longer. */
const SAMPLE_MS = 600;
/** Kept clear under the code box (cards/code.ts CODE_TAIL). */
const CODE_TAIL = 13;

const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
const TABLET = { viewport: { width: 768, height: 1024 }, hasTouch: true };
const DESKTOP = { viewport: { width: 1440, height: 900 } };

async function ready(page: Page) {
  await page.waitForFunction(
    () => !!document.querySelector("[data-lesson][data-ready]") && !document.querySelector("[data-lesson][data-busy]"),
    null,
    { timeout: 20_000 },
  );
}

/** Opens step n on a fresh load (a hash change alone would step to it with motion). */
async function open(page: Page, n: number) {
  await page.goto(`${URL}#step-${n}`);
  await page.reload();
  await ready(page);
}

async function newPage(browser: Browser, baseURL: string | undefined, opts: object, reducedMotion: "reduce" | "no-preference") {
  const context = await browser.newContext({ baseURL, reducedMotion, ...opts });
  return { context, page: await context.newPage() };
}

/**
 * The current step and the card around it: `blank` is the card's bottom minus (the step's lowest laid-out child
 * bottom + the step's padding-bottom + border-bottom-width); `scrolls` when the step scrolls inside itself (from 900px);
 * `box` is the step's own border box height (clientHeight plus borders).
 */
const card = (page: Page) =>
  page.evaluate(() => {
    const list = document.querySelector("[data-steps]")!;
    const li = list.querySelector<HTMLElement>(":scope > li:not([hidden])")!;
    const s = getComputedStyle(li);
    const kids = [...li.children].filter((c) => c.getClientRects().length);
    const low = Math.max(...kids.map((c) => c.getBoundingClientRect().bottom));
    const r = list.getBoundingClientRect();
    return {
      list: r.height,
      blank: r.bottom - (low + parseFloat(s.paddingBottom) + parseFloat(s.borderBottomWidth)),
      scrolls: li.scrollHeight > li.clientHeight + 1,
      box: li.clientHeight + parseFloat(s.borderTopWidth) + parseFloat(s.borderBottomWidth),
    };
  });

type Frame = { t: number; h: number; off: number | null; resizing: boolean };

/**
 * Presses Back or Next inside the page and samples, on every animation frame until SAMPLE_MS: the card's height, the
 * outgoing step's top minus the card's top (null once it is gone), and whether the card is still resizing.
 */
const stepAndSample = (page: Page, go: "next" | "back") =>
  page.evaluate(
    ({ go, ms }) =>
      new Promise<Frame[]>((done) => {
        const list = document.querySelector("[data-steps]")!;
        const frames: Frame[] = [];
        const sample = (t0: number) => {
          const r = list.getBoundingClientRect();
          const out = list.querySelector(":scope > li[data-leaving]");
          frames.push({
            t: performance.now() - t0,
            h: r.height,
            off: out ? out.getBoundingClientRect().top - r.top : null,
            resizing: list.hasAttribute("data-resizing"),
          });
        };
        document.querySelector<HTMLButtonElement>(`[data-controls] button[data-go="${go}"]`)!.click();
        const t0 = performance.now();
        const tick = () => {
          sample(t0);
          if (performance.now() - t0 < ms) requestAnimationFrame(tick);
          else done(frames);
        };
        requestAnimationFrame(tick);
      }),
    { go, ms: SAMPLE_MS },
  );

/** The frames ease from `from` to `to`: monotonic, at least 3 heights between, no frame over 40% of the change. */
function expectEase(frames: Frame[], from: number, to: number) {
  const log = JSON.stringify({ from, to, frames });
  const total = Math.abs(to - from);
  expect(total, log).toBeGreaterThan(100);
  const dir = Math.sign(to - from);
  let prev = from;
  for (const f of frames) {
    expect((f.h - prev) * dir, log).toBeGreaterThanOrEqual(-0.5);
    expect(Math.abs(f.h - prev), log).toBeLessThanOrEqual(0.4 * total);
    prev = f.h;
  }
  const lo = Math.min(from, to) + 1;
  const hi = Math.max(from, to) - 1;
  const between = new Set(frames.filter((f) => f.h > lo && f.h < hi).map((f) => Math.round(f.h)));
  expect(between.size, log).toBeGreaterThanOrEqual(3);
  for (const f of frames) if (f.off !== null) expect(Math.abs(f.off), log).toBeLessThanOrEqual(0.5);
  expect(frames.some((f) => f.off !== null), log).toBe(true);
  expect(Math.abs(frames.at(-1)!.h - to), log).toBeLessThanOrEqual(1);
  expect(frames.at(-1)!.resizing, log).toBe(false);
}

test("the card ends with its step at 390x844, 768x1024 and 1440x900", async ({ browser, baseURL }) => {
  test.setTimeout(180_000);
  for (const [name, opts] of [["390x844", PHONE], ["768x1024", TABLET], ["1440x900", DESKTOP]] as const) {
    const { context, page } = await newPage(browser, baseURL, opts, "reduce");
    const total = await (async () => {
      await open(page, 1);
      return page.locator("ol[data-steps] > li[data-step-id]").count();
    })();
    for (let n = 1; n <= total; n++) {
      if (n > 1) await open(page, n);
      const m = await card(page);
      const log = `${name} step ${n}: ${JSON.stringify(m)}`;
      if (m.scrolls) expect(Math.abs(m.list - m.box), log).toBeLessThanOrEqual(1);
      else expect(m.blank, log).toBeLessThanOrEqual(1);
    }
    await context.close();
  }
});

test("a step change eases the card's height and the outgoing step stays put", async ({ browser, baseURL }) => {
  const { context, page } = await newPage(browser, baseURL, PHONE, "no-preference");
  await open(page, TALL);
  const tall = await card(page);
  const short = await page.locator(`ol[data-steps] > li:nth-child(${SHORT})`).evaluate((li) => (li as HTMLElement).offsetHeight);
  const down = await stepAndSample(page, "next");
  expectEase(down, tall.list, short);
  await ready(page);
  const after = await card(page);
  expect(Math.abs(after.list - short), JSON.stringify(after)).toBeLessThanOrEqual(1);
  expect(after.blank, JSON.stringify(after)).toBeLessThanOrEqual(1);
  await expect(page.locator("[data-steps]")).not.toHaveAttribute("data-resizing");
  // And back, 6 to 5: the card grows the same way.
  const up = await stepAndSample(page, "back");
  expectEase(up, after.list, tall.list);
  await ready(page);
  const back = await card(page);
  expect(back.blank, JSON.stringify(back)).toBeLessThanOrEqual(1);
  await expect(page.locator("[data-steps]")).not.toHaveAttribute("data-resizing");
  await context.close();
});

test("stepping again mid-change starts from the height on screen", async ({ browser, baseURL }) => {
  const { context, page } = await newPage(browser, baseURL, PHONE, "no-preference");
  await open(page, TALL);
  const r = await page.evaluate(
    () =>
      new Promise<{ before: number; after: number; first: number }>((done) => {
        const list = document.querySelector("[data-steps]")!;
        const next = document.querySelector<HTMLButtonElement>('[data-controls] button[data-go="next"]')!;
        const first = list.getBoundingClientRect().height;
        next.click();
        const t0 = performance.now();
        let before = NaN;
        const tick = () => {
          const h = list.getBoundingClientRect().height;
          if (Number.isNaN(before)) {
            if (performance.now() - t0 < 120) return requestAnimationFrame(tick);
            // The last height on screen before the second press; the press, then the next frame's height.
            before = h;
            next.click();
            return requestAnimationFrame(tick);
          }
          done({ before, after: h, first });
        };
        requestAnimationFrame(tick);
      }),
  );
  // The first change was under way (the card was neither where it started nor where the second step ends).
  expect(Math.abs(r.before - r.first), JSON.stringify(r)).toBeGreaterThan(2);
  expect(Math.abs(r.after - r.before), JSON.stringify(r)).toBeLessThanOrEqual(2);
  await context.close();
});

// At 390x844 (the brief's case) and in the rail at 1440x900, where the card's own observer and the code card's would
// read layout on every frame of the change if they were not held until it ends (step 5 fills the cap, step 6 does not).
for (const [name, opts] of [["390x844", PHONE], ["1440x900", DESKTOP]] as const) {
  test(`${name}: no layout reads while the card resizes`, async ({ browser, baseURL }) => {
    const { context, page } = await newPage(browser, baseURL, opts, "no-preference");
    // The read-counting probe of frame-cost.spec.ts: every layout read a frame could make counts.
    await page.addInitScript(() => {
      const w = window as unknown as { __reads: number };
      w.__reads = 0;
      const wrap = (proto: object, name: string) => {
        const d = Object.getOwnPropertyDescriptor(proto, name)!;
        if (d.get) {
          const get = d.get;
          Object.defineProperty(proto, name, {
            ...d,
            get(this: unknown) {
              w.__reads++;
              return get.call(this);
            },
          });
        } else {
          const fn = d.value as (...a: unknown[]) => unknown;
          Object.defineProperty(proto, name, {
            ...d,
            value(this: unknown, ...a: unknown[]) {
              w.__reads++;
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
        w.__reads++;
        return gcs.apply(window, a);
      };
    });
    await open(page, TALL);
    const r = await page.evaluate(
      () =>
        new Promise<{ start: number; end: number; frames: number; resized: boolean }>((done) => {
          const w = window as unknown as { __reads: number };
          const list = document.querySelector("[data-steps]")!;
          document.querySelector<HTMLButtonElement>('[data-controls] button[data-go="next"]')!.click();
          const resized = list.hasAttribute("data-resizing");
          let frame = 0;
          let start = 0;
          let end = 0;
          const tick = () => {
            frame++;
            if (frame === 2) start = w.__reads;
            // Attribute queries are not layout reads. The count stops at the last frame still resizing: once the
            // change ends (between that frame and the next), the code box refits and the step's scroll box is read
            // again, once, as designed.
            const resizing = list.hasAttribute("data-resizing");
            if (frame >= 2 && resizing) end = w.__reads;
            if (frame < 2 || resizing) return requestAnimationFrame(tick);
            done({ start, end, frames: frame, resized });
          };
          requestAnimationFrame(tick);
        }),
    );
    expect(r.resized, JSON.stringify(r)).toBe(true);
    expect(r.frames, JSON.stringify(r)).toBeGreaterThanOrEqual(10);
    expect(r.end - r.start, JSON.stringify(r)).toBe(0);
    await context.close();
  });
}

test("reduced motion: the height snaps and the steps cross-fade", async ({ browser, baseURL }) => {
  const { context, page } = await newPage(browser, baseURL, PHONE, "reduce");
  await open(page, TALL);
  const r = await page.evaluate(
    () =>
      new Promise<{ own: number; fade: string | null; h: number; box: number }>((done) => {
        const list = document.querySelector<HTMLElement>("[data-steps]")!;
        document.querySelector<HTMLButtonElement>('[data-controls] button[data-go="next"]')!.click();
        const own = list.getAnimations().length;
        const fade = list.querySelector<HTMLElement>(":scope > li:not([hidden])")!.dataset.fade ?? null;
        requestAnimationFrame(() => {
          const li = list.querySelector<HTMLElement>(":scope > li:not([hidden])")!;
          done({ own, fade, h: list.getBoundingClientRect().height, box: li.offsetHeight });
        });
      }),
  );
  expect(r.own, JSON.stringify(r)).toBe(0);
  expect(r.fade, JSON.stringify(r)).toBe("in");
  expect(Math.abs(r.h - r.box), JSON.stringify(r)).toBeLessThanOrEqual(1);
  await expect(page.locator("[data-steps]")).not.toHaveAttribute("data-resizing");
  await context.close();
});

test("hidden steps stay inert and the no-JS reading is unchanged", async ({ browser, baseURL }) => {
  const { context, page } = await newPage(browser, baseURL, PHONE, "no-preference");
  await open(page, TALL);
  const others = await page.locator("ol[data-steps] > li[data-step-id]").evaluateAll((items) =>
    items.filter((li) => !(li as HTMLElement).hidden).length === 1
      ? items.filter((li) => (li as HTMLElement).hidden).map((li) => ({ inert: (li as HTMLElement).inert, aria: li.getAttribute("aria-hidden") }))
      : null,
  );
  expect(others).not.toBeNull();
  expect(others!.length).toBeGreaterThan(0);
  for (const o of others!) expect(o).toEqual({ inert: true, aria: "true" });
  await context.close();
  const noJs = await browser.newContext({ baseURL, javaScriptEnabled: false, ...PHONE });
  const plain = await noJs.newPage();
  await plain.goto(URL);
  const steps = await plain.locator("ol[data-steps] > li[data-step-id]").evaluateAll((items) =>
    items.map((li) => {
      const s = getComputedStyle(li);
      return { position: s.position, visibility: s.visibility };
    }),
  );
  expect(steps.length).toBeGreaterThan(1);
  for (const s of steps) expect(s).toEqual({ position: "static", visibility: "visible" });
  await noJs.close();
});

test("1440x900: the code box refits after the card changes height", async ({ browser, baseURL }) => {
  const { context, page } = await newPage(browser, baseURL, DESKTOP, "no-preference");
  await open(page, TALL);
  const code = () =>
    page.evaluate(() => ({
      h: document.querySelector("[data-code]")!.getBoundingClientRect().height,
      bottom: document.querySelector("[data-code]")!.getBoundingClientRect().bottom,
      rail: document.querySelector('[data-region="rail"]')!.getBoundingClientRect().bottom,
    }));
  const before = await code();
  const cardBefore = await card(page);
  await page.locator('[data-controls] button[data-go="next"]').click();
  await expect(page.locator("[data-steps]")).not.toHaveAttribute("data-resizing", /.*/, { timeout: 2000 });
  await ready(page);
  const cardAfter = await card(page);
  // The card gave room back: step 6 fits the rail's card with room to spare, step 5 fills the cap.
  expect(cardAfter.list, JSON.stringify({ cardBefore, cardAfter })).toBeLessThan(cardBefore.list - 20);
  await expect.poll(async () => (await code()).h, JSON.stringify(before)).toBeGreaterThan(before.h);
  const after = await code();
  expect(after.bottom, JSON.stringify({ before, after })).toBeLessThanOrEqual(after.rail - CODE_TAIL + 0.5);
  await context.close();
});
