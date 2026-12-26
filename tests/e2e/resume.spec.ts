import { test, expect, type Page } from "@playwright/test";
import { chapters } from "../../src/curriculum/chapters";
import { lessonPath } from "../../src/curriculum/urls";
import lesson from "../../src/lessons/04-workloads/4-4-replicasets-deployments/lesson";

const chapter = chapters.find((c) => c.id === "04")!;
const URL = lessonPath(chapter, chapter.lessons.find((l) => l.id === "4.4")!);
const TOTAL = lesson.steps.length;
const KEY = "ks-resume";

const current = async (page: Page) =>
  Number(await page.locator('[data-tracker] button[data-step-dot][aria-current="step"]').getAttribute("data-step-dot"));
const ready = (page: Page) => expect(page.locator("[data-lesson][data-ready]")).toBeAttached();
/** The stored step for lesson 4.4 (written by the 400ms trailing debounce or the pagehide flush), or null. */
const stored = (page: Page) =>
  page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "{}")["4.4"]?.step ?? null, KEY);

type Probe = { frames: number; windowFrames: number; shown: number[] };

/**
 * From the first script on, samples before every frame whether a step other than `chosen` is painted under the ks-js
 * reading: its computed visibility, so the first-paint guard in lesson.css counts (an li without [hidden] that the guard
 * hides is not shown). `windowFrames` counts the frames drawn while the step list is parsed and no step is chosen yet
 * (no data-first-step): the window the guard covers.
 */
