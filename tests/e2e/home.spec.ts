import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { course } from "../../course.config";
import { chapters } from "../../src/curriculum/chapters";
import { readyLessons } from "../../src/curriculum/progress";
import { lessonPath } from "../../src/curriculum/urls";

async function pin(page: Page, theme: "light" | "dark") {
  await page.addInitScript((v) => localStorage.setItem("ks-theme", v), theme);
}

const LESSON_4_4_HREF = "/kubestronaut-learn/04-workloads/4-4-replicasets-deployments/";
// The tests name no count of ready lessons: lessons are published one by one, and each of these reads the curriculum.
const READY = readyLessons(chapters);
/** The home page features the first ready lesson of the course. */
const FEATURED = READY[0]!;
const CH04 = chapters.find((c) => c.id === "04")!;
const READY_IN_04 = CH04.lessons.filter((l) => l.status === "ready").length;
/** The first lesson that is not published yet, and its chapter. There is none once the course is complete. */
const WAITING = chapters.find((c) => c.lessons.some((l) => l.status !== "ready"));
const readyText = (n: number) => `${n} ready`;

// Amended 2026-11-28: the hero was a card about lesson 4.4 beside a copy of that lesson's scene. It is now the
// page's own: the promise, one way in, and a small cluster on a canvas that keeps the Pods it was asked for
// (src/client/home-hero.ts), which the reader can break and watch recover.
test("home: its own hero, one way in to the ready lesson, and no lesson scene", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1, name: "Learn Kubernetes in short steps" })).toBeVisible();
  await expect(page.locator(".hero .lead")).toContainText(`Kubernetes ${course.kubernetes}`);

  const start = page.locator(`[data-ready-lesson="${FEATURED.lesson.id}"]`);
  const cta = start.locator("a.hero-cta");
  await expect(cta).toBeVisible();
  await expect(cta).toHaveText(`Start lesson ${FEATURED.lesson.id}`);
  await expect(cta).toHaveAttribute("href", `/kubestronaut-learn/${lessonPath(FEATURED.chapter, FEATURED.lesson)}`);
  await expect(start).toContainText(/ · \d+ steps/);
  await expect(page.locator(".hero a")).toHaveCount(1);

  // The scene: a canvas of its own, decoration for assistive technology, with nothing of the lesson's scene or engine.
  const canvas = page.locator("[data-home-hero] canvas");
  await expect(canvas).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator("main svg.scene, main [data-actor]")).toHaveCount(0);
  // It is drawn: the middle of the canvas holds more than one colour.
  await expect
    .poll(() =>
      canvas.evaluate((el) => {
        const c = el as HTMLCanvasElement;
        const d = c.getContext("2d")!.getImageData(0, Math.floor(c.height / 2), c.width, 1).data;
        const seen = new Set<string>();
        for (let i = 0; i < d.length; i += 16) seen.add(`${d[i]},${d[i + 1]},${d[i + 2]},${d[i + 3]}`);
        return seen.size;
      }),
    )
    .toBeGreaterThan(4);
  // Its objects wear the Kubernetes community icons, credited on the page.
  await expect(page.locator(".course-credit")).toContainText("Kubernetes community icons");
  expect(readyLessons(chapters).length).toBeGreaterThanOrEqual(1);
});

test("home: deleting a Pod dips the ready count and the cluster brings it back", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); // nothing fails on its own, so the count is this test's alone
  await page.goto("./");
  const count = page.locator("[data-hero-count]");
  await expect(count).toHaveText("replicas: 8 · ready: 8");
  await page.getByRole("button", { name: "Delete a Pod" }).click();
  await expect(count).toHaveText("replicas: 8 · ready: 7");
  // The sentence beside it says what is happening, as it happens, and is the scene's live region.
  const story = page.locator("[data-hero-story]");
  await expect(story).toHaveAttribute("role", "status");
  await expect(story).toContainText(/The Deployment starts a replacement on node-[123]/);
  await expect(count).toHaveText("replicas: 8 · ready: 8", { timeout: 6000 });
  await expect(story).toContainText("All 8 Pods are ready");
});

test("home: with every Pod deleted, requests stop at the Service with a 503, and the cluster still recovers", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const count = page.locator("[data-hero-count]");
  await expect(count).toHaveText("replicas: 8 · ready: 8");
  const kill = page.getByRole("button", { name: "Delete a Pod" });
  for (let i = 0; i < 8; i++) await kill.click();
  await expect(count).toHaveText("replicas: 8 · ready: 0");
  await expect(page.locator("[data-hero-story]")).toHaveText("No Pod is ready. Requests stop at the Service and get a 503.");
  await expect(count).toHaveText("replicas: 8 · ready: 8", { timeout: 15000 });
});

