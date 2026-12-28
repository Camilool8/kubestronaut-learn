import { test, expect, type Browser, type Page } from "@playwright/test";
import { chapters } from "../../src/curriculum/chapters";
import { lessonPath } from "../../src/curriculum/urls";
import lesson from "../../src/lessons/04-workloads/4-4-replicasets-deployments/lesson";
import { withLongStep } from "./helpers/long-step";

/*
 * The lesson page shell: from 900px one screen at every height (an
 * 620px shell, so a shorter window scrolls by the difference only); below 900px a single column under a pinned stage,
 * the step card growing and the page scrolling; two columns on a landscape phone. Geometry only; what goes inside the
 * regions has its own tests.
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

// Amended 2026-11-28: the code's live lines were on the first screen too. The step card now takes the height its
// step needs and the code panel follows it in the rail, which is the column's one scroll box (wider from 1260px).
test("1440x900: one screen, no page scroll; stage, step card and controls all in view", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openLesson(page, 5);
  expect(await pageOverflow(page)).toBeLessThanOrEqual(1);
  for (const sel of ["[data-stage]", `${CARD} h2`, '[data-controls] [data-go="next"]'])
    expect(await inViewport(page, sel), sel).toBe(true);
  // The rail scrolls on its own; the regions sit in their places.
  expect(await page.locator('[data-region="rail"]').evaluate((el) => getComputedStyle(el).overflowY)).toBe("auto");
  const [head, tracker, rail, bar, stage] = await Promise.all(
    ["head", "tracker", "rail", "bar", "stage"].map((r) => box(page, `[data-region="${r}"]`)),
  );
  // The reading is one column on the left, from the lesson's name to Next; the picture is on its right.
  expect(head.bottom).toBeLessThanOrEqual(tracker.top + 1);
  expect(tracker.bottom).toBeLessThanOrEqual(rail.top + 1);
  expect(rail.bottom).toBeLessThanOrEqual(bar.top + 1);
  for (const b of [head, tracker, rail, bar]) expect(b.right).toBeLessThanOrEqual(stage.left + 1);
  expect(rail.width).toBeGreaterThanOrEqual(520);
  expect(rail.width).toBeLessThanOrEqual(680);
  // The title is the largest text on the screen and starts in its left tenth.
  const title = await page.locator(`${CARD} h2`).evaluate((el) => ({ left: el.getBoundingClientRect().left, size: parseFloat(getComputedStyle(el).fontSize) }));
  expect(title.left).toBeLessThan(144);
  expect(title.size).toBe(28);
  expect(stage.height).toBeGreaterThan(480);
});

test("390x844: compact head, stage pinned edge to edge at 230-400px, step card right under it", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openLesson(page, 2);
  const stage = await box(page, "[data-stage]");
  expect(stage.left).toBe(0);
  expect(stage.width).toBe(390);
  expect(stage.height).toBeGreaterThanOrEqual(200);
  expect(stage.height).toBeLessThanOrEqual(320);
  expect(stage.top).toBeLessThan(200);
  const card = await box(page, CARD);
  expect(card.top).toBeGreaterThanOrEqual(stage.bottom + 8);
  expect(card.top).toBeLessThanOrEqual(520);
  const pinned = '[data-region="stage"]';
  expect(await page.locator(pinned).evaluate((el) => getComputedStyle(el).position)).toBe("sticky");
  // Pinned: the title and the picture are still at the top after the page scrolls.
  await page.evaluate(() => scrollTo(0, 600));
  expect((await box(page, pinned)).top).toBe(0);
  expect(await inViewport(page, ".stage-titles [data-on]")).toBe(true);
  // Badges, summary and the full source list live in one closed row, after the reading.
  const about = page.locator("details[data-about]");
  await about.locator("summary").evaluate((el) => el.scrollIntoView({ block: "center" }));
  await about.locator("summary").click();
  await expect(about.locator(".lesson-meta")).toBeVisible();
  await expect(about.locator(".lesson-summary")).toBeVisible();
  // Document order of the column (the pinned stage is left out: its box follows the scroll).
  const order = await page.evaluate(() =>
    ['[data-region="head"]', "[data-steps]", "[data-code]", "[data-facts]", "details[data-about]"].map(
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
  expect(await inViewport(page, '[data-controls] [data-go="next"]')).toBe(true);
  expect(await inViewport(page, '[data-controls] [data-go="back"]')).toBe(true);
  const lastBottom = await page.evaluate(() => {
    const rail = document.querySelector('[data-region="rail"]')!;
    return Math.max(...[...rail.children].filter((el) => el.getClientRects().length).map((el) => el.getBoundingClientRect().bottom));
  });
  expect(lastBottom).toBeLessThanOrEqual(barBox.top);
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

test("1440px: the chapter page's .page column is the full 56rem (896px), centred", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("04-workloads/");
  // Centred in the main column (the course sidebar is to its left).
  const col = await box(page, ".page");
  const mainCol = await box(page, ".shell-main");
  expect(col.width).toBe(896);
  expect(col.left).toBeCloseTo(mainCol.left + (mainCol.width - 896) / 2, 1);
});

test("1440px: the home page is one centred column, and the hero's words start on its left edge", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("./");
  const col = await box(page, ".home");
  expect(col.left).toBeCloseTo((1440 - col.width) / 2, 1);
  expect((await box(page, "h1")).left).toBeCloseTo((await box(page, "#course-heading")).left, 1);
});

/**
 * The step with the tallest text, measured on one load: every step sits in the same grid cell (so each item is as tall
 * as the card), so this reads each step's own content, from its first child's top to its last child's bottom.
 */
