import { test, expect } from "./helpers/test";

const html = (page: import("@playwright/test").Page) => page.locator("html");

test("places, order, links and current page", async ({ page }) => {
  await page.goto("./");
  const places = page.locator("header [data-place]");
  await expect(places).toHaveCount(4);
  expect(await places.evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.place))).toEqual([
    "course",
    "exams",
    "cluster",
    "simulator",
  ]);
  const hrefs = await places.evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  expect(hrefs).toEqual(["/kubestronaut-learn/", "/kubestronaut-learn/exams/", "/kubestronaut-learn/cluster/", "/kubestronaut-learn/practice/"]);
  await expect(page.locator('[data-place="course"]')).toHaveAttribute("aria-current", "page");
  await page.goto("./practice/");
  await expect(page.locator('[data-place="simulator"]')).toHaveAttribute("aria-current", "page");
  await expect(page.locator('[data-place="course"]')).not.toHaveAttribute("aria-current");
});

test("theme choice persists, system clears it", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Dark" }).click();
  expect(await page.evaluate(() => localStorage.getItem("ks-theme"))).toBe("dark");
  await expect(html(page)).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("button", { name: "Dark" })).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(html(page)).toHaveAttribute("data-theme", "dark");
  await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute("content", "dark");
  await expect(page.getByRole("button", { name: "Dark" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Auto" }).click();
  expect(await page.evaluate(() => localStorage.getItem("ks-theme"))).toBeNull();
  await expect(html(page)).not.toHaveAttribute("data-theme");
  await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute("content", "light dark");
});

test("the script after the color-scheme meta is inline and small", async ({ request }) => {
  const body = await (await request.get("./")).text();
  const m = body.match(/<meta name="color-scheme"[^>]*>\s*(<script\b[^>]*>)([\s\S]*?)<\/script>/);
  expect(m, "script right after the meta").not.toBeNull();
  const attrs = m![1];
  expect(attrs).not.toMatch(/\bsrc=|type=["']?module|\bdefer\b|\basync\b/);
  expect(new TextEncoder().encode(m![2]).length).toBeLessThan(400);
});

test("blocked storage: no errors, follows system, toggle still works", async ({ page }) => {
  const errors: Error[] = [];
  page.on("pageerror", (e) => errors.push(e));
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("blocked");
      },
    });
  });
  await page.goto("./");
  await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute("content", "light dark");
  await page.getByRole("button", { name: "Dark" }).click();
  await expect(html(page)).toHaveAttribute("data-theme", "dark");
  expect(errors).toEqual([]);
});

test("narrow screens: the bar holds the brand and the course menu; places and theme move into the drawer", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await expect(page.locator("#bar-menu")).toHaveCount(0);
  await expect(page.locator("header [data-place]:visible")).toHaveCount(0);
  const button = page.getByRole("button", { name: "Course menu" });
  const drawer = page.locator("#course-drawer");
  await expect(drawer).toBeHidden();
  await button.click();
  await expect(drawer).toBeVisible();
  await expect(drawer.locator("[data-nav-places] a:visible")).toHaveCount(4);
  await expect(drawer.getByRole("button", { name: "Dark" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(button).toBeFocused();
});

test("wide screens show the places inline without the menu button", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("./");
  await expect(page.getByRole("button", { name: "Course menu" })).toBeHidden();
  await expect(page.locator('[data-place="simulator"]')).toBeVisible();
});

const themeColor = (page: import("@playwright/test").Page) =>
  page.locator('meta[name="theme-color"]').getAttribute("content");
const LIGHT = "#f6f8fc";
const DARK = "#101728";

test("theme-color follows the resolved theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("./");
  expect(await themeColor(page)).toBe(LIGHT);
  await page.getByRole("button", { name: "Dark" }).click();
  await expect.poll(() => themeColor(page)).toBe(DARK);
  await page.reload();
  expect(await themeColor(page)).toBe(DARK);
  await page.getByRole("button", { name: "Light" }).click();
  await expect.poll(() => themeColor(page)).toBe(LIGHT);
  await page.getByRole("button", { name: "Auto" }).click();
  await expect.poll(() => themeColor(page)).toBe(LIGHT);
  await page.emulateMedia({ colorScheme: "dark" });
  await expect.poll(() => themeColor(page)).toBe(DARK);
  await page.reload();
  expect(await themeColor(page)).toBe(DARK);
});

