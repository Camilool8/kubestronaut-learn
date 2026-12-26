import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { course } from "../../course.config";
import { chapters } from "../../src/curriculum/chapters";
import { readyLessons } from "../../src/curriculum/progress";
import { lessonPath } from "../../src/curriculum/urls";

async function pin(page: Page, theme: "light" | "dark") {
  await page.addInitScript((v) => localStorage.setItem("ks-theme", v), theme);
}

// Lessons are read from the curriculum, never counted here.
const READY = readyLessons(chapters);
/** The home page starts the course at its first ready lesson. */
const FIRST = READY[0]!;
const hrefOf = (id: string) => {
  const r = READY.find((x) => x.lesson.id === id)!;
  return `/kubestronaut-learn/${lessonPath(r.chapter, r.lesson)}`;
};
const cta = (page: Page) => page.locator("a.hero-cta");
const progress = (page: Page, done: string[], resume: Record<string, unknown> = {}) =>
  page.addInitScript(([d, r]) => {
    localStorage.setItem("ks-progress", d!);
    localStorage.setItem("ks-resume", r!);
  }, [JSON.stringify(done), JSON.stringify(resume)]);

// Amended 2026-11-28: the hero was a card about lesson 4.4 beside a copy of that lesson's scene. It is now the
// page's own: the promise, one way in, and a small cluster on a canvas that keeps the Pods it was asked for
// (src/client/home-hero.ts), which the reader can break and watch recover.
test("home: its own hero, one main way in, and no lesson scene", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1, name: "Learn Kubernetes in short steps" })).toBeVisible();
  await expect(page.locator(".hero .lead")).toContainText(`${READY.length} short lessons`);
  await expect(cta(page)).toHaveText(`Start lesson ${FIRST.lesson.id}`);
  await expect(cta(page)).toHaveAttribute("href", hrefOf(FIRST.lesson.id));
  await expect(page.locator("[data-start-note]")).toContainText(/ · \d+ steps/);
  await expect(page.locator("[data-start-progress]")).toBeHidden();
  await expect(page.locator(".hero a")).toHaveCount(2);

  // The scene: a canvas of its own, decoration for assistive technology, with nothing of the lesson's scene or engine.
  const canvas = page.locator("[data-home-hero] canvas");
  await expect(canvas).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator("main svg.scene, main [data-actor]")).toHaveCount(0);
  // It is drawn: the middle of the canvas holds more than one colour.
  await expect
    .poll(() =>
      canvas.evaluate((el) => {
        const c = el as HTMLCanvasElement;
        const d = c.getContext("2d")!.getImageData(0, Math.floor(c.height / 2), c.width, 1).data;
        const seen = new Set<string>();
        for (let i = 0; i < d.length; i += 16) seen.add(`${d[i]},${d[i + 1]},${d[i + 2]},${d[i + 3]}`);
        return seen.size;
      }),
    )
    .toBeGreaterThan(4);
  // Its objects wear the Kubernetes community icons, credited on the page.
  await expect(page.locator(".credit")).toContainText("Kubernetes community icons");
});

test("home: deleting a Pod dips the ready count and the cluster brings it back", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); // nothing fails on its own, so the count is this test's alone
  await page.goto("./");
  const count = page.locator("[data-hero-count]");
  await expect(count).toHaveText("replicas: 8 · ready: 8");
  await page.getByRole("button", { name: "Delete a Pod" }).click();
  await expect(count).toHaveText("replicas: 8 · ready: 7");
  // The sentence beside it says what is happening, as it happens, and is the scene's live region.
  const story = page.locator("[data-hero-story]");
  await expect(story).toHaveAttribute("role", "status");
  await expect(story).toContainText(/The Deployment starts a replacement on node-[123]/);
  await expect(count).toHaveText("replicas: 8 · ready: 8", { timeout: 6000 });
  await expect(story).toContainText("All 8 Pods are ready");
});