const longestStep = (page: Page) =>
  page.locator("ol[data-steps] > li[data-step-id]").evaluateAll((items) => {
    const heights = items.map((li) => {
      const kids = [...li.children].filter((c) => c.getClientRects().length);
      return Math.max(...kids.map((c) => c.getBoundingClientRect().bottom)) - kids[0]!.getBoundingClientRect().top;
    });
    return heights.indexOf(Math.max(...heights)) + 1;
  });

for (const height of [619, 621]) {
  test(`1440x${height} (either side of the 620px shell): regions lay out without overlap`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height });
    await openLesson(page, 5);
    const [head, stage, tracker, bar] = await Promise.all(
      [
        '[data-region="head"]',
        '[data-region="stage"]',
        ".lesson-tracker",
        '[data-region="bar"]',
      ].map((s) => box(page, s)),
    );
    expect(head.bottom).toBeLessThanOrEqual(tracker.top + 1);
    const card = await box(page, CARD);
    const rail = await box(page, '[data-region="rail"]');
    expect(tracker.bottom).toBeLessThanOrEqual(rail.top + 1);
    expect(card.right).toBeLessThanOrEqual(stage.left + 1);
    expect(card.bottom).toBeLessThanOrEqual(rail.bottom + 1);
    expect(rail.bottom).toBeLessThanOrEqual(bar.top + 1);
  });
}

/* ------------------------------------------------------------------ layout at each size */

/** A fresh load on step n (a hash change alone would play the step). */
async function reopen(page: Page, n: number) {
  await page.goto(`${URL}#step-${n}`);
  await page.reload();
  await expect(page.locator("[data-lesson][data-ready]")).toBeAttached();
  await expect(page.locator("[data-lesson][data-busy]")).toHaveCount(0, { timeout: 8000 });
}

/** A phone or tablet that reports touch, so the controls take their 44px touch size. */
const touchPage = async (browser: Browser, baseURL: string | undefined, size: { width: number; height: number }) => {
  const context = await browser.newContext({ baseURL, viewport: size, isMobile: true, hasTouch: true });
  return { context, page: await context.newPage() };
};

/*
 * Review Focus 3. The shell is 620px (--shell-min): Back/Next end the reading column, and a taller shell put them below
 * the fold of a common laptop window (1280x720, 1366x650). Windows 620px tall or more are one screen with Back/Next in view at scrollY 0;
 * shorter ones scroll by the difference only, with the stage at 360px or more.
 */
