import { test, expect, type Page } from "@playwright/test";
import { chapters } from "../../src/curriculum/chapters";
import { lessonPath } from "../../src/curriculum/urls";
import lesson from "../../src/lessons/04-workloads/4-4-replicasets-deployments/lesson";

const chapter = chapters.find((c) => c.id === "04")!;
const URL = lessonPath(chapter, chapter.lessons.find((l) => l.id === "4.4")!);
const TOTAL = lesson.steps.length;

/** The scene has settled: no show() in flight. */
async function settled(page: Page) {
  await expect(page.locator("[data-lesson][data-ready]")).toBeAttached();
  await expect(page.locator("[data-lesson][data-busy]")).toHaveCount(0, { timeout: 8000 });
}

async function current(page: Page): Promise<number> {
  return Number(await page.locator('[data-controls] button[data-step-dot][aria-current="step"]').getAttribute("data-step-dot"));
}

/** Fact id -> value, as the strip shows it. */
async function facts(page: Page): Promise<Record<string, number>> {
  return page.locator("[data-facts] [data-fact-id]").evaluateAll((els) =>
    Object.fromEntries(els.map((el) => [el.getAttribute("data-fact-id"), Number(el.querySelector("[data-value]")!.textContent)])),
  );
}

const expected = (i: number) => Object.fromEntries(lesson.facts(lesson.steps[i]!.state).map((f) => [f.id, f.value]));

/** Pods the scene shows, by state (only Pods drawn at full or terminating opacity). */
async function scenePods(page: Page) {
  return page.locator("svg[data-scene] [data-pod]").evaluateAll((els) => {
    const out = { running: 0, terminating: 0, hiddenNonAbsent: 0, visibleAbsent: 0 };
    for (const el of els) {
      const state = el.getAttribute("data-state");
      const opacity = Number(getComputedStyle(el).opacity);
      if (state === "absent") {
        if (opacity > 0) out.visibleAbsent++;
        continue;
      }
      if (opacity === 0) out.hiddenNonAbsent++;
      if (state === "terminating") out.terminating++;
      else out.running++;
    }
    return out;
  });
}

