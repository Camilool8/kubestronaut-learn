import AxeBuilder from "@axe-core/playwright";
import { test, expect, type Page } from "./helpers/test";
import { chapters } from "../../src/curriculum/chapters";
import { readyLessons } from "../../src/curriculum/progress";
import { lessonPath } from "../../src/curriculum/urls";

/* "Try it", after a lesson's last step: what to do on a cluster of your own, and the simulator's tasks on the subject. */
const PATHS = Object.fromEntries(readyLessons(chapters).map((r) => [r.lesson.id, lessonPath(r.chapter, r.lesson)]));
const WITH = ["8.1", "8.2", "8.3", "8.4", "8.5", "14.4"];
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

test("a lesson with simulator tasks and no exercise shows the tasks alone", async ({ page }) => {
  await open(page, "14.4", 1);
  await open(page, "14.4", await last(page));
  await page.locator("[data-step-end]").getByRole("link", { name: "Try it yourself in the simulator" }).click();
  await expect(section(page).getByRole("heading")).toHaveText(["Try it", "In the simulator"]);
  await expect(section(page).getByText("kubeadm upgrade on the aux cluster")).toBeVisible();
  // A reader who meets the simulator here for the first time finds the way to set it up.
  await expect(section(page).getByRole("link", { name: "Set up the simulator" })).toHaveAttribute("href", /\/practice\/$/);
  await expect(section(page).locator("[data-try-step]")).toHaveCount(0);
});

test("a lesson with neither has no section and no link to one", async ({ page }) => {
  await open(page, "8.6", 7);
  await expect(section(page)).toHaveCount(0);
  await expect(page.locator("[data-try-link]")).toHaveCount(0);
});

test("the last step links to the exercise, and the lesson stays on its last step", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, "8.2", 7);
  await page.locator("[data-step-end] [data-try-link]").click();
  await expect(section(page).getByRole("heading", { name: "Try it" })).toBeInViewport();
  // The address still names the step, so a reload or a shared link opens here again.
  await expect(page).toHaveURL(/#step-7$/);
  await page.reload();
  await expect(section(page)).toBeVisible();
  // So does the link itself, for a new tab or a copied address.
  await expect(page.locator("[data-step-end] [data-try-link]")).toHaveAttribute("href", "#step-7");
});

test("the arrow keys belong to the exercise while the focus is in it, and to its dialog", async ({ page }) => {
  await page.route("http://localhost:8080/**", (route) => route.abort("connectionrefused"));
  await open(page, "8.2", 7);
  await section(page).locator("[data-copy]").first().focus();
  await page.keyboard.press("ArrowLeft");
  await expect(page).toHaveURL(/#step-7$/);
  await section(page).locator("a[data-drill-link]").first().click();
  await expect(page.locator("dialog.sim-preflight")).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("dialog.sim-preflight")).toBeVisible();
  await expect(page).toHaveURL(/#step-7$/);
});

// 8.5 on a small screen: the step before the last is taller than what the page keeps once the exercise is gone.
for (const [width, height] of [[1440, 900], [390, 844], [320, 640], [844, 390]] as const) {
  test(`${width}x${height}: Back from deep in the exercise lands on the step before it`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page, "8.5", 6);
    await section(page).locator("[data-try-step]").last().scrollIntoViewIfNeeded();
    await page.locator('[data-controls] [data-go="back"]').click();
    await page.locator("[data-busy]").waitFor({ state: "detached" });
    await expect(section(page)).toBeHidden();
    const text = page.locator("[data-steps] > li[data-step-id]").nth(4).locator("p:not(.step-meta)").first();
    await expect(text).toBeVisible();
    // On the screen, and not under the pinned picture: its first line is what is drawn there.
    await expect
      .poll(() =>
        text.evaluate((el) => {
          const r = el.getBoundingClientRect();
          const at = document.elementFromPoint(r.left + 20, r.top + 8);
          return !!at && el.contains(at);
        }),
      )
      .toBe(true);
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
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe("kubectl apply -f orders.yaml\nkubectl wait --for=jsonpath='{.status.phase}'=Bound pvc/orders\nkubectl get pv,pvc");
});

