import { test, expect, type Locator, type Page } from "@playwright/test";
import { chapters } from "../../src/curriculum/chapters";
import { readyLessons } from "../../src/curriculum/progress";
import { chapterPath, lessonPath } from "../../src/curriculum/urls";
import lesson from "../../src/lessons/04-workloads/4-4-replicasets-deployments/lesson";

const chapter = chapters.find((c) => c.id === "04")!;
const URL = lessonPath(chapter, chapter.lessons.find((l) => l.id === "4.4")!);
const TOTAL = lesson.steps.length;
/** The lesson after this one: the last step leads on to it. */
const NEXT = chapter.lessons.find((l) => l.id === "4.5")!;
const NEXT_NAME = "Next lesson: Deployment strategies";
const NEXT_HREF = `/kubestronaut-learn/${lessonPath(chapter, NEXT)}`;
/** A step's 1-based number, by id: the tests name the steps they need, so adding a step does not shift them. */
const N = (id: string) => lesson.steps.findIndex((s) => s.id === id) + 1;
const FIRST = N("one-rs");
const SURGE = N("surge");
const RETIRE = N("ready-retire");
const CYCLE2 = N("cycle-2");
const CYCLE3 = N("cycle-3");

/** The scene has settled: no show() in flight (a step plays up to MAX_STEP_MS, plus the camera's moves). */
async function settled(page: Page) {
  await expect(page.locator("[data-lesson][data-ready]")).toBeAttached();
  await expect(page.locator("[data-lesson][data-busy]")).toHaveCount(0, { timeout: 15_000 });
}

/**
 * Opens the step before `n` (step 1 for n = 1), settled, so a test can play Next onto step n. The "every step" checks
 * run one test per step: one test that played all nine steps spent about 18s of real-time motion per size inside the
 * 30s test timeout, and a loaded machine pushed it past that while settled() waited (the report then blamed
 * [data-busy], which was still clearing normally).
 */
async function openBefore(page: Page, n: number) {
  await page.goto(`${URL}#step-${Math.max(n - 1, 1)}`);
  await settled(page);
}

async function current(page: Page): Promise<number> {
  return Number(await page.locator('[data-tracker] button[data-step-dot][aria-current="step"]').getAttribute("data-step-dot"));
}

/** Fact id -> value, as the strip shows it. */
async function facts(page: Page): Promise<Record<string, number>> {
  return page.locator("[data-facts] [data-fact-id]").evaluateAll((els) =>
    Object.fromEntries(els.map((el) => [el.getAttribute("data-fact-id"), Number(el.querySelector("[data-value]")!.textContent)])),
  );
}

/**
 * The element is fully visible: inside every box around it that clips or scrolls (the code panel, the rail) and inside
 * the window.
 */
const inPanel = (el: Locator) =>
  el.evaluate((node) => {
    const r = node.getBoundingClientRect();
    let top = 0;
    let bottom = innerHeight;
    for (let box = node.parentElement; box && box !== document.body; box = box.parentElement) {
      if (getComputedStyle(box).overflowY === "visible") continue;
      const b = box.getBoundingClientRect();
      top = Math.max(top, b.top);
      bottom = Math.min(bottom, b.bottom);
    }
    return r.top >= top - 0.5 && r.bottom <= bottom + 0.5;
  });

const expected = (i: number) => Object.fromEntries(lesson.facts(lesson.steps[i]!.state).map((f) => [f.id, f.value]));

/** Pods the scene shows, by state (only Pods drawn at full or terminating opacity). */
async function scenePods(page: Page) {
  // The live actors only (the build-time copy sits in its own [data-static] group until the scene starts).
  return page.locator("svg[data-scene] > .scene-actors [data-pod]").evaluateAll((els) => {
    const out = { running: 0, terminating: 0, hiddenNonAbsent: 0, visibleAbsent: 0 };
    for (const el of els) {
      const state = el.getAttribute("data-state");
      const opacity = Number(getComputedStyle(el).opacity);
      if (state === "absent") {
        if (opacity > 0) out.visibleAbsent++;
        continue;
      }
      if (opacity === 0) out.hiddenNonAbsent++;
      if (state === "terminating") out.terminating++;
      else out.running++;
    }
    return out;
  });
}

/**
 * Clicks Next and records every write to the running count with whether a step was still playing ([data-busy]) and
 * when, until [data-busy] clears. Consecutive equal values are folded.
 */
async function recordRunning(page: Page) {
  return page.evaluate(async () => {
    const root = document.querySelector("[data-lesson]")!;
    const value = root.querySelector("[data-facts] [data-fact-id=running] [data-value]")!;
    const t0 = performance.now();
    const log: { v: string; busy: boolean; t: number }[] = [];
    let cleared = -1;
    const onValue = new MutationObserver(() => {
      const v = value.textContent ?? "";
      if (log.at(-1)?.v !== v) log.push({ v, busy: root.hasAttribute("data-busy"), t: performance.now() - t0 });
    });
    onValue.observe(value, { childList: true, characterData: true, subtree: true });
    const onBusy = new MutationObserver(() => {
      if (!root.hasAttribute("data-busy") && cleared < 0) cleared = performance.now() - t0;
    });
    onBusy.observe(root, { attributes: true, attributeFilter: ["data-busy"] });
    (root.querySelector('[data-controls] button[data-go="next"]') as HTMLButtonElement).click();
    await new Promise<void>((done) => {
      const tick = () => (cleared >= 0 ? done() : setTimeout(tick, 10));
      tick();
    });
    onValue.disconnect();
    onBusy.disconnect();
    return { log, cleared };
  });
}

