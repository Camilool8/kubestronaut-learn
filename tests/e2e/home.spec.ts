import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { course } from "../../course.config";
import { chapters } from "../../src/curriculum/chapters";
import { chapterStatus, readyLessons } from "../../src/curriculum/progress";

async function pin(page: Page, theme: "light" | "dark") {
  await page.addInitScript((v) => localStorage.setItem("ks-theme", v), theme);
}

test("home lists 21 chapters, links the ready lesson, leaves the rest as text", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("h2[data-chapter]")).toHaveCount(21);
  const ready = page.locator('a[href="/kubestronaut-learn/04-workloads/4-4-replicasets-deployments/"]');
  await expect(ready.first()).toBeVisible();
  const soon = page.locator('li[data-lesson="4.1"]');
  await expect(soon.locator("a")).toHaveCount(0);
  await expect(soon).toContainText("Coming soon");
  await expect(page.getByRole("heading", { name: "Start here" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Jump to the ready lesson" })).toBeVisible();
  // Start here: chapter 00's tag follows its lessons; the ready list names every ready lesson.
  const first = chapterStatus(chapters[0]!);
  await expect(page.locator("section[aria-labelledby=start-here] .status")).toHaveText(first === "ready" ? "Ready" : "Coming soon");
  await expect(page.locator("[data-ready-lesson]")).toHaveCount(readyLessons(chapters).length);
});

test("chapter headings name the chapter in words, not by a bare number", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 2, name: "Chapter 4 Workloads", exact: true })).toBeVisible();
  const h = page.locator('h2[data-chapter="04"]');
  await expect(h.locator(".num")).toHaveAttribute("aria-hidden", "true");
  await expect(h.locator(".num")).toHaveText("04");
  await expect(h.locator("[aria-label]")).toHaveCount(0);
});

test("home has no horizontal scroll at 320x640", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("chapter 04 lists 9 lessons and a checkpoint linking the landing page", async ({ page }) => {
  await page.goto("./");
  await page.locator('a[href="/kubestronaut-learn/04-workloads/"]').first().click();
  await expect(page).toHaveURL(/\/04-workloads\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Workloads");
  await expect(page.locator("[data-lesson]")).toHaveCount(9);
  const checkpoint = page.locator("section[data-checkpoint]");
  await expect(checkpoint).toContainText("CKAD");
  await expect(checkpoint).toContainText("CKA");
  await expect(checkpoint.getByRole("link", { name: "Practice CKAD in the simulator" })).toHaveAttribute(
    "href",
    `${course.landing}${course.landingAnchors.examCkad}`,
  );
  await expect(checkpoint.getByRole("link", { name: "Practice CKA in the simulator" })).toHaveAttribute(
    "href",
    `${course.landing}${course.landingAnchors.examCka}`,
  );
});

test("home: no course sidebar at 1440; below 1260 the course drawer lists every chapter", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("./");
  await expect(page.locator(".shell-sidebar")).toHaveCount(0);
  await expect(page.locator("nav[data-course-nav]")).toBeHidden();
  await page.setViewportSize({ width: 1100, height: 800 });
  await page.getByRole("button", { name: "Course menu" }).click();
  const drawer = page.locator("#course-drawer");
  await expect(drawer).toBeVisible();
  await expect(drawer.locator("[data-nav-chapter]")).toHaveCount(21);
  // Nothing on the home page is current, so focus goes to the first chapter.
  await expect(drawer.locator("[data-ch-toggle]").first()).toBeFocused();
});

test("home lessons carry a done mark only once done", async ({ page }) => {
  await page.goto("./");
  const row = page.locator('main li[data-progress-id="4.4"]').first();
  await expect(row).not.toHaveAttribute("data-done");
  await expect(row.locator("[data-done-mark]")).toBeHidden();
  await page.evaluate(() => localStorage.setItem("ks-progress", JSON.stringify(["4.4"])));
  await page.reload();
  await expect(row).toHaveAttribute("data-done");
  await expect(row.locator("[data-done-mark]")).toBeVisible();
});

for (const theme of ["light", "dark"] as const) {
  // The home page at spec §11's widths; the chapter page at the default desktop viewport.
  for (const [path, width, height] of [
    ["./", 320, 640],
    ["./", 390, 844],
    ["./", 1440, 900],
    ["04-workloads/", 1280, 720],
  ] as const) {
    test(`axe: no serious violations on ${path} at ${width}px (${theme})`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await pin(page, theme);
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page }).analyze();
      const bad = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
    });
  }
}