test("on a phone the text beside Copy keeps its lines while the button says Copied", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, "8.2", 7);
  const box = section(page).locator("[data-cmd]").nth(2);
  const before = await box.evaluate((el) => el.getBoundingClientRect().height);
  await box.locator("[data-copy]").click();
  await expect(box.locator('[data-copy][data-state="copied"]')).toBeVisible();
  expect(await box.evaluate((el) => el.getBoundingClientRect().height)).toBe(before);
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

for (const [id, step, width] of [["8.2", 7, 1440], ["8.2", 7, 390], ["8.2", 7, 320], ["5.4", 7, 390], ["5.4", 7, 320]] as const) {
  test(`${id}, ${width} px: a command that wraps keeps each --flag in one piece`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await open(page, id, step);
    // "--" at the end of one line and "for=" on the next reads like two words.
    const cut = await section(page).locator('[data-kind="shell"] [data-command]').evaluateAll((lines) =>
      lines.flatMap((line) => {
        const walk = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
        const nodes: Text[] = [];
        while (walk.nextNode()) nodes.push(walk.currentNode as Text);
        return nodes.flatMap((node) =>
          [...node.data.matchAll(/--[a-z-]+/g)].filter((m) => {
            const range = document.createRange();
            range.setStart(node, m.index);
            range.setEnd(node, m.index + m[0].length);
            return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size > 1;
          }),
        ).map((m) => `${m[0]} in ${line.textContent!.trim()}`);
      }),
    );
    expect(cut).toEqual([]);
  });
}

test("a file and a command show their parts in colour, in both themes", async ({ page }) => {
  for (const theme of ["dark", "light"] as const) {
    await page.emulateMedia({ colorScheme: theme });
    await open(page, "8.2", 7);
    const box = (kind: string) => section(page).locator(`[data-cmd][data-kind="${kind}"]`).first();
    const colour = (kind: string, part: string) => box(kind).locator(part).first().evaluate((el) => getComputedStyle(el).color);
    await expect(box("file").locator(".tok-key").first()).toHaveText("apiVersion");
    await expect(box("shell").locator(".tok-key").first()).toHaveText("kubectl");
    const plain = await colour("shell", "[data-command]");
    const file = [await colour("file", ".tok-key"), await colour("file", ".tok-string")];
    const command = [await colour("shell", ".tok-key"), await colour("shell", ".tok-dash")];
    expect(new Set([plain, ...file]).size, `${theme}: a file's key, value and plain text`).toBe(3);
    expect(new Set([plain, ...command]).size, `${theme}: a command's name, flag and plain text`).toBe(3);
  }
});

test("a step's command has the dark panel's colours in both themes", async ({ page }) => {
  const seen: string[][] = [];
  for (const colorScheme of ["dark", "light"] as const) {
    await page.emulateMedia({ colorScheme });
    await open(page, "4.6", 1);
    const colour = (el: Element) => getComputedStyle(el).color;
    const cmd = page.locator(".cmd:visible").first();
    seen.push([await cmd.locator(".tok-key").first().evaluate(colour), await cmd.locator(".tok-dash").first().evaluate(colour)]);
  }
  expect(seen[1]).toEqual(seen[0]);
  expect(seen[0]![0]).toBe("rgb(121, 192, 255)");
});

test("on a phone a file's long line goes on under itself, not at the left edge like a key of its own", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await open(page, "4.3", 8);
  const lines = await section(page).locator('[data-kind="file"] [data-command]').evaluateAll((els) =>
    els.map((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const indent = /^ */.exec(el.textContent!)![0].length;
      const lefts = [...range.getClientRects()].filter((r) => r.width > 0);
      const top = Math.min(...lefts.map((r) => r.top));
      const next = lefts.filter((r) => r.top > top + 8).map((r) => r.left);
      return { indent, wrapped: next.length > 0, hang: next.length ? Math.min(...next) - el.getBoundingClientRect().left : 0 };
    }),
  );
  const wrapped = lines.filter((l) => l.wrapped);
  expect(wrapped.length).toBeGreaterThan(0);
  for (const l of wrapped) expect(l.hang).toBeGreaterThan(l.indent * 7);
});