test.describe("lesson 4.4 at 1440x900", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("8 dots; Next steps through every step; the last is the Recap", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const response = await page.goto(URL);
    expect(response?.status()).toBe(200);
    await settled(page);
    await expect(page.locator("[data-controls] button[data-step-dot]")).toHaveCount(TOTAL);
    await expect(page.locator("ol[data-steps] > li[data-step-id]")).toHaveCount(TOTAL);
    expect(await current(page)).toBe(1);
    for (let n = 2; n <= TOTAL; n++) {
      await page.locator('[data-controls] button[data-go="next"]').click();
      await settled(page);
      expect(await current(page)).toBe(n);
      await expect(page.locator("ol[data-steps] > li[data-step-id]:not([hidden])")).toHaveCount(1);
      await expect(page.locator(`ol[data-steps] > li[data-step-id="${lesson.steps[n - 1]!.id}"]`)).toBeVisible();
    }
    const last = page.locator("ol[data-steps] > li[data-step-id]:not([hidden])");
    await expect(last).toHaveAttribute("data-step-id", "recap");
    await expect(last.locator("[data-kind]")).toHaveText(/Recap/);
    await expect(page).toHaveURL(new RegExp(`#step-${TOTAL}$`));
    expect(errors).toEqual([]);
  });

  test("facts follow the scene clock from step 3 to 4", async ({ page }) => {
    await page.goto(`${URL}#step-3`);
    await settled(page);
    expect(await facts(page)).toEqual(expected(2));
    // Click and read in the same task: the strip must not jump ahead of the scene.
    const during = await page.evaluate(() => {
      const value = () => document.querySelector("[data-facts] [data-fact-id=running] [data-value]")!.textContent;
      (document.querySelector('[data-controls] button[data-go="next"]') as HTMLButtonElement).click();
      return value();
    });
    expect(during).toBe("4");
    await settled(page);
    await expect(page.locator("[data-facts] [data-fact-id=running] [data-value]")).toHaveText("3");
    expect(await facts(page)).toEqual(expected(3));
    const pods = await scenePods(page);
    expect(pods.running).toBe(expected(3).running);
    expect(pods.terminating).toBe(expected(3).terminating);
    expect(pods.hiddenNonAbsent).toBe(0);
    expect(pods.visibleAbsent).toBe(0);
  });

  test("Review Focus 1: five quick Nexts end on step 6 with step 6's facts", async ({ page }) => {
    await page.goto(URL);
    await settled(page);
    await page.evaluate(async () => {
      const next = document.querySelector('[data-controls] button[data-go="next"]') as HTMLButtonElement;
      for (let i = 0; i < 5; i++) {
        next.click();
        await new Promise((r) => setTimeout(r, 90));
      }
    });
    await page.waitForTimeout(6000);
    await settled(page);
    expect(await current(page)).toBe(6);
    expect(await facts(page)).toEqual(expected(5));
    const pods = await scenePods(page);
    expect(pods.running).toBe(expected(5).running);
    expect(pods.terminating).toBe(expected(5).terminating);
    expect(pods.hiddenNonAbsent + pods.visibleAbsent).toBe(0);
  });

  test("#step-4 opens step 4", async ({ page }) => {
    await page.goto(`${URL}#step-4`);
    await settled(page);
    expect(await current(page)).toBe(4);
    await expect(page.locator(`li[data-step-id="${lesson.steps[3]!.id}"]`)).toBeVisible();
    expect(await facts(page)).toEqual(expected(3));
  });

  test("Review Focus 2: bad hashes clamp, history restores, nothing throws", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    for (const [hash, want] of [
      ["#step-0", 1],
      ["#step-abc", 1],
      ["#step-99", TOTAL],
    ] as const) {
      await page.goto(`${URL}${hash}`);
      await settled(page);
      expect(await current(page), hash).toBe(want);
      await expect(page).toHaveURL(new RegExp(`#step-${want}$`));
    }
    await page.goto(`${URL}#step-4`);
    await settled(page);
    await page.evaluate(() => (location.hash = "#step-2"));
    await settled(page);
    expect(await current(page)).toBe(2);
    await page.goBack();
    await settled(page);
    expect(await current(page)).toBe(4);
    expect(await facts(page)).toEqual(expected(3));
    expect(errors).toEqual([]);
  });

  test("the live region announces the step and its scene", async ({ page }) => {
    await page.goto(URL);
    await settled(page);
    await expect(page.locator("#lesson-live")).toHaveAttribute("aria-live", "polite");
    await page.locator('[data-controls] button[data-go="next"]').click();
    const live = page.locator("#lesson-live");
    await expect(live).toContainText("Step 2 of 8");
    const alt = (await page.locator('ol[data-steps] > li[data-step-id="new-template"]').getAttribute("data-scene-alt"))!;
    expect(alt.length).toBeGreaterThan(10);
    await expect(live).toContainText(alt);
    await expect(page.locator("#scene-alt")).toHaveText(alt);
    await expect(page.locator("svg[data-scene]")).toHaveAttribute("aria-labelledby", "scene-alt");
    await expect(page.locator("svg[data-scene]")).toHaveAttribute("role", "img");
  });

  test("step 1 highlights replicas: 3 inside the code panel's visible box", async ({ page }) => {
    await page.goto(URL);
    await settled(page);
    const hl = page.locator("[data-code] li[data-line].is-hl");
    await expect(hl).toHaveCount(1);
    await expect(hl).toHaveAttribute("data-line", "6");
    await expect(hl).toContainText("replicas: 3");
    await expect
      .poll(async () =>
        hl.evaluate((li) => {
          let box: Element | null = li.parentElement;
          while (box && getComputedStyle(box).overflowY === "visible") box = box.parentElement;
          const outer = box!.getBoundingClientRect();
          const r = li.getBoundingClientRect();
          return r.top >= outer.top && r.bottom <= outer.bottom;
        }),
      )
      .toBe(true);
  });

  test("the image line follows the scene (code lines on the same clock)", async ({ page }) => {
    await page.goto(URL);
    await settled(page);
    const line = page.locator('[data-code] li[data-line="23"]');
    await expect(line).toContainText("nginx:1.27");
    await page.locator('[data-controls] button[data-go="next"]').click();
    await settled(page);
    await expect(line).toContainText("nginx:1.28");
  });

  test("every visible sticker renders at 12px or more, or the captions show", async ({ page }) => {
    for (const size of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 },
      { width: 320, height: 640 },
    ]) {
      await page.setViewportSize(size);
      await page.goto(`${URL}#step-6`);
      await settled(page);
      const measure = () => page.evaluate(() => {
        const svg = document.querySelector("svg[data-scene]") as SVGSVGElement;
        const scale = svg.getScreenCTM()!.a;
        const small = [...svg.querySelectorAll<SVGTextElement>(".sticker text")]
          .filter((t) => getComputedStyle(t).display !== "none" && getComputedStyle(t.closest(".sticker")!).display !== "none")
          .map((t) => parseFloat(getComputedStyle(t).fontSize) * scale)
          .filter((px) => px < 12);
        // Stamp text ("rev 1") is not a sticker: it must render at 12px or more itself (rotated, so use the CTM's length).
        const stamps = [...svg.querySelectorAll<SVGTextElement>(".stamp-text")]
          .filter((t) => Number(getComputedStyle(t.closest(".stamp")!).opacity) > 0)
          .map((t) => {
            const m = t.getScreenCTM()!;
            return parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.a, m.b);
          });
        const captions = document.querySelector("[data-captions]") as HTMLElement;
        const captionsVisible = !!captions && captions.checkVisibility() && captions.getBoundingClientRect().height > 0;
        return { small: small.length, captionsVisible, stamps };
      });
      // A resize is picked up by a ResizeObserver on the next frame: poll rather than read once.
      await expect.poll(async () => {
        const r = await measure();
        return (r.small === 0 || r.captionsVisible) && r.stamps.every((px) => px >= 12);
      }).toBe(true);
      const result = await measure();
      expect(result.small === 0 || result.captionsVisible, JSON.stringify({ size, result })).toBe(true);
      expect(result.stamps.length, "step 6 shows the rev 1 stamp").toBe(1);
      for (const px of result.stamps) expect(px, JSON.stringify(size)).toBeGreaterThanOrEqual(12);
    }
  });

  test("reduced motion settles 3 -> 4 to the same facts and scene classes", async ({ page }) => {
    const snapshot = async () => {
      await page.goto(`${URL}#step-3`);
      await settled(page);
      await page.locator('[data-controls] button[data-go="next"]').click();
      await settled(page);
      const scene = await page.locator("svg[data-scene] [data-actor]").evaluateAll((els) =>
        els.map((el) => `${el.getAttribute("data-actor")}|${el.getAttribute("class")}|${el.getAttribute("data-state") ?? ""}|${(el as SVGGElement).style.opacity}`),
      );
      const code = await page.locator("[data-code] li[data-line]").evaluateAll((els) => els.map((el) => `${el.className}|${el.textContent}`));
      return { facts: await facts(page), scene, code };
    };
    const full = await snapshot();
    await page.emulateMedia({ reducedMotion: "reduce" });
    const reduced = await snapshot();
    expect(reduced).toEqual(full);
    expect(full.facts).toEqual(expected(3));
  });

  test("lesson switcher and breadcrumb", async ({ page }) => {
    await page.goto(URL);
    const crumbs = page.getByRole("navigation", { name: "Breadcrumb" });
    await expect(crumbs.getByRole("link", { name: "Course" })).toHaveAttribute("href", "/kubestronaut-learn/");
    await expect(crumbs.getByRole("link", { name: /Workloads/ })).toHaveAttribute("href", "/kubestronaut-learn/04-workloads/");
    const switcher = page.locator("details[data-switcher]");
    await switcher.locator("summary").click();
    await expect(switcher.locator("li")).toHaveCount(chapter.lessons.length);
    await expect(switcher.locator('[aria-current="page"]')).toContainText("ReplicaSets and Deployments");
  });

  test("the keys step only inside the lesson, not inside the code", async ({ page }) => {
    await page.goto(URL);
    await settled(page);
    await page.locator('[data-controls] button[data-go="next"]').focus();
    await page.keyboard.press("ArrowRight");
    await settled(page);
    expect(await current(page)).toBe(2);
    await page.keyboard.press("ArrowLeft");
    await settled(page);
    expect(await current(page)).toBe(1);
    await page.locator("[data-code]").focus();
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(100);
    expect(await current(page)).toBe(1);
    await expect(page.locator("[data-key-hint]")).toBeVisible();
  });
});

