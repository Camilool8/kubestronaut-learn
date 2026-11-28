import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { course } from "../../course.config";
import { chapters } from "../../src/curriculum/chapters";
import { readyLessons } from "../../src/curriculum/progress";

async function pin(page: Page, theme: "light" | "dark") {
  await page.addInitScript((v) => localStorage.setItem("ks-theme", v), theme);
}

const LESSON_4_4_HREF = "/kubestronaut-learn/04-workloads/4-4-replicasets-deployments/";

test("home spotlights the ready interactive lesson with a build-time isometric SVG preview", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1, name: "Learn Kubernetes in short steps" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Start here" })).toHaveCount(0);

  const spotlight = page.locator('[data-ready-lesson="4.4"]');
  await expect(spotlight).toBeVisible();
  await expect(spotlight).toContainText("4.4 ReplicaSets and Deployments");
  await expect(spotlight).toContainText("9 steps");
  await expect(spotlight).toContainText("Chapter 04 · Workloads");
  await expect(spotlight).toContainText(`Kubernetes ${course.kubernetes}`);

  const cta = page.locator("a.hero-cta");
  await expect(cta).toBeVisible();
  await expect(cta).toHaveText("Start Lesson 4.4: ReplicaSets and Deployments →");
  await expect(cta).toHaveAttribute("href", LESSON_4_4_HREF);

  const setup = page.getByRole("link", { name: "Set up the local simulator" });
  await expect(setup).toBeVisible();
  await expect(setup).toHaveAttribute("href", "/kubestronaut-learn/practice/");

  const stage = page.locator("a.hero-stage-link");
  await expect(stage).toBeVisible();
  await expect(stage).toHaveAttribute("href", LESSON_4_4_HREF);
  await expect(stage).toHaveAccessibleName(/Preview Lesson 4\.4: ReplicaSets and Deployments/);
  await expect(stage).toHaveAccessibleName(/Interactive isometric diagram/);
  const frame = page.locator(".hero-stage");
  await expect(frame.locator("svg.scene [data-actor]").first()).toBeAttached();
  await expect(frame.locator("svg.scene defs symbol#k8s-deploy")).toBeAttached();
  expect(readyLessons(chapters).length).toBeGreaterThanOrEqual(1);
});

test("home groups 21 chapters into 4 curriculum tracks and expands only chapters with ready lessons", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("section[data-track]")).toHaveCount(4);
  await expect(page.locator("nav.track-nav a")).toHaveCount(4);
  await expect(page.locator("details.ch-card")).toHaveCount(21);
  await expect(page.locator("summary[data-chapter]")).toHaveCount(21);

  // Only Chapter 04 has a ready lesson right now, so only Chapter 04 starts expanded.
  const openCards = page.locator("details.ch-card[open]");
  await expect(openCards).toHaveCount(1);
  await expect(openCards.first()).toHaveAttribute("data-chapter-card", "04");
  await expect(openCards.first().locator(".ready-badge")).toHaveText("1 ready");

  const ready = page.locator(`details[data-chapter-card="04"] a[href="${LESSON_4_4_HREF}"]`);
  await expect(ready).toBeVisible();
  const soon = page.locator('li[data-lesson="4.1"]');
  await expect(soon).toBeVisible();
  await expect(soon.locator("a")).toHaveCount(0);
  await expect(soon).toContainText("Coming soon");

  // Collapsed "Coming soon" chapters expand cleanly on click and link their chapter overview.
  const ch00 = page.locator('details[data-chapter-card="00"]');
  await expect(ch00).not.toHaveAttribute("open");
  await ch00.locator("summary").click();
  await expect(ch00).toHaveAttribute("open");
  await expect(ch00.locator('a[href="/kubestronaut-learn/00-why-it-exists/"]')).toBeVisible();
  await expect(ch00.locator('li[data-lesson="0.1"]')).toContainText("Coming soon");
});

test("chapter summaries name the chapter in words, not by a bare number", async ({ page }) => {
  await page.goto("./");
  const s = page.locator('summary[data-chapter="04"]');
  await expect(s).toBeVisible();
  await expect(s.locator("[data-chapter-name]")).toHaveText("Chapter 4 Workloads");
  await expect(s.locator(".num")).toHaveAttribute("aria-hidden", "true");
  await expect(s.locator(".num")).toHaveText("04");
  await expect(s.locator("[aria-label]")).toHaveCount(0);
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
  await expect(checkpoint.getByRole("link", { name: "About the mock exams" })).toHaveAttribute(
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
  const spotlight = page.locator('[data-ready-lesson="4.4"]');
  const row = page.locator('main li[data-progress-id="4.4"]').first();
  await expect(spotlight).not.toHaveAttribute("data-done");
  await expect(row).not.toHaveAttribute("data-done");
  await expect(row.locator("[data-done-mark]")).toBeHidden();
  await page.evaluate(() => localStorage.setItem("ks-progress", JSON.stringify(["4.4"])));
  await page.reload();
  await expect(spotlight).toHaveAttribute("data-done");
  await expect(spotlight.locator("[data-done-mark]")).toBeVisible();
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