for (const size of [
  { width: 1440, height: 780 },
  { width: 1280, height: 800 },
  { width: 1366, height: 650 },
  { width: 1280, height: 720 },
  { width: 1280, height: 590 },
]) {
  test(`Review Focus 3, ${size.width}x${size.height}: desktop is one 620px shell at every height`, async ({ page }) => {
    await page.setViewportSize(size);
    await openLesson(page, 5);
    const scrollHeight = await page.evaluate(() => document.scrollingElement!.scrollHeight);
    expect((await box(page, "[data-stage]")).height).toBeGreaterThanOrEqual(360);
    if (size.height >= 620) {
      // One screen: no page scroll, the stage and Back/Next in view at once.
      expect(scrollHeight).toBeLessThanOrEqual(size.height + 1);
      expect(await inViewport(page, "[data-stage]"), "stage at scrollY 0").toBe(true);
      expect(await inViewport(page, '[data-region="bar"]'), "Back/Next at scrollY 0").toBe(true);
    } else {
      // The page scrolls by the shell's difference only; at the end Back/Next show with most of the stage.
      expect(scrollHeight - size.height).toBeLessThanOrEqual(620 - size.height + 1);
      await page.evaluate(() => scrollTo(0, document.scrollingElement!.scrollHeight));
      expect(await inViewport(page, '[data-region="bar"]'), "Back/Next at the maximum scroll").toBe(true);
      const stage = await box(page, "[data-stage]");
      expect(Math.min(stage.bottom, size.height) - Math.max(stage.top, 0), "stage px in view").toBeGreaterThanOrEqual(300);
    }
    // The code panel follows the step card in the rail (amended 2026-11-28: it is no longer fitted to the first screen).
    await page.evaluate(() => scrollTo(0, 0));
    const code = await box(page, "[data-code]");
    expect(code.height, JSON.stringify(code)).toBeGreaterThan(0);
    // The rail scrolls on its own: a wheel over it (in its own padding, clear of the card and code boxes) moves the
    // rail and never the page.
    const rail = page.locator('[data-region="rail"]');
    expect(await rail.evaluate((el) => getComputedStyle(el).overflowY)).toBe("auto");
    const r = await box(page, '[data-region="rail"]');
    await page.mouse.move(r.right - 18, r.top + 120);
    await page.mouse.wheel(0, 400);
    await expect.poll(() => rail.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    // Containment (overscroll-behavior: contain): with the rail already at its end, a further wheel over it still
    // leaves the page where it is, in a window short enough that the page itself could scroll.
    if (size.height < 620) {
      expect(scrollHeight, "the page can scroll here, so a chained wheel would show").toBeGreaterThan(size.height + 1);
      await rail.evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
      await expect.poll(() => rail.evaluate((el) => el.scrollTop >= el.scrollHeight - el.clientHeight - 1)).toBe(true);
      await page.mouse.wheel(0, 400);
      await page.waitForTimeout(300);
      expect(await page.evaluate(() => scrollY), "page after a wheel over the rail at its end").toBe(0);
    }
  });
}

for (const size of [
  { width: 390, height: 844 },
  { width: 360, height: 740 },
]) {
  test(`${size.width}x${size.height} first screen: the lesson's name in the bar, the title, the stage, and six lines of text above the bar`, async ({
    browser,
    baseURL,
  }) => {
    const { context, page } = await touchPage(browser, baseURL, size);
    await openLesson(page, 1);
    const m = await page.evaluate(() => {
      const rect = (s: string) => document.querySelector(s)!.getBoundingClientRect();
      const lh = (el: Element) => parseFloat(getComputedStyle(el).lineHeight);
      const name = document.querySelector(".bar-title")!;
      const title = document.querySelector(".stage-titles [data-on]")!;
      const li = document.querySelector("ol[data-steps] > li:not([hidden])")!;
      return {
        y: scrollY,
        name: name.getBoundingClientRect().height / lh(name),
        title: title.getBoundingClientRect().bottom,
        stage: rect("[data-stage]").top,
        card: li.getBoundingClientRect().top,
        text: li.querySelector("p:not(.step-meta)")!.getBoundingClientRect().top,
        line: lh(li.querySelector("p:not(.step-meta)")!),
        bar: rect('[data-region="bar"]').top,
      };
    });
    expect(m.y).toBe(0);
    // Two lines for a long name, whole beside the search button; the bar is no taller for it (m.stage).
    expect(m.name, "two lines at most for the lesson's name").toBeLessThan(2.1);
    expect(m.title, "the title is above the picture").toBeLessThanOrEqual(m.stage);
    expect(m.stage, JSON.stringify(m)).toBeLessThanOrEqual(140);
    expect(m.card, JSON.stringify(m)).toBeLessThanOrEqual(520);
    expect(m.text + 6 * m.line, JSON.stringify(m)).toBeLessThanOrEqual(m.bar);
    await context.close();
  });
}

for (const size of [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
]) {
  test(`${size.width}x${size.height}: below 900px only the code panel scrolls inside itself`, async ({ page }) => {
    await page.setViewportSize(size);
    await openLesson(page, 1);
    await reopen(page, await longestStep(page));
    const scrollers = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>(".lesson-grid *")]
        .filter((el) => !el.closest("[data-code], .tracker-row"))
        .filter((el) => /(auto|scroll)/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 1)
        .map((el) => `${el.tagName.toLowerCase()}.${el.className}`),
    );
    expect(scrollers).toEqual([]);
  });
}