async function probeFirstPaint(page: Page, chosen: number) {
  await page.addInitScript((k) => {
    const w = window as unknown as { __probe: Probe };
    w.__probe = { frames: 0, windowFrames: 0, shown: [] };
    const look = () => {
      const p = w.__probe;
      p.frames++;
      const root = document.querySelector("[data-lesson]");
      const items = [...document.querySelectorAll("[data-steps] > li")];
      if (root && items.length && !root.hasAttribute("data-first-step")) p.windowFrames++;
      if (document.documentElement.classList.contains("ks-js")) {
        items.forEach((li, i) => {
          if (i + 1 !== k) {
            const s = getComputedStyle(li);
            const painted = s.visibility !== "hidden" && s.display !== "none" && s.contentVisibility !== "hidden";
            if (painted && !p.shown.includes(i + 1)) p.shown.push(i + 1);
          }
        });
      }
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  }, chosen);
}
const probed = (page: Page) => page.evaluate(() => (window as unknown as { __probe: Probe }).__probe);

/**
 * Serves the lesson page with a parser-blocking script right after the step list, held until three frames have been
 * drawn in the window (or `holdMs` passes): the slow network chunk or slow phone the guard is for, made certain.
 * `expect: false` drops the render-blocking hint (Chromium only), so the frames are drawn as Safari and Firefox would
 * draw them; `guard: false` overrides lesson.css's first-paint guard, the negative control.
 */
async function slowAfterSteps(page: Page, o: { expect: boolean; guard: boolean; holdMs?: number }) {
  let release!: () => void;
  const held = new Promise<void>((r) => (release = r));
  await page.route("**/__slow-after-steps.js", async (route) => {
    await held;
    await route.fulfill({ contentType: "text/javascript", body: "window.__slowRan = true;" });
  });
  await page.route(`**/${URL}`, async (route) => {
    const res = await route.fetch();
    let html = await res.text();
    const list = html.indexOf("data-steps>");
    const end = html.indexOf("</ol>", list) + "</ol>".length;
    expect(list, "the step list").toBeGreaterThan(0);
    html = `${html.slice(0, end)}<script src="${new globalThis.URL("__slow-after-steps.js", res.url()).pathname}"></script>${html.slice(end)}`;
    if (!o.expect) html = html.replace(/<link rel="expect"[^>]*>/, "");
    if (!o.guard) {
      const off = "<style>.ks-js [data-lesson]:not([data-first-step]) .steps > li { visibility: visible !important; }</style>";
      html = html.replace("</head>", `${off}</head>`);
    }
    await route.fulfill({ response: res, body: html, headers: { ...Object.fromEntries(Object.entries(res.headers()).filter(([k]) => k !== "content-length")), "content-type": "text/html" } });
  });
  return async () => {
    await page
      .waitForFunction(() => ((window as unknown as { __probe?: Probe }).__probe?.windowFrames ?? 0) >= 3, null, { timeout: o.holdMs ?? 1500 })
      .catch(() => {});
    release();
  };
}

test("a reload without a hash opens the step the reader left, and no other step is ever painted", async ({ page }) => {
  await page.goto(`${URL}#step-3`);
  await ready(page);
  await expect.poll(() => stored(page)).toBe(3);
  await probeFirstPaint(page, 3);
  await page.goto(URL);
  await ready(page);
  expect(await current(page)).toBe(3);
  await expect.poll(() => page.evaluate(() => location.hash)).toBe("#step-3");
  // On a busy machine the lesson can be ready before the browser draws its first frame.
  await expect.poll(async () => (await probed(page)).frames).toBeGreaterThan(0);
  expect((await probed(page)).shown).toEqual([]);
});

/*
 * Review Focus 4 ("a resumed step never flashes step 1"): the first frame can come before StepPanel's script chooses
 * the step. Each case opens step 3 from the resume record with the page held right after the step list.
 */
for (const c of [
  { name: "with the render-blocking hint (Chromium)", expect: true, guard: true },
  { name: "without it (as Safari and Firefox): the CSS guard alone", expect: false, guard: true },
]) {
  test(`a page held after the step list paints no step but the chosen one, ${c.name}`, async ({ page }) => {
    await page.goto(`${URL}#step-3`);
    await ready(page);
    await expect.poll(() => stored(page)).toBe(3);
    await probeFirstPaint(page, 3);
    const go = await slowAfterSteps(page, { ...c, holdMs: c.expect ? 500 : 3000 });
    const nav = page.goto(URL, { waitUntil: "commit" });
    await nav;
    await go();
    await ready(page);
    expect(await current(page)).toBe(3);
    expect(await page.evaluate(() => (window as unknown as { __slowRan?: boolean }).__slowRan)).toBe(true);
    const seen = await probed(page);
    // Without the hint the held page draws frames in the window; with it Chromium draws none until the choice.
    if (c.expect) expect(seen.windowFrames).toBe(0);
    else expect(seen.windowFrames).toBeGreaterThanOrEqual(3);
    expect(seen.shown).toEqual([]);
  });
}

test("negative control: without the CSS guard the held page paints the other steps", async ({ page }) => {
  await page.goto(`${URL}#step-3`);
  await ready(page);
  await expect.poll(() => stored(page)).toBe(3);
  await probeFirstPaint(page, 3);
  const go = await slowAfterSteps(page, { expect: false, guard: false, holdMs: 3000 });
  await page.goto(URL, { waitUntil: "commit" });
  await go();
  await ready(page);
  const seen = await probed(page);
  expect(seen.windowFrames).toBeGreaterThanOrEqual(3);
  // Every step but the chosen one was painted: the probe sees exactly what the guard prevents.
  expect(seen.shown.sort((a, b) => a - b)).toEqual(Array.from({ length: TOTAL }, (_, i) => i + 1).filter((n) => n !== 3));
});

test("a step link wins over the stored step", async ({ page }) => {
  await page.goto(`${URL}#step-3`);
  await ready(page);
  await expect.poll(() => stored(page)).toBe(3);
  await page.goto(`${URL}#step-5`);
  await ready(page);
  expect(await current(page)).toBe(5);
});

test("blocked storage opens step 1 without an error", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("blocked", "SecurityError");
      },
    });
  });
  await page.goto(URL);
  await ready(page);
  expect(await current(page)).toBe(1);
  expect(errors).toEqual([]);
});

test("corrupt storage opens step 1 without an error", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript((k) => localStorage.setItem(k, "{"), KEY);
  await page.goto(URL);
  await ready(page);
  expect(await current(page)).toBe(1);
  expect(errors).toEqual([]);
});

test("finishing the lesson clears the record, so it reopens at step 1", async ({ page }) => {
  await page.goto(`${URL}#step-3`);
  await ready(page);
  await expect.poll(() => stored(page)).toBe(3);
  await page.goto(`${URL}#step-${TOTAL}`);
  await ready(page);
  await expect.poll(() => stored(page)).toBeNull();
  await page.goto(URL);
  await ready(page);
  expect(await current(page)).toBe(1);
});

test("Back stays hidden until the lesson chrome is painted", async ({ page }) => {
  await page.goto(URL);
  await ready(page);
  const vis = await page.evaluate(() => {
    const root = document.querySelector("[data-lesson]")!;
    const back = root.querySelector("button[data-go='back']")!;
    const shown = getComputedStyle(back).visibility;
    root.removeAttribute("data-chrome");
    const hidden = getComputedStyle(back).visibility;
    root.setAttribute("data-chrome", "");
    return { shown, hidden };
  });
  expect(vis).toEqual({ shown: "visible", hidden: "hidden" });
});
