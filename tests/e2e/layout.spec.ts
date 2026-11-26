import { test, expect, type Page } from "@playwright/test";
import { chapters } from "../../src/curriculum/chapters";
import { lessonPath } from "../../src/curriculum/urls";
import lesson from "../../src/lessons/04-workloads/4-4-replicasets-deployments/lesson";

/*
 * The lesson page shell (spec "1. Lesson page"): one screen on a tall desktop, page scroll on a short one, and a
 * single column with a pinned stage below 900px. Geometry only; what goes inside the regions has its own tests.
 */
const chapter = chapters.find((c) => c.id === "04")!;
const URL = lessonPath(chapter, chapter.lessons.find((l) => l.id === "4.4")!);
const TOTAL = lesson.steps.length;
const CARD = "[data-steps] > li:not([hidden])";

async function openLesson(page: Page, step: number) {
  await page.goto(`${URL}#step-${step}`);
  await expect(page.locator("[data-lesson][data-ready]")).toBeAttached();
  await expect(page.locator("[data-lesson][data-busy]")).toHaveCount(0, { timeout: 8000 });
}

type Box = { top: number; left: number; width: number; height: number; bottom: number; right: number };
const box = (page: Page, sel: string): Promise<Box> =>
  page.locator(sel).first().evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { top: r.top, left: r.left, width: r.width, height: r.height, bottom: r.bottom, right: r.right };
  });

/** The element is drawn and lies wholly inside the viewport. */
const inViewport = (page: Page, sel: string) =>
  page.locator(sel).first().evaluate((el) => {
    const r = el.getBoundingClientRect();
    return r.height > 0 && r.width > 0 && r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight + 0.5 && r.right <= innerWidth + 0.5;
  });

const pageOverflow = (page: Page) => page.evaluate(() => document.scrollingElement!.scrollHeight - innerHeight);

test("1440x900: one screen, no page scroll; stage, step card, code and controls all in view", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openLesson(page, 5);
  expect(await pageOverflow(page)).toBeLessThanOrEqual(1);
  for (const sel of ["[data-stage]", CARD, "[data-code] li.is-hl", '[data-go="next"]'])
    expect(await inViewport(page, sel), sel).toBe(true);
  // The rail scrolls on its own; the regions sit where the spec puts them.
  expect(await page.locator('[data-region="rail"]').evaluate((el) => getComputedStyle(el).overflowY)).toBe("auto");
  const [head, stage, bar, rail] = await Promise.all(
    ['[data-region="head"]', '[data-region="stage"]', '[data-region="bar"]', '[data-region="rail"]'].map((s) => box(page, s)),
  );
  expect(head.bottom).toBeLessThanOrEqual(stage.top + 1);
  expect(stage.bottom).toBeLessThanOrEqual(bar.top + 1);
  expect(rail.left).toBeGreaterThanOrEqual(stage.right);
  expect(rail.width).toBeGreaterThanOrEqual(400);
  expect(rail.width).toBeLessThanOrEqual(440);
  expect(stage.height).toBeGreaterThan(480);
});

for (const size of [
  { width: 1280, height: 800 },
  { width: 1024, height: 768 },
]) {
  test(`${size.width}x${size.height}: falls back to page scroll, stage and step card in the first screen`, async ({ page }) => {
    await page.setViewportSize(size);
    await openLesson(page, 5);
    // Short screen: the rail no longer scrolls on its own, the page does.
    expect(await page.locator('[data-region="rail"]').evaluate((el) => getComputedStyle(el).overflowY)).toBe("visible");
    expect(await pageOverflow(page)).toBeGreaterThan(0);
    expect(await inViewport(page, "[data-stage]"), "stage").toBe(true);
    expect(await inViewport(page, '[data-go="next"]'), "Next").toBe(true);
    const card = await box(page, CARD);
    expect(card.top).toBeGreaterThanOrEqual(0);
    expect(card.top).toBeLessThan(size.height / 2);
    const rail = await box(page, '[data-region="rail"]');
    if (size.width < 1260) {
      expect(rail.width).toBeGreaterThanOrEqual(340);
      expect(rail.width).toBeLessThanOrEqual(430);
    }
  });
}