test.describe("lesson 4.4 at 1440x900", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  /*
   * One test per step: each opens the step before (the bare URL for steps 1 and 2, as the walk started there) and plays
   * Next onto step n. The tracker and card counts are checked in every test, the Recap and the hash on the last step.
   */
  for (let n = 1; n <= TOTAL; n++) {
    test(`step ${n}: one tracker item per step; Next steps onto it${n === TOTAL ? "; the last is the Recap" : ""}`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const response = await page.goto(n <= 2 ? URL : `${URL}#step-${n - 1}`);
      expect(response?.status()).toBe(200);
      await settled(page);
      await expect(page.locator("[data-tracker] button[data-step-dot]")).toHaveCount(TOTAL);
      await expect(page.locator("ol[data-steps] > li[data-step-id]")).toHaveCount(TOTAL);
      expect(await current(page)).toBe(Math.max(n - 1, 1));
      if (n > 1) {
        await page.locator('[data-controls] button[data-go="next"]').click();
        await settled(page);
        expect(await current(page)).toBe(n);
        await expect(page.locator("ol[data-steps] > li[data-step-id]:not([hidden])")).toHaveCount(1);
        await expect(page.locator(`ol[data-steps] > li[data-step-id="${lesson.steps[n - 1]!.id}"]`)).toBeVisible();
      }
      if (n === TOTAL) {
        const last = page.locator("ol[data-steps] > li[data-step-id]:not([hidden])");
        await expect(last).toHaveAttribute("data-step-id", "recap");
        await expect(last.locator("[data-kind]")).toHaveText(/Recap/);
        await expect(page).toHaveURL(new RegExp(`#step-${TOTAL}$`));
      }
      expect(errors).toEqual([]);
    });
  }

  test("facts follow the scene clock from surge to ready-retire", async ({ page }) => {
    await page.goto(`${URL}#step-${SURGE}`);
    await settled(page);
    expect(await facts(page)).toEqual(expected(SURGE - 1));
    // Click and read in the same task: the strip must not jump ahead of the scene.
    const during = await page.evaluate(() => {
      const value = () => document.querySelector("[data-facts] [data-fact-id=running] [data-value]")!.textContent;
      (document.querySelector('[data-controls] button[data-go="next"]') as HTMLButtonElement).click();
      return value();
    });
    expect(during).toBe("4");
    await settled(page);
    // Another surge -> ready-retire run, recorded: the change to 3 is written while the step is still playing (the terminate
    // phase is the last one, so on this pair it coincides with the settle; see the ready-retire -> cycle-2 test for mid-timeline).
    await page.goto(`${URL}#step-${SURGE}`);
    await settled(page);
    const run = await recordRunning(page);
    const firstThree = run.log.find((e) => e.v === "3");
    expect(firstThree, JSON.stringify(run)).toBeTruthy();
    expect(firstThree!.busy, JSON.stringify(run)).toBe(true);
    await expect(page.locator("[data-facts] [data-fact-id=running] [data-value]")).toHaveText("3");
    expect(await facts(page)).toEqual(expected(RETIRE - 1));
    const pods = await scenePods(page);
    expect(pods.running).toBe(expected(RETIRE - 1).running);
    expect(pods.terminating).toBe(expected(RETIRE - 1).terminating);
    expect(pods.hiddenNonAbsent).toBe(0);
    expect(pods.visibleAbsent).toBe(0);
  });

  test("facts change mid-timeline, at the phase that changes them (ready-retire -> cycle-2)", async ({ page }) => {
    // ready-retire -> cycle-2: the terminating Pod leaves, a new Pod enters (running 3 -> 4), turns ready, then an old Pod
    // terminates (running 4 -> 3). Both ends show 3, so only per-phase painting ever shows the 4.
    await page.goto(`${URL}#step-${RETIRE}`);
    await settled(page);
    expect((await facts(page)).running).toBe(3);
    const run = await recordRunning(page);
    const seq = run.log.map((e) => e.v);
    expect(seq.slice(seq.indexOf("4")), JSON.stringify(run)).toEqual(["4", "3"]);
    const four = run.log.find((e) => e.v === "4")!;
    expect(four.busy).toBe(true);
    expect(four.t, JSON.stringify(run)).toBeLessThan(run.cleared - 200);
    expect(await facts(page)).toEqual(expected(CYCLE2 - 1));
  });

  test("Review Focus 1: quick Nexts from step 1 end on cycle-3 with its facts", async ({ page }) => {
    // Any page error fails the test (a plan over MAX_STEP_MS is reported as one).
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(URL);
    await settled(page);
    await page.evaluate(async (clicks) => {
      const next = document.querySelector('[data-controls] button[data-go="next"]') as HTMLButtonElement;
      for (let i = 0; i < clicks; i++) {
        next.click();
        await new Promise((r) => setTimeout(r, 90));
      }
    }, CYCLE3 - 1);
    await settled(page);
    expect(await current(page)).toBe(CYCLE3);
    expect(await facts(page)).toEqual(expected(CYCLE3 - 1));
    const pods = await scenePods(page);
    expect(pods.running).toBe(expected(CYCLE3 - 1).running);
    expect(pods.terminating).toBe(expected(CYCLE3 - 1).terminating);
    expect(pods.hiddenNonAbsent + pods.visibleAbsent).toBe(0);
    expect(errors).toEqual([]);
  });

  test("#step-N opens step N (ready-retire)", async ({ page }) => {
    await page.goto(`${URL}#step-${RETIRE}`);
    await settled(page);
    expect(await current(page)).toBe(RETIRE);
    await expect(page.locator(`li[data-step-id="${lesson.steps[RETIRE - 1]!.id}"]`)).toBeVisible();
    expect(await facts(page)).toEqual(expected(RETIRE - 1));
    // The highlighted lines (26-29, the readiness probe) are the ones the code panel lists (amended 2026-11-28: the
    // panel opens on the step's lines, so nothing has to be scrolled into its box).
    const hl = page.locator("[data-code] li.is-hl").first();
    await expect(hl).toHaveAttribute("data-line", String(lesson.steps[RETIRE - 1]!.lines[0]));
    await expect(hl).toBeVisible();
  });

  test("Review Focus 2: bad hashes clamp, history restores, nothing throws", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    for (const [hash, want] of [
      ["#step-0", 1],
      ["#step-abc", 1],
      ["#step-99", TOTAL],
    ] as const) {
      await page.goto(`${URL}${hash}`);
      await settled(page);
      expect(await current(page), hash).toBe(want);
      await expect(page).toHaveURL(new RegExp(`#step-${want}$`));
    }
    await page.goto(`${URL}#step-${RETIRE}`);
    await settled(page);
    await page.evaluate(() => (location.hash = "#step-2"));
    await settled(page);
    expect(await current(page)).toBe(2);
    await page.goBack();
    await settled(page);
    expect(await current(page)).toBe(RETIRE);
    expect(await facts(page)).toEqual(expected(RETIRE - 1));
    expect(errors).toEqual([]);
  });

  test("the live region announces the step and its scene", async ({ page }) => {
    await page.goto(URL);
    await settled(page);
    await expect(page.locator("#lesson-live")).toHaveAttribute("aria-live", "polite");
    await page.locator('[data-controls] button[data-go="next"]').click();
    const live = page.locator("#lesson-live");
    await expect(live).toContainText(`Step 2 of ${TOTAL}`);
    const alt = (await page.locator(`ol[data-steps] > li[data-step-id="${lesson.steps[1]!.id}"]`).getAttribute("data-scene-alt"))!;
    expect(alt.length).toBeGreaterThan(10);
    await expect(live).toContainText(alt);
    await expect(page.locator("#scene-alt")).toHaveText(alt);
    await expect(page.locator("svg[data-scene]")).toHaveAttribute("aria-labelledby", "scene-alt");
    await expect(page.locator("svg[data-scene]")).toHaveAttribute("role", "img");
  });

  test("step one-rs highlights replicas: 3 inside the code panel's visible box", async ({ page }) => {
    await page.goto(`${URL}#step-${FIRST}`);
    await settled(page);
    const hl = page.locator("[data-code] li[data-line].is-hl");
    await expect(hl).toHaveCount(1);
    await expect(hl).toHaveAttribute("data-line", "6");
    await expect(hl).toContainText("replicas: 3");
    await expect.poll(() => inPanel(hl)).toBe(true);
  });

  test("the image line follows the scene (code lines on the same clock)", async ({ page }) => {
    // From the Service step (still nginx:1.27) to the template change.
    await page.goto(`${URL}#step-${N("service")}`);
    await settled(page);
    const line = page.locator('[data-code] li[data-line="23"]');
    await expect(line).toContainText("nginx:1.27");
    await page.locator('[data-controls] button[data-go="next"]').click();
    await settled(page);
    await expect(line).toContainText("nginx:1.28");
  });

  test("the caption list follows the Service's addresses as the scene changes", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${URL}#step-${SURGE}`);
    await settled(page);
    const sub = page.locator('[data-captions] li[data-caption-actor="svc"] .caption-sub');
    await expect(sub).toHaveText("10.1.0.11, 10.1.0.12, 10.1.0.13");
    await page.locator('[data-controls] button[data-go="next"]').click();
    await settled(page);
    await expect(sub).toHaveText("10.1.0.12, 10.1.0.13, 10.1.0.21");
    // Back to the first step: no Service yet, so its caption is hidden.
    await page.goto(`${URL}#step-1`);
    await settled(page);
    await expect(page.locator('[data-captions] li[data-caption-actor="svc"]')).toBeHidden();
  });

  test("every visible sticker renders at 12px or more, or the captions show", async ({ page }) => {
    for (const size of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 },
      { width: 320, height: 640 },
    ]) {
      await page.setViewportSize(size);
      await page.goto(`${URL}#step-${CYCLE3}`);
      await settled(page);
      const measure = () => page.evaluate(() => {
        const svg = document.querySelector("svg[data-scene]") as SVGSVGElement;
        // Each text's own screen transform: stickers grow by --label-scale on narrow stages.
        const small = [...svg.querySelectorAll<SVGTextElement>(":scope > .scene-actors .sticker text")]
          .filter((t) => getComputedStyle(t).display !== "none" && getComputedStyle(t.closest(".sticker")!).display !== "none")
          .map((t) => {
            const m = t.getScreenCTM()!;
            return parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.a, m.b);
          })
          .filter((px) => px < 12);
        // Stamp text ("rev 1") is not a sticker: it must render at 12px or more itself (rotated, so use the CTM's length).
        const stamps = [...svg.querySelectorAll<SVGTextElement>(":scope > .scene-actors .stamp-text")]
          .filter((t) => Number(getComputedStyle(t.closest(".stamp")!).opacity) > 0)
          .map((t) => {
            const m = t.getScreenCTM()!;
            return parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.a, m.b);
          });
        const captions = document.querySelector("[data-captions]") as HTMLElement;
        const captionsVisible = !!captions && captions.checkVisibility() && captions.getBoundingClientRect().height > 0;
        return { small: small.length, captionsVisible, stamps };
      });
      // A resize is picked up by a ResizeObserver on the next frame: poll rather than read once.
      await expect.poll(async () => {
        const r = await measure();
        return (r.small === 0 || r.captionsVisible) && r.stamps.every((px) => px >= 12);
      }).toBe(true);
      const result = await measure();
      expect(result.small === 0 || result.captionsVisible, JSON.stringify({ size, result })).toBe(true);
      expect(result.stamps.length, "cycle-3 shows the rev 1 stamp").toBe(1);
      // Markers in the scene are numbered like the caption list, one per sticker of the live scene.
      const markers = await page.locator("svg[data-scene] .caption-marker text").allTextContents();
      const numbers = await page.locator("[data-captions] .caption-num").allTextContents();
      expect(markers).toEqual(numbers.map((n) => n.trim()));
      for (const px of result.stamps) expect(px, JSON.stringify(size)).toBeGreaterThanOrEqual(12);
    }
  });

  test("reduced motion settles surge -> ready-retire to the same facts and scene classes", async ({ page }) => {
    const snapshot = async () => {
      await page.goto(`${URL}#step-${SURGE}`);
      await settled(page);
      await page.locator('[data-controls] button[data-go="next"]').click();
      await settled(page);
      const scene = await page.locator("svg[data-scene] > .scene-actors [data-actor]").evaluateAll((els) =>
        // The opacity the engine wrote (an actor it never faded carries none: it is at 1).
        els.map((el) => `${el.getAttribute("data-actor")}|${el.getAttribute("class")}|${el.getAttribute("data-state") ?? ""}|${el.getAttribute("opacity") ?? "1"}`),
      );
      const code = await page.locator("[data-code] li[data-line]").evaluateAll((els) => els.map((el) => `${el.className}|${el.textContent}`));
      return { facts: await facts(page), scene, code };
    };
    const full = await snapshot();
    await page.emulateMedia({ reducedMotion: "reduce" });
    const reduced = await snapshot();
    expect(reduced).toEqual(full);
    expect(full.facts).toEqual(expected(RETIRE - 1));
  });

  test("reduced motion keeps the phases in order: on ready-retire -> cycle-2 the surge (4) shows before the retire (3)", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${URL}#step-${RETIRE}`);
    await settled(page);
    expect(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(true);
    expect((await facts(page)).running).toBe(3);
    const run = await recordRunning(page);
    const seq = run.log.map((e) => e.v);
    // Same sequence as with full motion: a new Pod surges (running 4) while the step plays, then an old one retires.
    expect(seq.slice(seq.indexOf("4")), JSON.stringify(run)).toEqual(["4", "3"]);
    const four = run.log.find((e) => e.v === "4")!;
    const three = run.log.findLast((e) => e.v === "3")!;
    expect(four.busy, JSON.stringify(run)).toBe(true);
    expect(four.t, JSON.stringify(run)).toBeLessThan(three.t);
    expect(await facts(page)).toEqual(expected(CYCLE2 - 1));
  });

  // Amended 2026-11-28: the head is the title and the way back. The lesson's place in the chapter and the badges
  // are not in it (the badges live in "About this lesson" at every width).
  test("the head is the title and the chapter (a link), nothing else", async ({ page }) => {
    await page.goto(URL);
    const head = page.locator('[data-region="head"]');
    await expect(head.getByRole("link", { name: "Chapter 4: Workloads" })).toHaveAttribute("href", "/kubestronaut-learn/04-workloads/");
    await expect(head).not.toContainText("Lesson ");
    await expect(head.locator(".lesson-meta")).toBeHidden();
    await page.locator("[data-about] summary").click();
    await expect(page.locator("[data-about] .lesson-meta")).toBeVisible();
  });

  test("the keys step only inside the lesson, not inside the code", async ({ page }) => {
    await page.goto(URL);
    await settled(page);
    // The arrow-key hint shows only while the keyboard is on the tracker or the controls (amended 2026-11-28).
    await expect(page.locator("[data-key-hint]")).toBeHidden();
    await page.locator('[data-controls] button[data-go="next"]').focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("[data-key-hint]")).toBeVisible();
    await settled(page);
    expect(await current(page)).toBe(2);
    await page.keyboard.press("ArrowLeft");
    await settled(page);
    expect(await current(page)).toBe(1);
    await page.locator("[data-code]").focus();
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(100);
    expect(await current(page)).toBe(1);
    await expect(page.locator("[data-key-hint]")).toBeHidden();
  });
});

