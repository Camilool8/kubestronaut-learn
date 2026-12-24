import { test, expect, type Page } from "@playwright/test";
import { chapters } from "../../src/curriculum/chapters";
import { lessonPath } from "../../src/curriculum/urls";
import { CODE_HEADROOM, codeScrollTop } from "../../src/client/steps";
import lesson from "../../src/lessons/04-workloads/4-4-replicasets-deployments/lesson";

/*
 * The code panel colours YAML by token (owner request, 2026-11-27): the markup carries the coloured spans (built at
 * build time by src/client/yaml.ts), the first paint colours a line the chosen step rewrites before the module runs,
 * and the module colours it again on each rewrite. The live lines, the dimming and the line notes are unchanged.
 */
const chapter = chapters.find((c) => c.id === "04")!;
const URL = lessonPath(chapter, chapter.lessons.find((l) => l.id === "4.4")!);
/** 4.4's image line, the one def.codeLines rewrites. */
const IMAGE_LINE = 23;
const SERVICE = lesson.steps.findIndex((s) => s.id === "service") + 1;
/** The first step whose image differs from the manifest's own line (new-template). */
const NEW_IMAGE = lesson.steps.findIndex((s) => lesson.codeLines!(s.state)[IMAGE_LINE] !== lesson.code!.lines[IMAGE_LINE - 1]) + 1;
const imageText = (n: number) => lesson.codeLines!(lesson.steps[n - 1]!.state)[IMAGE_LINE]!;

const SIZES = [
  { name: "1440x900", viewport: { width: 1440, height: 900 } },
  { name: "390x844 touch", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
];

async function ready(page: Page) {
  await page.waitForFunction(
    () => !!document.querySelector("[data-lesson][data-ready]") && !document.querySelector("[data-lesson][data-busy]"),
    null,
    { timeout: 20_000 },
  );
}

const line = (page: Page, n: number) => page.locator(`[data-code] li[data-line="${n}"]`);

test("the step that rewrites the image line is the one this spec expects", () => {
  expect(lesson.steps[NEW_IMAGE - 1]!.id).toBe("new-template");
});

for (const { name, ...opts } of SIZES) {
  test.describe(name, () => {
    test.use(opts);

    test("the manifest is coloured", async ({ page }) => {
      await page.goto(`${URL}#step-1`);
      await ready(page);
      await expect(line(page, 1).locator(".tok-key")).toHaveText("apiVersion");
      await expect(line(page, 1).locator(".tok-string")).toHaveText("apps/v1");
      await expect(line(page, 30).locator(".tok-doc")).toHaveText("---");
      await expect(line(page, 22).locator(".tok-dash")).toHaveText("-");
      await expect(line(page, 6).locator(".tok-literal")).toHaveText("3");
      const keys = await page.locator("[data-code] .tok-key").evaluateAll((els) => els.map((el) => getComputedStyle(el).color));
      expect(keys.length).toBeGreaterThan(20);
      expect(new Set(keys)).toEqual(new Set(["rgb(121, 192, 255)"])); // --code-key #79c0ff
    });

    test("the live lines, dimming and notes still work", async ({ page }) => {
      await page.goto(`${URL}#step-${SERVICE}`);
      await ready(page);
      const live = lesson.steps[SERVICE - 1]!.lines;
      const hl = await page.locator("[data-code] li.is-hl").evaluateAll((els) => els.map((el) => Number(el.getAttribute("data-line"))));
      expect(hl).toEqual(live);
      await expect.poll(() => line(page, 1).locator(".line").evaluate((el) => getComputedStyle(el).opacity)).toBe("0.7");
      await expect.poll(() => line(page, live[0]!).locator(".line").evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
      // Line 36 is live on this step and has a comment: its note shows under it.
      await expect(line(page, 36).locator(".line-note")).toBeVisible();
      await expect(line(page, 6).locator(".line-note")).toBeHidden();
    });

    test("a rewritten line stays coloured", async ({ page }) => {
      await page.goto(`${URL}#step-1`);
      await ready(page);
      for (let n = 1; n < NEW_IMAGE; n++) {
        await page.locator('[data-controls] button[data-go="next"]').click();
        await ready(page);
      }
      const text = line(page, IMAGE_LINE).locator("[data-text]");
      await expect(text).toHaveText(imageText(NEW_IMAGE));
      await expect(text.locator(".tok-key")).toHaveText("image");
      await expect(text.locator(".tok-string")).toHaveText(imageText(NEW_IMAGE).split(": ")[1]!);
    });

    test("first paint colours the rewritten line", async ({ page }) => {
      await page.route("**/_astro/*.js", (route) => route.abort());
      await page.goto(`${URL}#step-${NEW_IMAGE}`);
      await expect(page.locator("[data-lesson]")).toHaveAttribute("data-chrome", "");
      const text = line(page, IMAGE_LINE).locator("[data-text]");
      await expect(text).toHaveText(imageText(NEW_IMAGE));
      await expect(text.locator(".tok-string")).toHaveText(imageText(NEW_IMAGE).split(": ")[1]!);
      // The box scrolled as codeScrollTop puts it, the live lines inside it.
      const m = await page.evaluate(() => {
        const code = document.querySelector<HTMLElement>("[data-code]")!;
        const live = [...code.querySelectorAll<HTMLElement>("li.is-hl")];
        const box = code.getBoundingClientRect();
        const last = live.at(-1)!;
        return {
          scrollTop: code.scrollTop,
          scrolls: code.scrollHeight > code.clientHeight,
          first: live[0]!.offsetTop,
          last: last.offsetTop + last.offsetHeight,
          view: code.clientHeight,
          inside: live.every((li) => {
            const r = li.getBoundingClientRect();
            return r.top >= box.top - 1 && r.bottom <= box.bottom + 1;
          }),
        };
      });
      // The panel opens on the step's lines (amended 2026-11-28), which fit its box; were it to scroll, the box
      // would sit as codeScrollTop puts it.
      if (m.scrolls) expect(Math.abs(m.scrollTop - codeScrollTop(m.first, m.last, m.view, CODE_HEADROOM))).toBeLessThanOrEqual(1);
      expect(m.inside).toBe(true);
    });
  });
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the colours are in the markup", async ({ page }) => {
    await page.goto(URL);
    expect(await page.locator("[data-code] .tok-key").count()).toBeGreaterThan(0);
    await expect(line(page, 1).locator(".tok-key")).toHaveText("apiVersion");
  });
});
