import { test, expect, type Page } from "@playwright/test";
import { chapters } from "../../src/curriculum/chapters";
import { lessonPath } from "../../src/curriculum/urls";
import { nextLesson } from "../../src/curriculum/progress";
import lesson from "../../src/lessons/04-workloads/4-4-replicasets-deployments/lesson";

/** The lesson under test: every id, URL and next-lesson expectation below derives from it. */
const LESSON_ID = lesson.id;
const chapter = chapters.find((c) => c.id === lesson.chapter);
const ref = chapter?.lessons.find((l) => l.id === LESSON_ID);
if (!chapter || !ref) throw new Error(`rehearse.spec: lesson ${LESSON_ID} (chapter ${lesson.chapter}) is not in the curriculum`);
const URL = lessonPath(chapter, ref);
const TOTAL = lesson.steps.length;
const SIM = "https://camilool8.github.io/kubestronaut-sim/";
const REPO = "https://github.com/Camilool8/kubestronaut-sim";
const COMMANDS = ["git clone https://github.com/Camilool8/kubestronaut-sim.git", "cd kubestronaut-sim", "./sim up ckad-mock-01"];

async function settled(page: Page) {
  await expect(page.locator("[data-lesson][data-ready]")).toBeAttached();
  await expect(page.locator("[data-lesson][data-busy]")).toHaveCount(0, { timeout: 8000 });
}
async function toEnd(page: Page) {
  await page.goto(URL);
  await settled(page);
  for (let n = 1; n < TOTAL; n++) await page.locator('[data-controls] button[data-go="next"]').click();
  await settled(page);
}
const block = (page: Page) => page.locator("[data-rehearse]");

test.describe("rehearse block", () => {
  test("appears once the Recap step is reached, and stays after going back", async ({ page }) => {
    await page.goto(URL);
    await settled(page);
    await expect(block(page)).toBeHidden();
    for (let n = 1; n < TOTAL; n++) await page.locator('[data-controls] button[data-go="next"]').click();
    await expect(block(page)).toBeVisible();
    await page.locator('[data-controls] button[data-go="back"]').click();
    await expect(block(page)).toBeVisible();
  });

  test("a deep link to the last step shows it straight away", async ({ page }) => {
    await page.goto(`${URL}#step-${TOTAL}`);
    await settled(page);
    await expect(block(page)).toBeVisible();
  });

  test("copy, text, links and next lesson", async ({ page }) => {
    await toEnd(page);
    await expect(block(page).getByText("Tested in CKAD · Application Deployment (20% of the exam)")).toBeVisible();
    await expect(block(page)).toContainText("9GB");
    await expect(block(page)).toContainText("12GB");
    const lines = await block(page).locator("[data-commands] [data-command]").allTextContents();
    expect(lines.map((l) => l.trim())).toEqual(COMMANDS);
    const href = (name: string) => block(page).getByRole("link", { name }).getAttribute("href");
    expect(await href("How the simulator grades")).toBe(`${SIM}#exams`);
    expect(await href("The CKAD mock")).toBe(`${SIM}#exams`);
    expect(await href("Install guide")).toBe(`${REPO}/blob/main/docs/install.md`);
    expect(await href("Sim already running? Open the drill")).toBe(
      "http://localhost:8080/#/exams/ckad-mock-01/mode?domain=Application%20Deployment",
    );
    // nextLesson throws when LESSON_ID is not in the curriculum, so a wrong anchor fails here, not silently.
    const want = nextLesson(chapters, LESSON_ID, "/kubestronaut-learn/");
    const next = page.locator("[data-next-lesson]");
    if (!want) await expect(next).toHaveCount(0);
    else if (want.status === "ready") {
      expect(await next.evaluate((el) => el.tagName)).toBe("A");
      expect(await next.getAttribute("href")).toBe(want.href);
    } else {
      await expect(next).toContainText("Next lesson");
      await expect(next).toContainText("Coming soon");
      expect(await next.evaluate((el) => el.tagName)).not.toBe("A");
      await expect(next.locator("a")).toHaveCount(0);
    }
  });

  test("copy succeeds: label says Copied, live region announces, clipboard has the commands", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await toEnd(page);
    const btn = block(page).locator("[data-copy]");
    await btn.click();
    await expect(btn).toContainText("Copied");
    await expect(block(page).locator("[data-copy-status]")).toContainText("copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(COMMANDS.join("\n"));
  });

  test("copy fails honestly when there is no clipboard", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
    });
    await toEnd(page);
    const btn = block(page).locator("[data-copy]");
    await btn.click();
    await expect(btn).toContainText("Copy failed");
    await expect(btn).not.toContainText("Copied");
    await expect(block(page).locator("[data-copy-status]")).toContainText("failed");
  });

  test("no JavaScript: the block and its commands are in the page", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto(URL);
    await expect(block(page)).toBeVisible();
    await expect(block(page).locator("[data-command]")).toHaveCount(3);
    await expect(block(page).locator("[data-copy]")).toBeHidden();
    await ctx.close();
  });

  for (const [w, h] of [[1440, 900], [390, 844]] as const) {
    test(`${w}x${h}: commands wrap, nothing scrolls sideways (JS on)`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await toEnd(page);
      const pre = block(page).locator("[data-commands]");
      expect(await pre.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    });
    test(`${w}x${h}: commands wrap, nothing scrolls sideways (no JS)`, async ({ browser }) => {
      const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: w, height: h } });
      const page = await ctx.newPage();
      await page.goto(URL);
      const pre = block(page).locator("[data-commands]");
      await expect(pre).toBeVisible();
      expect(await pre.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
      await ctx.close();
    });
  }

  test("390x844 on the last step: Next and the scene stay on screen", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await toEnd(page);
    const r = await page.evaluate(() => {
      const s = document.querySelector("svg[data-scene]")!.getBoundingClientRect();
      const n = document.querySelector('[data-controls] button[data-go="next"]')!.getBoundingClientRect();
      return { scene: s.top >= 0 && s.bottom <= innerHeight, next: n.top >= 0 && n.bottom <= innerHeight };
    });
    expect(r).toEqual({ scene: true, next: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
});