test("390x844: compact head, stage pinned edge to edge at 230-400px, step card right under it", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openLesson(page, 2);
  const stage = await box(page, "[data-stage]");
  expect(stage.left).toBe(0);
  expect(stage.width).toBe(390);
  expect(stage.height).toBeGreaterThanOrEqual(230);
  expect(stage.height).toBeLessThanOrEqual(400);
  expect(stage.top).toBeLessThan(200);
  const card = await box(page, CARD);
  expect(card.top - (stage.top + stage.height)).toBeLessThan(48);
  expect(await page.locator("[data-stage]").evaluate((el) => getComputedStyle(el).position)).toBe("sticky");
  // Pinned: still at the top after the page scrolls.
  await page.evaluate(() => scrollTo(0, 600));
  expect((await box(page, "[data-stage]")).top).toBe(0);
  // Badges and summary live in "About this lesson", after the cards.
  await expect(page.locator('[data-region="head"] .lesson-meta')).toBeHidden();
  const about = page.locator("details[data-about]");
  await about.locator("summary").click();
  await expect(about.locator(".lesson-meta")).toBeVisible();
  await expect(about.locator(".lesson-summary")).toBeVisible();
  // Document order of the column (the pinned stage is left out: its box follows the scroll).
  const order = await page.evaluate(() =>
    ['[data-region="head"]', "[data-steps]", "[data-code]", "[data-facts]", ".sources", "details[data-about]"].map(
      (s) => document.querySelector(s)!.getBoundingClientRect().top + scrollY,
    ),
  );
  expect(order).toEqual([...order].sort((a, b) => a - b));
});

test("390x844: Back and Next are a fixed bottom bar; content is padded clear of it", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openLesson(page, 1);
  const bar = page.locator('[data-region="bar"]');
  const style = await bar.evaluate((el) => {
    const s = getComputedStyle(el);
    return { position: s.position, bottom: s.bottom, left: s.left, right: s.right };
  });
  expect(style).toEqual({ position: "fixed", bottom: "0px", left: "0px", right: "0px" });
  await page.evaluate(() => scrollTo(0, document.scrollingElement!.scrollHeight));
  const barBox = await box(page, '[data-region="bar"]');
  expect(Math.round(barBox.bottom)).toBe(844);
  expect(await inViewport(page, '[data-go="next"]')).toBe(true);
  expect(await inViewport(page, '[data-go="back"]')).toBe(true);
  const lastBottom = await page.evaluate(() => {
    const rail = document.querySelector('[data-region="rail"]')!;
    return Math.max(...[...rail.children].filter((el) => el.getClientRects().length).map((el) => el.getBoundingClientRect().bottom));
  });
  expect(lastBottom).toBeLessThanOrEqual(barBox.top);
});

test("844x390 landscape: stage not pinned", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await openLesson(page, 1);
  expect(await page.locator("[data-stage]").evaluate((el) => getComputedStyle(el).position)).not.toBe("sticky");
  const stage = await box(page, "[data-stage]");
  expect(stage.height).toBeGreaterThan(390 * 0.7);
  expect(stage.height).toBeLessThanOrEqual(390 * 0.78 + 1);
});

test("no horizontal scroll at 320, 390, 900, 1259, 1260, 1440", async ({ page }) => {
  for (const width of [320, 390, 900, 1259, 1260, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await openLesson(page, 1);
    expect(await page.evaluate(() => document.scrollingElement!.scrollWidth - innerWidth), `${width}px`).toBeLessThanOrEqual(0);
  }
});

test("module blocked: the new layout still reads as the no-JavaScript lesson", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.route("**/_astro/*.js", (r) => r.abort());
  await page.goto(`${URL}#step-2`);
  const root = page.locator("[data-lesson]");
  await expect(root).toHaveAttribute("data-fallback", "", { timeout: 12_000 });
  await expect(page.locator("ol[data-steps] > li[data-step-id]:visible")).toHaveCount(TOTAL);
  await expect(page.locator("svg[data-scene] [data-static]")).toBeVisible();
  await expect(page.locator("[data-controls]")).toBeHidden();
  await expect(page.locator("[data-code]")).toBeVisible();
  await expect(page.locator("[data-facts]")).toBeVisible();
  // Every step reachable: the page or the rail scrolls to the last one.
  const last = page.locator("ol[data-steps] > li[data-step-id]").last();
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport();
});

