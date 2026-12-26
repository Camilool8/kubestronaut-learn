import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { course } from "../../course.config";
import { chapters } from "../../src/curriculum/chapters";
import { readyLessons } from "../../src/curriculum/progress";
import { lessonPath } from "../../src/curriculum/urls";
import lesson from "../../src/lessons/04-workloads/4-4-replicasets-deployments/lesson";
import { sidebarOpen } from "./helpers/sidebar";

/*
 * The site shell: the bar with the brand and the menu button, the course sidebar at
 * 1260px and up, the drawer below it, and lesson progress kept in browser storage.
 */
const BASE = "/kubestronaut-learn/";
const ch04 = chapters.find((c) => c.id === "04")!;
const URL = lessonPath(ch04, ch04.lessons.find((l) => l.id === "4.4")!);
const TOTAL = lesson.steps.length;
const ALL_LESSONS = chapters.reduce((n, c) => n + c.lessons.length, 0);
const LESSONS_READY = readyLessons(chapters).length;
/** The first lesson that is not published yet, and its chapter. There is none once the course is complete. */
const WAITING = chapters.find((c) => c.lessons.some((l) => l.status !== "ready"));
const SOON = WAITING?.lessons.find((l) => l.status !== "ready")?.id;

const nav = (page: Page) => page.locator("nav[data-course-nav]");
const menu = (page: Page) => page.locator("button[data-menu]");
const main = (page: Page) => page.locator("main#main");

async function openLesson(page: Page, step = 1) {
  await page.goto(`${URL}#step-${step}`);
  await expect(page.locator("[data-lesson][data-ready]")).toBeAttached();
}

/** Step through the lesson's own hash route (the controls' markup belongs to the lesson tests). */
async function stepTo(page: Page, n: number) {
  await page.evaluate((h) => (location.hash = h), `#step-${n}`);
  await expect(page).toHaveURL(new RegExp(`#step-${n}$`));
}

function blockStorage(page: Page) {
  return page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("blocked");
      },
    });
  });
}

async function dispatchSwipe(page: Page, from: [number, number], to: [number, number]) {
  await page.evaluate(
    ([x0, y0, x1, y1]) => {
      const target = document.getElementById("course-drawer")!;
      const fire = (el: EventTarget, type: string, x: number, y: number) =>
        el.dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            cancelable: true,
            pointerId: 1,
            pointerType: "touch",
            isPrimary: true,
            clientX: x,
            clientY: y,
          }),
        );
      fire(target, "pointerdown", x0, y0);
      fire(document, "pointermove", (x0 + x1) / 2, (y0 + y1) / 2);
      fire(document, "pointermove", x1, y1);
      fire(document, "pointerup", x1, y1);
    },
    [from[0], from[1], to[0], to[1]],
  );
}

