import { test, expect, type Browser } from "@playwright/test";
import { chapters } from "../../src/curriculum/chapters";
import { lessonPath } from "../../src/curriculum/urls";

/*
 * Visual order and tab order follow the DOM. The bar at the bottom of a phone or tablet is position: fixed, so it is
 * left out of the visual comparison and must come last in the tab sequence, after the reading; so is the bar that
 * sticks to the bottom of the landscape column. Landscape puts the stage in the left
 * column and the head at the top of the right column, so each column is checked on its own.
 */
const chapter = chapters.find((c) => c.id === "04")!;
const URL = lessonPath(chapter, chapter.lessons.find((l) => l.id === "4.4")!);

const SIZES = [
  { name: "390x844", width: 390, height: 844, touch: true },
  { name: "768x1024", width: 768, height: 1024, touch: false },
  { name: "932x430", width: 932, height: 430, touch: true },
  { name: "1440x900", width: 1440, height: 900, touch: false },
] as const;

async function open(browser: Browser, baseURL: string | undefined, size: (typeof SIZES)[number]) {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: size.width, height: size.height },
    ...(size.touch ? { isMobile: true, hasTouch: true } : {}),
  });
  const page = await context.newPage();
  await page.goto(`${URL}#step-2`);
  await expect(page.locator("[data-lesson][data-ready]")).toBeAttached();
  await expect(page.locator("[data-lesson][data-busy]")).toHaveCount(0, { timeout: 8000 });
  return { context, page };
}

for (const size of SIZES) {
  test(`${size.name}: region order and tab order follow the visual columns`, async ({ browser, baseURL }) => {
    const { context, page } = await open(browser, baseURL, size);
    const report = await page.evaluate(() => {
      const sel = [
        '[data-region="head"]',
        '[data-region="stage"]',
        ".captions",
        '[data-region="tracker"]',
        "[data-steps]",
        ".code-panel",
        "[data-facts]",
        "details[data-about]",
        '[data-region="bar"]',
      ];
      const name = (el: Element) => {
        if (el instanceof HTMLAnchorElement) return el.getAttribute("href") ?? "a";
        return el.getAttribute("data-region") || el.className.toString().split(" ")[0] || el.tagName;
      };
      const shown = (el: Element) => {
        const s = getComputedStyle(el);
        if (s.display === "none" || s.visibility === "hidden" || s.position === "absolute" || s.position === "fixed") return false;
        const r = el.getBoundingClientRect();
        return r.width > 1 && r.height > 1;
      };
      const regions = sel.map((s) => document.querySelector(s)).filter((el): el is Element => !!el && shown(el));
      const fixed = regions.filter((el) => getComputedStyle(el).position === "fixed");
      const flow = regions.filter((el) => !["fixed", "sticky"].includes(getComputedStyle(el).position) || !el.matches('[data-region="bar"]'));
      const colOf = (el: Element) => {
        const r = el.getBoundingClientRect();
        const stage = document.querySelector("[data-stage]")!.getBoundingClientRect();
        return r.left >= stage.right - 1 ? 1 : 0;
      };
      const top = (el: Element) => el.getBoundingClientRect().top;
      // A region scrolled out of the reading column's own box is not on the screen, so it has no place in the order.
      const onScreen = (el: Element) => {
        const rail = el.parentElement?.closest('[data-region="rail"]');
        return !rail || getComputedStyle(rail).overflowY !== "auto" || el.getBoundingClientRect().top < rail.getBoundingClientRect().bottom;
      };
      const byCol = (list: Element[]) => {
        const bad: string[] = [];
        for (const col of [0, 1]) {
          const items = list.filter((el) => colOf(el) === col);
          for (let i = 1; i < items.length; i++) {
            if (top(items[i]!) + 1 < top(items[i - 1]!)) bad.push(`${name(items[i - 1]!)} then ${name(items[i]!)}`);
          }
        }
        return bad;
      };
      const root = document.querySelector("[data-lesson]")!;
      const inScrollport = (el: HTMLElement) => {
        const r = el.getBoundingClientRect();
        let box: HTMLElement | null = el.parentElement;
        while (box && box !== document.body) {
          const s = getComputedStyle(box);
          if (/(auto|scroll|clip)/.test(s.overflowY) && s.overflowY !== "visible") {
            const b = box.getBoundingClientRect();
            if (r.bottom < b.top + 1 || r.top > b.bottom - 1) return false;
          }
          box = box.parentElement;
        }
        return true;
      };
      const tabbable = [...root.querySelectorAll<HTMLElement>("a[href], button, summary, [tabindex]")].filter((el) => {
        if (el.closest("[hidden], [inert]")) return false;
        if (el.matches(":disabled")) return false;
        if (el.getAttribute("tabindex") === "-1") return false;
        return shown(el) && inScrollport(el);
      });
      const bar = document.querySelector('[data-region="bar"]');
      const barFixed = !!bar && ["fixed", "sticky"].includes(getComputedStyle(bar).position);
      const steps = document.querySelector("[data-steps]");
      const beforeSteps = tabbable.findIndex((el) => !!steps && (el === steps || !!steps.contains(el)));
      const barStops = tabbable.filter((el) => !!bar && (el === bar || !!bar.contains(el)));
      const barAt = barStops.map((el) => tabbable.indexOf(el));
      return {
        regions: byCol(flow.filter(onScreen)),
        tabs: byCol(tabbable.filter((el) => !(barFixed && bar && (el === bar || bar.contains(el))))),
        fixed: fixed.map(name),
        barFixed,
        barAt,
        beforeSteps,
        tabStops: tabbable.length,
      };
    });
    expect(report.regions, JSON.stringify(report)).toEqual([]);
    expect(report.tabs, JSON.stringify(report)).toEqual([]);
    if (report.barFixed) {
      expect(report.beforeSteps, JSON.stringify(report)).toBeGreaterThan(0);
      expect(report.barAt.length, JSON.stringify(report)).toBeGreaterThan(0);
      expect(report.barAt, JSON.stringify(report)).toEqual(report.barAt.map((_, i) => report.tabStops - report.barAt.length + i));
    }
    await context.close();
  });
}
