import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { chapters } from "../../src/curriculum/chapters";
import { lessonPath } from "../../src/curriculum/urls";
import lesson from "../../src/lessons/04-workloads/4-4-replicasets-deployments/lesson";

const chapter = chapters.find((c) => c.id === "04")!;
const URL = lessonPath(chapter, chapter.lessons.find((l) => l.id === "4.4")!);
const TOTAL = lesson.steps.length;

async function pin(page: Page, theme: "light" | "dark") {
  await page.addInitScript((v) => localStorage.setItem("ks-theme", v), theme);
}

async function settled(page: Page) {
  await expect(page.locator("[data-lesson][data-ready]")).toBeAttached();
  await expect(page.locator("[data-lesson][data-busy]")).toHaveCount(0, { timeout: 8000 });
}

for (const theme of ["light", "dark"] as const) {
  // Spec §11 widths: desktop, phone, and the 320px floor.
  for (const [width, height] of [[1440, 900], [390, 844], [320, 640]] as const) {
    for (const step of [1, TOTAL]) {
      test(`axe: no serious violations, step ${step}, ${theme}, ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await pin(page, theme);
        await page.goto(`${URL}#step-${step}`);
        await settled(page);
        const { violations } = await new AxeBuilder({ page }).analyze();
        const bad = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
        expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      });
    }
  }
}

/** What has the focus: a tracker item ("dot-N"), Back or Next ("back", "next"), and whether it shows a 2px+ outline. */
const focused = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el || !el.closest("[data-controls], [data-tracker]")) return null;
    const s = getComputedStyle(el);
    return { id: el.dataset.go ?? `dot-${el.dataset.stepDot}`, outline: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2 };
  });

const current = async (page: Page) =>
  Number(await page.locator('[data-tracker] button[data-step-dot][aria-current="step"]').getAttribute("data-step-dot"));

test("the tracker is one tab stop (the current step's item), then Back and Next, each with a visible focus outline", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${URL}#step-2`);
  await settled(page);
  const seen: string[] = [];
  for (let i = 0; i < 60 && !seen.includes("next"); i++) {
    await page.keyboard.press("Tab");
    const info = await focused(page);
    if (!info) continue;
    expect(info.outline, `${info.id} shows a focus outline`).toBe(true);
    seen.push(info.id);
  }
  expect(seen).toEqual(["dot-2", "back", "next"]);
  const tabStops = await page
    .locator("[data-tracker] button[data-step-dot]")
    .evaluateAll((els) => els.map((el) => (el as HTMLElement).tabIndex));
  expect(tabStops).toEqual(Array.from({ length: TOTAL }, (_, i) => (i === 1 ? 0 : -1)));
});

for (const [width, height] of [[1440, 900], [390, 844]] as const) {
  test(`${width}x${height}: in the tracker the arrows, Home and End move the focus only; Enter and Space go to the focused step`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(`${URL}#step-2`);
    await settled(page);
    await page.locator('[data-tracker] button[data-step-dot="2"]').focus();
    const press = async (key: string, want: string) => {
      await page.keyboard.press(key);
      const info = await focused(page);
      expect(info?.id, key).toBe(want);
      expect(info?.outline, `${want} shows a focus outline`).toBe(true);
    };
    await press("ArrowRight", "dot-3");
    await press("ArrowRight", "dot-4");
    await press("ArrowLeft", "dot-3");
    await press("Home", "dot-1");
    await press("ArrowLeft", "dot-1");
    await press("End", `dot-${TOTAL}`);
    await press("ArrowRight", `dot-${TOTAL}`);
    await page.waitForTimeout(100);
    // Moving the focus never stepped.
    expect(await current(page)).toBe(2);
    await expect(page).toHaveURL(/#step-2$/);
    // The focused item scrolls into the tracker's view.
    const inView = () =>
      page.evaluate(() => {
        const el = document.activeElement!.getBoundingClientRect();
        const box = document.querySelector("[data-tracker-scroll]")!.getBoundingClientRect();
        return el.left >= box.left - 0.5 && el.right <= box.right + 0.5;
      });
    expect(await inView()).toBe(true);
    await page.keyboard.press("Enter");
    await settled(page);
    expect(await current(page)).toBe(TOTAL);
    await expect(page.locator(`[data-tracker] button[data-step-dot="${TOTAL}"]`)).toBeFocused();
    await expect(page.locator(`[data-tracker] button[data-step-dot="${TOTAL}"]`)).toHaveAttribute("tabindex", "0");
    await page.keyboard.press("Home");
    await page.keyboard.press("Space");
    await settled(page);
    expect(await current(page)).toBe(1);
    const tabStops = await page
      .locator("[data-tracker] button[data-step-dot]")
      .evaluateAll((els) => els.map((el) => (el as HTMLElement).tabIndex));
    expect(tabStops).toEqual(Array.from({ length: TOTAL }, (_, i) => (i === 0 ? 0 : -1)));
  });
}