test.describe("1440: the course sidebar", () => {
  // A reader who has unfolded the sidebar (helpers/sidebar.ts); the fold itself is tested at the end of this file.
  test.beforeEach(async ({ page }) => sidebarOpen(page));

  test.use({ viewport: { width: 1440, height: 900 } });

  test("shows 21 chapters, chapter 4 open and 4.4 current; soon lessons are not links", async ({ page }) => {
    await openLesson(page);
    const sidebar = nav(page);
    await expect(sidebar).toBeVisible();
    await expect(sidebar).not.toHaveAttribute("inert");
    await expect(sidebar).not.toHaveAttribute("role");
    await expect(sidebar).not.toHaveAttribute("aria-modal");
    await expect(sidebar.locator("[data-nav-chapter]")).toHaveCount(21);
    // One chapter open: the one holding the page.
    await expect(sidebar.locator('[data-ch-toggle][aria-expanded="true"]')).toHaveCount(1);
    await expect(sidebar.locator('[data-nav-chapter="04"] [data-ch-toggle]')).toHaveAttribute("aria-expanded", "true");
    await expect(sidebar.locator("[data-nav-part]")).toHaveCount(4);
    const current = sidebar.locator('[data-nav-tree] a[aria-current="page"]');
    await expect(current).toHaveCount(1);
    await expect(current).toHaveAttribute("href", `${BASE}${URL}`);
    await expect(current).toContainText("4.4");
    await expect(current).toBeVisible();
    await expect(sidebar.locator('[data-nav-chapter="04"]')).toContainText("0/9");
    await expect(sidebar.locator("[data-progress-text]")).toHaveText(
      `0 of ${LESSONS_READY} lessons done`,
    );
    await expect(sidebar).toContainText(`${ALL_LESSONS} lessons`);
    // The sidebar is a grid track at the start edge; the lesson sits after it. On a lesson the menu button stays: it
    // folds the sidebar away (amended 2026-11-28; the fold tests at the end of this file).
    const box = (await sidebar.boundingBox())!;
    expect(box.x).toBeLessThanOrEqual(1);
    expect(box.width).toBeGreaterThanOrEqual(262);
    expect(box.width).toBeLessThanOrEqual(276);
    const head = (await page.locator('[data-region="head"]').boundingBox())!;
    expect(head.x).toBeGreaterThanOrEqual(box.x + box.width);
    await expect(menu(page)).toBeVisible();
    await expect(menu(page)).toHaveAttribute("aria-expanded", "true");
    // Rows are at least 36px tall: lesson rows are 36 on a fine pointer, the documented exception (census.spec.ts pins each row kind).
    const heights = await sidebar
      .locator("[data-ch-toggle]:visible, [data-nav-lessons] a:visible, [data-progress-id] > span:visible")
      .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(36);
  });

  test("a lesson that is not published yet is a row with no link", async ({ page }) => {
    test.skip(!WAITING, "every lesson is published");
    await openLesson(page);
    const chapter = nav(page).locator(`[data-nav-chapter="${WAITING!.id}"]`);
    await chapter.locator("[data-ch-toggle]").click();
    const soon = chapter.locator(`[data-progress-id="${SOON}"]`);
    await expect(soon).toBeVisible();
    await expect(soon.locator("a")).toHaveCount(0);
    expect((await soon.locator("> span").first().boundingBox())!.height).toBeGreaterThanOrEqual(36);
  });

  test("one chapter open at a time", async ({ page }) => {
    await openLesson(page);
    const sidebar = nav(page);
    const t05 = sidebar.locator('[data-nav-chapter="05"] [data-ch-toggle]');
    await t05.click();
    await expect(t05).toHaveAttribute("aria-expanded", "true");
    await expect(sidebar.locator('[data-nav-chapter="04"] [data-ch-toggle]')).toHaveAttribute("aria-expanded", "false");
    await expect(sidebar.locator('[data-progress-id="5.1"]')).toBeVisible();
    await expect(sidebar.locator('[data-progress-id="4.4"]')).toBeHidden();
    await t05.click();
    await expect(sidebar.locator('[data-ch-toggle][aria-expanded="true"]')).toHaveCount(0);
  });

  test("the home page has no sidebar and no menu button", async ({ page }) => {
    await page.goto("./");
    await expect(page.locator(".shell-sidebar")).toHaveCount(0);
    await expect(nav(page)).toBeHidden();
    await expect(menu(page)).toBeHidden();
  });

  test("the chapter page shows the sidebar with its chapter open", async ({ page }) => {
    await page.goto(`${ch04.id}-${ch04.slug}/`);
    await expect(nav(page)).toBeVisible();
    await expect(nav(page).locator('[data-nav-chapter="04"] [data-ch-toggle]')).toHaveAttribute("aria-expanded", "true");
    await expect(nav(page).locator('[data-nav-tree] a[aria-current="page"]')).toHaveAttribute("href", `${BASE}04-workloads/`);
  });
});

