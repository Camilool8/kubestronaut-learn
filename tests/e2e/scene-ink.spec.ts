import { test, expect, type Page } from "@playwright/test";
import { chapters } from "../../src/curriculum/chapters";
import { lessonPath } from "../../src/curriculum/urls";
import lesson from "../../src/lessons/04-workloads/4-4-replicasets-deployments/lesson";

/*
 * Scene ink and the no-offscreen rule (spec "Block form"; docs/visual-vocabulary.md "Rules every scene keeps"):
 * nothing in a scene is drawn through a filter, mask or blend mode, block ink scales with the camera at 1.5 units and
 * label ink stays 1.25px on screen. Checked on every step of lesson 4.4, on a desktop and a phone.
 */
const chapter = chapters.find((c) => c.id === "04")!;
const URL = lessonPath(chapter, chapter.lessons.find((l) => l.id === "4.4")!);
const TOTAL = lesson.steps.length;

async function settled(page: Page, n: number) {
  await expect(page.locator(`[data-tracker] button[data-step-dot="${n}"][aria-current="step"]`)).toBeAttached();
  await expect(page.locator("[data-lesson][data-ready]")).toBeAttached();
  await expect(page.locator("[data-lesson][data-busy]")).toHaveCount(0, { timeout: 15_000 });
}

/** Every way the current step's scene breaks the ink rules, as readable strings (empty when it keeps them). */
const inkFaults = (page: Page) =>
  page.locator("svg[data-scene]").evaluate((svg) => {
    const faults: string[] = [];
    const name = (e: Element) => `${e.tagName}.${(e.getAttribute("class") ?? "").replace(/\s+/g, ".")}`;
    for (const e of [svg, ...svg.querySelectorAll("*")]) {
      const cs = getComputedStyle(e);
      if (cs.filter !== "none") faults.push(`${name(e)} filter: ${cs.filter}`);
      if (cs.mask !== "none" && cs.maskImage !== "none") faults.push(`${name(e)} mask: ${cs.mask}`);
      if (cs.mixBlendMode !== "normal") faults.push(`${name(e)} mix-blend-mode: ${cs.mixBlendMode}`);
      for (const a of ["filter", "mask"]) if (e.hasAttribute(a)) faults.push(`${name(e)} has a ${a} attribute`);
    }
    const want = (e: Element, props: Record<string, string>) => {
      const cs = getComputedStyle(e);
      for (const [p, v] of Object.entries(props)) {
        const got = cs.getPropertyValue(p);
        if (got !== v) faults.push(`${name(e)} ${p}: ${got} (want ${v})`);
      }
    };
    const block = { "vector-effect": "none", "stroke-width": "1.5px", "stroke-opacity": "1", "stroke-linejoin": "round" };
    for (const e of svg.querySelectorAll(".box:not(.box--ghost) .outline")) want(e, block);
    for (const e of svg.querySelectorAll(".box--ghost .outline")) {
      want(e, { ...block, "stroke-width": "1.25px", "stroke-dasharray": "3px, 3px" });
    }
    const faces = svg.querySelectorAll(".sticker-face");
    if (!faces.length) faults.push("no sticker faces");
    for (const e of faces) want(e, { "stroke-width": "1.25px", "vector-effect": "non-scaling-stroke" });
    return faults;
  });

for (const size of [
  { name: "desktop 1440x900", use: { viewport: { width: 1440, height: 900 } } },
  { name: "phone 390x844", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
]) {
  test.describe(`scene ink, ${size.name}`, () => {
    test.use({ ...size.use, reducedMotion: "reduce" });

    test("no filter, mask or blend mode anywhere in the scene; block ink 1.5 units, label ink 1.25px, on every step", async ({ page }) => {
      await page.goto(`${URL}#step-1`);
      for (let n = 1; n <= TOTAL; n++) {
        if (n > 1) await page.evaluate((k) => (location.hash = `#step-${k}`), n);
        await settled(page, n);
        expect(await inkFaults(page), `step ${n}`).toEqual([]);
      }
    });
  });
}
