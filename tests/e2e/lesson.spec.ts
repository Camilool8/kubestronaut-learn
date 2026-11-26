import { test, expect, type Locator, type Page } from "@playwright/test";
import { chapters } from "../../src/curriculum/chapters";
import { lessonPath } from "../../src/curriculum/urls";
import lesson from "../../src/lessons/04-workloads/4-4-replicasets-deployments/lesson";

const chapter = chapters.find((c) => c.id === "04")!;
const URL = lessonPath(chapter, chapter.lessons.find((l) => l.id === "4.4")!);
const TOTAL = lesson.steps.length;
/** A step's 1-based number, by id: the tests name the steps they need, so adding a step does not shift them. */
const N = (id: string) => lesson.steps.findIndex((s) => s.id === id) + 1;
const SURGE = N("surge");
const RETIRE = N("ready-retire");
const CYCLE2 = N("cycle-2");
const CYCLE3 = N("cycle-3");

/** The scene has settled: no show() in flight. */
async function settled(page: Page) {
  await expect(page.locator("[data-lesson][data-ready]")).toBeAttached();
  await expect(page.locator("[data-lesson][data-busy]")).toHaveCount(0, { timeout: 8000 });
}

async function current(page: Page): Promise<number> {
  return Number(await page.locator('[data-controls] button[data-step-dot][aria-current="step"]').getAttribute("data-step-dot"));
}

/** Fact id -> value, as the strip shows it. */
async function facts(page: Page): Promise<Record<string, number>> {
  return page.locator("[data-facts] [data-fact-id]").evaluateAll((els) =>
    Object.fromEntries(els.map((el) => [el.getAttribute("data-fact-id"), Number(el.querySelector("[data-value]")!.textContent)])),
  );
}

/** The line is inside the visible box of its scroll container (the code panel). */
const inPanel = (line: Locator) =>
  line.evaluate((li) => {
    let box: Element | null = li.parentElement;
    while (box && getComputedStyle(box).overflowY === "visible") box = box.parentElement;
    const outer = box!.getBoundingClientRect();
    const r = li.getBoundingClientRect();
    return r.top >= outer.top && r.bottom <= outer.bottom;
  });

const expected = (i: number) => Object.fromEntries(lesson.facts(lesson.steps[i]!.state).map((f) => [f.id, f.value]));