test("home: with every Pod deleted, requests stop at the Service with a 503, and the cluster still recovers", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const count = page.locator("[data-hero-count]");
  await expect(count).toHaveText("replicas: 8 · ready: 8");
  const kill = page.getByRole("button", { name: "Delete a Pod" });
  for (let i = 0; i < 8; i++) await kill.click();
  await expect(count).toHaveText("replicas: 8 · ready: 0");
  await expect(page.locator("[data-hero-story]")).toHaveText("No Pod is ready. Requests stop at the Service and get a 503.");
  await expect(count).toHaveText("replicas: 8 · ready: 8", { timeout: 15000 });
});

test("home: the hero takes the lessons' palette for Kubernetes objects, and their edge", async ({ page }) => {
  await page.goto("./");
  const hero = page.locator("[data-home-hero]");
  await expect(hero).toHaveClass(/k8s-palette/);
  // Each of the hero's object colours is one of the scene's tokens (scene.css), never a colour of its own.
  const uses = await hero.evaluate((el) => {
    const css = [...document.styleSheets].flatMap((sheet) => [...sheet.cssRules]).find((r) => r instanceof CSSStyleRule && r.selectorText.startsWith(".hero") && r.style.getPropertyValue("--h-cp-top")) as CSSStyleRule;
    void el;
    return Object.fromEntries(["--h-ink", "--h-cp-top", "--h-svc-top", "--h-pod-top", "--h-plate-top", "--h-ok", "--h-wait", "--h-bad", "--h-bead"].map((p) => [p, css.style.getPropertyValue(p).trim()]));
  });
  expect(uses).toEqual({
    "--h-ink": "var(--edge)",
    "--h-cp-top": "var(--face-controller-top)",
    "--h-svc-top": "var(--face-network-top)",
    "--h-pod-top": "var(--face-pod-top)",
    "--h-plate-top": "var(--face-node-top)",
    "--h-ok": "var(--status-ready)",
    "--h-wait": "var(--status-starting)",
    "--h-bad": "var(--status-failed)",
    "--h-bead": "var(--svc)",
  });
  // And they resolve: the palette reaches the hero.
  expect(await hero.evaluate((el) => getComputedStyle(el).getPropertyValue("--face-controller-top").trim())).not.toBe("");
});

test("home: a tap on a Pod in the scene deletes that Pod", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("./");
  const count = page.locator("[data-hero-count]");
  await expect(count).toHaveText("replicas: 8 · ready: 8");
  // Sweep the canvas until the pointer is over a Pod (the cursor says so), then click there.
  const canvas = page.locator("[data-home-hero] canvas");
  const box = (await canvas.boundingBox())!;
  let hit: [number, number] | null = null;
  for (let y = box.y + 40; y < box.y + box.height - 20 && !hit; y += 24) {
    for (let x = box.x + 40; x < Math.min(box.x + box.width, 1440) - 20 && !hit; x += 24) {
      await page.mouse.move(x, y);
      if ((await canvas.evaluate((el) => (el as HTMLElement).style.cursor)) === "pointer") hit = [x, y];
    }
  }
  expect(hit, "a Pod under the pointer").not.toBeNull();
  await page.mouse.click(hit![0], hit![1]);
  await expect(count).toHaveText("replicas: 8 · ready: 7");
});

test("home: the scene's controls are hidden without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("./");
  await expect(page.locator("[data-hero-live]")).toBeHidden();
  await expect(page.locator("a.hero-cta")).toBeVisible();
  await context.close();
});

test("home: the scene can be paused and played, and deleting a Pod plays it", async ({ page }) => {
  await page.goto("./");
  const button = page.locator("[data-hero-pause]");
  await expect(button).toHaveText("Pause");
  await button.click();
  await expect(button).toHaveText("Play");
  const canvas = page.locator("[data-home-hero] canvas");
  const frame = () => canvas.evaluate((el) => (el as HTMLCanvasElement).toDataURL());
  await page.waitForTimeout(300);
  const still = await frame();
  await page.waitForTimeout(600);
  expect(await frame()).toBe(still);
  await page.getByRole("button", { name: "Delete a Pod" }).click();
  await expect(button).toHaveText("Pause");
  await expect.poll(frame).not.toBe(still);
});