test("1440: the lesson sits beside the course sidebar; the home page reserves no sidebar track", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openLesson(page, 1);
  const side = await box(page, ".shell-sidebar");
  expect(side.left).toBe(0);
  expect((await box(page, '[data-region="head"]')).left).toBeGreaterThanOrEqual(side.right);
  await page.goto("./");
  await expect(page.locator(".shell-sidebar")).toHaveCount(0);
  expect((await box(page, ".shell-main")).left).toBe(0);
});

for (const [name, path] of [
  ["home page", "./"],
  ["chapter page", "04-workloads/"],
] as const) {
  test(`1440px: the ${name}'s .page column is the full 56rem (896px), centred`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(path);
    // Centred in the main column (the chapter page has the course sidebar to its left).
    const col = await box(page, ".page");
    const mainCol = await box(page, ".shell-main");
    expect(col.width).toBe(896);
    expect(col.left).toBeCloseTo(mainCol.left + (mainCol.width - 896) / 2, 1);
  });
}


/*
 * Follow-ups: the card's cap is read from the page (a probe element sized by var(--card-max), resolved by the browser),
 * never recomputed here.
 */
const cardMax = (page: Page) =>
  page.evaluate(() => {
    const probe = document.createElement("div");
    probe.style.cssText =
      "position:absolute;visibility:hidden;inline-size:1px;block-size:var(--card-max, 0px)";
    document.querySelector("[data-lesson]")!.append(probe);
    const px = probe.getBoundingClientRect().height;
    probe.remove();
    return px;
  });

/** The step whose card is tallest: the one that scrolls inside its cap. */
async function longestStep(page: Page) {
  let best = 1;
  let tallest = 0;
  for (let n = 1; n <= TOTAL; n++) {
    // A fresh load per step: a hash change alone would play each step (seconds each since the calmer motion).
    await page.goto(`${URL}#step-${n}`);
    await page.reload();
    await expect(page.locator("[data-lesson][data-busy]")).toHaveCount(0, {
      timeout: 8000,
    });
    const h = await page
      .locator(CARD)
      .first()
      .evaluate((el) => el.scrollHeight);
    if (h > tallest) [best, tallest] = [n, h];
  }
  return best;
}

test("--card-max resolves to a real length through the probe", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openLesson(page, 1);
  expect(await cardMax(page)).toBeGreaterThan(100);
});

test("390x844 and 320x640: once the stage pins, the step card's cap is the pinned --card-max", async ({ page }) => {
  for (const size of [
    { width: 390, height: 844 },
    { width: 320, height: 640 },
  ]) {
    await page.setViewportSize(size);
    await openLesson(page, await longestStep(page));
    await page.evaluate(() => scrollTo(0, 400));
    expect((await box(page, "[data-stage]")).top).toBe(0);
    const cap = await page.locator(CARD).first().evaluate((el) => parseFloat(getComputedStyle(el).maxBlockSize));
    expect(cap, `${size.width}x${size.height}`).toBeCloseTo(await cardMax(page), 0);
  }
});

test("768x1024 tablet: once the stage pins, stage, step card and bar are in view and the card takes the pinned cap", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await openLesson(page, await longestStep(page));
  // Scroll exactly until the stage pins (8px from the top): the card then sits right under the stage and the bar.
  await page.evaluate(() => scrollTo(0, document.querySelector("[data-stage]")!.getBoundingClientRect().top + scrollY - 8));
  expect((await box(page, "[data-stage]")).top).toBeCloseTo(8, 0);
  for (const sel of ["[data-stage]", CARD, '[data-region="bar"]', '.lesson-bar [data-go="next"]', '.lesson-bar [data-go="back"]'])
    await expect.poll(() => inViewport(page, sel), { message: sel, timeout: 3000 }).toBe(true); // polled: a step slides in for ~430ms
  const cap = await page.locator(CARD).first().evaluate((el) => parseFloat(getComputedStyle(el).maxBlockSize));
  expect(cap).toBeCloseTo(await cardMax(page), 0);
});