test.describe("390: the bar and the drawer", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the bar shows the kubestronaut-sim mark; the word mark gives its place to the lesson's name", async ({ page }) => {
    await openLesson(page);
    const bar = page.locator("header.project-bar");
    const mark = bar.locator("[data-brand] svg");
    await expect(mark).toBeVisible();
    const m = await mark.boundingBox();
    expect([m!.width, m!.height]).toEqual([24, 24]);
    await expect(mark.locator("rect")).toHaveCount(1);
    await expect(mark.locator('circle:not([fill="none"])')).toHaveCount(2);
    await expect(mark.locator('circle[fill="none"][stroke]')).toHaveCount(1);
    const word = bar.locator("[data-word-mark]");
    await expect(word).toHaveText("kubestronaut-learn");
    await expect(word).toBeHidden();
    await expect(bar.locator(".bar-title")).toHaveText((await page.locator("h1").textContent())!);
    await expect(bar.locator(".bar-title")).toBeVisible();
    const colours = await page.evaluate(() => {
      const tail = document.querySelector("[data-word-mark] .word-mark-tail")!;
      const probe = document.createElement("i");
      probe.style.color = "var(--accent)";
      document.body.append(probe);
      const accent = getComputedStyle(probe).color;
      probe.remove();
      return { tail: getComputedStyle(tail).color, accent, text: tail.textContent };
    });
    expect(colours.text).toBe("-learn");
    expect(colours.tail).toBe(colours.accent);
    await expect(bar.getByRole("link", { name: "Kubestronaut Learn" })).toHaveAttribute("href", BASE);
    await expect(menu(page)).toBeVisible();
    await expect(menu(page)).toHaveAccessibleName("Course menu");
    await expect(menu(page)).toHaveAttribute("aria-controls", "course-drawer");
    await expect(menu(page)).toHaveAttribute("aria-expanded", "false");
    // Below 900px the site links and the theme live in the drawer's foot, not the bar.
    await expect(bar.locator("[data-place]:visible")).toHaveCount(0);
    await page.setViewportSize({ width: 379, height: 844 });
    await expect(word).toBeHidden();
    await expect(mark).toBeVisible();
    await expect(bar.getByRole("link", { name: "Kubestronaut Learn" })).toBeVisible();
  });

  test("the favicon is the sim's mark", async ({ page, request }) => {
    await openLesson(page);
    const href = await page.locator("link[rel=icon]").getAttribute("href");
    expect(href).toBe(`${BASE}favicon.svg`);
    const res = await request.get(href!);
    expect(res.ok()).toBe(true);
    const mod = "node:fs"; // variable specifier: no @types/node in this repo
    const fs = (await import(/* @vite-ignore */ mod)) as { readFileSync(p: string, enc: string): string };
    expect(await res.text()).toBe(fs.readFileSync("public/favicon.svg", "utf8"));
  });

  test("the closed drawer is inert, hidden, and carries no dialog role", async ({ page }) => {
    await openLesson(page);
    const drawer = page.locator("#course-drawer");
    await expect(drawer).toHaveAttribute("inert");
    await expect(drawer).not.toHaveAttribute("role");
    await expect(drawer).not.toHaveAttribute("aria-modal");
    expect(await drawer.evaluate((el) => getComputedStyle(el).visibility)).toBe("hidden");
  });

  test("opening sets role=dialog and aria-modal, moves focus to 4.4, makes main inert and locks scroll; Escape closes", async ({ page }) => {
    await openLesson(page);
    const drawer = page.locator("#course-drawer");
    await menu(page).click();
    await expect(menu(page)).toHaveAttribute("aria-expanded", "true");
    await expect(drawer).not.toHaveAttribute("inert");
    await expect(drawer).toHaveAttribute("role", "dialog");
    await expect(drawer).toHaveAttribute("aria-modal", "true");
    await expect(drawer).toBeVisible();
    const current = drawer.locator('[data-nav-tree] a[aria-current="page"]');
    await expect(current).toBeFocused();
    await expect(current).toContainText("4.4");
    await expect(current).toBeInViewport();
    await expect(main(page)).toHaveAttribute("inert");
    await expect(page.locator("header.project-bar")).toHaveAttribute("inert");
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY)).toBe("hidden");
    // The drawer holds focus: Tab and Shift+Tab never leave it, including wrapping past the first control.
    for (const key of ["Tab", "Tab", "Tab", "Shift+Tab", "Shift+Tab", "Shift+Tab", "Shift+Tab", "Shift+Tab", "Shift+Tab", "Shift+Tab", "Shift+Tab", "Shift+Tab", "Shift+Tab"]) {
      await page.keyboard.press(key);
      expect(await page.evaluate(() => !!document.activeElement?.closest("#course-drawer")), key).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(menu(page)).toHaveAttribute("aria-expanded", "false");
    await expect(menu(page)).toBeFocused();
    await expect(drawer).not.toHaveAttribute("role");
    await expect(drawer).not.toHaveAttribute("aria-modal");
    await expect(main(page)).not.toHaveAttribute("inert");
    await expect(page.locator("header.project-bar")).not.toHaveAttribute("inert");
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY)).not.toBe("hidden");
    await expect(drawer).toHaveAttribute("inert");
    await expect.poll(() => drawer.evaluate((el) => getComputedStyle(el).visibility)).toBe("hidden");
  });

  test("touch swipe-left > 60px dismisses the drawer without interfering with vertical scroll", async ({ page }) => {
    await openLesson(page);
    const drawer = page.locator("#course-drawer");
    await menu(page).click();
    await expect(menu(page)).toHaveAttribute("aria-expanded", "true");
    expect(await drawer.evaluate((el) => getComputedStyle(el).touchAction)).toBe("pan-y");

    // Vertical pan keeps the drawer open.
    await dispatchSwipe(page, [180, 420], [176, 200]);
    await expect(menu(page)).toHaveAttribute("aria-expanded", "true");

    // Short horizontal drag (<= 60px) snaps back and keeps the drawer open.
    await dispatchSwipe(page, [220, 320], [180, 322]);
    await expect(menu(page)).toHaveAttribute("aria-expanded", "true");

    // Full swipe left (> 60px) dismisses the drawer and restores focus.
    await dispatchSwipe(page, [240, 320], [120, 324]);
    await expect(menu(page)).toHaveAttribute("aria-expanded", "false");
    await expect(drawer).not.toHaveAttribute("role");
    await expect(drawer).toHaveAttribute("inert");
    await expect(menu(page)).toBeFocused();
  });

  test("keyboard: Enter opens, the close button and the scrim close", async ({ page }) => {
    await openLesson(page);
    await menu(page).focus();
    await page.keyboard.press("Enter");
    await expect(menu(page)).toHaveAttribute("aria-expanded", "true");
    await page.locator("#course-drawer [data-nav-close]").click();
    await expect(menu(page)).toHaveAttribute("aria-expanded", "false");
    await expect(menu(page)).toBeFocused();
    await menu(page).click();
    await expect(menu(page)).toHaveAttribute("aria-expanded", "true");
    await page.mouse.click(385, 400); // the scrim, right of the drawer
    await expect(menu(page)).toHaveAttribute("aria-expanded", "false");
  });

  test("the drawer foot holds Learn, Simulator, Docs, GitHub and the theme control", async ({ page }) => {
    await page.goto("./");
    await menu(page).click();
    const foot = page.locator("#course-drawer [data-nav-foot]");
    await expect(foot).toBeVisible();
    const links = foot.getByRole("link");
    await expect(links).toHaveText(["Learn", "Simulator", "Docs", "GitHub"]);
    expect(await links.evaluateAll((els) => els.map((e) => e.getAttribute("href")))).toEqual([
      BASE,
      course.landing,
      course.docs,
      course.repo,
    ]);
    await foot.getByRole("button", { name: "Dark" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(foot.getByRole("button", { name: "Dark" })).toHaveAttribute("aria-pressed", "true");
  });

  test("a theme switch from the open drawer fades the page as one (no layer of its own for the bar)", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
    await openLesson(page);
    await menu(page).click();
    await expect(menu(page)).toHaveAttribute("aria-expanded", "true");
    const pseudos = await page.evaluate(
      () =>
        new Promise<string[]>((resolve) => {
          const orig = document.startViewTransition.bind(document);
          document.startViewTransition = ((cb: () => void) => {
            const t = orig(cb);
            t.ready
              .then(() =>
                resolve(document.getAnimations().map((a) => String((a.effect as KeyframeEffect)?.pseudoElement))),
              )
              .catch(() => resolve(["no transition"]));
            return t;
          }) as typeof document.startViewTransition;
          document.querySelector<HTMLButtonElement>('#course-drawer [data-theme-set="dark"]')!.click();
          setTimeout(() => resolve(["timeout"]), 1500);
        }),
    );
    expect(pseudos.some((p) => p.includes("view-transition-group(root)"))).toBe(true);
    expect(pseudos.filter((p) => p.includes("site-"))).toEqual([]);
  });

  test("choosing a lesson closes the drawer", async ({ page }) => {
    await openLesson(page);
    await menu(page).click();
    await page.locator('#course-drawer [data-nav-tree] a[aria-current="page"]').click();
    await expect(menu(page)).toHaveAttribute("aria-expanded", "false");
  });

  for (const theme of ["light", "dark"] as const) {
    test(`axe: the open drawer has no serious violations (${theme})`, async ({ page }) => {
      await page.addInitScript((v) => localStorage.setItem("ks-theme", v), theme);
      await openLesson(page);
      await menu(page).click();
      await expect(page.locator('#course-drawer [data-nav-tree] a[aria-current="page"]')).toBeFocused();
      await page.waitForTimeout(400); // let the slide finish
      const { violations } = await new AxeBuilder({ page }).analyze();
      const bad = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
    });
  }
});