test.describe("narrow screens", () => {
  for (let n = 1; n <= TOTAL; n++) {
    test(`390x844 step ${n}: scene and Next stay on screen${n === TOTAL ? ", even scrolled" : ""}`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await openBefore(page, n);
      const inView = async () =>
        page.evaluate(() => {
          const within = (el: Element | null) => {
            if (!el) return false;
            const r = el.getBoundingClientRect();
            return r.height > 0 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth;
          };
          return {
            scene: within(document.querySelector("svg[data-scene]")),
            next: within(document.querySelector('[data-controls] :is(button[data-go="next"], a[data-end-link]):not([hidden])')),
          };
        });
      if (n > 1) {
        await page.locator('[data-controls] button[data-go="next"]').click();
        await settled(page);
      }
      expect(await inView(), `step ${n}`).toEqual({ scene: true, next: true });
      if (n < TOTAL) return;
      // On the last step, as after the walk this test once was: scrolled down to the code, the pinned stage stays.
      await page.locator("[data-code]").scrollIntoViewIfNeeded();
      expect(await inView(), "scrolled to the code").toEqual({ scene: true, next: true });
      const stage = await page.locator("[data-stage]").evaluate((el) => ({
        position: getComputedStyle(el).position,
        height: el.getBoundingClientRect().height,
      }));
      expect(stage.position).toBe("sticky");
      expect(stage.height).toBeLessThanOrEqual(844 * 0.6 + 1);
      await expect(page.locator("[data-stage] [data-facts-summary]")).toBeVisible();
    });
  }

  test("no horizontal scroll at 320x640", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(URL);
    await settled(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });

  test("Review Focus 5: resize 1440 -> 390 -> 740x360 keeps the step (cycle-2)", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${URL}#step-${CYCLE2}`);
    await settled(page);
    expect(await current(page)).toBe(CYCLE2);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(200);
    expect(await current(page)).toBe(CYCLE2);
    await expect(page.locator('li[data-step-id="cycle-2"]')).toBeVisible();
    await page.setViewportSize({ width: 740, height: 360 });
    await page.waitForTimeout(200);
    expect(await current(page)).toBe(CYCLE2);
    // Landscape: the stage is pinned in its own column, fully in view, and the bar is the one set of Back/Next.
    const stage = await page.locator("[data-stage]").evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { position: getComputedStyle(el).position, inView: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth };
    });
    expect(stage).toEqual({ position: "sticky", inView: true });
    await expect(page.locator("[data-panel-controls]")).toBeHidden();
    const own = page.locator('.lesson-bar button[data-go="next"]');
    await expect(own).toBeVisible();
    await own.click();
    await settled(page);
    expect(await current(page)).toBe(CYCLE2 + 1);
  });
});

test.describe("controls and stage at in-between sizes", () => {
  for (const size of [
    { width: 520, height: 900 },
    { width: 920, height: 900 },
    { width: 1100, height: 800 },
    { width: 390, height: 844 },
    { width: 320, height: 640 },
  ]) {
    test(`${size.width}x${size.height}: every tracker item in view can be clicked and none overlaps Back or Next`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto(URL);
      await settled(page);
      // Centre the tracker in the window (the test's own scroll; on phones it sits under the step card).
      await page.locator("[data-tracker]").evaluate((el) => el.scrollIntoView({ block: "center" }));
      const result = await page.evaluate(() => {
        const box = (el: Element) => el.getBoundingClientRect();
        const overlap = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        const buttons = [...document.querySelectorAll('[data-controls] button[data-go]')].filter((b) => b.getClientRects().length).map(box);
        const tracker = document.querySelector("[data-tracker]")!;
        const scroller = box(tracker.querySelector("[data-tracker-scroll]")!);
        // Clear of the 30px edge fades, where they show.
        const fade = (end: string) => (tracker.hasAttribute("data-overflow") && !tracker.hasAttribute(end) ? 30 : 0);
        return [...tracker.querySelectorAll<HTMLElement>("button[data-step-dot]")]
          .filter((dot) => {
            const r = box(dot);
            return r.left >= scroller.left + fade("data-at-start") && r.right <= scroller.right - fade("data-at-end");
          })
          .map((dot) => {
            const r = box(dot);
            const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest("button");
            return { dot: dot.dataset.stepDot, hits: hit === dot, overlaps: buttons.some((b) => overlap(r, b)) };
          });
      });
      expect(result.length, "at least one item in view").toBeGreaterThan(0);
      expect(result.filter((r) => !r.hits || r.overlaps), JSON.stringify(result)).toEqual([]);
      await page.locator(`[data-tracker] button[data-step-dot="${TOTAL}"]`).click();
      await settled(page);
      expect(await current(page)).toBe(TOTAL);
    });
  }

  /*
   * 1440x900 and 1024x768 are one screen. A window under 760px tall is the 760px shell and scrolls by the difference; those sizes (1366x650, 1280x720) are covered
   * at the maximum scroll by layout.spec.ts "desktop is one 760px shell at every height".
   */
  for (const size of [
    { width: 1024, height: 768 },
    { width: 1440, height: 900 },
  ]) {
    test(`${size.width}x${size.height}: scene and Next fit together on the first screen on step 1 and cycle-3`, async ({ page }) => {
      await page.setViewportSize(size);
      for (const step of [1, CYCLE3]) {
        await page.goto(`${URL}#step-${step}`);
        await page.reload();
        await settled(page);
        const inView = await page.evaluate(() => {
          const within = (sel: string) => {
            const r = document.querySelector(sel)!.getBoundingClientRect();
            return r.height > 0 && r.top >= 0 && r.bottom <= innerHeight && r.right <= innerWidth;
          };
          return {
            scene: within("svg[data-scene]"),
            next: within('[data-controls] button[data-go="next"]'),
          };
        });
        expect(inView, `step ${step}`).toEqual({ scene: true, next: true });
      }
    });
  }
});

/** Clicks Next (or Back) and reads every step item's transition attributes in the same task. */
async function stepAndRead(page: Page, go: "next" | "back") {
  return page.evaluate((go) => {
    const read = () =>
      [...document.querySelectorAll<HTMLElement>("ol[data-steps] > li[data-step-id]")]
        .map((li, i) => ({ n: i + 1, leaving: li.dataset.leaving ?? null, entering: li.dataset.entering ?? null, fade: li.dataset.fade ?? null }))
        .filter((x) => x.leaving || x.entering || x.fade);
    (document.querySelector(`[data-controls] button[data-go="${go}"]`) as HTMLButtonElement).click();
    return read();
  }, go);
}

const anyTransition = (page: Page) =>
  page.locator("ol[data-steps] > li").evaluateAll((els) => els.some((el) => el.matches("[data-leaving], [data-entering], [data-fade]")));

