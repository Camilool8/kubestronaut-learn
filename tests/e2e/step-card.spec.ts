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

type Frame = { t: number; y: number; off: number | null; resizing: boolean; props: string[] };

/**
 * Presses Back or Next inside the page and samples, on every animation frame until SAMPLE_MS: the code panel's top
 * (the compositor FLIP moves it; the card's own height snaps), the outgoing step's top minus the card's top, and
 * whether the card is still resizing.
 */
const stepAndSample = (page: Page, go: "next" | "back") =>
  page.evaluate(
    ({ go, ms }) =>
      new Promise<Frame[]>((done) => {
        const list = document.querySelector("[data-steps]")!;
        const panel = document.querySelector(".code-panel")!;
        const frames: Frame[] = [];
        const sample = (t0: number) => {
          const r = list.getBoundingClientRect();
          const out = list.querySelector(":scope > li[data-leaving]");
          const props = [...list.getAnimations(), ...panel.getAnimations()].flatMap((a) =>
            ((a.effect as KeyframeEffect | null)?.getKeyframes() ?? []).flatMap((f) => Object.keys(f)),
          );
          frames.push({
            t: performance.now() - t0,
            y: panel.getBoundingClientRect().top,
            off: out ? out.getBoundingClientRect().top - r.top : null,
            resizing: list.hasAttribute("data-resizing"),
            props,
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

/** The code panel eases from `from` to `to`: monotonic, at least 3 positions between, no frame over 40% of the change. */
function expectEase(frames: Frame[], from: number, to: number) {
  const log = JSON.stringify({ from, to, frames });
  const total = Math.abs(to - from);
  expect(total, log).toBeGreaterThan(40);
  const dir = Math.sign(to - from);
  let prev = from;
  for (const f of frames) {
    expect((f.y - prev) * dir, log).toBeGreaterThanOrEqual(-1);
    expect(Math.abs(f.y - prev), log).toBeLessThanOrEqual(0.4 * total + 1);
    prev = f.y;
  }
  const lo = Math.min(from, to) + 1;
  const hi = Math.max(from, to) - 1;
  const between = new Set(frames.filter((f) => f.y > lo && f.y < hi).map((f) => Math.round(f.y)));
  expect(between.size, log).toBeGreaterThanOrEqual(3);
  for (const f of frames) if (f.off !== null) expect(Math.abs(f.off), log).toBeLessThanOrEqual(0.5);
  expect(frames.some((f) => f.off !== null), log).toBe(true);
  expect(Math.abs(frames.at(-1)!.y - to), log).toBeLessThanOrEqual(1);
  expect(frames.at(-1)!.resizing, log).toBe(false);
  const dirty = frames.flatMap((f) => f.props).filter((p) => p === "blockSize" || p === "height");
  expect(dirty, log).toEqual([]);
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

test("a step change eases what follows the card, and the card ends on its step", async ({ browser, baseURL }) => {
  const { context, page } = await newPage(browser, baseURL, PHONE, "no-preference");
  await open(page, TALL);
  const tall = await card(page);
  const fromTop = await page.locator(".code-panel").evaluate((el) => el.getBoundingClientRect().top);
  const down = await stepAndSample(page, "next");
  await ready(page);
  const after = await card(page);
  const toTop = await page.locator(".code-panel").evaluate((el) => el.getBoundingClientRect().top);
  expectEase(down, fromTop, toTop);
  expect(after.blank, JSON.stringify(after)).toBeLessThanOrEqual(1);
  expect(after.list, JSON.stringify(after)).toBeLessThan(tall.list - 20);
  await expect(page.locator("[data-steps]")).not.toHaveAttribute("data-resizing");
  const backFrom = toTop;
  const up = await stepAndSample(page, "back");
  await ready(page);
  const back = await card(page);
  const backTo = await page.locator(".code-panel").evaluate((el) => el.getBoundingClientRect().top);
  expectEase(up, backFrom, backTo);
  expect(back.blank, JSON.stringify(back)).toBeLessThanOrEqual(1);
  await expect(page.locator("[data-steps]")).not.toHaveAttribute("data-resizing");
  await context.close();
});

test("stepping again mid-change continues from the code panel's on-screen Y", async ({ browser, baseURL }) => {
  const { context, page } = await newPage(browser, baseURL, PHONE, "no-preference");
  await open(page, TALL);
  const r = await page.evaluate(
    () =>
      new Promise<{ before: number; after: number; first: number }>((done) => {
        const panel = document.querySelector(".code-panel")!;
        const next = document.querySelector<HTMLButtonElement>('[data-controls] button[data-go="next"]')!;
        const first = panel.getBoundingClientRect().top;
        next.click();
        const t0 = performance.now();
        let before = NaN;
        const tick = () => {
          const y = panel.getBoundingClientRect().top;
          if (Number.isNaN(before)) {
            if (performance.now() - t0 < 120) return requestAnimationFrame(tick);
            before = y;
            next.click();
            return requestAnimationFrame(tick);
          }
          done({ before, after: y, first });
        };
        requestAnimationFrame(tick);
      }),
  );
  expect(Math.abs(r.before - r.first), JSON.stringify(r)).toBeGreaterThan(2);
  expect(Math.abs(r.after - r.before), JSON.stringify(r)).toBeLessThanOrEqual(0.4 * Math.abs(r.before - r.first) + 2);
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
  // While the outgoing step fades, the shorter card never shows it painted past its bottom.
  await open(page, TALL);
  const frames = await sampleStep(page, "next");
  expect(frames.some((f) => f.outEnd !== null && f.outEnd > 100), JSON.stringify(frames)).toBe(true);
  for (const f of frames) expect(f.spill, JSON.stringify(frames)).toBeLessThanOrEqual(0.5);
  await context.close();
});

test("non-current steps are hidden until found, and the no-JS reading is unchanged", async ({ browser, baseURL }) => {
  const { context, page } = await newPage(browser, baseURL, PHONE, "no-preference");
  await open(page, TALL);
  const others = await page.locator("ol[data-steps] > li[data-step-id]").evaluateAll((items) =>
    items.filter((li) => li.getAttribute("hidden") !== "until-found").length === 1
      ? items
          .filter((li) => li.getAttribute("hidden") === "until-found")
          .map((li) => ({ hidden: li.getAttribute("hidden"), inert: (li as HTMLElement).inert, aria: li.getAttribute("aria-hidden") }))
      : null,
  );
  expect(others).not.toBeNull();
  expect(others!.length).toBeGreaterThan(0);
  for (const o of others!) expect(o).toEqual({ hidden: "until-found", inert: false, aria: "true" });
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

/*
 * The reader's place (controller ruling, 2026-11-27): browser scroll anchoring is off, and the steps card keeps the
 * reader still itself. A reader on the card (the card's top in view, or at least 64px of the outgoing step's text below
 * the pinned edge, the step-change rule's own case) keeps scrollY while the card's height eases; a reader past the card
 * (less than 64px of it below the edge: reading the code panel, the facts or the sources) keeps what they look at still:
 * the card takes its new height at once and the page (or, from 900px, the rail) scrolls by the change in the same frame.
 */
type Place = { y: number; rail: number; top: number; text: number; edge: number; code: number; h: number };

/** Where the reader is: scroll offsets, the card's top and text bottom, the pinned edge, the code panel's top. */
const place = (page: Page) =>
  page.evaluate((): Place => {
    const list = document.querySelector("[data-steps]")!;
    const li = list.querySelector(":scope > li:not([hidden])")!;
    const card = list.getBoundingClientRect();
    const rail = document.querySelector<HTMLElement>('[data-region="rail"]')!;
    const railed = getComputedStyle(rail).overflowY === "auto";
    let edge = railed ? rail.getBoundingClientRect().top : 0;
    if (!railed)
      for (const el of [document.querySelector("[data-stage]"), document.querySelector('[data-region="bar"]')]) {
        const s = el && getComputedStyle(el);
        if (!el || s!.position !== "sticky" || s!.top === "auto") continue;
        const r = el.getBoundingClientRect();
        if (r.right > card.left && r.left < card.right) edge = Math.max(edge, r.bottom);
      }
    const kids = [...li.children].filter((c) => c.getClientRects().length);
    return {
      y: scrollY,
      rail: rail.scrollTop,
      top: card.top,
      // In the rail a long step scrolls inside the card: what shows ends at the card's bottom.
      text: Math.min(card.bottom, Math.max(...kids.map((c) => c.getBoundingClientRect().bottom))),
      edge,
      code: document.querySelector("[data-code]")!.getBoundingClientRect().top,
      h: card.height,
    };
  });

/** Scrolls the page (or the rail) so the current step's text ends `px` under the pinned edge. */
async function scrollPast(page: Page, px: number, railed: boolean) {
  for (let i = 0; i < 3; i++) {
    const at = await place(page);
    const by = at.text - at.edge - px;
    if (Math.abs(by) < 1) break;
    await page.evaluate(
      ({ by, railed }) => (railed ? document.querySelector('[data-region="rail"]')!.scrollBy(0, by) : scrollBy(0, by)),
      { by, railed },
    );
  }
}

type Sample = { t: number; y: number; rail: number; code: number; h: number; outEnd: number | null; spill: number };

/** Presses Back or Next and samples the reader's place on every animation frame until SAMPLE_MS. */
const sampleStep = (page: Page, go: "next" | "back") =>
  page.evaluate(
    ({ go, ms }) =>
      new Promise<Sample[]>((done) => {
        const list = document.querySelector("[data-steps]")!;
        const rail = document.querySelector<HTMLElement>('[data-region="rail"]')!;
        const code = document.querySelector("[data-code]")!;
        const frames: Sample[] = [];
        document.querySelector<HTMLButtonElement>(`[data-controls] button[data-go="${go}"]`)!.click();
        const t0 = performance.now();
        const tick = () => {
          const r = list.getBoundingClientRect();
          const out = list.querySelector(':scope > li:is([data-leaving], [data-fade="out"])');
          const ob = out?.getBoundingClientRect().bottom ?? null;
          frames.push({
            t: performance.now() - t0,
            y: scrollY,
            rail: rail.scrollTop,
            code: code.getBoundingClientRect().top,
            h: r.height,
            // The outgoing step's bottom against the card's, and how far it is painted past it (none when the card clips).
            outEnd: ob === null ? null : ob - r.bottom,
            spill: ob === null || getComputedStyle(list).overflowY === "clip" ? 0 : Math.max(0, ob - r.bottom),
          });
          if (performance.now() - t0 < ms) requestAnimationFrame(tick);
          else done(frames);
        };
        requestAnimationFrame(tick);
      }),
    { go, ms: SAMPLE_MS },
  );

for (const [name, opts, railed] of [["390x844", PHONE, false], ["768x1024", TABLET, false], ["1440x900", DESKTOP, true]] as const) {
  for (const motion of ["no-preference", "reduce"] as const) {
    test(`${name}${motion === "reduce" ? ", reduced motion" : ""}: a reader past the card keeps the code panel still while the card changes height`, async ({ browser, baseURL }) => {
      const { context, page } = await newPage(browser, baseURL, opts, motion);
      await open(page, TALL);
      for (const go of ["next", "back"] as const) {
        await scrollPast(page, 32, railed);
        const before = await place(page);
        // The precondition: past the card (its top above the edge, under 64px of its text below it).
        expect(before.top, JSON.stringify(before)).toBeLessThan(before.edge);
        expect(before.text - before.edge, JSON.stringify(before)).toBeLessThan(64);
        const frames = await sampleStep(page, go);
        await ready(page);
        const after = await place(page);
        const log = JSON.stringify({ go, before, after, frames });
        expect(Math.abs(after.h - before.h), log).toBeGreaterThan(50);
        for (const f of frames) expect(Math.abs(f.code - before.code), log).toBeLessThanOrEqual(1);
        expect(Math.abs(after.code - before.code), log).toBeLessThanOrEqual(1);
        // The outgoing step is never painted over what lies below the card, and while it fades it stays at the card's
        // bottom, so the sliver the reader saw does not shift.
        expect(frames.some((f) => f.outEnd !== null), log).toBe(true);
        for (const f of frames) expect(f.spill, log).toBeLessThanOrEqual(0.5);
        for (const f of frames) if (f.outEnd !== null) expect(Math.abs(f.outEnd), log).toBeLessThanOrEqual(0.5);
        const scrolled = railed ? after.rail - before.rail : after.y - before.y;
        expect(Math.abs(scrolled - (after.h - before.h)), log).toBeLessThanOrEqual(1);
      }
      await context.close();
    });
  }

  test(`${name}: a reader on the card keeps scrollY while its height eases`, async ({ browser, baseURL }) => {
    const { context, page } = await newPage(browser, baseURL, opts, "no-preference");
    await open(page, TALL);
    for (const go of ["next", "back"] as const) {
      const before = await place(page);
      expect(before.top, JSON.stringify(before)).toBeGreaterThanOrEqual(before.edge);
      const frames = await sampleStep(page, go);
      await ready(page);
      const after = await place(page);
      const log = JSON.stringify({ go, before, after, frames });
      expect(Math.abs(after.h - before.h), log).toBeGreaterThan(50);
      for (const f of frames) expect(f.y === before.y && f.rail === before.rail, log).toBe(true);
      for (const f of frames) expect(f.spill, log).toBeLessThanOrEqual(0.5);
      const between = new Set(
        frames
          .filter((f) => f.code > Math.min(before.code, after.code) + 1 && f.code < Math.max(before.code, after.code) - 1)
          .map((f) => Math.round(f.code)),
      );
      expect(between.size, log).toBeGreaterThanOrEqual(3);
    }
    await context.close();
  });
}

test("1440x900: one eased change refits the code box once", async ({ browser, baseURL }) => {
  const { context, page } = await newPage(browser, baseURL, DESKTOP, "no-preference");
  // fitCode is the only caller that clears the code box's max-block-size: one call is one refit.
  await page.addInitScript(() => {
    const w = window as unknown as { __refits: number };
    w.__refits = 0;
    const remove = CSSStyleDeclaration.prototype.removeProperty;
    CSSStyleDeclaration.prototype.removeProperty = function (this: CSSStyleDeclaration, name: string) {
      if (name === "max-block-size" && this === document.querySelector<HTMLElement>("[data-code]")?.style) w.__refits++;
      return remove.call(this, name);
    };
  });
  await open(page, TALL);
  await page.evaluate(() => ((window as unknown as { __refits: number }).__refits = 0));
  await page.locator('[data-controls] button[data-go="next"]').click();
  await expect(page.locator("[data-steps]")).toHaveAttribute("data-resizing", "");
  await expect(page.locator("[data-steps]")).not.toHaveAttribute("data-resizing", /.*/, { timeout: 2000 });
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => (window as unknown as { __refits: number }).__refits)).toBe(1);
  await context.close();
});

/*
 * Hidden steps sit out of flow at the card's top and keep their height (the steps card reads the incoming one's), but
 * add nothing to what scrolls: a hidden step longer than everything after the card leaves the page's height alone.
 */
for (const [name, opts] of [["390x844", PHONE], ["768x1024", TABLET]] as const) {
  test(`${name}: a hidden step taller than the rest of the page adds no scrollable overflow`, async ({ browser, baseURL }) => {
    const { context, page } = await newPage(browser, baseURL, opts, "reduce");
    await open(page, SHORT);
    const before = await page.evaluate(() => document.scrollingElement!.scrollHeight);
    const hidden = page.locator(`ol[data-steps] > li:nth-child(${TALL})`);
    await hidden.evaluate((li) => {
      const p = document.createElement("p");
      p.textContent = "Long text. ".repeat(2000);
      li.append(p);
    });
    const after = await page.evaluate(() => document.scrollingElement!.scrollHeight);
    expect(await hidden.evaluate((li) => li.getAttribute("hidden"))).toBe("until-found");
    expect(Math.abs(after - before), JSON.stringify({ before, after })).toBeLessThanOrEqual(1);
    await context.close();
  });
}