test("Review Focus 2, 390x844: Next from deep in a long step brings the new title under the stage", async ({ browser, baseURL }) => {
  test.setTimeout(60_000);
  const { context, page } = await touchPage(browser, baseURL, { width: 390, height: 844 });
  await withLongStep(page, "ready-retire");
  await openLesson(page, 1);
  const next = page.locator('.lesson-bar button[data-go="next"]');
  // At the top of a short step the page does not jump.
  await next.click();
  await expect(page.locator("[data-lesson][data-busy]")).toHaveCount(0, { timeout: 15_000 });
  expect(await page.evaluate(() => scrollY), "Next from step 1 at the top").toBe(0);
  // The longest step that has a Next, read until its last line is just above the bar.
  const longest = await page.locator("ol[data-steps] > li[data-step-id]").evaluateAll((items) => {
    const heights = items.slice(0, -1).map((li) => {
      const kids = [...li.children].filter((c) => c.getClientRects().length);
      return Math.max(...kids.map((c) => c.getBoundingClientRect().bottom)) - kids[0]!.getBoundingClientRect().top;
    });
    return heights.indexOf(Math.max(...heights)) + 1;
  });
  await reopen(page, longest);
  const edges = () =>
    page.evaluate(() => {
      const li = document.querySelector("ol[data-steps] > li:not([hidden])")!;
      const kids = [...li.children].filter((c) => c.getClientRects().length);
      return {
        card: li.getBoundingClientRect().top,
        last: Math.max(...kids.map((c) => c.getBoundingClientRect().bottom)),
        stage: document.querySelector("[data-stage]")!.getBoundingClientRect().bottom,
        bar: document.querySelector('[data-region="bar"]')!.getBoundingClientRect().top,
        y: scrollY,
      };
    });
  const start = await edges();
  await page.evaluate((by) => scrollBy(0, by), Math.max(0, start.last - start.bar + 8));
  const deep = await edges();
  expect(deep.last, JSON.stringify(deep)).toBeLessThanOrEqual(deep.bar);
  // The precondition: the step's top (and its title) has scrolled up under the pinned stage.
  expect(deep.card, JSON.stringify(deep)).toBeLessThan(deep.stage);
  await next.click();
  const after = await edges();
  expect(after.card, JSON.stringify({ deep, after })).toBeGreaterThanOrEqual(after.stage - 0.5);
  expect(after.card, JSON.stringify({ deep, after })).toBeLessThanOrEqual(after.stage + 24);
  // Nothing moves it again while the step plays.
  await expect(page.locator("[data-lesson][data-busy]")).toHaveCount(0, { timeout: 15_000 });
  expect((await edges()).y).toBe(after.y);
  await context.close();
});

