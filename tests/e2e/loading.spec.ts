import { test, expect } from "@playwright/test";
import { chapters } from "../../src/curriculum/chapters";
import { lessonPath } from "../../src/curriculum/urls";
import lesson from "../../src/lessons/04-workloads/4-4-replicasets-deployments/lesson";

const chapter = chapters.find((c) => c.id === "04")!;
const LESSON_URL = lessonPath(chapter, chapter.lessons.find((l) => l.id === "4.4")!);
const TOTAL = lesson.steps.length;

// Amended 2026-11-28: three, not four. Headings are 600 as on the simulator site, so Plex Sans 700 is not shipped.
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
  expect(fonts.some((f) => f.includes("-700-")), "no 700 weight is requested").toBe(false);
  for (const href of preloads) expect(fonts).toContain(href);
  expect(new Set(fonts).size, "no woff2 requested twice").toBe(fonts.length);
  expect(fonts.length).toBeLessThanOrEqual(6);
});

test("the next lesson is prefetched once the last step shows its link", async ({ page }) => {
  const seen: string[] = [];
  page.on("request", (r) => seen.push(r.url()));
  await page.goto(LESSON_URL);
  const href = await page.locator("a[data-end-link]").first().evaluate((a) => (a as HTMLAnchorElement).href);
  await expect(page.locator("[data-lesson][data-ready]")).toBeAttached();
  expect(seen.filter((u) => u === href), "not prefetched before the last step").toHaveLength(0);

  const req = page.waitForRequest((r) => r.url() === href, { timeout: 10_000 });
  await page.evaluate((n) => (location.hash = `#step-${n}`), TOTAL);
  const end = page.locator("[data-controls] a[data-end-link]");
  await expect(end).toBeVisible();
  await end.scrollIntoViewIfNeeded();
  await req;
});