test("home: names no Kubernetes version", async ({ page }) => {
  await page.goto("./");
  const text = await page.evaluate(() => `${document.title} ${document.querySelector<HTMLMetaElement>('meta[name="description"]')!.content} ${document.querySelector("main")!.textContent}`);
  expect(text).not.toMatch(/\bv?1\.\d{2}\b/);
  expect(text).not.toContain(course.kubernetes);
});

test("home: three places to start, each with one link", async ({ page }) => {
  await page.goto("./");
  const links = page.locator("[data-path] a");
  await expect(links).toHaveCount(3);
  await expect(links.nth(0)).toHaveAttribute("href", hrefOf(FIRST.lesson.id));
  await expect(links.nth(1)).toHaveAttribute("href", "/kubestronaut-learn/02-cluster/");
  await expect(links.nth(2)).toHaveAttribute("href", "/kubestronaut-learn/practice/");
});

test("home shows the whole course: 4 parts, 21 chapters, each with its picture", async ({ page, request }) => {
  await page.goto("./");
  await expect(page.locator("section[data-track]")).toHaveCount(4);
  const cards = page.locator("[data-chapter-card]");
  await expect(cards).toHaveCount(21);
  await expect(page.locator("main details")).toHaveCount(0);
  for (const ch of chapters) {
    const card = page.locator(`[data-chapter-card="${ch.id}"]`);
    await expect(card).toContainText(`Chapter ${Number(ch.id)}`);
    await expect(card).toContainText(`${ch.lessons.length} lessons`);
    await expect(card.locator("h4 a")).toHaveAttribute("href", `/kubestronaut-learn/${ch.id}-${ch.slug}/`);
  }
  // Every picture is there, in both themes, and says nothing in words.
  const files = await cards.locator("img").evaluateAll((els) => els.map((el) => (el as HTMLImageElement).src));
  expect(files).toHaveLength(42);
  const answers = await Promise.all(files.map(async (f) => ({ f, res: await request.get(f) })));
  for (const { f, res } of answers) {
    expect(res.ok(), f).toBe(true);
    expect(await res.text(), f).not.toContain("<text");
  }
});

test("home: a part's link goes to that part, clear of the bar", async ({ page }) => {
  await page.goto("./");
  const links = page.locator("[data-part-link]");
  await expect(links).toHaveCount(4);
  await links.nth(2).click();
  const heading = page.locator("section[data-track]").nth(2).locator("h3");
  await expect(heading).toBeInViewport();
  const bar = (await page.locator(".project-bar").boundingBox())!;
  await expect.poll(async () => (await heading.boundingBox())!.y).toBeGreaterThanOrEqual(bar.y + bar.height);
});

test("home: anywhere on a chapter's card opens the chapter", async ({ page }) => {
  await page.goto("./");
  const art = page.locator('[data-chapter-card="04"] .art');
  await art.scrollIntoViewIfNeeded();
  const box = (await art.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page).toHaveURL(/\/04-workloads\/$/);
});

test("home: a reader who was here before continues, and sees how much is done", async ({ page }) => {
  await progress(page, ["0.1", "0.2"]);
  await page.goto("./");
  await expect(cta(page)).toHaveText("Continue: lesson 0.3");
  await expect(cta(page)).toHaveAttribute("href", hrefOf("0.3"));
  await expect(page.locator("[data-start-count]")).toHaveText(`2 of ${READY.length} lessons done`);
  await expect(page.locator('[data-chapter-card="00"] .count')).toHaveText("2 of 11 done");
  await expect(page.locator('[data-chapter-card="01"] .count')).toHaveText("6 lessons");
  await expect(page.locator("html")).not.toHaveAttribute("data-returning");
});