/*
 * The step-change scroll below the rail layout (cards/steps.ts place) on the two layouts whose pinned edge is not the
 * phone's stage: on a tablet the stage is a card pinned 8px from the top; in the landscape layout the stage sits in the
 * other column, so the edge is the window's top. From inside a long step (its title out of sight above the edge, well
 * over 64px of its text below it), Next puts the new card's top just under the edge.
 */
for (const c of [
  { name: "768x1024 tablet", size: { width: 768, height: 1024 }, touch: false, edge: "stage" },
  { name: "932x430 touch landscape", size: { width: 932, height: 430 }, touch: true, edge: "top" },
  { name: "844x390 touch landscape", size: { width: 844, height: 390 }, touch: true, edge: "top" },
] as const) {
  test(`${c.name}: Next from inside a long step brings the new title just under the pinned edge`, async ({ browser, baseURL }) => {
    const { context, page } = c.touch
      ? await touchPage(browser, baseURL, c.size)
      : await (async () => {
          const context = await browser.newContext({ baseURL, viewport: c.size });
          return { context, page: await context.newPage() };
        })();
    await openLesson(page, 1);
    const longest = await page.locator("ol[data-steps] > li[data-step-id]").evaluateAll((items) => {
      const heights = items.slice(0, -1).map((li) => {
        const kids = [...li.children].filter((k) => k.getClientRects().length);
        return Math.max(...kids.map((k) => k.getBoundingClientRect().bottom)) - kids[0]!.getBoundingClientRect().top;
      });
      return heights.indexOf(Math.max(...heights)) + 1;
    });
    await reopen(page, longest);
    const edges = () =>
      page.evaluate((which) => {
        const li = document.querySelector("ol[data-steps] > li:not([hidden])")!;
        const kids = [...li.children].filter((k) => k.getClientRects().length);
        const bar = document.querySelector('[data-region="bar"]')!.getBoundingClientRect();
        const stage = document.querySelector("[data-stage]")!.getBoundingClientRect();
        return {
          card: document.querySelector("[data-steps]")!.getBoundingClientRect().top,
          title: li.querySelector("h2")!.getBoundingClientRect().top,
          text: Math.max(...kids.map((k) => k.getBoundingClientRect().bottom)),
          edge: which === "stage" ? stage.bottom : 0,
          stageTop: document.querySelector('[data-region="stage"]')!.getBoundingClientRect().top,
          barTop: bar.top,
          y: scrollY,
        };
      }, c.edge);
    // Into the step: its top (and title) 40px above the edge, the rest of its text below it. Repeated, as the tablet's
    // stage pins only once the head has scrolled away (until then the card and the edge move together).
    for (let i = 0; i < 6; i++) {
      const at = await edges();
      if (Math.abs(at.card - at.edge + 40) < 1) break;
      await page.evaluate((by) => scrollBy(0, by), at.card - at.edge + 40);
    }
    const deep = await edges();
    expect(deep.card, JSON.stringify(deep)).toBeLessThan(deep.edge);
    expect(deep.text - deep.edge, JSON.stringify(deep)).toBeGreaterThanOrEqual(64);
    if (c.edge === "stage") {
      // The tablet's stage 8px from the top; the bar is at the bottom of the window.
      expect(deep.stageTop, JSON.stringify(deep)).toBeCloseTo(8, 0);
      expect(deep.barTop, JSON.stringify(deep)).toBeGreaterThan(deep.stageTop);
    }
    await page.locator('.lesson-bar button[data-go="next"]').click();
    const after = await edges();
    expect(after.card, JSON.stringify({ deep, after })).toBeGreaterThanOrEqual(after.edge - 0.5);
    expect(after.card, JSON.stringify({ deep, after })).toBeLessThanOrEqual(after.edge + 24);
    expect(after.title, JSON.stringify({ deep, after })).toBeGreaterThanOrEqual(after.edge);
    // Nothing moves it again while the step plays.
    await expect(page.locator("[data-lesson][data-busy]")).toHaveCount(0, { timeout: 15_000 });
    expect((await edges()).y).toBe(after.y);
    await context.close();
  });
}