test.describe("step card, tracker and Next", () => {
  // One test for all steps, kept on purpose: the Nexts are quick (no settled() between them, each interrupts the step before), so it never waits for a step's motion
  // (under 4s in a full run). Splitting it would change what it checks: stepping while the previous step still plays.
  // Amended 2026-11-27: the card was one height on every step; it is now as tall as its step.
  // Amended 2026-11-28: with no cap. The rail is the one scroll box from 900px (see the long-step test below).
  test("1440x900: the step card ends as tall as each step", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(URL);
    await settled(page);
    const card = page.locator("[data-steps]");
    const fit = () =>
      card.evaluate((el) => ({
        card: el.getBoundingClientRect().height,
        step: el.querySelector<HTMLElement>(":scope > li:not([hidden])")!.offsetHeight,
      }));
    for (let n = 2; n <= TOTAL; n++) {
      await page.locator('[data-controls] button[data-go="next"]').click();
      await expect(card).not.toHaveAttribute("data-resizing", /.*/);
      const m = await fit();
      expect(Math.abs(m.card - m.step), `step ${n}: ${JSON.stringify(m)}`).toBeLessThanOrEqual(1);
    }
  });

  // One test for all steps, kept on purpose: the Nexts are quick (no settled() between them) and the long text is injected once into this page, so it never waits for a step's motion
  // (under 4s in a full run). Splitting it would change what it checks: stepping while the previous step still plays.
  // Amended 2026-11-28: the card has no cap and no scroll box of its own. A long step makes the card as tall as its
  // text and the rail scrolls; the page still does not.
  test("Review Focus 4: a step three times the longest grows the card, the rail scrolls and the page does not", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(URL);
    await settled(page);
    const card = page.locator("[data-steps]");
    const before = await card.evaluate((el) => el.getBoundingClientRect().height);
    // Append to a hidden step (cycle-2) three times the text of the longest step.
    await page.evaluate(() => {
      const items = [...document.querySelectorAll<HTMLElement>("ol[data-steps] > li[data-step-id]")];
      const longest = Math.max(...items.map((li) => (li.textContent ?? "").length));
      const p = document.createElement("p");
      p.textContent = "Long text. ".repeat(Math.ceil((3 * longest) / 11));
      document.querySelector('li[data-step-id="cycle-2"]')!.append(p);
    });
    expect(await page.locator('li[data-step-id="cycle-2"]').evaluate((li) => (li.textContent ?? "").includes("Long text."))).toBe(true);
    for (let n = 1; n <= TOTAL; n++) {
      if (n > 1) await page.locator('[data-controls] button[data-go="next"]').click();
      await expect(card).not.toHaveAttribute("data-resizing", /.*/);
      if (n !== CYCLE2) continue;
      const h = await card.evaluate((el) => el.getBoundingClientRect().height);
      expect(h, `step ${n}: ${h} vs ${before}`).toBeGreaterThan(2 * before);
      expect(await page.locator('li[data-step-id="cycle-2"]').evaluate((li) => li.scrollHeight - li.clientHeight)).toBeLessThanOrEqual(1);
      expect(await page.locator('[data-region="rail"]').evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
    }
    expect(await page.evaluate(() => document.scrollingElement!.scrollHeight - innerHeight)).toBeLessThanOrEqual(1);
  });

  test("the outgoing step slides out and the incoming one slides in, by direction; cleared after 430ms", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${URL}#step-2`);
    await settled(page);
    expect(await stepAndRead(page, "next")).toEqual([
      { n: 2, leaving: "forward", entering: null, fade: null },
      { n: 3, leaving: null, entering: "forward", fade: null },
    ]);
    await page.waitForTimeout(480);
    expect(await anyTransition(page)).toBe(false);
    expect(await stepAndRead(page, "back")).toEqual([
      { n: 2, leaving: null, entering: "back", fade: null },
      { n: 3, leaving: "back", entering: null, fade: null },
    ]);
    // While it leaves, the outgoing step is drawn but hidden from assistive technology.
    await expect(page.locator('li[data-step-id="new-template"]')).toHaveAttribute("aria-hidden", "true");
    await page.waitForTimeout(480);
    expect(await anyTransition(page)).toBe(false);
    await expect(page.locator("ol[data-steps] > li[data-step-id]:not([hidden])")).toHaveCount(1);
  });

  test("reduced motion: no slide, a 150ms cross-fade", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${URL}#step-${N("service")}`);
    await settled(page);
    expect(await stepAndRead(page, "next")).toEqual([
      { n: N("service"), leaving: null, entering: null, fade: "out" },
      { n: N("new-template"), leaving: null, entering: null, fade: "in" },
    ]);
    const duration = await page.locator('li[data-step-id="new-template"]').evaluate((el) => getComputedStyle(el).animationDuration);
    expect(duration).toBe("0.15s");
    await page.waitForTimeout(250);
    expect(await anyTransition(page)).toBe(false);
  });

  test("the tracker shows every short label; Next names its target", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(URL);
    await settled(page);
    const labels = await page.locator("[data-tracker] button[data-step-dot] .tracker-label").allTextContents();
    expect(labels).toEqual(["Open Pod", "Closed Pod", "Before", "Service", "New template", "Surge", "Ready, retire", "Cycle 2", "Cycle 3", "Roll back", "Recap"]);
    await expect(page.locator('[data-tracker] button[data-step-dot="2"]')).toHaveAccessibleName("Step 2 Closed Pod");
    const next = page.locator('[data-region="bar"] button[data-go="next"]');
    const end = page.locator('[data-region="bar"] a[data-end-link]');
    await expect(next).toHaveAccessibleName("Next: Closed Pod");
    await expect(end).toBeHidden();
    // Stepping onto the last step with the keyboard on Next: Next gives way to a link, and focus follows it.
    await page.goto(`${URL}#step-${TOTAL - 1}`);
    await page.reload();
    await settled(page);
    await next.focus();
    await page.keyboard.press("Enter");
    await expect(next).toBeHidden();
    // The last step leads on to the next lesson: a real link.
    await expect(end).toBeVisible();
    await expect(end).toHaveAccessibleName(NEXT_NAME);
    await expect(end).toHaveAttribute("href", NEXT_HREF);
    await expect(end).toBeFocused();
    // Back from the link: the step button returns and takes the focus back.
    await page.keyboard.press("ArrowLeft");
    await expect(next).toBeVisible();
    await expect(end).toBeHidden();
    await expect(next).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await end.click();
    await expect(page).toHaveURL((url) => url.pathname === NEXT_HREF);
  });

  test("the last step of the last published lesson leads back to its chapter", async ({ page }) => {
    const last = readyLessons(chapters).at(-1)!;
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(lessonPath(last.chapter, last.lesson));
    await settled(page);
    await page.locator("[data-tracker] button[data-step-dot]").last().click();
    const end = page.locator('[data-region="bar"] a[data-end-link]');
    await expect(end).toHaveAccessibleName(`Back to Chapter ${Number(last.chapter.id)}`);
    await expect(end).toHaveAttribute("href", `/kubestronaut-learn/${chapterPath(last.chapter)}`);
  });

  // One test for all steps, kept on purpose: the Nexts are quick (no settled() between them, only a poll on the tracker), so it never waits for a step's motion
  // (under 4s in a full run). Splitting it would change what it checks: stepping while the previous step still plays.
  // Amended 2026-11-28: at 390px the row scrolled and paged, showing two steps at a time. Wherever nine named steps
  // do not fit, every step's dot now shows at once and only the current step is named, on one line under the row.
  test("390x844: the tracker shows every step's dot, names the current step under the row, and never pages", async ({ browser, baseURL }) => {
    // 44px is the touch size; a narrow window with a fine pointer gets 40, so this runs as a touch phone.
    const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    await page.goto(URL);
    await settled(page);
    const tracker = page.locator("[data-tracker]");
    const state = () =>
      tracker.evaluate((el) => {
        const scroller = el.querySelector<HTMLElement>("[data-tracker-scroll]")!;
        const box = scroller.getBoundingClientRect();
        const dots = [...el.querySelectorAll("button[data-step-dot]")].map((b) => b.getBoundingClientRect());
        return {
          overflows: scroller.scrollWidth > scroller.clientWidth + 1,
          paging: [...el.querySelectorAll<HTMLElement>("[data-tracker-page]")].map((b) => b.checkVisibility()),
          allInView: dots.every((d) => d.left >= box.left - 0.5 && d.right <= box.right + 0.5),
          minHeight: Math.min(...dots.map((d) => d.height)),
          minWidth: Math.min(...dots.map((d) => d.width)),
          now: el.querySelector<HTMLElement>("[data-tracker-now]")!.checkVisibility() ? el.querySelector("[data-tracker-now]")!.textContent : null,
        };
      });
    for (let n = 1; n <= TOTAL; n++) {
      if (n > 1) await page.locator('[data-controls] button[data-go="next"]').click();
      const name = await tracker.locator(`button[data-step-dot="${n}"] [data-text]`).getAttribute("data-text");
      await expect.poll(async () => (await state()).now, `step ${n}`).toBe(name);
      const s = await state();
      expect(s, `step ${n}`).toMatchObject({ overflows: false, paging: [false, false], allInView: true });
      expect(s.minHeight).toBeGreaterThanOrEqual(44);
      expect(s.minWidth, "a dot is at least the 24px target").toBeGreaterThanOrEqual(24);
      // Each button still carries its step's name for assistive technology.
      await expect(tracker.locator(`button[data-step-dot="${n}"]`)).toHaveAccessibleName(new RegExp(`Step ${n} `));
    }
    // With room for nine named steps the labels sit under their dots and the line under the row goes.
    await page.setViewportSize({ width: 1920, height: 1080 });
    await expect.poll(async () => (await state()).now).toBe(null);
    await expect(tracker.locator('button[aria-current="step"] .tracker-label')).toBeVisible();
    await context.close();
  });

  test("390x844: a tracker item that widens (web fonts arriving) refreshes how far the row scrolls", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    await page.goto(`${URL}#step-1`);
    await settled(page);
    const scroller = page.locator("[data-tracker-scroll]");
    // Amended 2026-11-28: every dot fits at 390px now, so the row does not scroll until an item grows.
    const before = await scroller.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(before, "the row fits at 390px").toBeLessThanOrEqual(1);
    // One item grows (as a late web font would make it): the list keeps the row's width, only the item resizes.
    await page.locator(".tracker-list > li").nth(2).evaluate(async (li) => {
      li.style.minInlineSize = `${li.getBoundingClientRect().width + 400}px`;
      for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
    });
    /** Scrolls the row to `left`, waits for its scroll event, and reads the tracker's end mark. */
    const atEndAfterScroll = (left: number | "end") =>
      scroller.evaluate(async (el, to) => {
        const done = new Promise((r) => el.addEventListener("scroll", r, { once: true }));
        el.scrollTo({ left: to === "end" ? el.scrollWidth : to, behavior: "instant" });
        await done;
        return el.closest("[data-tracker]")!.hasAttribute("data-at-end");
      }, left);
    // Part of the way along, 300px are still to come: no end mark (a stale width, which had no scroll, would set it).
    expect(await atEndAfterScroll(100), "part of the way").toBe(false);
    expect(await atEndAfterScroll("end"), "at the new end").toBe(true);
    await context.close();
  });

  test("768x1024: nothing scrolls past in the strip above the pinned stage", async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto(URL);
    await settled(page);
    await page.evaluate(() => scrollTo(0, 700));
    const hits = await page.evaluate(() =>
      [20, 384, 748].map((x) => {
        const el = document.elementFromPoint(x, 3);
        return el ? !!el.closest("[data-stage]") || el === document.body || el === document.documentElement || !!el.closest("header, .project-bar") : true;
      }),
    );
    expect(hits).toEqual([true, true, true]);
  });

  test("keyboard focus inside a step follows the step change; arrows keep stepping", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${URL}#step-${FIRST}`);
    await settled(page);
    await page.locator('li[data-step-id="one-rs"] .step-sources a').first().focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await settled(page);
    expect(await current(page)).toBe(N("new-template"));
    const where = await page.evaluate(() => {
      const el = document.activeElement!;
      return { inLesson: !!el.closest("[data-lesson]"), step: el.closest("li[data-step-id]")?.getAttribute("data-step-id") ?? null };
    });
    expect(where).toEqual({ inLesson: true, step: "new-template" });
    // Steps that are not current cannot take focus (inert), even while one slides out.
    await page.keyboard.press("ArrowRight");
    const hidden = await page.locator("ol[data-steps] > li[data-step-id]").evaluateAll((els) => els.map((el) => el.getAttribute("hidden")));
    expect(hidden[N("surge") - 1]).toBeNull();
    expect(hidden.filter((h) => h === "until-found")).toHaveLength(lesson.steps.length - 1);
  });

  test("stepping again mid-change never flashes the step that was still coming in", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${URL}#step-${FIRST}`);
    await settled(page);
    const samples = await page.evaluate(async () => {
      const next = document.querySelector('[data-controls] button[data-go="next"]') as HTMLButtonElement;
      const step2 = document.querySelector('li[data-step-id="service"]') as HTMLElement;
      next.click();
      await new Promise((r) => setTimeout(r, 40)); // step 2 is still in its 110ms delay, at opacity 0
      next.click();
      const out: number[] = [];
      const t0 = performance.now();
      while (performance.now() - t0 < 250) {
        await new Promise((r) => requestAnimationFrame(r));
        const s = getComputedStyle(step2);
        const painted = s.visibility !== "hidden" && s.contentVisibility !== "hidden" && s.display !== "none";
        out.push(painted ? Number(s.opacity) : 0);
      }
      return out;
    });
    expect(Math.max(...samples), JSON.stringify(samples)).toBeLessThanOrEqual(0.5);
  });

  test("step source links are 44px tall on touch layouts and at least 24px elsewhere", async ({ browser, baseURL }) => {
    for (const [width, height, min, touch] of [[390, 844, 44, true], [1440, 900, 24, false]] as const) {
      const context = await browser.newContext({ baseURL, viewport: { width, height }, ...(touch ? { isMobile: true, hasTouch: true } : {}) });
      const page = await context.newPage();
      await page.goto(URL);
      await settled(page);
      const heights = await page
        .locator("ol[data-steps] > li[data-step-id]:not([hidden]) .step-sources a")
        .evaluateAll((as) => as.map((a) => a.getBoundingClientRect().height));
      expect(Math.min(...heights), `${width}px`).toBeGreaterThanOrEqual(min);
      await context.close();
    }
  });

  test("each step card lists its sources, each linking to an entry in the Sources card", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(URL);
    await settled(page);
    for (const [i, step] of lesson.steps.entries()) {
      const li = page.locator(`ol[data-steps] > li[data-step-id="${step.id}"]`);
      await expect(li.locator(".step-sources-title")).toHaveText("Sources for this step");
      const hrefs = await li.locator(".step-sources a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
      expect(hrefs, `step ${i + 1}`).toEqual(step.sources.map((id) => `#source-${id}`));
      for (const id of step.sources) await expect(page.locator(`.sources #source-${id}`)).toHaveCount(1);
    }
  });
});

