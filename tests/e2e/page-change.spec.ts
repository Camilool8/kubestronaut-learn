import { test, expect, type Page } from "@playwright/test";
import { chapters } from "../../src/curriculum/chapters";
import { lessonPath } from "../../src/curriculum/urls";

const pathOf = (id: string) => {
  const chapter = chapters.find((c) => c.lessons.some((l) => l.id === id))!;
  return lessonPath(chapter, chapter.lessons.find((l) => l.id === id)!);
};
const LESSONS = chapters.flatMap((c) => c.lessons.filter((l) => l.status === "ready").map((l) => l.id));

/** Records, at every frame from the first, whether the build-time picture (the last step's) is on screen. */
async function watchStatic(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const seen: string[] = [];
    (window as unknown as { seen: string[] }).seen = seen;
    const look = () => {
      const shown = [...document.querySelectorAll("svg[data-scene] [data-static] :is(path, rect, circle, text)")].filter(
        (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility === "visible",
      );
      if (shown.length) seen.push(`${Math.round(performance.now())}ms: ${shown.length} nodes`);
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
}

for (const id of LESSONS) {
  test(`${id}: the last step's picture never shows while the lesson opens, even on a slow connection`, async ({ page }) => {
    await watchStatic(page);
    await page.route("**/_astro/*.js", async (r) => {
      await new Promise((d) => setTimeout(d, 250));
      await r.continue();
    });
    await page.goto(pathOf(id));
    await expect(page.locator("[data-lesson][data-ready]")).toBeAttached();
    expect(await page.evaluate(() => (window as unknown as { seen: string[] }).seen)).toEqual([]);
    await expect(page.locator("svg[data-scene] > .scene-actors")).toBeVisible();
  });
}

for (const [width, height] of [
  [390, 844],
  [820, 900],
  [820, 1180],
  [1440, 900],
] as const) {
  test(`${width}x${height}: nothing on the page moves when the scene arrives`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    let release = () => {};
    const held = new Promise<void>((r) => (release = r));
    await page.route("**/_astro/*.js", async (r) => {
      await held;
      await r.continue();
    });
    await page.goto(pathOf("3.2"), { waitUntil: "commit" });
    await expect(page.locator("[data-lesson][data-chrome]")).toBeAttached();
    await page.evaluate(() => document.fonts.ready);
    const tops = () =>
      page.evaluate(() => ["[data-stage]", '[data-region="tracker"]', '[data-region="bar"]'].map((s) => document.querySelector(s)!.getBoundingClientRect().top));
    const before = await tops();
    release();
    await expect(page.locator("[data-lesson][data-ready]")).toBeAttached();
    expect(await tops()).toEqual(before);
  });
}

test("the old page has cleared before the new one appears, and the bar is a layer of its own", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    addEventListener("pagereveal", (e) => {
      const vt = (e as Event & { viewTransition?: { ready: Promise<void> } }).viewTransition;
      void vt?.ready.then(() => {
        (window as unknown as { layers: unknown }).layers = document.getAnimations().flatMap((a) => {
          const fx = a.effect as KeyframeEffect;
          const t = fx.getTiming();
          return fx.pseudoElement?.startsWith("::view-transition") ? [{ on: fx.pseudoElement, delay: t.delay, ms: Number(t.duration) }] : [];
        });
      });
    });
  });
  await page.goto(pathOf("4.1"));
  await expect(page.locator("[data-lesson][data-ready]")).toBeAttached();
  await page.locator(".brand").first().click();
  await expect(page.locator(".hero-cta")).toBeVisible();
  await page.waitForFunction(() => "layers" in window);
  const layers = await page.evaluate(() => (window as unknown as { layers: { on: string; delay?: number; ms: number }[] }).layers);
  const out = layers.find((l) => l.on === "::view-transition-old(root)")!;
  const into = layers.find((l) => l.on === "::view-transition-new(root)")!;
  expect(into.delay).toBeGreaterThanOrEqual(out.ms);
  expect(into.delay! + into.ms, "a page change stays short").toBeLessThanOrEqual(400);
  expect(layers.some((l) => l.on.includes("(site-bar)"))).toBe(true);
});

test("a lesson page asks for the lesson's own module at once, not after the first one has run", async ({ page }) => {
  await page.goto(pathOf("4.1"));
  await expect(page.locator("[data-lesson][data-ready]")).toBeAttached();
  const late = await page.evaluate(() => {
    const preloaded = new Set([...document.querySelectorAll<HTMLElement>("link[rel=modulepreload], script[type=module]")].map((el) => (el as HTMLLinkElement).href || (el as HTMLScriptElement).src));
    return performance.getEntriesByType("resource").flatMap((r) => (r.name.endsWith(".js") && !preloaded.has(r.name) ? [r.name] : []));
  });
  expect(late, "scripts the page found out about late").toEqual([]);
});