test("home: the hero takes the lessons' palette for Kubernetes objects, and their edge", async ({ page }) => {
  await page.goto("./");
  const hero = page.locator("[data-home-hero]");
  await expect(hero).toHaveClass(/k8s-palette/);
  // Each of the hero's object colours is one of the scene's tokens (scene.css), never a colour of its own.
  const uses = await hero.evaluate((el) => {
    const css = [...document.styleSheets].flatMap((sheet) => [...sheet.cssRules]).find((r) => r instanceof CSSStyleRule && r.selectorText.startsWith(".hero") && r.style.getPropertyValue("--h-cp-top")) as CSSStyleRule;
    void el;
    return Object.fromEntries(["--h-ink", "--h-cp-top", "--h-svc-top", "--h-pod-top", "--h-plate-top", "--h-ok", "--h-wait", "--h-bad", "--h-bead"].map((p) => [p, css.style.getPropertyValue(p).trim()]));
  });
  expect(uses).toEqual({
    "--h-ink": "var(--edge)",
    "--h-cp-top": "var(--face-controller-top)",
    "--h-svc-top": "var(--face-network-top)",
    "--h-pod-top": "var(--face-pod-top)",
    "--h-plate-top": "var(--face-node-top)",
    "--h-ok": "var(--status-ready)",
    "--h-wait": "var(--status-starting)",
    "--h-bad": "var(--status-failed)",
    "--h-bead": "var(--svc)",
  });
  // And they resolve: the palette reaches the hero.
  expect(await hero.evaluate((el) => getComputedStyle(el).getPropertyValue("--face-controller-top").trim())).not.toBe("");
});

test("home: a tap on a Pod in the scene deletes that Pod", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("./");
  const count = page.locator("[data-hero-count]");
  await expect(count).toHaveText("replicas: 8 · ready: 8");
  // Sweep the canvas until the pointer is over a Pod (the cursor says so), then click there.
  const canvas = page.locator("[data-home-hero] canvas");
  const box = (await canvas.boundingBox())!;
  let hit: [number, number] | null = null;
  for (let y = box.y + 40; y < box.y + box.height - 20 && !hit; y += 24) {
    for (let x = box.x + 40; x < Math.min(box.x + box.width, 1440) - 20 && !hit; x += 24) {
      await page.mouse.move(x, y);
      if ((await canvas.evaluate((el) => (el as HTMLElement).style.cursor)) === "pointer") hit = [x, y];
    }
  }
  expect(hit, "a Pod under the pointer").not.toBeNull();
  await page.mouse.click(hit![0], hit![1]);
  await expect(count).toHaveText("replicas: 8 · ready: 7");
});

test("home: the scene's controls are hidden without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("./");
  await expect(page.locator("[data-hero-live]")).toBeHidden();
  await expect(page.locator("a.hero-cta")).toBeVisible();
  await context.close();
});

// Amended 2026-11-28: the four tracks are listed on the page and the 21 chapters sit behind "All 21 chapters".
test("home lists the 4 tracks; the roadmap opens to 21 chapters and expands only chapters with ready lessons", async ({ page }) => {
  await page.goto("./");
  const rows = page.locator(".track-rows a");
  await expect(rows).toHaveCount(4);
  await expect(rows.nth(1)).toContainText(readyText(READY.filter((r) => ["04", "05", "06", "07", "08"].includes(r.chapter.id)).length));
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

  // Only the chapters with a ready lesson start expanded.
  const openCards = page.locator("details.ch-card[open]");
  await expect(openCards).toHaveCount(new Set(READY.map((r) => r.chapter.id)).size);
  const card04 = page.locator('details.ch-card[data-chapter-card="04"]');
  await expect(card04).toHaveAttribute("open");
  await expect(card04.locator(".ready-badge")).toHaveText(readyText(READY_IN_04));

  const ready = page.locator(`details[data-chapter-card="04"] a[href="${LESSON_4_4_HREF}"]`);
  await expect(ready).toBeVisible();

  // A chapter with a lesson that is not published yet: its card is open only if it has published ones too.
  if (!WAITING) return;
  const card = page.locator(`details[data-chapter-card="${WAITING.id}"]`);
  if (!WAITING.lessons.some((l) => l.status === "ready")) {
    await expect(card).not.toHaveAttribute("open");
    await card.locator("summary").click();
  }
  await expect(card).toHaveAttribute("open");
  await expect(card.locator(`a[href="/kubestronaut-learn/${WAITING.id}-${WAITING.slug}/"]`)).toBeVisible();
  // That lesson is a row with no link.
  const soon = card.locator(`li[data-lesson="${WAITING.lessons.find((l) => l.status !== "ready")!.id}"]`);
  await expect(soon).toBeVisible();
  await expect(soon.locator("a")).toHaveCount(0);
  await expect(soon).toContainText("Coming soon");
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
  const id = FEATURED.lesson.id;
  const spotlight = page.locator(`[data-ready-lesson="${id}"]`);
  const row = page.locator(`main li[data-progress-id="${id}"]`).first();
  await expect(spotlight).not.toHaveAttribute("data-done");
  await expect(row).not.toHaveAttribute("data-done");
  await expect(row.locator("[data-done-mark]")).toBeHidden();
  await page.evaluate((done) => localStorage.setItem("ks-progress", JSON.stringify([done])), id);
  await page.reload();
  await page.locator("details[data-roadmap] > summary").click();
  await expect(spotlight).toHaveAttribute("data-done");
  await expect(spotlight.locator("[data-done-mark]")).toBeVisible();
  await expect(row).toHaveAttribute("data-done");
  await expect(row.locator("[data-done-mark]")).toBeVisible();
});

for (const theme of ["light", "dark"] as const) {
  // The home page at the three test widths (the 320px floor, a phone, a desktop); the chapter page at the default desktop viewport.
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
