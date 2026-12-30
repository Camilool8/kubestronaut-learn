import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "./helpers/test";

/* The site's search (SiteSearch.astro, src/client/search.ts), and the parts of a page that a link can reach. */
const LESSON = "./04-workloads/4-4-replicasets-deployments/";
const dialog = (page: Page) => page.getByRole("dialog", { name: "Search the course" });
const box = (page: Page) => dialog(page).getByRole("searchbox");
const button = (page: Page) => page.getByRole("button", { name: "Search the course" });

for (const [width, height] of [[1440, 900], [390, 844], [320, 640], [844, 390]] as const) {
  test(`${width}x${height}: every kind of page has the search in its bar`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const path of ["./", "./04-workloads/", LESSON, "./exams/", "./cluster/", "./practice/", "./404.html"]) {
      await page.goto(path);
      await expect(button(page), path).toBeInViewport({ ratio: 1 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(width);
    }
    await button(page).click();
    await expect(box(page)).toBeFocused();
    // Before the reader types: the site's pages.
    await expect(dialog(page).getByRole("link")).toHaveCount(4);
    await box(page).fill("coredns");
    await expect(dialog(page).getByRole("link", { name: /^6\.5 / })).toBeVisible();
    await expect(dialog(page).getByRole("status")).toHaveText(/^\d+ results?$/);
    await page.keyboard.press("Escape");
    // The first Escape may only empty the field (a browser's own behaviour for a search field).
    if (await dialog(page).isVisible()) await page.keyboard.press("Escape");
    await expect(dialog(page)).toBeHidden();
    await expect(button(page)).toBeFocused();
  });
}

test("the keys: / opens, arrows move, Enter opens the first result; the lesson behind does not step", async ({ page }) => {
  await page.goto(LESSON);
  await expect(page.locator("[data-lesson][data-ready]")).toBeAttached();
  await page.keyboard.press("/");
  await expect(box(page)).toBeFocused();
  await expect(box(page)).toHaveValue("");
  await box(page).fill("statefulsets");
  const links = dialog(page).getByRole("link");
  await expect(links.first()).toContainText("StatefulSets");
  await page.keyboard.press("ArrowRight");
  expect(new URL(page.url()).hash).not.toBe("#step-2");
  await page.keyboard.press("ArrowDown");
  await expect(links.first()).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(box(page)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/4-6-/);
});

test("a question found in the search opens with its answer, also on the page it is on", async ({ page }) => {
  await page.goto("./04-workloads/");
  await button(page).click();
  await box(page).fill("revisionHistoryLimit");
  const question = dialog(page).locator('[data-search-group="question"] a').first();
  await question.click();
  await expect(dialog(page)).toBeHidden();
  const target = page.locator("details:target");
  await expect(target).toHaveAttribute("open", "");
  await expect(target.locator("summary")).toBeInViewport({ ratio: 1 });
});

test("a question asked for again opens again; a result opened in a new tab keeps the search", async ({ page, context }) => {
  await page.goto("./04-workloads/");
  const first = dialog(page).locator('[data-search-group="question"] a').first();
  for (let i = 0; i < 2; i++) {
    await button(page).click();
    await box(page).fill("revisionHistoryLimit");
    await first.click();
    await expect(page.locator("details:target")).toHaveAttribute("open", "");
    await page.locator("details:target summary").click();
    await expect(page.locator("details:target")).not.toHaveAttribute("open", "");
  }
  await button(page).click();
  await box(page).fill("revisionHistoryLimit");
  const tab = context.waitForEvent("page");
  await first.click({ modifiers: ["ControlOrMeta"] });
  await tab;
  await expect(dialog(page)).toBeVisible();
});

for (const width of [320, 390, 900, 1000, 1260, 1440]) {
  test(`${width}: with text at twice the size, the search stays on screen`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    for (const path of ["./", "./04-workloads/", LESSON]) {
      await page.goto(path);
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      await expect(button(page), path).toBeInViewport({ ratio: 1 });
      const skip = (await page.locator(".skip-link").boundingBox())!;
      expect(skip.y + skip.height, `${path}: the skip link stays out of sight`).toBeLessThanOrEqual(0);
      const over = await page.locator(".bar-inner").evaluate((el) => el.scrollWidth - el.clientWidth);
      expect(over, path).toBeLessThanOrEqual(0);
    }
  });
}