/** Pods the scene shows, by state (only Pods drawn at full or terminating opacity). */
async function scenePods(page: Page) {
  return page.locator("svg[data-scene] [data-pod]").evaluateAll((els) => {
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

  test("one dot per step; Next steps through every step; the last is the Recap", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const response = await page.goto(URL);
    expect(response?.status()).toBe(200);
    await settled(page);
    await expect(page.locator("[data-controls] button[data-step-dot]")).toHaveCount(TOTAL);
    await expect(page.locator("ol[data-steps] > li[data-step-id]")).toHaveCount(TOTAL);
    expect(await current(page)).toBe(1);
    for (let n = 2; n <= TOTAL; n++) {
      await page.locator('[data-controls] button[data-go="next"]').click();
      await settled(page);
      expect(await current(page)).toBe(n);
      await expect(page.locator("ol[data-steps] > li[data-step-id]:not([hidden])")).toHaveCount(1);
      await expect(page.locator(`ol[data-steps] > li[data-step-id="${lesson.steps[n - 1]!.id}"]`)).toBeVisible();
    }
    const last = page.locator("ol[data-steps] > li[data-step-id]:not([hidden])");
    await expect(last).toHaveAttribute("data-step-id", "recap");
    await expect(last.locator("[data-kind]")).toHaveText(/Recap/);
    await expect(page).toHaveURL(new RegExp(`#step-${TOTAL}$`));
    expect(errors).toEqual([]);
  });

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
    await page.goto(URL);
    await settled(page);
    await page.evaluate(async (clicks) => {
      const next = document.querySelector('[data-controls] button[data-go="next"]') as HTMLButtonElement;
      for (let i = 0; i < clicks; i++) {
        next.click();
        await new Promise((r) => setTimeout(r, 90));
      }
    }, CYCLE3 - 1);
    await page.waitForTimeout(6000);
    await settled(page);
    expect(await current(page)).toBe(CYCLE3);
    expect(await facts(page)).toEqual(expected(CYCLE3 - 1));
    const pods = await scenePods(page);
    expect(pods.running).toBe(expected(CYCLE3 - 1).running);
    expect(pods.terminating).toBe(expected(CYCLE3 - 1).terminating);
    expect(pods.hiddenNonAbsent + pods.visibleAbsent).toBe(0);
  });

  test("#step-N opens step N (ready-retire)", async ({ page }) => {
    await page.goto(`${URL}#step-${RETIRE}`);
    await settled(page);
    expect(await current(page)).toBe(RETIRE);
    await expect(page.locator(`li[data-step-id="${lesson.steps[RETIRE - 1]!.id}"]`)).toBeVisible();
    expect(await facts(page)).toEqual(expected(RETIRE - 1));
    // The highlighted lines (26-29, the readiness probe, below the panel's first screen) are scrolled into view on load.
    const hl = page.locator("[data-code] li.is-hl").first();
    await expect(hl).toHaveAttribute("data-line", String(lesson.steps[RETIRE - 1]!.lines[0]));
    await expect.poll(() => inPanel(hl)).toBe(true);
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

  test("step 1 highlights replicas: 3 inside the code panel's visible box", async ({ page }) => {
    await page.goto(URL);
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
        const scale = svg.getScreenCTM()!.a;
        const small = [...svg.querySelectorAll<SVGTextElement>(".sticker text")]
          .filter((t) => getComputedStyle(t).display !== "none" && getComputedStyle(t.closest(".sticker")!).display !== "none")
          .map((t) => parseFloat(getComputedStyle(t).fontSize) * scale)
          .filter((px) => px < 12);
        // Stamp text ("rev 1") is not a sticker: it must render at 12px or more itself (rotated, so use the CTM's length).
        const stamps = [...svg.querySelectorAll<SVGTextElement>(".stamp-text")]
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
      const scene = await page.locator("svg[data-scene] [data-actor]").evaluateAll((els) =>
        els.map((el) => `${el.getAttribute("data-actor")}|${el.getAttribute("class")}|${el.getAttribute("data-state") ?? ""}|${(el as SVGGElement).style.opacity}`),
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

  test("lesson switcher and breadcrumb", async ({ page }) => {
    await page.goto(URL);
    const crumbs = page.getByRole("navigation", { name: "Breadcrumb" });
    await expect(crumbs.getByRole("link", { name: "Course" })).toHaveAttribute("href", "/kubestronaut-learn/");
    await expect(crumbs.getByRole("link", { name: /Workloads/ })).toHaveAttribute("href", "/kubestronaut-learn/04-workloads/");
    const switcher = page.locator("details[data-switcher]");
    await switcher.locator("summary").click();
    await expect(switcher.locator("li")).toHaveCount(chapter.lessons.length);
    await expect(switcher.locator('[aria-current="page"]')).toContainText("ReplicaSets and Deployments");
  });

  test("the keys step only inside the lesson, not inside the code", async ({ page }) => {
    await page.goto(URL);
    await settled(page);
    await page.locator('[data-controls] button[data-go="next"]').focus();
    await page.keyboard.press("ArrowRight");
    await settled(page);
    expect(await current(page)).toBe(2);
    await page.keyboard.press("ArrowLeft");
    await settled(page);
    expect(await current(page)).toBe(1);
    await page.locator("[data-code]").focus();
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(100);
    expect(await current(page)).toBe(1);
    await expect(page.locator("[data-key-hint]")).toBeVisible();
  });
});

test.describe("narrow screens", () => {
  test("390x844: scene and Next stay on screen on every step, even scrolled", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(URL);
    await settled(page);
    const inView = async () =>
      page.evaluate(() => {
        const within = (el: Element | null) => {
          if (!el) return false;
          const r = el.getBoundingClientRect();
          return r.height > 0 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth;
        };
        return {
          scene: within(document.querySelector("svg[data-scene]")),
          next: within(document.querySelector('[data-controls] button[data-go="next"]')),
        };
      });
    for (let n = 1; n <= TOTAL; n++) {
      if (n > 1) {
        await page.locator('[data-controls] button[data-go="next"]').click();
        await settled(page);
      }
      expect(await inView(), `step ${n}`).toEqual({ scene: true, next: true });
    }
    await page.locator("[data-code]").scrollIntoViewIfNeeded();
    expect(await inView(), "scrolled to the code").toEqual({ scene: true, next: true });
    const stage = await page.locator("[data-stage]").evaluate((el) => ({
      position: getComputedStyle(el).position,
      height: el.getBoundingClientRect().height,
    }));
    expect(stage.position).toBe("sticky");
    expect(stage.height).toBeLessThanOrEqual(844 * 0.6 + 1);
    await expect(page.locator("[data-facts-summary]")).toBeVisible();
  });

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
    expect(await page.locator("[data-stage]").evaluate((el) => getComputedStyle(el).position)).not.toBe("sticky");
    const own = page.locator('[data-panel-controls] button[data-go="next"]');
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
    test(`${size.width}x${size.height}: every dot can be clicked and none overlaps Back or Next`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto(URL);
      await settled(page);
      const result = await page.evaluate(() => {
        const box = (el: Element) => el.getBoundingClientRect();
        const overlap = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        const controls = document.querySelector("[data-controls]")!;
        const buttons = [...controls.querySelectorAll('button[data-go]')].map(box);
        return [...controls.querySelectorAll<HTMLElement>("button[data-step-dot]")].map((dot) => {
          const r = box(dot);
          const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest("button");
          return { dot: dot.dataset.stepDot, hits: hit === dot, overlaps: buttons.some((b) => overlap(r, b)) };
        });
      });
      expect(result.filter((r) => !r.hits || r.overlaps), JSON.stringify(result)).toEqual([]);
      await page.locator(`[data-controls] button[data-step-dot="${TOTAL}"]`).click();
      await settled(page);
      expect(await current(page)).toBe(TOTAL);
    });
  }

  for (const size of [
    { width: 1024, height: 768 },
    { width: 1280, height: 720 },
    { width: 1440, height: 900 },
  ]) {
    test(`${size.width}x${size.height}: scene, facts and Next fit the first screen on step 1 and cycle-3`, async ({ page }) => {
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
            facts: within("[data-facts]"),
            next: within('[data-controls] button[data-go="next"]'),
          };
        });
        expect(inView, `step ${step}`).toEqual({ scene: true, facts: true, next: true });
      }
    });
  }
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
  /** fitLabels is the last start-up step that can throw: make it throw (getScreenCTM is only read there). */
  async function failFitLabels(page: Page) {
    await page.addInitScript(() => {
      SVGSVGElement.prototype.getScreenCTM = () => {
        throw new Error("injected: fitLabels failed");
      };
    });
  }

  test("a throw after the live scene is built falls back to the build-time last-step scene", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await failFitLabels(page);
    await page.goto(`${URL}#step-2`);
    const root = page.locator("[data-lesson]");
    await expect(root).toHaveAttribute("data-fallback", "", { timeout: 12_000 });
    await expect(root).not.toHaveAttribute("data-ready", "");
    // The static copy is still there and shown; no half-built live actors are left next to it.
    await expect(page.locator("svg[data-scene] [data-static]")).toBeVisible();
    await expect(page.locator("svg[data-scene] > .scene-actors")).toHaveCount(0);
    await expect(page.locator("svg[data-scene] [data-static] [data-pod]")).toHaveCount(6);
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
    await expect(page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Course" })).toBeVisible();
  });
});