for (const height of [859, 861]) {
  test(`1440x${height} (either side of the 860px boundary): regions lay out without overlap`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height });
    await openLesson(page, await 5);
    const [head, stage, tracker, bar] = await Promise.all(
      [
        '[data-region="head"]',
        '[data-region="stage"]',
        ".lesson-tracker",
        '[data-region="bar"]',
      ].map((s) => box(page, s)),
    );
    expect(head.bottom).toBeLessThanOrEqual(stage.top + 1);
    expect(stage.bottom).toBeLessThanOrEqual(tracker.top + 1);
    expect(stage.bottom).toBeLessThanOrEqual(bar.top + 1);
    const card = await box(page, CARD);
    const rail = await box(page, '[data-region="rail"]');
    expect(card.left).toBeGreaterThanOrEqual(stage.right - 1);
    expect(card.bottom).toBeLessThanOrEqual(rail.bottom + 1);
  });
}

for (const height of [520, 500, 440])
  test(`1280x${height} short wide window: the step text and Back/Next are reached without scrolling past the stage`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height });
    await openLesson(page, await longestStep(page));
    await page.evaluate(() => scrollTo(0, 0));
    // The first line of the step text is on the first screen.
    const firstLine = await page
      .locator(`${CARD} p:not(.step-meta)`)
      .first()
      .evaluate((el) => {
        const r = el.getBoundingClientRect();
        return { top: r.top, bottom: r.bottom };
      });
    expect(firstLine.top).toBeGreaterThanOrEqual(0);
    expect(firstLine.top).toBeLessThan(500);
    // Bring Back/Next into view: the page may scroll, but the stage stays at least partly on screen.
    await page.evaluate(() => {
      // The least scroll that brings the bar's controls on screen (scrollIntoView would centre them).
      const r = document
        .querySelector('.lesson-bar [data-go="next"]')!
        .getBoundingClientRect();
      scrollBy(0, Math.max(0, r.bottom - innerHeight));
    });
    expect(await inViewport(page, '.lesson-bar [data-go="next"]')).toBe(true);
    expect(await inViewport(page, '.lesson-bar [data-go="back"]')).toBe(true);
    const stage = await box(page, "[data-stage]");
    // Not scrolled past it: over half of the stage is still on screen (the code panel floor can cost a few px).
    expect(stage.bottom, "the page has not scrolled past the stage").toBeGreaterThan(stage.height / 2);
    // The card never takes more than its cap, so the step text does not push the controls further down.
    expect((await box(page, CARD)).height).toBeLessThanOrEqual(
      (await cardMax(page)) + 1,
    );
    // Under 520px tall the 16rem (256px) floor is gone: the cap is the 55% share of the window, however small.
    if (height <= 520) expect(await cardMax(page)).toBeLessThan(256);
  });

test("1440x900: the stage's ink shadow is not clipped by the stage region", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openLesson(page, 1);
  const m = await page.evaluate(() => {
    const stage = document.querySelector<HTMLElement>("[data-stage]")!;
    const region = document.querySelector<HTMLElement>('[data-region="stage"]')!;
    const nums = (getComputedStyle(stage).boxShadow.match(/-?\d+(\.\d+)?px/g) ?? []).map(parseFloat);
    const c = getComputedStyle(region);
    return { x: nums[0], y: nums[1], overflow: c.overflowX, margin: parseFloat(c.overflowClipMargin) };
  });
  expect(m.overflow).toBe("clip");
  expect(m.x).toBeGreaterThan(0);
  expect(m.margin, JSON.stringify(m)).toBeGreaterThanOrEqual(Math.max(m.x, m.y));
});

for (const height of [500, 440])
  test(`1280x${height}: the step card and the code box with its live lines fit the first screen`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height });
    await openLesson(page, 1);
    await page.evaluate(() => scrollTo(0, 0));
    const code = await box(page, "[data-code]");
    expect(code.bottom, "the code box ends inside the first screen").toBeLessThanOrEqual(height + 0.5);
    expect(await inViewport(page, CARD)).toBe(true);
    // The first live line shows inside the code box.
    const line = await box(page, "[data-code] li.is-hl");
    expect(line.top).toBeGreaterThanOrEqual(code.top - 0.5);
    expect(line.top).toBeLessThan(code.bottom);
  });
