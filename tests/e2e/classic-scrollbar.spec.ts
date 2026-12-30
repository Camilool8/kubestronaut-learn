import { test, expect, type Page } from "@playwright/test";
import { chapters } from "../../src/curriculum/chapters";
import { readyLessons } from "../../src/curriculum/progress";
import { lessonPath } from "../../src/curriculum/urls";

/*
 * Windows and most Linux desktops draw the scrollbar beside the page, not over it: the page is 15px narrower than the
 * window its media queries see. The other specs lay pages out without that strip (helpers/test.ts), so this one uses
 * Playwright's own `test`. macOS draws scrollbars over the page and has nothing to check; the pull request checks run
 * on Linux. Each test ends by breaking the page on purpose, so a check that no longer sees anything fails.
 */
const LESSONS = readyLessons(chapters).filter((r) => ["0.1", "2.5", "4.4"].includes(r.lesson.id)).map((r) => lessonPath(r.chapter, r.lesson));
const PAGES = ["", "practice/", "cluster/", "exams/", "04-workloads/", ...LESSONS];
/** Short enough that every page scrolls: a lesson fits a taller window and has no scrollbar there. */
const height = 560;

// Playwright hides scrollbars in a headless browser.
test.use({ launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } });

// (The project has no @types/node, so `process` is declared for this one read.)
declare const process: { platform: string };
test.skip(process.platform === "darwin", "macOS draws scrollbars over the page");

const stripOf = (page: Page) => page.evaluate(() => innerWidth - document.documentElement.clientWidth);
const overflowOf = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const bodyWidth = (page: Page) => page.evaluate(() => document.body.getBoundingClientRect().width);

for (const path of PAGES) {
  test(`/${path}: nothing is wider than the page beside a classic scrollbar`, async ({ page }) => {
    for (const width of [1440, 1280, 1100, 1024, 900, 768]) {
      await page.setViewportSize({ width, height });
      const response = await page.goto(path);
      expect(response?.ok(), path).toBe(true);
      expect(await stripOf(page), "the page has a classic scrollbar").toBe(15);
      expect(await overflowOf(page), `${width}px: overflow`).toBeLessThanOrEqual(0);
    }
    // With the reserved strip, 100vw is the page's own width: 4px more is too wide.
    await page.addStyleTag({ content: "main { min-inline-size: calc(100vw + 4px) !important; }" });
    expect(await overflowOf(page), "the check sees an overflow").toBeGreaterThan(0);
  });
}

test("opening the drawer does not shift the page beside a classic scrollbar", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height });
  await page.goto(LESSONS[1]!);
  await page.locator("[data-lesson][data-ready]").waitFor({ state: "attached" });
  expect(await stripOf(page), "the page has a classic scrollbar").toBe(15);
  const before = await bodyWidth(page);
  await page.locator("button[data-menu]").click();
  await expect(page.locator("#course-drawer")).toBeVisible();
  expect(await bodyWidth(page)).toBe(before);
  // Without the reserved strip (global.css) the page grows when the drawer takes the scrollbar away.
  await page.addStyleTag({ content: ":root { scrollbar-gutter: auto !important; }" });
  expect(await bodyWidth(page), "the check sees a shift").toBeGreaterThan(before);
});
