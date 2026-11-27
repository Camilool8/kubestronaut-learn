import { test, expect } from "@playwright/test";
import { chapters } from "../../src/curriculum/chapters";
import { lessonPath } from "../../src/curriculum/urls";
import lesson from "../../src/lessons/04-workloads/4-4-replicasets-deployments/lesson";

const chapter = chapters.find((c) => c.id === "04")!;
const LESSON_URL = lessonPath(chapter, chapter.lessons.find((l) => l.id === "4.4")!);
const TOTAL = lesson.steps.length;

test("the three first-paint fonts are preloaded from the URLs the CSS uses", async ({ page }) => {
  const fonts: string[] = [];
  page.on("request", (r) => {
    if (new URL(r.url()).pathname.endsWith(".woff2")) fonts.push(r.url());
  });
  await page.goto(LESSON_URL);
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("[data-lesson][data-ready]")).toBeAttached();

  const preloads = await page.locator("link[rel=preload][as=font]").evaluateAll((els) => els.map((e) => (e as HTMLLinkElement).href));
  expect(preloads).toHaveLength(3);
  for (const href of preloads) expect(fonts).toContain(href);
  expect(new Set(fonts).size, "no woff2 requested twice").toBe(fonts.length);
  expect(fonts.length).toBeLessThanOrEqual(6);
});

test("the next lesson is prefetched once the last step shows its link", async ({ page }) => {
  const href = await page.goto(LESSON_URL).then(() => page.locator("a[data-end-link]").first().evaluate((a) => (a as HTMLAnchorElement).href));
  const hits: string[] = [];
  page.on("request", (r) => {
    if (r.url() === href) hits.push(r.url());
  });
  await expect(page.locator("[data-lesson][data-ready]")).toBeAttached();
  await page.waitForTimeout(800);
  expect(hits, "not prefetched before the last step").toHaveLength(0);

  // The link prefetches on entering the viewport: a reader on a short window scrolls to it, so the test does too.
  const req = page.waitForRequest((r) => r.url() === href, { timeout: 10_000 });
  await page.evaluate((n) => (location.hash = `#step-${n}`), TOTAL);
  const end = page.locator("[data-controls] a[data-end-link]");
  await expect(end).toBeVisible();
  await end.scrollIntoViewIfNeeded();
  await req;
});

