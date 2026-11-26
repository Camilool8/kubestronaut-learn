import { test, expect, type Page } from "@playwright/test";
import { chapters } from "../../src/curriculum/chapters";
import { chapterPath, lessonPath } from "../../src/curriculum/urls";
import { roleSet, textNodes } from "./helpers/census";

/*
 * Text census (spec "Type roles"): on every kind of page, at a fine-pointer desktop and a touch phone, every visible
 * text is at least 12px and every (size, weight) pair is a named role.
 */
const chapter = chapters.find((c) => c.id === "04")!;
const LESSON = lessonPath(chapter, chapter.lessons.find((l) => l.id === "4.4")!);
const PAGES = [
  { name: "lesson step 1", url: `${LESSON}#step-1`, lesson: true },
  { name: "lesson step 6", url: `${LESSON}#step-6`, lesson: true },
  { name: "home", url: "", lesson: false },
  { name: "chapter 04", url: chapterPath(chapter), lesson: false },
  { name: "practice", url: "practice/", lesson: false },
];
const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900, phone: false },
  { name: "phone", width: 390, height: 844, phone: true },
];

async function open(page: Page, url: string, lesson: boolean) {
  await page.goto(url);
  if (lesson) {
    await expect(page.locator("[data-lesson][data-ready]")).toBeAttached();
    await expect(page.locator("[data-lesson][data-busy]")).toHaveCount(0, { timeout: 8000 });
  }
}

for (const vp of VIEWPORTS) {
  test.describe(vp.name, () => {
    test.use({
      viewport: { width: vp.width, height: vp.height },
      ...(vp.phone ? { isMobile: true, hasTouch: true } : {}),
    });

    for (const p of PAGES) {
      test.describe(p.name, () => {
        test.beforeEach(async ({ page }) => open(page, p.url, p.lesson));

        test("every visible text is 12px or more", async ({ page }) => {
          const small = (await textNodes(page)).filter((t) => t.size < 12);
          expect(small.map((t) => `${t.selector} ${t.size}px "${t.text}"`)).toEqual([]);
        });

        test("every text size is a role", async ({ page }) => {
          const roles = await roleSet(page);
          const nodes = await textNodes(page);
          // code-inline is 0.9em of its parent, so a 0.9 x (body, small-body or lead size) pair at weight 400 passes.
          const inlineBases = await page.evaluate(() =>
            ["body", "small-body", "lead"].map((role) => {
              const probe = document.createElement("span");
              probe.style.font = `var(--font-${role})`;
              document.body.append(probe);
              const size = parseFloat(getComputedStyle(probe).fontSize);
              probe.remove();
              return size;
            }),
          );
          const bad = nodes.filter((t) => {
            if (roles.has(`${t.size}/${t.weight}`)) return false;
            return !(t.weight === 400 && inlineBases.some((b) => Math.abs(b * 0.9 - t.size) < 0.01));
          });
          expect(bad.map((t) => `${t.selector} ${t.size}/${t.weight} "${t.text}"`)).toEqual([]);
        });

        test("no text sets line-height: normal", async ({ page }) => {
          const normal = (await textNodes(page)).filter((t) => t.lineHeight === "normal");
          expect(normal.map((t) => `${t.selector} "${t.text}"`)).toEqual([]);
        });
      });
    }

    test("step text reads at 15/1.55 on desktop and 16 on phones", async ({ page }) => {
      await open(page, `${LESSON}#step-2`, true);
      const p = page.locator(".steps > li:not([hidden]) > p:not(.step-meta)").first();
      const [size, lh] = await p.evaluate((el) => {
        const cs = getComputedStyle(el);
        return [cs.fontSize, cs.lineHeight];
      });
      expect([size, lh]).toEqual(vp.phone ? ["16px", "24.8px"] : ["15px", "23.25px"]);
    });

    test("counters use tabular numerals", async ({ page }) => {
      await open(page, `${LESSON}#step-2`, true);
      const bad = await page.evaluate(() => {
        const out: string[] = [];
        for (const el of document.querySelectorAll(".step-count, .nav-count, .tracker-num, .caption-num, .ch-count, .facts .value")) {
          const fv = getComputedStyle(el).fontVariantNumeric;
          if (!fv.includes("tabular-nums")) out.push(`${el.className}: ${fv}`);
        }
        return out;
      });
      expect(bad).toEqual([]);
    });

    test("125% root text: no sideways scroll, controls hold their labels", async ({ page }) => {
      await open(page, `${LESSON}#step-2`, true);
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "125%";
      });
      await page.waitForTimeout(100);
      const r = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        iw: innerWidth,
        clipped: [...document.querySelectorAll<HTMLElement>(".btn")]
          .filter((b) => b.scrollHeight > b.clientHeight + 1)
          .map((b) => b.textContent?.trim()),
      }));
      expect(r.sw).toBeLessThanOrEqual(r.iw);
      expect(r.clipped).toEqual([]);
    });
  });
}