test.describe("code panel, facts, sources and practise", () => {
  /** The lines 4.4's en.yaml comments (codeComments). */
  const COMMENTED = [6, 7, 11, 12, 16, 23, 26, 36, 37];
  const next = (page: Page) => page.locator('[data-controls] button[data-go="next"]').click();
  const live = (page: Page) => page.locator("[data-code] li[data-line].is-hl");

  /**
   * The brief asks for 42%, but no text at 42% opacity meets WCAG AA's 4.5:1 (white on black at 42% is 3.9:1) and the
   * axe tests must stay clean, so the other lines' code dims to 70% (CodePanel.astro; 60% was the least for plain text,
   * 70% keeps the syntax colours' hue, controller ruling 2026-11-27); the gutter keeps its colour.
   */
  const DIM = "0.7";

  // One test for all steps, kept on purpose: the Nexts are quick (no settled() between them, only a poll on the 300ms line transition), so it never waits for a step's motion
  // (under 4s in a full run). Splitting it would change what it checks: stepping while the previous step still plays.
  test("1440x900: live lines have an accent border and tint, the rest dim; notes show under live lines only", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(URL);
    await settled(page);
    await expect(page.locator("[data-code] .line-note")).toHaveCount(COMMENTED.length);
    for (let n = 1; n <= TOTAL; n++) {
      if (n > 1) await next(page);
      const lines = lesson.steps[n - 1]!.lines;
      const hl = await live(page).evaluateAll((els) => els.map((el) => Number(el.getAttribute("data-line"))));
      expect(hl, `step ${n}`).toEqual(lines);
      // After the 300ms transition: dimmed code at DIM, live lines at 1 with a 3px accent border on the left.
      await expect
        .poll(
          () =>
            page.locator("[data-code] li[data-line]").evaluateAll((els, dim) =>
              els
                .map((el) => {
                  const s = getComputedStyle(el);
                  const opacity = getComputedStyle(el.querySelector(".line")!).opacity;
                  const ok = el.classList.contains("is-hl")
                    ? opacity === "1" && s.borderLeftWidth === "3px" && s.borderLeftColor !== "rgba(0, 0, 0, 0)" && s.backgroundColor !== "rgba(0, 0, 0, 0)"
                    : opacity === dim && s.borderLeftColor === "rgba(0, 0, 0, 0)" && s.backgroundColor === "rgba(0, 0, 0, 0)";
                  return ok ? null : `${el.getAttribute("data-line")}: ${opacity} ${s.borderLeftWidth} ${s.borderLeftColor} ${s.backgroundColor}`;
                })
                .filter(Boolean),
              DIM,
            ),
          { message: `step ${n}` },
        )
        .toEqual([]);
      const notes = page.locator("[data-code] .line-note").filter({ visible: true });
      await expect(notes, `step ${n}`).toHaveCount(lines.filter((l) => COMMENTED.includes(l)).length);
      for (const l of lines.filter((x) => COMMENTED.includes(x))) {
        // The note is its own element under the line: the code text keeps one line and the note starts below it.
        const geo = await page.locator(`[data-code] li[data-line="${l}"]`).evaluate((li) => {
          const text = li.querySelector("[data-text]")!.getBoundingClientRect();
          const note = li.querySelector(".line-note")!.getBoundingClientRect();
          return { textH: text.height, textBottom: text.bottom, textLeft: text.left, noteTop: note.top, noteLeft: note.left, lh: parseFloat(getComputedStyle(li).lineHeight) };
        });
        expect(geo.textH, `line ${l} wraps`).toBeLessThanOrEqual(geo.lh + 1);
        expect(geo.noteTop, `line ${l}`).toBeGreaterThanOrEqual(geo.textBottom - 1);
        expect(geo.noteLeft, `line ${l}`).toBeGreaterThanOrEqual(geo.textLeft);
      }
    }
  });

  test("320x640: a long line wraps under its own number with a hanging indent; the panel never scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(`${URL}#step-${N("rollback")}`);
    await settled(page);
    const code = page.locator("[data-code]");
    expect(await code.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
    // Line 23's note is long: it wraps, and its second line starts further right than its first ("# ").
    const geo = await page.locator('[data-code] li[data-line="23"]').evaluate((li) => {
      const num = li.querySelector(".ln")!.getBoundingClientRect();
      const note = li.querySelector(".line-note")!;
      const range = document.createRange();
      range.selectNodeContents(note);
      const rects = [...range.getClientRects()];
      const lefts = [...new Set(rects.map((r) => Math.round(r.left)))].sort((a, b) => a - b);
      return { numRight: num.right, firstLeft: Math.round(rects[0]!.left), lefts, lines: new Set(rects.map((r) => Math.round(r.top))).size };
    });
    expect(geo.lines).toBeGreaterThan(1);
    expect(geo.firstLeft).toBeGreaterThan(geo.numRight);
    expect(geo.lefts.at(-1)!).toBeGreaterThan(geo.firstLeft);
  });

  /** The run of live lines fits the code panel's box (then all of it must show, else its first line). */
  const runFits = (page: Page) =>
    page.locator("[data-code]").evaluate((code) => {
      const ls = [...code.querySelectorAll("li.is-hl")].map((li) => li.getBoundingClientRect());
      return ls.at(-1)!.bottom - ls[0]!.top <= code.clientHeight;
    });

  /*
   * Amended 2026-11-28. The step card was capped at 55% of the rail with a scroll box of its own, and the code box
   * was fitted to the room under it. Now the card is as tall as its step, the rail is the one scroll box, and the
   * code panel opens on the step's lines only (each live line with the line before and after it).
   */
  for (const [width, height] of [[1440, 900], [1280, 800]] as const) {
    for (let n = 1; n <= TOTAL; n++) {
      test(`${width}x${height} step ${n}: the heading shows, the card is as tall as its step, and the code panel lists the step's lines`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await openBefore(page, n);
        if (n > 1) await next(page);
        await settled(page);
        await page.evaluate(() => scrollTo(0, 0));
        await expect.poll(() => inPanel(page.locator("ol[data-steps] > li:not([hidden]) h2")), "heading").toBe(true);
        const card = await page.locator("[data-steps]").evaluate((el) => {
          const li = el.querySelector<HTMLElement>(":scope > li:not([hidden])")!;
          return { h: el.getBoundingClientRect().height, step: li.offsetHeight, inner: li.scrollHeight - li.clientHeight, tab: li.tabIndex };
        });
        expect(Math.abs(card.h - card.step), `card ${JSON.stringify(card)}`).toBeLessThanOrEqual(1);
        expect(card.inner, "the step has no scroll box of its own").toBeLessThanOrEqual(1);
        expect(card.tab).toBe(-1);
        // The code panel: the step's live lines, each with at most one line of context on either side, and no others.
        const want = lesson.steps[n - 1]!.lines;
        const shown = await page
          .locator("[data-code] li[data-line]")
          .evaluateAll((lis) => lis.filter((li) => (li as HTMLElement).offsetHeight > 0).map((li) => Number((li as HTMLElement).dataset.line)));
        for (const l of want) expect(shown, `live line ${l}`).toContain(l);
        for (const l of shown) expect(want.some((w) => Math.abs(w - l) <= 1), `line ${l} is live or next to a live line`).toBe(true);
        expect(await page.locator('[data-region="rail"]').evaluate((el) => el.scrollTop)).toBe(0);
        expect(await page.evaluate(() => document.scrollingElement!.scrollHeight - innerHeight)).toBeLessThanOrEqual(Math.max(0, 760 - height) + 1);
      });
    }
  }

  test("1440x900: the code panel's toggle shows the whole file and goes back to the step's lines", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${URL}#step-${RETIRE}`);
    await settled(page);
    const toggle = page.locator("[data-code-toggle]");
    const rows = () => page.locator("[data-code] li[data-line]").evaluateAll((lis) => lis.filter((li) => (li as HTMLElement).offsetHeight > 0).length);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toHaveText("Whole file");
    expect(await rows()).toBeLessThan(lesson.code!.lines.length);
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(toggle).toHaveText("This step's lines");
    expect(await rows()).toBe(lesson.code!.lines.length);
    // The whole file scrolls inside its box, to the step's lines (the box itself may sit below the rail's fold).
    await expect
      .poll(() =>
        live(page)
          .first()
          .evaluate((li) => {
            const box = li.closest("[data-code]")!.getBoundingClientRect();
            const r = li.getBoundingClientRect();
            return r.top >= box.top - 1 && r.bottom <= box.bottom + 1;
          }),
      )
      .toBe(true);
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(await rows()).toBeLessThan(lesson.code!.lines.length);
  });

  test("390x844 phone: the browser toolbar showing or hiding (a height change) leaves the code panel where the reader scrolled it", async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    await page.goto(URL);
    await settled(page);
    const code = page.locator("[data-code]");
    // Away from the live lines: to the other end of the box from where the code card put it.
    const at = await code.evaluate((el) => {
      el.scrollTop = el.scrollTop > 40 ? 0 : el.scrollHeight;
      return el.scrollTop;
    });
    for (const height of [780, 844]) {
      await page.setViewportSize({ width: 390, height });
      await page.waitForTimeout(300);
      expect(await code.evaluate((el) => el.scrollTop), `after resizing to 390x${height}`).toBe(at);
    }
    await context.close();
  });

  /** Scrolls the page so the code panel's top sits 8px under the pinned stage (a reader watching the code). */
  const bringUpCode = (page: Page) =>
    page.evaluate(() => {
      const stage = document.querySelector("[data-stage]")!.getBoundingClientRect();
      scrollBy(0, document.querySelector("[data-code]")!.getBoundingClientRect().top - stage.bottom - 8);
    });

  /**
   * Scrolls the page so the current step's text (its last line, not the card, which ends after the step's bottom
   * padding) ends `px` under the pinned stage, and reads the edges as the steps card measures them for the step-change
   * rule.
   */
  const sliverUnderStage = async (page: Page, px: number) => {
    const read = () =>
      page.evaluate(() => {
        const li = document.querySelector("ol[data-steps] > li:not([hidden])")!;
        const kids = [...li.children].filter((c) => c.getClientRects().length);
        return {
          y: scrollY,
          top: document.querySelector("[data-steps]")!.getBoundingClientRect().top,
          card: document.querySelector("[data-steps]")!.getBoundingClientRect().bottom,
          text: Math.max(...kids.map((c) => c.getBoundingClientRect().bottom)),
          edge: document.querySelector("[data-stage]")!.getBoundingClientRect().bottom,
        };
      });
    // Twice: the stage pins only once the head has scrolled away, so the first move changes the edge it aimed at.
    for (let i = 0; i < 2; i++) {
      const at = await read();
      await page.evaluate((by) => scrollBy(0, by), at.text - at.edge - px);
    }
    return read();
  };

  /*
   * One test per step, stepped onto from the step before with the page scrolled past the card towards the code panel,
   * as the walk did from step 1 on. A reader who has read past the step is never pulled back: the step's text shows
   * only a sliver under the pinned stage (32px), under the CARD_MIN_SHOWN (64px) a step change needs to move the page
   * to the card (steps.ts cardJumps), with its title out of sight above the edge. The card itself reaches a little
   * further down (the step's bottom padding); that is not what the reader was on and does not count. Amended
   * 2026-11-27 (controller ruling): the card is as tall as its step, so this reader, past the card (steps.ts
   * readerPast), keeps the code panel still and the page scrolls by the card's height change (it used to keep scrollY,
   * when the card never changed height).
   */
  for (let n = 1; n <= TOTAL; n++) {
    test(`390x844 step ${n}: the live lines are scrolled into the code panel's view`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await openBefore(page, n);
      if (n > 1) {
        const before = await sliverUnderStage(page, 32);
        // The case the 64px rule decides: the title is under the stage and some, but under 64px, of the text shows.
        expect(before.top, JSON.stringify(before)).toBeLessThan(before.edge);
        expect(before.text - before.edge, JSON.stringify(before)).toBeGreaterThan(0);
        expect(before.text - before.edge, JSON.stringify(before)).toBeLessThan(64);
        const panel = () =>
          page.evaluate(() => ({
            y: scrollY,
            code: document.querySelector("[data-code]")!.getBoundingClientRect().top,
            card: document.querySelector("[data-steps]")!.getBoundingClientRect().height,
          }));
        const was = await panel();
        await next(page);
        await settled(page);
        const now = await panel();
        const log = JSON.stringify({ before, was, now });
        expect(Math.abs(now.code - was.code), log).toBeLessThanOrEqual(1);
        expect(Math.abs(now.y - was.y - (now.card - was.card)), log).toBeLessThanOrEqual(1);
      }
      await settled(page);
      // Bring the panel up under the pinned stage again: the incoming card can be a different height.
      await bringUpCode(page);
      const hl = live(page);
      const count = (await runFits(page)) ? await hl.count() : 1;
      for (let i = 0; i < count; i++) await expect.poll(() => inPanel(hl.nth(i)), `live line ${i + 1}`).toBe(true);
    });
  }

  // Amended 2026-11-28: the counts were kept off the diagram; the three that prove the step now sit on the stage at
  // every width, and the facts card keeps every row with its formula.
  test("the stage carries the step's counts; the full facts card sits in the rail, after the code", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${URL}#step-${FIRST}`);
    await settled(page);
    const strip = page.locator("[data-stage] [data-facts-summary]");
    await expect(strip).toBeVisible();
    await expect(strip.locator(".summary-item")).toHaveText(["3 running · limit 4 ·", "3 available · floor 3 ·", "0 terminating"]);
    await expect(page.locator('[data-region="bar"] [data-facts-summary]')).toBeHidden();
    const card = page.locator('[data-region="rail"] [data-facts]');
    await expect(card.locator("[data-fact-id]")).toHaveCount(lesson.facts(lesson.steps[0]!.state).length);
    await expect(card.locator(".fact-formula").first()).toBeAttached();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(strip).toBeVisible();
    expect(await strip.evaluate((el) => el.getBoundingClientRect().height), "one line at 390px").toBeLessThanOrEqual(24);
    const [code, facts] = await Promise.all(
      ["[data-code]", "[data-facts]"].map((s) => page.locator(s).evaluate((el) => el.getBoundingClientRect().top + scrollY)),
    );
    expect(facts).toBeGreaterThan(code!);
  });

  /** Steps from `from` to the next step and records which facts carried data-changed at any point. */
  async function popped(page: Page) {
    return page.evaluate(async () => {
      const seen = new Set<string>();
      const facts = [...document.querySelectorAll<HTMLElement>("[data-facts] [data-fact-id]")];
      const mo = new MutationObserver(() => {
        for (const f of facts) if (f.hasAttribute("data-changed")) seen.add(f.dataset.factId!);
      });
      for (const f of facts) mo.observe(f, { attributes: true, attributeFilter: ["data-changed"] });
      (document.querySelector('[data-controls] button[data-go="next"]') as HTMLButtonElement).click();
      const root = document.querySelector("[data-lesson]")!;
      await new Promise((r) => setTimeout(r, 50));
      while (root.hasAttribute("data-busy")) await new Promise((r) => setTimeout(r, 20));
      await new Promise((r) => setTimeout(r, 600));
      mo.disconnect();
      return { seen: [...seen].sort(), left: facts.filter((f) => f.hasAttribute("data-changed")).length };
    });
  }

  test("a fact whose value changed since the previous step pops once; the others do not", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${URL}#step-${SURGE - 1}`);
    await settled(page);
    const before = expected(SURGE - 2);
    const after = expected(SURGE - 1);
    const changed = Object.keys(after).filter((id) => after[id] !== before[id]).sort();
    expect(changed.length).toBeGreaterThan(0);
    const run = await popped(page);
    expect(run.seen).toEqual(changed);
    // One animation: the mark is gone once it has played.
    expect(run.left).toBe(0);
    // The pop is a short scale on the number.
    const anim = await page.evaluate(() => {
      const el = document.querySelector<HTMLElement>("[data-facts] [data-fact-id]")!;
      el.setAttribute("data-changed", "");
      const name = getComputedStyle(el.querySelector("[data-value]")!).animationName;
      el.removeAttribute("data-changed");
      return name;
    });
    expect(anim).not.toBe("none");
  });

  test("reduced motion: no fact pops", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${URL}#step-${SURGE - 1}`);
    await settled(page);
    const run = await popped(page);
    expect(run.seen).toEqual([]);
  });

  // The spec's example reads "Sources (9)"; 4.4 cites ten since Task 1, so the count comes from the lesson.
  test("the Sources card: 'Sources (n)' collapsed to the titles, publishers when expanded, one credit line", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(URL);
    await settled(page);
    const card = page.locator(".sources");
    const toggle = card.locator("[data-sources-toggle]");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await expect(toggle).toHaveText("Show publishers");
    const entries = card.locator("li[id^='source-']");
    // Collapsed: every title, as a link; no publishers.
    await expect(entries.filter({ visible: true })).toHaveCount(lesson.sources.length);
    for (const [i, s] of lesson.sources.entries()) {
      await expect(entries.nth(i).getByRole("link", { name: s.title, exact: true })).toHaveAttribute("href", s.url);
    }
    await expect(card.locator(".publisher").filter({ visible: true })).toHaveCount(0);
    await expect(card.locator(".credit")).toHaveCount(1);
    await expect(card.locator(".credit")).toBeVisible();
    await expect(card.locator(".credit")).toContainText("CC BY-SA 4.0");
    // Expanded: each with its publisher.
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    for (const [i, s] of lesson.sources.entries()) await expect(entries.nth(i).locator(".publisher")).toHaveText(s.publisher);
    await expect(card.locator(".publisher").filter({ visible: true })).toHaveCount(lesson.sources.length);
    await expect(card.locator(".credit")).toBeVisible();
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await expect(card.locator(".publisher").filter({ visible: true })).toHaveCount(0);
  });

  // Amended 2026-11-28: Practise was a card of its own at the end of the rail. The lesson now ends on its last step:
  // "Lesson complete", the exam domain that tests it and the link to the chapter's checkpoint.
  test("the last step ends the lesson: complete, the exam domain and the chapter's checkpoint; no install commands", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(URL);
    await settled(page);
    const end = page.locator("[data-step-end]");
    await expect(end).toHaveCount(1);
    await expect(end).toBeHidden(); // it belongs to the last step
    await page.goto(`${URL}#step-${TOTAL}`);
    await settled(page);
    await expect(end).toBeVisible();
    await expect(end).toContainText("Lesson complete");
    const practise = end.locator("[data-practise]");
    await expect(practise).toContainText("Tested in CKAD · Application Deployment (20%).");
    const link = practise.getByRole("link", { name: "Rehearse it at the end of Chapter 4" });
    await expect(link).toHaveAttribute("href", "/kubestronaut-learn/04-workloads/#checkpoint");
    expect(await page.content()).not.toContain("git clone");
    // The rail's order: step card (with the ending), code, facts, sources, about.
    const tops = await page.evaluate(() =>
      ["[data-steps]", "[data-code]", "[data-facts]", ".sources", "details[data-about]"].map((s) => document.querySelector(s)!.getBoundingClientRect().top),
    );
    expect(tops).toEqual([...tops].sort((a, b) => a - b));
  });

  for (const [width, height, theme] of [[1440, 900, "light"], [390, 844, "dark"]] as const) {
    test(`${width}x${height}, ${theme}: a step's source link opens the Sources card at its entry and keeps #step-N`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.addInitScript((v) => localStorage.setItem("ks-theme", v), theme);
      await page.goto(`${URL}#step-3`);
      await settled(page);
      const id = lesson.steps[2]!.sources[0]!;
      const link = page.locator(`ol[data-steps] > li[data-step-id]:not([hidden]) .step-sources a[href="#source-${id}"]`);
      await link.click();
      await expect(page).toHaveURL(/#step-3$/);
      const toggle = page.locator("[data-sources-toggle]");
      await expect(toggle).toHaveAttribute("aria-pressed", "true");
      const entry = page.locator(`#source-${id}`);
      await expect(entry).toBeFocused();
      await expect(entry).toHaveAttribute("data-highlight", "");
      await expect(entry.locator(".publisher")).toBeVisible();
      // The highlight: a full accent ring (not a side bar) at 3:1 or more against the card, and a tint.
      // (Polled: the tint fades in over 300ms.)
      const look = () => entry.evaluate((el) => {
        const rgb = (c: string) => (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
        const lum = (c: number[]) =>
          c.map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i]!, 0);
        const s = getComputedStyle(el);
        const ring = rgb(s.outlineColor);
        const card = rgb(getComputedStyle(el.closest(".sources")!).backgroundColor);
        const [hi, lo] = [lum(ring), lum(card)].sort((a, b) => b - a);
        return {
          ring: s.outlineStyle === "solid" ? parseFloat(s.outlineWidth) : 0,
          bar: parseFloat(s.borderLeftWidth),
          contrast: (hi! + 0.05) / (lo! + 0.05),
          tint: s.backgroundColor,
        };
      });
      await expect.poll(async () => (await look()).ring).toBeGreaterThanOrEqual(2);
      expect((await look()).bar).toBe(0);
      await expect.poll(async () => (await look()).contrast).toBeGreaterThanOrEqual(3);
      await expect.poll(async () => (await look()).tint).toMatch(/^rgb\(/);
      // In view inside its scroll container, clear of the pinned stage and the phone bar.
      await expect
        .poll(() =>
          entry.evaluate((el) => {
            const r = el.getBoundingClientRect();
            let box: Element | null = el.parentElement;
            while (box && box !== document.body && !/(auto|scroll)/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
            const outer = box && box !== document.body ? box.getBoundingClientRect() : { top: 0, bottom: innerHeight };
            const stage = document.querySelector("[data-stage]")!.getBoundingClientRect();
            const bar = document.querySelector('[data-region="bar"]')!.getBoundingClientRect();
            const top = Math.max(outer.top, innerWidth < 900 ? stage.bottom : 0);
            const bottom = Math.min(outer.bottom, innerWidth < 640 ? bar.top : innerHeight);
            return r.top >= top - 1 && r.bottom <= bottom + 1;
          }),
        )
        .toBe(true);
      // The highlight goes with the focus; opening again keeps the card open.
      await page.locator("[data-code]").focus();
      await expect(entry).not.toHaveAttribute("data-highlight", "");
      await link.click();
      await expect(toggle).toHaveAttribute("aria-pressed", "true");
      await expect(entry).toBeFocused();
      // A reload still opens step 3.
      await page.reload();
      await settled(page);
      expect(await current(page)).toBe(3);
    });
  }

  test("a source link never touches the hash or the history, by pointer or by keyboard", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${URL}#step-3`);
    await settled(page);
    await page.evaluate(() => {
      const w = window as unknown as { hashes: string[] };
      w.hashes = [];
      addEventListener("hashchange", () => w.hashes.push(location.hash));
      addEventListener("popstate", () => w.hashes.push(location.hash));
    });
    const before = await page.evaluate(() => history.length);
    const links = page.locator("ol[data-steps] > li[data-step-id]:not([hidden]) .step-sources a");
    await links.first().click();
    await expect(page.locator(`#source-${lesson.steps[2]!.sources[0]!}`)).toBeFocused();
    await links.last().focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(`#source-${lesson.steps[2]!.sources.at(-1)!}`)).toBeFocused();
    expect(await page.evaluate(() => (window as unknown as { hashes: string[] }).hashes)).toEqual([]);
    expect(await page.evaluate(() => history.length)).toBe(before);
    await expect(page).toHaveURL(/#step-3$/);
  });

  test("a source link clicked before the lesson script runs still leaves the page on its step", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    // Hold the page's scripts until the link has been followed as a plain anchor.
    let release = () => {};
    const gate = new Promise<void>((r) => (release = r));
    await page.route("**/_astro/*.js", async (route) => {
      await gate;
      await route.continue();
    });
    await page.goto(`${URL}#step-3`, { waitUntil: "commit" });
    // (Module scripts hold up DOMContentLoaded and load, so the wait is for the first paint's mark instead.)
    await expect(page.locator("[data-lesson]")).toHaveAttribute("data-chrome", "");
    const id = lesson.steps[2]!.sources[0]!;
    await page.locator(`ol[data-steps] > li[data-step-id]:not([hidden]) .step-sources a[href="#source-${id}"]`).click();
    await expect(page).toHaveURL(new RegExp(`#source-${id}$`));
    release();
    await settled(page);
    expect(await current(page)).toBe(3);
    await expect(page).toHaveURL(/#step-3$/);
  });

  test("1280x800: opening Sources or About leaves the code box where the reader scrolled it", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${URL}#step-1`);
    await settled(page);
    const code = page.locator("[data-code]");
    await page.locator("[data-code-toggle]").click(); // the whole file (the panel opens on the step's lines)
    // Scrolled away from the live lines, to the end of the manifest.
    const end = await code.evaluate((el) => {
      el.scrollTop = el.scrollHeight;
      return el.scrollTop;
    });
    expect(end).toBeGreaterThan(0);
    const frames = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    await page.locator("[data-sources-toggle]").click();
    await expect(page.locator("[data-sources-toggle]")).toHaveAttribute("aria-pressed", "true");
    await frames();
    await page.waitForTimeout(400); // past a smooth scroll, had one started
    expect(await code.evaluate((el) => el.scrollTop)).toBe(end);
    await page.locator("details[data-about] > summary").click();
    await expect(page.locator("details[data-about]")).toHaveAttribute("open", "");
    await frames();
    await page.waitForTimeout(400);
    expect(await code.evaluate((el) => el.scrollTop)).toBe(end);
  });
});