/*
 * A focus ring at the rail's edge is drawn whole. The rail is a scroll box (overflow clips both axes), so a control
 * flush with its inline edges needs the rail's padding (or an inset ring) to keep its ring, which is drawn outside the
 * control. Every focusable control in the rail is focused by keyboard in turn and its ring (outline width plus
 * offset around its box) must lie inside the rail's padding box horizontally.
 */
for (const height of [900, 650]) {
  test(`1440x${height}: focus rings in the rail are not clipped at its edges`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height });
    await openLesson(page, 2);
    await page.keyboard.press("Tab"); // keyboard modality, so focus() below matches :focus-visible
    const clipped = await page.evaluate(() => {
      const rail = document.querySelector<HTMLElement>('[data-region="rail"]')!;
      const rr = rail.getBoundingClientRect();
      const left = rr.left + rail.clientLeft;
      const right = left + rail.clientWidth;
      const out: string[] = [];
      const els = [...rail.querySelectorAll<HTMLElement>("a[href], button, summary, [tabindex]")].filter(
        (el) => !el.closest("[hidden], [inert]") && el.getClientRects().length && !(el as HTMLButtonElement).disabled,
      );
      for (const el of els) {
        el.focus({ preventScroll: false });
        if (document.activeElement !== el || !el.matches(":focus-visible")) continue;
        const cs = getComputedStyle(el);
        if (cs.outlineStyle === "none") continue;
        const ring = Math.max(0, parseFloat(cs.outlineWidth) + parseFloat(cs.outlineOffset));
        const r = el.getBoundingClientRect();
        if (r.left - ring < left - 0.5 || r.right + ring > right + 0.5)
          out.push(`${el.tagName.toLowerCase()}.${el.className} ring ${r.left - ring}-${r.right + ring} vs rail ${left}-${right}`);
      }
      return { out, checked: els.length };
    });
    expect(clipped.checked).toBeGreaterThan(5);
    expect(clipped.out).toEqual([]);
  });
}

test("932x430 large phone in landscape (touch, wider than 900px): the two-column layout, not the desktop shell", async ({
  browser,
  baseURL,
}) => {
  const { context, page } = await touchPage(browser, baseURL, { width: 932, height: 430 });
  await openLesson(page, 1);
  const stageEl = page.locator("[data-stage]");
  expect(await stageEl.evaluate((el) => getComputedStyle(el).position)).toBe("sticky");
  // One set of Back/Next: the sticky bar; the step card's own controls stay hidden.
  await expect(page.locator("[data-panel-controls]")).toBeHidden();
  const check = async (at: string) => {
    expect(await inViewport(page, "[data-stage]"), `${at}: stage`).toBe(true);
    expect(await inViewport(page, '.lesson-bar [data-go="next"]'), `${at}: Next`).toBe(true);
    expect(await inViewport(page, '.lesson-bar [data-go="back"]'), `${at}: Back`).toBe(true);
  };
  // The stage formula subtracts --bar-block-size and the bar's 1px border: the bar must be exactly that tall here.
  const bar = await page.evaluate(() => ({
    header: document.querySelector("header.project-bar")!.getBoundingClientRect().height,
    token: parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--bar-block-size")) *
      parseFloat(getComputedStyle(document.documentElement).fontSize),
  }));
  expect(bar.header, JSON.stringify(bar)).toBe(bar.token + 1);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await check("scrollY 0");
  const stage = await box(page, "[data-stage]");
  const h2 = await box(page, `${CARD} h2`);
  expect(h2.left).toBeGreaterThanOrEqual(stage.right);
  expect(h2.bottom > 0 && h2.top < 430, JSON.stringify(h2)).toBe(true);
  await page.evaluate(() => scrollBy(0, 200));
  expect(await page.evaluate(() => scrollY)).toBe(200);
  await check("scrollY 200");
  await context.close();
});