test.describe("narrow screens", () => {
  test("390x844: scene and Next stay on screen on every step, even scrolled", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(URL);
    await settled(page);
    const inView = async () =>
      page.evaluate(() => {
        const within = (el: Element | null) => {
          if (!el) return false;
          const r = el.getBoundingClientRect();
          return r.height > 0 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth;
        };
        return {
          scene: within(document.querySelector("svg[data-scene]")),
          next: within(document.querySelector('[data-controls] button[data-go="next"]')),
        };
      });
    for (let n = 1; n <= TOTAL; n++) {
      if (n > 1) {
        await page.locator('[data-controls] button[data-go="next"]').click();
        await settled(page);
      }
      expect(await inView(), `step ${n}`).toEqual({ scene: true, next: true });
    }
    await page.locator("[data-code]").scrollIntoViewIfNeeded();
    expect(await inView(), "scrolled to the code").toEqual({ scene: true, next: true });
    const stage = await page.locator("[data-stage]").evaluate((el) => ({
      position: getComputedStyle(el).position,
      height: el.getBoundingClientRect().height,
    }));
    expect(stage.position).toBe("sticky");
    expect(stage.height).toBeLessThanOrEqual(844 * 0.6 + 1);
    await expect(page.locator("[data-facts-summary]")).toBeVisible();
  });

  test("no horizontal scroll at 320x640", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(URL);
    await settled(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });

  test("Review Focus 5: resize 1440 -> 390 -> 740x360 keeps step 5", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${URL}#step-5`);
    await settled(page);
    expect(await current(page)).toBe(5);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(200);
    expect(await current(page)).toBe(5);
    await expect(page.locator('li[data-step-id="cycle-2"]')).toBeVisible();
    await page.setViewportSize({ width: 740, height: 360 });
    await page.waitForTimeout(200);
    expect(await current(page)).toBe(5);
    expect(await page.locator("[data-stage]").evaluate((el) => getComputedStyle(el).position)).not.toBe("sticky");
    const own = page.locator('[data-panel-controls] button[data-go="next"]');
    await expect(own).toBeVisible();
    await own.click();
    await settled(page);
    expect(await current(page)).toBe(6);
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("Review Focus 4: every step title, body and the code render", async ({ page }) => {
    await page.goto(URL);
    const items = page.locator("ol[data-steps] > li[data-step-id]");
    await expect(items).toHaveCount(TOTAL);
    for (let i = 0; i < TOTAL; i++) {
      await expect(items.nth(i).locator("h2")).toBeVisible();
      await expect(items.nth(i).locator("p").first()).toBeVisible();
    }
    await expect(page.locator("[data-code]")).toBeVisible();
    await expect(page.locator("[data-code]")).toContainText("replicas: 3");
    // The scene shows the last step.
    await expect(page.locator("svg[data-scene] [data-pod]")).toHaveCount(6);
    await expect(page.locator('svg[data-scene] [data-pod][data-state="ready"]')).toHaveCount(lesson.facts(lesson.steps[TOTAL - 1]!.state).find((f) => f.id === "available")!.value);
    await expect(page.locator("#scene-alt")).toHaveText(
      (await items.nth(TOTAL - 1).getAttribute("data-scene-alt"))!,
    );
    await expect(page.locator('[data-controls] button[data-go="next"]')).toBeHidden();
    await expect(page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Course" })).toBeVisible();
  });
});