test.describe("finishing the lesson", () => {
  /** Notes, on the page, whether the page was ready ([data-ready]) when the lesson was first stored as done. */
  async function watchDone(page: Page) {
    await page.addInitScript(() => {
      const w = window as unknown as { doneReady: boolean | null };
      w.doneReady = null;
      const set = Storage.prototype.setItem;
      Storage.prototype.setItem = function (this: Storage, key: string, value: string) {
        if (key === "ks-progress" && w.doneReady === null) w.doneReady = !!document.querySelector("[data-lesson][data-ready]");
        set.call(this, key, value);
      };
    });
  }

  test("a deep link to the last step whose fonts load late is done only once the page is ready", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await watchDone(page);
    // Late fonts: still inside the lesson's wait for them, so the page starts normally.
    await page.route("**/*.woff2", async (route) => {
      await new Promise((r) => setTimeout(r, 1000));
      await route.continue();
    });
    await page.goto(`${URL}#step-${TOTAL}`);
    await settled(page);
    await expect(page.locator("[data-toast]")).toHaveText("Lesson done");
    expect(await page.evaluate(() => (window as unknown as { doneReady: boolean | null }).doneReady)).toBe(true);
    expect(JSON.parse((await page.evaluate(() => localStorage.getItem("ks-progress")))!)).toEqual([lesson.id]);
  });

  test("a deep link to the last step that falls back does not mark the lesson done", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await watchDone(page);
    // Start-up fails once the live scene is built (labelsFor's last write), so the page falls back.
    await page.addInitScript(() => {
      const set = CSSStyleDeclaration.prototype.setProperty;
      CSSStyleDeclaration.prototype.setProperty = function (this: CSSStyleDeclaration, name: string, ...rest: [string, string?]) {
        set.call(this, name, ...rest);
        if (name === "--stamp-boost") throw new Error("injected: after labelsFor");
      };
    });
    await page.goto(`${URL}#step-${TOTAL}`);
    await expect(page.locator("[data-lesson]")).toHaveAttribute("data-fallback", "", { timeout: 12_000 });
    await page.waitForTimeout(900); // past the toast's delay
    await expect(page.locator("[data-toast]")).toBeHidden();
    expect(await page.evaluate(() => localStorage.getItem("ks-progress"))).toBeNull();
  });
});