test("844x390 landscape: diagram, step and controls together", async ({ browser, baseURL }) => {
  const { context, page } = await touchPage(browser, baseURL, { width: 844, height: 390 });
  await openLesson(page, 1);
  const check = async (at: string) => {
    expect(await inViewport(page, "[data-stage]"), `${at}: stage`).toBe(true);
    expect(await inViewport(page, '.lesson-bar [data-go="next"]'), `${at}: Next`).toBe(true);
    expect(await inViewport(page, '.lesson-bar [data-go="back"]'), `${at}: Back`).toBe(true);
  };
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await check("scrollY 0");
  // Two columns: the step beside the stage, its title on the first screen.
  const stage = await box(page, "[data-stage]");
  const h2 = await box(page, `${CARD} h2`);
  expect(h2.left).toBeGreaterThanOrEqual(stage.right);
  expect(h2.bottom > 0 && h2.top < 390, JSON.stringify(h2)).toBe(true);
  await page.evaluate(() => scrollBy(0, 200));
  expect(await page.evaluate(() => scrollY)).toBe(200);
  await check("scrollY 200");
  await context.close();
});

for (const size of [
  { width: 768, height: 1024 },
  { width: 820, height: 1180 },
]) {
  // At most 55%, not half: the tablet stage is tall enough for 12px stickers (camera.spec), which half would not allow.
  test(`${size.width}x${size.height}: the tablet's pinned stage takes at most 55% of the window, and the bar is at its bottom`, async ({ page }) => {
    await page.setViewportSize(size);
    await openLesson(page, 1);
    await page.evaluate(() => scrollTo(0, 400));
    const stage = await box(page, '[data-region="stage"]');
    const bar = await box(page, '[data-region="bar"]');
    expect(stage.top).toBeCloseTo(8, 0);
    expect(stage.height, JSON.stringify({ stage, bar })).toBeLessThanOrEqual(size.height * 0.55);
    expect(Math.round(bar.bottom)).toBe(size.height);
  });
}

/*
 * The rule the lesson page is built on (docs/ARCHITECTURE.md, "Where things go on a lesson page"): on a phone with its
 * browser bars showing, the picture, the step's title and all of the step's text are on the screen together.
 */
