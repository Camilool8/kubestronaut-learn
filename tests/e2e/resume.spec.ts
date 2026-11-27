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

/**
 * From the first script on, samples before every frame whether step 1's li is visible under the ks-js reading. A
 * frame is what a reader sees; the parser may create the li a moment before the inline script hides it, unpainted.
 */
async function trackStepOneShown(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __step1Shown: boolean; __frames: number };
    w.__step1Shown = false;
    w.__frames = 0;
    const look = () => {
      w.__frames++;
      const li = document.querySelector("[data-steps] > li");
      if (li && !li.hasAttribute("hidden") && document.documentElement.classList.contains("ks-js")) w.__step1Shown = true;
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
}

test("a reload without a hash opens the step the reader left, and step 1 is never shown", async ({ page }) => {
  await page.goto(`${URL}#step-3`);
  await ready(page);
  await expect.poll(() => stored(page)).toBe(3);
  await trackStepOneShown(page);
  await page.goto(URL);
  await ready(page);
  expect(await current(page)).toBe(3);
  await expect.poll(() => page.evaluate(() => location.hash)).toBe("#step-3");
  const seen = await page.evaluate(() => {
    const w = window as unknown as { __step1Shown: boolean; __frames: number };
    return { __step1Shown: w.__step1Shown, __frames: w.__frames };
  });
  expect(seen.__frames).toBeGreaterThan(0);
  expect(seen.__step1Shown).toBe(false);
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