test("changing the theme runs a 220ms view transition, none under reduced motion", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
  await page.goto("./");
  const probe = () =>
    page.evaluate(
      () =>
        new Promise<{ ran: boolean; ms: number }>((resolve) => {
          const orig = document.startViewTransition.bind(document);
          let ran = false;
          document.startViewTransition = ((cb: () => void) => {
            ran = true;
            const t = orig(cb);
            t.ready
              .then(() => {
                const a = document
                  .getAnimations()
                  .find((x) => String((x.effect as KeyframeEffect)?.pseudoElement).startsWith("::view-transition"));
                resolve({ ran, ms: Number(a?.effect?.getTiming().duration ?? 0) });
              })
              .catch(() => resolve({ ran, ms: 0 }));
            return t;
          }) as typeof document.startViewTransition;
          document.querySelector<HTMLButtonElement>('[data-theme-set="dark"]')!.click();
          setTimeout(() => resolve({ ran, ms: -1 }), 1500);
        }),
    );
  const r = await probe();
  expect(r.ran).toBe(true);
  expect(r.ms).toBeGreaterThanOrEqual(200);
  expect(r.ms).toBeLessThanOrEqual(240);
});

test("no view transition under reduced motion", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("./");
  const ran = await page.evaluate(() => {
    let ran = false;
    const orig = document.startViewTransition.bind(document);
    document.startViewTransition = ((cb: () => void) => {
      ran = true;
      return orig(cb);
    }) as typeof document.startViewTransition;
    document.querySelector<HTMLButtonElement>('[data-theme-set="dark"]')!.click();
    return ran;
  });
  expect(ran).toBe(false);
  await expect(html(page)).toHaveAttribute("data-theme", "dark");
});

test("another tab's storage writes: only a theme change re-themes this page", async ({ context }) => {
  const a = await context.newPage();
  const b = await context.newPage();
  await a.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
  await a.goto("./");
  await b.goto("./");
  await a.evaluate(() => {
    const w = window as unknown as { vt: number };
    w.vt = 0;
    const orig = document.startViewTransition.bind(document);
    document.startViewTransition = ((cb: () => void) => {
      w.vt++;
      return orig(cb);
    }) as typeof document.startViewTransition;
  });
  const calls = () => a.evaluate(() => (window as unknown as { vt: number }).vt);
  // Lesson progress (and any other key) is not a theme change.
  await b.evaluate(() => localStorage.setItem("ks-progress", '{"4.4":1}'));
  // clear() (storage event with key null) while the theme is Auto changes nothing: no view transition, still following the OS.
  await b.evaluate(() => localStorage.clear());
  await a.waitForTimeout(300);
  expect(await calls()).toBe(0);
  await expect(html(a)).not.toHaveAttribute("data-theme");
  const bg = () => a.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const lightBg = await bg();
  await a.emulateMedia({ colorScheme: "dark", reducedMotion: "no-preference" });
  await expect.poll(bg).not.toBe(lightBg);
  await a.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
  await expect.poll(bg).toBe(lightBg);
  await b.evaluate(() => localStorage.setItem("ks-theme", "dark"));
  await expect(html(a)).toHaveAttribute("data-theme", "dark");
  expect(await calls()).toBe(1);
  // clear() reports key null: re-read, back to system.
  await b.evaluate(() => localStorage.clear());
  await expect(html(a)).not.toHaveAttribute("data-theme");
  expect(await calls()).toBe(2);
});