test("402x714: every step's title and whole text show with the picture, above the bar", async ({ browser, baseURL }) => {
  const { context, page } = await touchPage(browser, baseURL, { width: 402, height: 714 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openLesson(page, 1);
  let stageTop: number | undefined;
  for (let n = 1; n <= TOTAL; n++) {
    if (n > 1) await page.locator('.lesson-bar button[data-go="next"]').click();
    await expect(page.locator(`[data-step-dot="${n}"]`)).toHaveAttribute("aria-current", "step");
    const m = await page.evaluate(() => {
      const li = document.querySelector("[data-steps] > li:not([hidden])")!;
      const text = [...li.querySelectorAll(".step-face > p:not(.step-meta)")].at(-1)!;
      return {
        title: document.querySelector("[data-stage]")!.getBoundingClientRect().top - document.querySelector(".stage-titles [data-on]")!.getBoundingClientRect().bottom,
        name: document.querySelector(".stage-titles [data-on]")!.textContent === li.querySelector("h2")!.textContent,
        stage: document.querySelector("[data-stage]")!.getBoundingClientRect().top,
        room: document.querySelector('[data-region="bar"]')!.getBoundingClientRect().top - text.getBoundingClientRect().bottom,
      };
    });
    expect(m.title, `step ${n}: the title is above the picture`).toBeGreaterThanOrEqual(0);
    expect(m.name, `step ${n}: it is this step's title`).toBe(true);
    stageTop ??= m.stage;
    expect(m.stage, `step ${n}: the picture has not moved`).toBe(stageTop);
    expect(m.room, `step ${n}: the text ends above the bar`).toBeGreaterThanOrEqual(0);
  }
  await context.close();
});

for (const size of [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]) {
  test(`${size.width}x${size.height}: after Next the picture waits for the title`, async ({ page }) => {
    await page.setViewportSize(size);
    await openLesson(page, 5);
    // The picture (its frame and its objects) is as it was for at least 200ms after the click.
    const moved = await page.evaluate(
      () =>
        new Promise<number>((done) => {
          const svg = document.querySelector("svg[data-scene]")!;
          const shot = () => svg.getAttribute("viewBox") + svg.querySelector(".scene-actors")!.innerHTML;
          const before = shot();
          const t0 = performance.now();
          document.querySelector<HTMLElement>('[data-controls] [data-go="next"]')!.click();
          const look = () => (shot() !== before ? done(performance.now() - t0) : requestAnimationFrame(look));
          requestAnimationFrame(look);
        }),
    );
    expect(moved).toBeGreaterThanOrEqual(200);
  });
}

test("874x402 landscape: scrolled, the whole picture stays on the screen with nothing over it", async ({ browser, baseURL }) => {
  const { context, page } = await touchPage(browser, baseURL, { width: 874, height: 402 });
  await openLesson(page, 5);
  await page.evaluate(() => scrollTo(0, 300));
  expect(await page.evaluate(() => scrollY)).toBe(300);
  expect(await inViewport(page, "[data-stage]")).toBe(true);
  const top = await page.evaluate(() => {
    const r = document.querySelector("[data-stage]")!.getBoundingClientRect();
    return !!document.elementFromPoint(r.left + r.width / 2, r.top + 3)?.closest("[data-stage]");
  });
  expect(top, "the picture's top edge is not covered").toBe(true);
  await context.close();
});

test("a progress row that was too narrow once drops its paging buttons when there is room again", async ({ page }) => {
  await page.setViewportSize({ width: 280, height: 700 });
  await openLesson(page, 5);
  const tracker = page.locator("[data-tracker]");
  await expect(tracker).toHaveAttribute("data-overflow", "");
  await page.setViewportSize({ width: 402, height: 714 });
  await expect(tracker).not.toHaveAttribute("data-overflow", /.*/);
  await expect(page.locator(".tracker-page").first()).toBeHidden();
});

test("402px: every lesson's titles fit one line above the picture", async ({ browser, baseURL }) => {
  test.setTimeout(180_000);
  const { context, page } = await touchPage(browser, baseURL, { width: 402, height: 714 });
  const long: string[] = [];
  for (const ch of chapters)
    for (const l of ch.lessons.filter((x) => x.status === "ready")) {
      await page.goto(lessonPath(ch, l), { waitUntil: "domcontentloaded" });
      await page.evaluate(() => document.fonts.ready);
      const bad = await page.locator(".stage-titles p").evaluateAll((ps) =>
        ps.filter((p) => p.getBoundingClientRect().height > 1.5 * parseFloat(getComputedStyle(p).lineHeight)).map((p) => p.textContent),
      );
      long.push(...bad.map((t) => `${l.id}: ${t}`));
    }
  expect(long).toEqual([]);
  await context.close();
});

test("a long Next label is cut with an ellipsis, never wider than its column", async ({ page }) => {
  for (const width of [900, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await openLesson(page, 6);
    await page.locator(".lesson-bar [data-next-text]").evaluate((el) => (el.textContent = "Next: a heading much longer than any button could ever hold on one line, whatever its width"));
    expect(await page.evaluate(() => document.scrollingElement!.scrollWidth - innerWidth), `${width}px`).toBeLessThanOrEqual(0);
    expect(await inViewport(page, '.lesson-bar button[data-go="next"]'), `${width}px`).toBe(true);
  }
});