test("no match, and words that did not load, are said", async ({ page }) => {
  await page.route("**/search.json", (r) => r.abort());
  await page.goto("./");
  await button(page).click();
  await box(page).fill("pod");
  await expect(dialog(page).getByRole("status")).toContainText("did not load");
  await page.unroute("**/search.json");
  await box(page).fill("pods");
  await expect(dialog(page).getByRole("status")).toHaveText(/results$/);
  await box(page).fill("zzzz");
  await expect(dialog(page).getByRole("status")).toContainText("Nothing has these words");
  await expect(dialog(page).getByRole("link")).toHaveCount(0);
});

for (const theme of ["light", "dark"] as const) {
  test(`axe: the search with results, and the foot of the page (${theme})`, async ({ page }) => {
    await page.addInitScript((v) => localStorage.setItem("ks-theme", v), theme);
    await page.goto("./04-workloads/");
    const bad = async (part: string) => (await new AxeBuilder({ page }).include(part).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
    expect(await bad("[data-site-footer]")).toEqual([]);
    await button(page).click();
    await box(page).fill("service");
    await expect(dialog(page).getByRole("link").first()).toBeVisible();
    expect(await bad("[data-search]")).toEqual([]);
  });
}

test("a chapter names what it holds, and leads to the chapters beside it", async ({ page }) => {
  await page.goto("./04-workloads/");
  const jumps = page.getByRole("navigation", { name: "On this page" }).getByRole("link");
  await expect(jumps).toHaveCount(3);
  for (const link of await jumps.all()) {
    await link.click();
    const id = (await link.getAttribute("href"))!.slice(1);
    await expect(page.locator(`#${id}`)).toBeInViewport();
  }
  const around = page.getByRole("navigation", { name: "Chapters before and after" });
  await expect(around.getByRole("link")).toHaveText([/Chapter 3|chapter 3/, /chapter 5/]);
  await page.goto("./20-ai-agents-operations/");
  await expect(around.getByRole("link")).toHaveCount(1);
  await expect(page.getByRole("navigation", { name: "On this page" }).getByRole("link", { name: "Exam questions" })).toHaveCount(0);
});

test("a lesson's last step leads to its own exam questions", async ({ page }) => {
  await page.goto(`${LESSON}#step-11`);
  await page.locator("[data-questions] a").click();
  await expect(page).toHaveURL(/04-workloads\/#questions-4-4$/);
  await expect(page.locator("#questions-4-4")).toBeInViewport();
});

test("a mistake can be reported from the foot of a page and from a lesson, with the lesson named", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("[data-site-footer]").getByRole("link", { name: "Report a mistake" })).toHaveAttribute("href", /kubestronaut-learn\/issues\/new$/);
  await page.goto(LESSON);
  await expect(page.locator("[data-site-footer]")).toHaveCount(0);
  await expect(page.locator(".lesson-report a")).toHaveAttribute("href", /issues\/new\?title=Mistake%20in%20lesson%204\.4/);
});

test.describe("a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test("the checkpoint offers what works there: the chapter's exam questions", async ({ page }) => {
    await page.goto("./04-workloads/");
    await page.locator("[data-touch-note]").getByRole("link", { name: "Answer this chapter's exam questions" }).tap();
    await expect(page.locator("#exam-details")).toBeInViewport();
  });
});

test("a lesson's name is whole in a phone's bar, the longest ones too", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ["./00-why-it-exists/0-9-oci-cri-cni-csi/", "./00-why-it-exists/0-11-core-shrinks-edges-grow/"]) {
    await page.goto(path);
    const title = page.locator(".bar-title");
    await expect(title).toBeVisible();
    expect(await title.evaluate((el) => el.scrollHeight - el.clientHeight), path).toBeLessThanOrEqual(1);
    expect((await page.locator(".project-bar").boundingBox())!.height, path).toBeLessThanOrEqual(58);
  }
});

test("1440: the course sidebar stays whole under the bar as a chapter scrolls", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("./04-workloads/");
  await page.evaluate(() => scrollTo(0, 600));
  const bar = (await page.locator(".project-bar").boundingBox())!;
  const side = (await page.locator(".shell-sidebar").boundingBox())!;
  expect(Math.abs(side.y - (bar.y + bar.height))).toBeLessThanOrEqual(1);
  expect(Math.abs(side.y + side.height - 900)).toBeLessThanOrEqual(1);
});
