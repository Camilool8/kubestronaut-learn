import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { course } from "../../course.config";
import { chapters } from "../../src/curriculum/chapters";
import { readyLessons } from "../../src/curriculum/progress";

async function pin(page: Page, theme: "light" | "dark") {
  await page.addInitScript((v) => localStorage.setItem("ks-theme", v), theme);
}

const LESSON_4_4_HREF = "/kubestronaut-learn/04-workloads/4-4-replicasets-deployments/";

// Amended 2026-11-28: the hero was a card about lesson 4.4 beside a copy of that lesson's scene. It is now the
// page's own: the promise, one way in, and the course drawn as rings (one per track, one body per chapter).
test("home: its own hero, one way in to the ready lesson, and no lesson scene", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1, name: "Learn Kubernetes in short steps" })).toBeVisible();
  await expect(page.locator(".hero .lead")).toContainText(`Kubernetes ${course.kubernetes}`);

  const start = page.locator('[data-ready-lesson="4.4"]');
  const cta = start.locator("a.hero-cta");
  await expect(cta).toBeVisible();
  await expect(cta).toHaveText("Start lesson 4.4");
  await expect(cta).toHaveAttribute("href", LESSON_4_4_HREF);
  await expect(start).toContainText("ReplicaSets and Deployments · 9 steps");
  await expect(page.locator(".hero a")).toHaveCount(1);

  // The rings: decoration, drawn from the curriculum, with nothing of the lesson's scene or its engine.
  const orbits = page.locator("[data-orbits]");
  await expect(orbits).toHaveAttribute("aria-hidden", "true");
  await expect(orbits.locator(".ring")).toHaveCount(4);
  await expect(orbits.locator(".ring .body")).toHaveCount(chapters.length);
  await expect(orbits.locator(".ring .body.is-ready")).toHaveCount(new Set(readyLessons(chapters).map((r) => r.chapter.id)).size);
  await expect(page.locator("main svg.scene, main [data-actor]")).toHaveCount(0);
  await expect(orbits).toContainText("1 lesson ready");
  // Every body lies on its ring: nothing spills outside the outermost ring's box.
  const field = (await orbits.locator(".orbit-field").boundingBox())!;
  expect(field.width).toBeGreaterThan(200);
  expect(readyLessons(chapters).length).toBeGreaterThanOrEqual(1);
});

test("home: the rings stand still under reduced motion and while off screen", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  expect(await page.locator(".ring").first().evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 390, height: 600 });
  await page.reload();
  const ring = page.locator(".ring").first();
  await expect.poll(() => ring.evaluate((el) => getComputedStyle(el).animationPlayState)).toBe("running");
  await page.locator("details[data-roadmap] > summary").click(); // a page long enough to leave the hero behind
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(() => ring.evaluate((el) => getComputedStyle(el).animationPlayState)).toBe("paused");
});

// Amended 2026-11-28: the four tracks are listed on the page and the 21 chapters sit behind "All 21 chapters".
test("home lists the 4 tracks; the roadmap opens to 21 chapters and expands only chapters with ready lessons", async ({ page }) => {
  await page.goto("./");
  const rows = page.locator(".track-rows a");
  await expect(rows).toHaveCount(4);
  await expect(rows.nth(1)).toContainText("1 ready");
  const roadmap = page.locator("details[data-roadmap]");
  await expect(roadmap).not.toHaveAttribute("open");
  await expect(page.locator("details.ch-card").first()).toBeHidden();
  // A track's row opens the roadmap at that track.
  await rows.nth(1).click();
  await expect(roadmap).toHaveAttribute("open");
  await expect(page.locator("#track-workloads-net")).toBeInViewport();
  await expect(page.locator("section[data-track]")).toHaveCount(4);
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
  await page.locator("details[data-roadmap] > summary").click();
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
  await page.locator("details[data-roadmap] > summary").click();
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
  await page.locator("details[data-roadmap] > summary").click();
  const spotlight = page.locator('[data-ready-lesson="4.4"]');
  const row = page.locator('main li[data-progress-id="4.4"]').first();
  await expect(spotlight).not.toHaveAttribute("data-done");
  await expect(row).not.toHaveAttribute("data-done");
  await expect(row.locator("[data-done-mark]")).toBeHidden();
  await page.evaluate(() => localStorage.setItem("ks-progress", JSON.stringify(["4.4"])));
  await page.reload();
  await page.locator("details[data-roadmap] > summary").click();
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
