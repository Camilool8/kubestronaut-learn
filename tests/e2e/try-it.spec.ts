import AxeBuilder from "@axe-core/playwright";
import { test, expect, type Page } from "./helpers/test";
import { chapters } from "../../src/curriculum/chapters";
import { readyLessons } from "../../src/curriculum/progress";
import { lessonPath } from "../../src/curriculum/urls";

/* "Try it", after a lesson's last step: what to do on a cluster of your own, and the simulator's tasks on the subject. */
const PATHS = Object.fromEntries(readyLessons(chapters).map((r) => [r.lesson.id, lessonPath(r.chapter, r.lesson)]));
const WITH = ["8.1", "8.2", "8.3", "8.4", "8.5"];
const section = (page: Page) => page.locator("[data-try-it]");
const open = async (page: Page, id: string, step?: number) => {
  await page.goto(`${PATHS[id]}${step ? `#step-${step}` : ""}`);
  await page.locator("[data-lesson][data-ready]").waitFor({ state: "attached" });
  await page.locator("[data-busy]").waitFor({ state: "detached" });
};
const last = (page: Page) => page.locator("[data-steps] > li[data-step-id]").count();

for (const id of WITH) {
  test(`${id}: the exercise comes with the last step only, and nothing above it moves`, async ({ page }) => {
    await open(page, id);
    await expect(section(page)).toBeHidden();
    const n = await last(page);
    await open(page, id, n);
    await expect(section(page).getByRole("heading", { name: "Try it" })).toBeVisible();
    await page.locator('[data-controls] [data-go="back"]').click();
    await page.locator("[data-busy]").waitFor({ state: "detached" });
    await expect(section(page)).toBeHidden();
  });
}

test("a lesson without an exercise has no section and no link to one", async ({ page }) => {
  await open(page, "8.6", 7);
  await expect(section(page)).toHaveCount(0);
  await expect(page.locator('a[href="#try-it"]')).toHaveCount(0);
});

test("the last step links to the exercise, and the lesson stays on its last step", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, "8.2", 7);
  await page.locator('[data-step-end] a[href="#try-it"]').click();
  await expect(section(page).getByRole("heading", { name: "Try it" })).toBeInViewport();
  await expect(page.locator("[data-steps] > li[data-step-id]").last()).toBeVisible();
});

for (const [width, height] of [[1440, 900], [390, 844]] as const) {
  test(`${width}x${height}: Back from deep in the exercise lands on the step before it`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page, "8.2", 7);
    await section(page).locator("[data-try-step]").last().scrollIntoViewIfNeeded();
    await page.locator('[data-controls] [data-go="back"]').click();
    await page.locator("[data-busy]").waitFor({ state: "detached" });
    await expect(section(page)).toBeHidden();
    const card = page.locator("[data-steps] > li[data-step-id]").nth(5);
    await expect(card.locator("p:not(.step-meta)").first()).toBeInViewport();
    // Clear of the pinned picture on a phone.
    const [text, picture] = await Promise.all([card.locator("p:not(.step-meta)").first().boundingBox(), page.locator("[data-stage]").boundingBox()]);
    if (width < 900) expect(text!.y).toBeGreaterThanOrEqual(picture!.y + picture!.height);
  });
}

test("a file and a group of commands copy as they are typed, without the prompt", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page, "8.2", 7);
  const first = section(page).locator("[data-try-step]").first();
  await first.locator('[data-cmd][data-kind="file"] [data-copy]').click();
  await expect(first.locator('[data-cmd][data-kind="file"] [data-copy-label]')).toHaveText("Copied");
  const file = await page.evaluate(() => navigator.clipboard.readText());
  expect(file).toMatch(/^apiVersion: v1\nkind: PersistentVolume\n/);
  expect(file).toContain("\n  capacity: { storage: 5Gi }\n");
  await first.locator('[data-cmd][data-kind="shell"] [data-copy]').click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe("kubectl apply -f orders.yaml\nkubectl get pv,pvc");
});

test("the simulator's tasks are named, with one link per exam topic", async ({ page }) => {
  await open(page, "8.2", 7);
  const sim = section(page).locator("[data-try-sim]");
  await expect(sim).toContainText("A claim that finds no volume");
  await expect(sim).toContainText("Persistent and ephemeral storage");
  await expect(sim.locator("a[data-drill-link]")).toHaveCount(2);
  await expect(sim.locator("a[data-drill-link]").first()).toHaveAttribute("href", "http://localhost:8080/#/exams/cka-mock-01/mode?domain=Storage");
  // KCNA questions have their own place, the exam questions of the chapter.
  await expect(sim).not.toContainText("KCNA");
  await open(page, "8.1", 6);
  await expect(section(page).locator("[data-try-sim]")).toHaveCount(0);
});

for (const [width, height] of [[1440, 900], [820, 1180], [390, 844], [320, 640], [844, 390]] as const) {
  test(`${width}x${height}: all of it can be read and reached`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const id of ["8.2", "8.5"]) {
      await open(page, id, id === "8.2" ? 7 : 6);
      expect(await page.evaluate(() => document.scrollingElement!.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      const covered = await page.evaluate(async () => {
        const out: string[] = [];
        for (const el of document.querySelectorAll<HTMLElement>("[data-try-it] :is(h2, h3, p, a, button, li b)")) {
          if (!el.getClientRects().length || el.closest(".visually-hidden") || el.closest("dialog")) continue;
          el.scrollIntoView({ block: "center", behavior: "instant" });
          await new Promise((r) => requestAnimationFrame(r));
          const b = el.getBoundingClientRect();
          const top = document.elementFromPoint(b.left + Math.min(b.width / 2, 40), b.top + b.height / 2);
          if (!top || !(el.contains(top) || top.contains(el))) out.push(`${el.textContent!.trim().slice(0, 40)} under ${top?.className ?? "nothing"}`);
        }
        return out;
      });
      expect(covered, id).toEqual([]);
    }
  });
}

for (const colorScheme of ["dark", "light"] as const) {
  test(`axe: no violations in the exercise (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    for (const [id, step] of [["8.2", 7], ["8.5", 6]] as const) {
      await open(page, id, step);
      const { violations } = await new AxeBuilder({ page }).include("[data-try-it]").analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes[0]!.html}`), id).toEqual([]);
    }
  });
}

test("on a phone the simulator's links give way to a note, as at the checkpoint", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, baseURL });
  const page = await context.newPage();
  await open(page, "8.2", 7);
  await expect(section(page).locator("a[data-drill-link]").first()).toBeHidden();
  await expect(section(page).locator("[data-touch-note]")).toBeVisible();
  await context.close();
});