test("900-1259px: the site links and theme sit in the bar; the drawer holds only the course", async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 800 });
  await openLesson(page);
  const bar = page.locator("header.project-bar");
  await expect(bar.locator("[data-place]:visible")).toHaveCount(4);
  await expect(bar.getByRole("button", { name: "Dark" })).toBeVisible();
  await expect(menu(page)).toBeVisible();
  await menu(page).click();
  await expect(page.locator("#course-drawer [data-nav-foot]")).toBeHidden();
});

test("Review Focus 3: the drawer open at 1000px closes on resize to 1300px and the sidebar shows", async ({ page }) => {
  await sidebarOpen(page);
  await page.setViewportSize({ width: 1000, height: 800 });
  await openLesson(page);
  await menu(page).click();
  await expect(menu(page)).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#course-drawer")).toHaveAttribute("role", "dialog");
  await expect(main(page)).toHaveAttribute("inert");
  await page.setViewportSize({ width: 1300, height: 800 });
  // The drawer is gone; on a lesson the button now stands for the sidebar's fold, open for this reader (amended 2026-11-28).
  await expect(page.locator("#course-drawer")).not.toHaveAttribute("data-open", /.*/);
  await expect(menu(page)).toHaveAttribute("aria-expanded", "true");
  await expect(main(page)).not.toHaveAttribute("inert");
  await expect(page.locator("header.project-bar")).not.toHaveAttribute("inert");
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY)).not.toBe("hidden");
  const sidebar = nav(page);
  await expect(sidebar).toBeVisible();
  await expect(sidebar).not.toHaveAttribute("inert");
  await expect(sidebar).not.toHaveAttribute("role");
  await expect(sidebar).not.toHaveAttribute("aria-modal");
  expect(await sidebar.evaluate((el) => getComputedStyle(el).position)).not.toBe("fixed");
  expect((await sidebar.boundingBox())!.x).toBeLessThanOrEqual(1);
  await expect(page.locator("[data-nav-scrim]")).toBeHidden();
  // And back below 1260px: closed, inert.
  await page.setViewportSize({ width: 1000, height: 800 });
  await expect(page.locator("#course-drawer")).toHaveAttribute("inert");
});