test.describe("before and without the lesson script", () => {
  test("Review Focus 4 + start-up: with the module blocked, the page agrees with itself, then falls back", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.route("**/_astro/*.js", (route) => route.abort());
    await page.goto(`${URL}#step-${RETIRE}`);
    const root = page.locator("[data-lesson]");
    // First paint: ready-retire everywhere, though the scene is not drawn yet.
    await expect(root).toHaveAttribute("data-chrome", "");
    await expect(page.locator("ol[data-steps] > li:not([hidden])")).toHaveCount(1);
    await expect(page.locator(`li[data-step-id="${lesson.steps[RETIRE - 1]!.id}"]`)).toBeVisible();
    expect(await current(page)).toBe(RETIRE);
    expect(await facts(page)).toEqual(expected(RETIRE - 1));
    const hl = await page.locator("[data-code] li.is-hl").evaluateAll((els) => els.map((el) => Number(el.getAttribute("data-line"))));
    expect(hl).toEqual(lesson.steps[RETIRE - 1]!.lines);
    await expect(page.locator("#scene-alt")).toHaveText((await page.locator(`li[data-step-id="${lesson.steps[RETIRE - 1]!.id}"]`).getAttribute("data-scene-alt"))!);
    // No module: after the timeout the no-JavaScript reading returns (every step, the last step's scene and facts).
    await expect(root).toHaveAttribute("data-fallback", "", { timeout: 12_000 });
    await expect(page.locator("ol[data-steps] > li[data-step-id]:visible")).toHaveCount(TOTAL);
    await expect(page.locator("svg[data-scene] [data-static]")).toBeVisible();
    await expect(page.locator('[data-controls] button[data-go="next"]')).toBeHidden();
    expect(await facts(page)).toEqual(expected(TOTAL - 1));
  });
});

