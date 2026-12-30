import { test, expect, type Page } from "./helpers/test";
import { chapters } from "../../src/curriculum/chapters";
import { chapterPath, lessonPath } from "../../src/curriculum/urls";
import { roleSet, targets, textNodes } from "./helpers/census";
import { sidebarOpen } from "./helpers/sidebar";

/*
 * Text census: on every kind of page, at a fine-pointer desktop and a touch phone, every visible
 * text is at least 12px and every (size, weight, face) is a named role.
 */
const chapter = chapters.find((c) => c.id === "04")!;
const LESSON = lessonPath(chapter, chapter.lessons.find((l) => l.id === "4.4")!);
const PAGES = [
  { name: "lesson step 1", url: `${LESSON}#step-1`, lesson: true },
  { name: "lesson step 6", url: `${LESSON}#step-6`, lesson: true },
  { name: "home", url: "", lesson: false },
  { name: "chapter 04", url: chapterPath(chapter), lesson: false },
  { name: "practice", url: "practice/", lesson: false },
  { name: "cluster", url: "cluster/", lesson: false },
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

        test("every text size, weight and face is a role", async ({ page }) => {
          const roles = await roleSet(page);
          const nodes = await textNodes(page);
          // code-inline is 0.9em of its parent, so Mono 400 at 0.9 x (body, small-body, lead or reading size) passes.
          const inlineBases = await page.evaluate(() =>
            ["body", "small-body", "lead", "reading"].map((role) => {
              const probe = document.createElement("span");
              probe.style.font = `var(--font-${role})`;
              document.body.append(probe);
              const size = parseFloat(getComputedStyle(probe).fontSize);
              probe.remove();
              return size;
            }),
          );
          const bad = nodes.filter((t) => {
            if (roles.has(`${t.size}/${t.weight}/${t.face}`)) return false;
            // A key word in the step's text is the reading role in bold.
            if (t.selector.startsWith("b ") || t.selector === "b") return !(t.weight === 600 && roles.has(`${t.size}/400/${t.face}`));
            return !(t.weight === 400 && t.face === "ibm plex mono" && inlineBases.some((b) => Math.abs(b * 0.9 - t.size) < 0.01));
          });
          expect(bad.map((t) => `${t.selector} ${t.size}/${t.weight}/${t.face} "${t.text}"`)).toEqual([]);
        });

        test("every link fragment is at least 24px tall", async ({ page }) => {
          // The closed row opened, so the source list and the credit links are measured too.
          if (p.lesson) {
            await page.locator("details[data-about] > summary").click();
            await expect(page.locator("[data-sources] li a").first()).toBeVisible();
          }
          const links = await targets(page, "a");
          // The skip link is measured where it sits (off screen until focused): it is one of the links.
          expect(links.some((t) => t.selector.startsWith("a.skip-link"))).toBe(true);
          const short = links.filter((t) => t.fragments.some((f) => f < 24) || t.h < 24);
          expect(short.map((t) => `${t.selector} ${t.h}px [${t.fragments.join(",")}]`)).toEqual([]);
          expect(links.length, p.name).toBeGreaterThan(p.lesson ? 8 : 3);
        });

        test("no text sets line-height: normal", async ({ page }) => {
          const normal = (await textNodes(page)).filter((t) => t.lineHeight === "normal");
          expect(normal.map((t) => `${t.selector} "${t.text}"`)).toEqual([]);
        });
      });
    }

    test("controls are 40px on a fine pointer and 44px on touch", async ({ page }) => {
      const want = vp.phone ? 44 : 40;
      // The three theme buttons sit inside one pill (ThemeControl.astro): on a fine pointer each is 36px, so the pill
      // with its 2px padding is the 40px control. They are measured apart below.
      const CONTROLS = [
        ".btn", ".places a", ".menu-button", ".lesson-about > summary",
        ".code-head", ".nav-places a", ".search-button", ".site-footer li a", ".on-page a", ".skip-link",
      ].join(", ");
      for (const p of PAGES) {
        await open(page, p.url, p.lesson);
        const bad = (await targets(page, CONTROLS)).filter((t) => Math.abs(t.h - want) > 0.5);
        expect(bad.map((t) => `${p.name}: ${t.selector} ${t.h}px`)).toEqual([]);
        const theme = (await targets(page, ".theme-control button")).filter((t) => Math.abs(t.h - (vp.phone ? 44 : 36)) > 0.5);
        expect(theme.map((t) => `${p.name}: ${t.selector} ${t.h}px`)).toEqual([]);
      }
      await open(page, `${LESSON}#step-2`, true);
      // The tracker item is a column of dot and label: control height is its floor, not its size.
      for (const t of await targets(page, ".tracker-item")) expect(t.h, t.selector).toBeGreaterThanOrEqual(want - 0.5);
      const found = await targets(page, CONTROLS);
      expect(found.length).toBeGreaterThan(5);
      // Thumb-sized on every pointer: the phone bar's buttons, and the drawer's close button once it is open. (A fine-pointer
      // phone is covered by the lesson.spec touch-layout tests.)
      if (vp.phone) {
        const bar = await targets(page, ".lesson-bar .btn");
        expect(bar.length).toBeGreaterThan(0);
        for (const t of bar) expect(Math.abs(t.h - 44), t.selector).toBeLessThanOrEqual(0.5);
        await page.locator("[data-menu]").click();
        const close = await targets(page, ".nav-close");
        expect(close.length).toBe(1);
        expect(Math.abs(close[0].h - 44)).toBeLessThanOrEqual(0.5);
      }
    });

    test("sidebar rows: chapter 40, lesson 36 on a fine pointer; 44 on touch", async ({ page }) => {
      await open(page, `${LESSON}#step-2`, true);
      if (vp.phone) await page.locator("[data-menu]").click();
      // A row is its floor height; a title that wraps to a second line makes its row taller, so exactness is
      // asserted for single-line rows and the floor for all.
      const rows = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>(".course-nav .ch-row, .course-nav .lesson-row")]
          .filter((el) => el.getBoundingClientRect().height > 0)
          .map((el) => {
            const title = el.querySelector<HTMLElement>(".ch-title, .lesson-title");
            const lines = title ? title.getBoundingClientRect().height / parseFloat(getComputedStyle(title).lineHeight) : 1;
            if (!Number.isFinite(lines)) throw new Error(`row title line-height is not a number: ${getComputedStyle(title!).lineHeight}`);
            return { kind: el.classList.contains("ch-row") ? "chapter" : "lesson", h: el.getBoundingClientRect().height, one: lines < 1.5, text: (el.textContent ?? "").trim().slice(0, 24) };
          }),
      );
      const want = { chapter: vp.phone ? 44 : 40, lesson: vp.phone ? 44 : 36 };
      expect(rows.filter((r) => r.kind === "chapter").length).toBeGreaterThan(3);
      expect(rows.filter((r) => r.kind === "lesson").length).toBeGreaterThan(3);
      for (const r of rows) {
        expect(r.h, `${r.kind} "${r.text}"`).toBeGreaterThanOrEqual(want[r.kind as "chapter" | "lesson"] - 0.5);
        if (r.one) expect(r.h, `${r.kind} "${r.text}"`).toBeLessThanOrEqual(want[r.kind as "chapter" | "lesson"] + 0.5);
      }
    });

    test("sidebar density: collapsed chapters sit one row apart, open lessons one row apart", async ({ page }) => {
      test.skip(vp.phone, "pitch is pinned on a fine pointer");
      await open(page, `${LESSON}#step-2`, true);
      const r = await page.evaluate(() => {
        const rows = [...document.querySelectorAll<HTMLElement>("[data-nav-chapter]")].filter((li) => !li.classList.contains("is-open"));
        const one = (el: Element | null | undefined): boolean => {
          const t = el?.querySelector<HTMLElement>(".ch-title, .lesson-title");
          if (!t) return true;
          const lh = parseFloat(getComputedStyle(t).lineHeight);
          if (!Number.isFinite(lh)) throw new Error(`row title line-height is not a number: ${getComputedStyle(t).lineHeight}`);
          return t.getBoundingClientRect().height / lh < 1.5;
        };
        // A collapsed chapter is its row alone: its lesson list takes no height at all (no padding left behind).
        const closed = rows.map((li) => li.querySelector<HTMLElement>("[data-nav-lessons]")).filter((el): el is HTMLElement => !!el);
        const closedLists = closed.map((el) => el.getBoundingClientRect().height);
        // Every pair of neighbouring collapsed chapters (the open one breaks the run), one row apart.
        const gaps: number[] = [];
        for (let i = 0; i + 1 < rows.length; i++) {
          if (rows[i]!.nextElementSibling !== rows[i + 1]) continue;
          if (one(rows[i]!.querySelector(".ch-row:not([hidden])"))) gaps.push(rows[i + 1]!.getBoundingClientRect().top - rows[i]!.getBoundingClientRect().top);
        }
        const open = [...document.querySelectorAll<HTMLElement>(".is-open .lesson-row")].filter((a) => a.getBoundingClientRect().height > 0);
        const lg: number[] = [];
        for (let i = 0; i + 1 < open.length; i++) if (one(open[i]) && one(open[i + 1])) lg.push(open[i + 1]!.getBoundingClientRect().top - open[i]!.getBoundingClientRect().top);
        return { gaps, lg, closedLists };
      });
      expect(r.closedLists.length, JSON.stringify(r)).toBeGreaterThan(2);
      for (const h of r.closedLists) expect(h, JSON.stringify(r)).toBe(0);
      expect(r.gaps.length, JSON.stringify(r)).toBeGreaterThan(2);
      for (const g of r.gaps) expect(g).toBeLessThanOrEqual(44);
      expect(r.lg.length, JSON.stringify(r)).toBeGreaterThan(1);
      for (const g of r.lg) expect(g).toBeLessThanOrEqual(36.5);
    });

    test("the toast is at least 40px tall", async ({ page }) => {
      await open(page, `${LESSON}#step-2`, true);
      await page.evaluate(() => {
        const el = document.querySelector<HTMLElement>("[data-toast]")!;
        el.textContent = "Lesson done";
        el.setAttribute("data-shown", "");
      });
      await page.waitForTimeout(400);
      const [t] = await targets(page, "[data-toast]");
      expect(t.h).toBeGreaterThanOrEqual(40);
    });

    test("step text reads at 18/1.5 in the reading column, 17/1.5 below 900px", async ({ page }) => {
      await open(page, `${LESSON}#step-2`, true);
      const p = page.locator(".steps > li:not([hidden]) .step-face > p:not(.step-meta)").first();
      const [size, lh] = await p.evaluate((el) => {
        const cs = getComputedStyle(el);
        return [cs.fontSize, cs.lineHeight];
      });
      expect([size, lh]).toEqual(page.viewportSize()!.width >= 900 ? ["18px", "27px"] : ["17px", "25.5px"]);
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
        // Inside in both directions: a label may end in an ellipsis (its box clips), but the button never grows a
        // scrollable overflow, and its text box (the label span, or the button) stays within the button's width.
        clipped: [...document.querySelectorAll<HTMLElement>(".btn")]
          .filter((b) => b.getClientRects().length)
          .filter((b) => b.scrollHeight > b.clientHeight + 1 || b.scrollWidth > b.clientWidth + 1)
          .map((b) => `${b.textContent?.trim()} ${b.scrollWidth}x${b.scrollHeight} in ${b.clientWidth}x${b.clientHeight}`),
      }));
      expect(r.sw).toBeLessThanOrEqual(r.iw);
      expect(r.clipped).toEqual([]);
    });
  });
}

// The geometry here was tuned with the course sidebar showing (helpers/sidebar.ts).
test.beforeEach(async ({ page }) => sidebarOpen(page));

test.describe("narrow window, fine pointer", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("phone bar buttons and the drawer close stay 44px; other controls are 40px", async ({ page }) => {
    await open(page, `${LESSON}#step-2`, true);
    const bar = await targets(page, ".lesson-bar .btn");
    expect(bar.length).toBeGreaterThan(0);
    for (const t of bar) expect(Math.abs(t.h - 44), t.selector).toBeLessThanOrEqual(0.5);
    for (const t of await targets(page, ".menu-button, .code-head")) expect(Math.abs(t.h - 40), t.selector).toBeLessThanOrEqual(0.5);
    await page.locator("[data-menu]").click();
    const close = await targets(page, ".nav-close");
    expect(close.length).toBe(1);
    expect(Math.abs(close[0].h - 44)).toBeLessThanOrEqual(0.5);
  });
});