test("reaching 4.4's last step shows the toast once, fills live progress to 100%, and marks 4.4 done across pages", async ({ page }) => {
  await sidebarOpen(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await openLesson(page, 1);
  const toast = page.locator("[data-toast]");
  await expect(toast).toBeHidden();
  await expect(nav(page).locator("[data-progress-bar]")).toHaveAttribute("style", /--done:\s*0\b/);
  // Count every time the toast gets text, and note when it and the step announcement (#lesson-live) last changed.
  await page.evaluate(() => {
    const w = window as unknown as { toasts: number; toastAt: number; liveAt: number };
    const el = document.querySelector("[data-toast]")!;
    w.toasts = 0;
    new MutationObserver(() => {
      if (el.textContent?.trim()) {
        w.toasts++;
        w.toastAt = performance.now();
      }
    }).observe(el, { childList: true, characterData: true, subtree: true });
    new MutationObserver(() => (w.liveAt = performance.now())).observe(document.getElementById("lesson-live")!, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  });
  await stepTo(page, TOTAL);
  await expect(toast).toBeVisible();
  await expect(toast).toHaveText("Lesson done");
  await expect(toast).toHaveAttribute("role", "status");
  // Two live regions never speak at once: the toast's text comes about 500ms after the step announcement.
  const gap = await page.evaluate(() => {
    const w = window as unknown as { toastAt: number; liveAt: number };
    return w.toastAt - w.liveAt;
  });
  expect(gap).toBeGreaterThanOrEqual(400);
  const row = nav(page).locator('[data-progress-id="4.4"]');
  await expect(row).toHaveAttribute("data-done");
  await expect(row.locator("[data-done-mark]")).toBeVisible();
  await expect(nav(page).locator('[data-nav-chapter="04"]')).toContainText("1/9");
  await expect(nav(page).locator("[data-progress-text]")).toHaveText(
    `1 of ${LESSONS_READY} lessons done`,
  );
  await expect(nav(page).locator("[data-progress-bar]")).toHaveAttribute(
    "style",
    new RegExp(`--done:\\s*${1 / LESSONS_READY}\\b`),
  );
  expect(JSON.parse((await page.evaluate(() => localStorage.getItem("ks-progress")))!)).toEqual(["4.4"]);
  await stepTo(page, TOTAL - 1);
  await stepTo(page, TOTAL);
  await expect(toast).toBeHidden({ timeout: 6000 });
  expect(await page.evaluate(() => (window as unknown as { toasts: number }).toasts)).toBe(1);

  // Already done: no toast on a later visit.
  await openLesson(page, TOTAL - 1);
  await stepTo(page, TOTAL);
  await page.waitForTimeout(900); // past the toast's delay
  await expect(toast).toBeHidden();
  await expect(nav(page).locator('[data-progress-id="4.4"]')).toHaveAttribute("data-done");

  await page.goto("./");
  await expect(page.locator('[data-chapter-card="04"] .count')).toHaveText("1 of 9 done");

  await page.goto("04-workloads/");
  const chapterRow = page.locator('main li[data-progress-id="4.4"]');
  await expect(chapterRow).toHaveAttribute("data-done");
  await expect(chapterRow.locator("[data-done-mark]")).toBeVisible();
});

test("opening a lesson on its last step finishes it: marked done, the toast once", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openLesson(page, TOTAL);
  const toast = page.locator("[data-toast]");
  await expect(toast).toHaveText("Lesson done");
  await expect(toast).toBeVisible();
  await expect(nav(page).locator('[data-progress-id="4.4"]')).toHaveAttribute("data-done");
  expect(JSON.parse((await page.evaluate(() => localStorage.getItem("ks-progress")))!)).toEqual(["4.4"]);
  await expect(toast).toBeHidden({ timeout: 6000 });
  await page.reload();
  await expect(page.locator("[data-lesson][data-ready]")).toBeAttached();
  await page.waitForTimeout(900); // past the toast's delay
  await expect(toast).toBeHidden();
  await expect(nav(page).locator('[data-progress-id="4.4"]')).toHaveAttribute("data-done");
});

test("Review Focus 1: blocked storage — drawer, theme, stepping and the toast work, nothing marked, no errors", async ({ page }) => {
  const errors: Error[] = [];
  page.on("pageerror", (e) => errors.push(e));
  await blockStorage(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await openLesson(page, 1);
  await menu(page).click();
  await expect(menu(page)).toHaveAttribute("aria-expanded", "true");
  await page.locator("#course-drawer [data-nav-foot]").getByRole("button", { name: "Dark" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.keyboard.press("Escape");
  await expect(menu(page)).toHaveAttribute("aria-expanded", "false");
  await stepTo(page, TOTAL);
  await expect(page.locator("[data-steps] > li:not([hidden])")).toHaveAttribute("data-step-id", lesson.steps[TOTAL - 1]!.id);
  // "Lesson done" is true whether or not it could be stored: the toast shows, once; nothing is marked.
  const toast = page.locator("[data-toast]");
  await expect(toast).toHaveText("Lesson done");
  await expect(toast).toBeVisible();
  await stepTo(page, TOTAL - 1);
  await expect(toast).toBeHidden({ timeout: 6000 });
  await stepTo(page, TOTAL);
  await page.waitForTimeout(900); // past the toast's delay
  await expect(toast).toBeHidden();
  await expect(page.locator("[data-done]")).toHaveCount(0);
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(nav(page).locator("[data-progress-text]")).toHaveText(
    `0 of ${LESSONS_READY} lessons done`,
  );
  await page.goto("./");
  await expect(page.locator("[data-done]")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("Review Focus 5: module blocked — the menu button is a link home and the sidebar is a plain list", async ({ page }) => {
  await sidebarOpen(page);
  await page.route("**/_astro/*.js", (r) => r.abort());
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(URL);
  const link = page.locator("header a[data-menu-link]");
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute("href", BASE);
  await expect(link).toHaveAccessibleName("Course menu");
  await expect(menu(page)).toBeHidden();
  await page.setViewportSize({ width: 1440, height: 900 });
  const sidebar = nav(page);
  await expect(sidebar).toBeVisible();
  await expect(sidebar.locator("button:visible")).toHaveCount(0);
  await expect(sidebar.locator("[data-nav-chapter]")).toHaveCount(21);
  await expect(sidebar.locator(`a[href="${BASE}04-workloads/"]`).first()).toBeVisible();
  await expect(sidebar.locator(`a[href^="${BASE}05-"]`).first()).toBeVisible();
  await expect(sidebar.locator('[data-nav-tree] a[aria-current="page"]')).toBeVisible();
});

for (const width of [390, 1000, 1440]) {
  test(`${width}px: no empty complementary landmark on lesson, chapter and practice pages; the course nav keeps its name`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of [URL, "04-workloads/", "practice/"]) {
      await page.goto(path);
      // The shell's sidebar wrapper is no landmark (a step's own note may still be an aside, with text in it).
      await expect(page.locator("[data-sidebar]"), path).not.toHaveRole("complementary");
      const asides = await page.getByRole("complementary").allInnerTexts();
      expect(asides.filter((text) => !text.trim()), path).toEqual([]);
      await expect(page.getByRole("navigation", { name: "Course", includeHidden: true }), path).toHaveCount(1);
    }
  });
}

/*
 * The fold (added 2026-11-28): at 1260px and up a lesson opens with the course sidebar folded away, so the scene and
 * the step have the page. The bar's menu button unfolds it, the choice is stored, and other pages are not affected.
 */
test.describe("1440: a lesson folds the sidebar away", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
  });

  test("folded by default; the menu button unfolds it, focus goes to the current lesson, and the choice is kept", async ({ page }) => {
    await page.goto(URL);
    await expect(nav(page)).toBeHidden();
    await expect(menu(page)).toBeVisible();
    await expect(menu(page)).toHaveAttribute("aria-expanded", "false");
    const stageFolded = await page.locator("[data-stage]").evaluate((el) => el.getBoundingClientRect().width);
    await menu(page).click();
    await expect(nav(page)).toBeVisible();
    await expect(menu(page)).toHaveAttribute("aria-expanded", "true");
    await expect(nav(page).locator('[data-nav-tree] a[aria-current="page"]')).toBeFocused();
    // The column eases open (320ms): the reading and the stage share the width it takes, and the easing mark is cleared after it.
    await expect.poll(() => page.locator("[data-stage]").evaluate((el) => el.getBoundingClientRect().width)).toBeLessThan(stageFolded - 140);
    await expect(page.locator("html")).not.toHaveAttribute("data-nav-anim", /.*/);
    // Not a dialog: the page behind stays usable.
    await expect(nav(page)).not.toHaveAttribute("role", "dialog");
    expect(await page.locator("main").evaluate((el) => (el as HTMLElement).inert)).toBe(false);
    await page.reload();
    await expect(nav(page)).toBeVisible();
    await menu(page).click();
    await expect(nav(page)).toBeHidden();
    await page.reload();
    await expect(nav(page)).toBeHidden();
  });

  test("the chapter page keeps its sidebar and has no menu button", async ({ page }) => {
    await page.goto("04-workloads/");
    await expect(nav(page)).toBeVisible();
    await expect(menu(page)).toBeHidden();
  });

  test("the nav module never loads: the sidebar comes back on its own", async ({ page }) => {
    await page.route("**/_astro/*.js", (r) => r.abort());
    await page.goto(URL);
    await expect(nav(page)).toBeVisible({ timeout: 6000 });
  });
});

for (const [width, height] of [[1440, 900], [390, 844]] as const) {
  test(`${width}: the search keeps the lessons with the words, and Escape brings the list back`, async ({ page }) => {
    await sidebarOpen(page);
    await page.setViewportSize({ width, height });
    await openLesson(page);
    if (width < 1260) await menu(page).click();
    const box = nav(page).getByRole("searchbox", { name: "Find a lesson" });
    const rows = nav(page).locator("[data-progress-id]:visible");
    await box.fill("coredns");
    await expect(rows).toHaveCount(1);
    await expect(rows).toContainText("6.5");
    await expect(nav(page).locator("[data-nav-found]")).toHaveText("1 lesson found");
    await box.fill("zzz");
    await expect(rows).toHaveCount(0);
    await expect(nav(page).locator("[data-nav-found]")).toContainText("No lesson has these words");
    // Escape clears the field; the drawer stays open, with the chapter that was open before.
    await box.press("Escape");
    await expect(box).toHaveValue("");
    await expect(nav(page)).toBeVisible();
    await expect(rows).toHaveCount(9);
    if (width < 1260) {
      await box.press("Escape");
      await expect(menu(page)).toHaveAttribute("aria-expanded", "false");
    }
  });
}

test("Enter in the search opens the only lesson found", async ({ page }) => {
  await sidebarOpen(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await openLesson(page);
  const box = nav(page).getByRole("searchbox", { name: "Find a lesson" });
  await box.fill("coredns");
  await box.press("Enter");
  await expect(page).toHaveURL(/\/6-5-/);
});

test("the nav links to the simulator guide, and marks it there", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("practice/");
  const link = nav(page).locator("[data-nav-practice] a, a[data-nav-practice]");
  await expect(link).toHaveAttribute("href", `${BASE}practice/`);
  await expect(link).toHaveAttribute("aria-current", "page");
});

for (const theme of ["light", "dark"] as const) {
  test(`axe: the drawer with a search has no serious violations (${theme})`, async ({ page }) => {
    await page.addInitScript((v) => localStorage.setItem("ks-theme", v), theme);
    await page.setViewportSize({ width: 390, height: 844 });
    await openLesson(page);
    await menu(page).click();
    await nav(page).getByRole("searchbox").fill("service");
    await page.waitForTimeout(400); // the drawer has slid in
    const { violations } = await new AxeBuilder({ page }).include("#course-drawer").analyze();
    const bad = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });
}