test.describe("start-up failure after the lesson module has wired the controls", () => {
  /** labelsFor is the last start-up step that can throw: make it throw (--stamp-boost is written only there). */
  async function failFitLabels(page: Page) {
    await page.addInitScript(() => {
      const set = CSSStyleDeclaration.prototype.setProperty;
      CSSStyleDeclaration.prototype.setProperty = function (this: CSSStyleDeclaration, name: string, ...rest: [string, string?]) {
        if (name === "--stamp-boost") throw new Error("injected: labelsFor failed");
        set.call(this, name, ...rest);
      };
    });
  }

  test("a throw after the live scene is built falls back to the build-time last-step scene", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    // Throw only once labelsFor has run to its end (its last write is --stamp-boost), so the live scene has left
    // its label scale, label mode, stamp boost and edge-fade defs behind for the fallback to clear.
    await page.addInitScript(() => {
      const set = CSSStyleDeclaration.prototype.setProperty;
      CSSStyleDeclaration.prototype.setProperty = function (this: CSSStyleDeclaration, name: string, ...rest: [string, string?]) {
        set.call(this, name, ...rest);
        if (name === "--stamp-boost") throw new Error("injected: after labelsFor");
      };
    });
    await page.goto(`${URL}#step-2`);
    const root = page.locator("[data-lesson]");
    await expect(root).toHaveAttribute("data-fallback", "", { timeout: 12_000 });
    await expect(root).not.toHaveAttribute("data-ready", "");
    // The static copy is still there and shown; no half-built live actors are left next to it.
    await expect(page.locator("svg[data-scene] [data-static]")).toBeVisible();
    await expect(page.locator("svg[data-scene] > .scene-actors")).toHaveCount(0);
    await expect(page.locator("svg[data-scene] [data-static] [data-pod]")).toHaveCount(6);
    // Nothing the live scene set on the svg is left: label scale, label mode, stamp boost, the edge-fade defs.
    const svg = page.locator("svg[data-scene]");
    expect(await svg.getAttribute("style")).toBeFalsy();
    await expect(svg).not.toHaveAttribute("data-small-labels");
    await expect(svg.locator("#ks-fade")).toHaveCount(0);
    await expect(page.locator("ol[data-steps] > li[data-step-id]:visible")).toHaveCount(TOTAL);
    expect(await facts(page)).toEqual(expected(TOTAL - 1));
  });

  test("in the fallback reading, keys and hash changes never re-hide steps", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await failFitLabels(page);
    await page.goto(URL);
    const root = page.locator("[data-lesson]");
    await expect(root).toHaveAttribute("data-fallback", "", { timeout: 12_000 });
    const steps = page.locator("ol[data-steps] > li[data-step-id]:visible");
    await expect(steps).toHaveCount(TOTAL);
    // A focusable element inside the lesson, so the key handler would act on the arrows.
    await page.locator("[data-lesson] a").first().focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect(steps).toHaveCount(TOTAL);
    await page.evaluate(() => (location.hash = "#step-3"));
    await page.waitForTimeout(100);
    await expect(steps).toHaveCount(TOTAL);
    await expect(page).toHaveURL(/#step-3$/);
    expect(await facts(page)).toEqual(expected(TOTAL - 1));
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("Review Focus 4: every step title, body and the code render", async ({ page }) => {
    await page.goto(URL);
    const items = page.locator("ol[data-steps] > li[data-step-id]");
    await expect(items).toHaveCount(TOTAL);
    for (let i = 0; i < TOTAL; i++) {
      await expect(items.nth(i).locator("h2")).toBeVisible();
      await expect(items.nth(i).locator("p").first()).toBeVisible();
    }
    await expect(page.locator("[data-code]")).toBeVisible();
    await expect(page.locator("[data-code]")).toContainText("replicas: 3");
    // The scene shows the last step.
    await expect(page.locator("svg[data-scene] [data-pod]")).toHaveCount(6);
    await expect(page.locator('svg[data-scene] [data-pod][data-state="ready"]')).toHaveCount(lesson.facts(lesson.steps[TOTAL - 1]!.state).find((f) => f.id === "available")!.value);
    await expect(page.locator("#scene-alt")).toHaveText(
      (await items.nth(TOTAL - 1).getAttribute("data-scene-alt"))!,
    );
    await expect(page.locator('[data-controls] button[data-go="next"]')).toBeHidden();
    await expect(page.locator('[data-region="head"]').getByRole("link", { name: /Chapter 4/ })).toBeVisible();
    // After the last step, the way on: the next lesson.
    const end = page.locator("[data-steps-end] a");
    await expect(end).toBeVisible();
    await expect(end).toHaveAccessibleName(NEXT_NAME);
    await expect(end).toHaveAttribute("href", NEXT_HREF);
    // The Sources card is open (a step's source link is a plain anchor here), and the Practise card links on.
    await expect(page.locator("[data-sources-toggle]")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".sources .publisher").filter({ visible: true })).toHaveCount(lesson.sources.length);
    await expect(page.locator("[data-practise] a")).toHaveAttribute("href", "/kubestronaut-learn/04-workloads/#checkpoint");
    // The facts card shows the last step's values; the live (last-step) lines carry their notes.
    const notes = page.locator("[data-code] .line-note").filter({ visible: true });
    await expect(notes).toHaveCount(lesson.steps[TOTAL - 1]!.lines.filter((l) => [6, 7, 11, 12, 16, 23, 26, 36, 37].includes(l)).length);
  });
});
