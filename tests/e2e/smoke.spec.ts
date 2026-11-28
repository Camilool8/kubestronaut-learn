import { test, expect } from "@playwright/test";

test("home page shell", async ({ page }) => {
  const response = await page.goto("./");
  expect(response?.status()).toBe(200);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute("content", "light dark");
  const family = await page.locator("body").evaluate((el) => getComputedStyle(el).fontFamily);
  expect(family.startsWith('"IBM Plex Sans"')).toBe(true);
});
