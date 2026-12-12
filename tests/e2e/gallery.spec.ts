import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// The scene vocabulary gallery (src/pages/gallery.astro): a working page that draws every block with the real
// builders. It must build, draw each specimen, stay out of search and pass axe in both themes.
for (const theme of ["light", "dark"] as const) {
  test(`gallery draws every specimen and passes axe (${theme})`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem("ks-theme", t), theme);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    const response = await page.goto("./gallery/");
    expect(response?.status()).toBe(200);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
    const figures = page.locator("figure");
    expect(await figures.count()).toBeGreaterThanOrEqual(7);
    for (const figure of await figures.all()) {
      const box = await figure.locator("svg.scene").boundingBox();
      expect(box!.width).toBeGreaterThan(100);
      expect(await figure.locator("svg.scene .box, svg.scene .region").count()).toBeGreaterThan(0);
    }
    // Every icon a specimen references is inlined once on the page.
    const missing = await page.evaluate(() =>
      [...document.querySelectorAll("use")].map((u) => u.getAttribute("href")!).filter((href) => !document.querySelector(href)),
    );
    expect(missing).toEqual([]);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("gallery specimens fit a phone without sideways scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./gallery/");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
