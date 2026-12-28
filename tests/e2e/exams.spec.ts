import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/* The exam page (src/pages/exams.astro): one exam at a time, its domains, and the ways on from each. */
const exam = (page: Page, id: string) => page.locator(`[data-exam="${id}"]`);

test("home leads to it in one click; the switch shows one exam and the address follows", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("link", { name: "Choose your exam" }).click();
  await expect(page).toHaveURL(/\/exams\/$/);
  await expect(page.locator("[data-exam]:visible")).toHaveCount(1);
  await expect(exam(page, "kcna")).toBeVisible();
  await page.getByRole("radio", { name: "CKAD" }).check();
  await expect(exam(page, "ckad")).toBeVisible();
  await expect(page.locator("[data-exam]:visible")).toHaveCount(1);
  await expect(page).toHaveURL(/#ckad$/);
  await page.reload();
  await expect(exam(page, "ckad")).toBeVisible();
});

test("a link to one exam opens on it, also without JavaScript the first one shows", async ({ page, browser, baseURL }) => {
  await page.goto("./exams/#cka");
  await expect(exam(page, "cka")).toBeVisible();
  await expect(page.locator("[data-exam]:visible")).toHaveCount(1);
  // An address that names no exam, whatever it holds, opens on the first.
  await page.goto("./exams/?x#%22%5D");
  await expect(exam(page, "kcna")).toBeVisible();
  const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const plain = await ctx.newPage();
  await plain.goto("./exams/");
  await expect(plain.locator("[data-exam]:visible")).toHaveCount(1);
  await ctx.close();
});

test("a domain leads to its chapters, their questions, and the simulator's tasks", async ({ page }) => {
  await page.goto("./exams/#cka");
  const domain = exam(page, "cka").locator(".domains > li").filter({ hasText: "Workloads and Scheduling" });
  await expect(domain).toContainText("15% of the exam");
  await expect(domain.getByRole("link", { name: "Rehearse Workloads and Scheduling in Training mode" })).toHaveAttribute("href", /localhost:8080.*cka-mock-01.*domain=Workloads/);
  await domain.getByRole("link", { name: /questions in chapter 4$/ }).click();
  await expect(page).toHaveURL(/04-workloads\/#exam-details$/);
  await expect(page.locator("#exam-details")).toBeInViewport();
});

test("a Rehearse link with no simulator running says how to start it", async ({ page }) => {
  await page.route("http://localhost:8080/**", (r) => r.abort());
  await page.goto("./exams/#cka");
  await exam(page, "cka").locator("[data-drill-link]").first().click();
  const dialog = page.getByRole("dialog", { name: "Start the local simulator first" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("./sim up cka-mock-01");
});

test.describe("a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test("the links that work there stay; the simulator's give way to a note", async ({ page }) => {
    await page.goto("./exams/#ckad");
    await expect(exam(page, "ckad").locator("[data-drill-link]:visible")).toHaveCount(0);
    await expect(page.locator("[data-touch-note]:visible")).toHaveCount(1);
    await expect(exam(page, "ckad").getByRole("link", { name: /questions in chapter 4$/ }).first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
});

for (const theme of ["light", "dark"] as const) {
  test(`axe: the exam page (${theme})`, async ({ page }) => {
    await page.addInitScript((v) => localStorage.setItem("ks-theme", v), theme);
    await page.goto("./exams/#cka");
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });
}

test("Back from an exam's address returns to the first exam", async ({ page }) => {
  await page.goto("./exams/");
  await page.evaluate(() => (location.hash = "#ckad"));
  await expect(page.getByRole("radio", { name: "CKAD" })).toBeChecked();
  await page.goBack();
  await expect(page.getByRole("radio", { name: "KCNA" })).toBeChecked();
});

for (const width of [320, 390]) {
  test(`${width}: the page fits with text at twice the size`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("./exams/");
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
