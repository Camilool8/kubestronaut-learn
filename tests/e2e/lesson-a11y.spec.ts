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

test("Tab reaches every tracker item, then Back and Next, each with a visible focus outline", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(URL);
  await settled(page);
  const seen: string[] = [];
  for (let i = 0; i < 60 && !seen.includes("next"); i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || !el.closest("[data-controls], [data-tracker]")) return null;
      const s = getComputedStyle(el);
      return {
        id: el.dataset.go ?? `dot-${el.dataset.stepDot}`,
        outline: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2,
      };
    });
    if (!info) continue;
    expect(info.outline, `${info.id} shows a focus outline`).toBe(true);
    seen.push(info.id);
  }
  expect(seen).toEqual([...Array.from({ length: TOTAL }, (_, i) => `dot-${i + 1}`), "back", "next"]);
});