test("home: Continue goes to the unfinished lesson the reader was in last", async ({ page }) => {
  await progress(page, ["0.1"], { "4.4": { step: 3, at: 2 }, "2.1": { step: 2, at: 1 } });
  await page.goto("./");
  await expect(cta(page)).toHaveText("Continue: lesson 4.4");
  await expect(cta(page)).toHaveAttribute("href", hrefOf("4.4"));
});

test("home: with every lesson done it says so", async ({ page }) => {
  await progress(page, READY.map((r) => r.lesson.id));
  await page.goto("./");
  await expect(page.locator("[data-start-note]")).toHaveText("You finished every lesson.");
  await expect(cta(page)).toHaveText(`Start lesson ${FIRST.lesson.id}`);
  await expect(page.locator('[data-chapter-card="20"] .count')).toHaveText("All done");
});

test("home: the simulator has its own section, with a link to its guide", async ({ page }) => {
  await page.goto("./");
  const sim = page.locator("section.sim");
  await expect(sim.locator(".exams li")).toHaveCount(3);
  await expect(sim.getByRole("link", { name: "Set up the simulator" })).toHaveAttribute("href", "/kubestronaut-learn/practice/");
  await expect(sim.getByRole("img")).toHaveCount(1); // the other theme's picture is not shown
});

test("home has no horizontal scroll at 320x640", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("chapter 04 lists 9 lessons and a checkpoint linking the landing page", async ({ page }) => {
  await page.goto("./");
  await page.locator('main a[href="/kubestronaut-learn/04-workloads/"]').click();
  await expect(page).toHaveURL(/\/04-workloads\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Workloads");
  await expect(page.locator("[data-lesson]")).toHaveCount(9);
  const checkpoint = page.locator("section[data-checkpoint]");
  await expect(checkpoint).toContainText("CKAD");
  await expect(checkpoint).toContainText("CKA");
  await expect(checkpoint.getByRole("link", { name: "About the mock exams" })).toHaveAttribute(
    "href",
    `${course.landing}${course.landingAnchors.examCka}`,
  );
});

test("home: no course sidebar at 1440; below 1260 the course drawer lists every chapter", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("./");
  await expect(page.locator(".shell-sidebar")).toHaveCount(0);
  await expect(page.locator("nav[data-course-nav]")).toBeHidden();
  await page.setViewportSize({ width: 1100, height: 800 });
  await page.getByRole("button", { name: "Course menu" }).click();
  const drawer = page.locator("#course-drawer");
  await expect(drawer).toBeVisible();
  await expect(drawer.locator("[data-nav-chapter]")).toHaveCount(21);
  // Nothing on the home page is current, so focus goes to the first chapter.
  await expect(drawer.locator("[data-ch-toggle]").first()).toBeFocused();
});

for (const theme of ["light", "dark"] as const) {
  // The home page at the three test widths (the 320px floor, a phone, a desktop); the chapter page at the default desktop viewport.
  for (const [path, width, height] of [
    ["./", 320, 640],
    ["./", 390, 844],
    ["./", 1440, 900],
    ["04-workloads/", 1280, 720],
  ] as const) {
    test(`axe: no serious violations on ${path} at ${width}px (${theme})`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await pin(page, theme);
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page }).analyze();
      const bad = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
    });
  }
}

for (const [who, done] of [
  ["a new reader", null],
  ["a returning reader", '["0.1","0.2"]'],
] as const) {
  test(`nothing on the home page moves while it loads, for ${who}`, async ({ page }) => {
    await page.setViewportSize({ width: 412, height: 823 });
    await page.addInitScript((d) => {
      if (d) localStorage.setItem("ks-progress", d);
      const w = window as unknown as { shift: number };
      w.shift = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) w.shift += (e as unknown as { value: number }).value;
      }).observe({ type: "layout-shift", buffered: true });
    }, done);
    await page.goto("./");
    await expect(page.locator("[data-hero-count]")).toContainText("ready");
    await page.waitForTimeout(600);
    expect(await page.evaluate(() => (window as unknown as { shift: number }).shift)).toBeLessThan(0.01);
  });
}
