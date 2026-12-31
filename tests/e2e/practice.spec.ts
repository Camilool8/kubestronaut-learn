import { test, expect, type Page } from "./helpers/test";
import AxeBuilder from "@axe-core/playwright";
import { course } from "../../course.config";
import { chapters } from "../../src/curriculum/chapters";
import { chapterPath, lessonPath } from "../../src/curriculum/urls";

const chapter4 = chapters.find((c) => c.id === "04")!;
const untested = chapters.find((c) => c.checkpoint.length === 0)!;
const CH4 = chapterPath(chapter4);
const LESSON_4_4 = lessonPath(chapter4, chapter4.lessons.find((l) => l.id === "4.4")!);
const SETUP = "/kubestronaut-learn/practice/";
const CLONE = "git clone https://github.com/Camilool8/kubestronaut-sim";
const DRILL = "http://localhost:8080/#/exams/ckad-mock-01/mode?domain=Application%20Deployment";
const CKA_DRILL = "http://localhost:8080/#/exams/cka-mock-01/mode?domain=Troubleshooting";

const checkpoint = (page: Page) => page.locator("section#checkpoint[data-checkpoint]");
const cert = (page: Page, name: string) => checkpoint(page).locator(`[data-cert="${name}"]`);

async function pin(page: Page, theme: "light" | "dark") {
  await page.addInitScript((v) => localStorage.setItem("ks-theme", v), theme);
}

test.describe("chapter checkpoint (desktop)", () => {
  test("chapter 04 lists drill links per exam, a requirement line per exam and the setup link", async ({ page }) => {
    await page.goto(CH4);
    const cp = checkpoint(page);
    await expect(cp).toBeVisible();
    await expect(cert(page, "CKAD").getByRole("link", { name: "Rehearse Application Deployment in Training mode" })).toHaveAttribute("href", DRILL);
    await expect(cert(page, "CKA").getByRole("link", { name: "Rehearse Troubleshooting in Training mode" })).toHaveAttribute(
      "href",
      CKA_DRILL,
    );
    await expect(cert(page, "KCNA").getByRole("link", { name: "Rehearse Kubernetes Fundamentals in Training mode" })).toHaveAttribute(
      "href",
      "http://localhost:8080/#/exams/kcna-mock/mode?domain=Kubernetes%20Fundamentals",
    );
    await expect(cert(page, "CKAD").locator("[data-req]")).toContainText("4GB");
    await expect(cert(page, "CKA").locator("[data-req]")).toContainText("8GB");
    await expect(cert(page, "KCNA").locator("[data-req]")).toContainText("no cluster");
    await expect(cp.getByRole("link", { name: "Set up the simulator" })).toHaveAttribute("href", SETUP);
    await expect(cp.getByRole("link", { name: "About the mock exams" })).toHaveAttribute(
      "href",
      `${course.landing}${course.landingAnchors.examCka}`,
    );
    await expect(cp.locator("[data-touch-note]")).toBeHidden();
  });

  test("a chapter with no checkpoint keeps the not-tested message", async ({ page }) => {
    await page.goto(chapterPath(untested));
    const cp = checkpoint(page);
    await expect(cp).toContainText("No exam in the simulator covers this chapter yet.");
    await expect(cp.getByRole("link")).toHaveCount(0);
  });

  test("unreachable localhost:8080 opens the preflight dialog with bank command, copy, Escape and backdrop dismiss", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.route("http://localhost:8080/**", (route) => route.abort("connectionrefused"));
    await page.goto(CH4);

    const ckadLink = cert(page, "CKAD").getByRole("link", { name: "Rehearse Application Deployment in Training mode" });
    await ckadLink.click();

    const modal = page.locator("dialog.sim-preflight");
    await expect(modal).toBeVisible();
    await expect(modal).toHaveAttribute("open", "");
    await expect(modal.getByRole("heading", { name: "Start the local simulator first" })).toBeVisible();
    await expect(modal.locator("[data-preflight-cmd]")).toHaveText("./sim up ckad-mock-01");
    await expect(modal.locator("[data-preflight-cmd] .tok-key")).toHaveText("./sim");
    await expect(modal.getByRole("link", { name: "Set up the simulator" })).toHaveAttribute("href", SETUP);
    await expect(modal.getByRole("link", { name: "Open localhost:8080 anyway →" })).toHaveAttribute("href", DRILL);

    const copyBtn = modal.locator("[data-preflight-copy]");
    await copyBtn.click();
    await expect(copyBtn).toHaveText("Copied");
    await expect(modal.locator("[data-preflight-status]")).toContainText("copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("./sim up ckad-mock-01");

    // Escape dismisses the modal and restores focus to the drill link.
    await page.keyboard.press("Escape");
    await expect(modal).toBeHidden();
    await expect(ckadLink).toBeFocused();

    // Clicking a CKA drill updates the bank command and backdrop click light-dismisses.
    const ckaLink = cert(page, "CKA").getByRole("link", { name: "Rehearse Troubleshooting in Training mode" });
    await ckaLink.click();
    await expect(modal).toBeVisible();
    await expect(modal.locator("[data-preflight-cmd]")).toHaveText("./sim up cka-mock-01");
    await expect(modal.getByRole("link", { name: "Open localhost:8080 anyway →" })).toHaveAttribute("href", CKA_DRILL);
    await page.mouse.click(8, 8);
    await expect(modal).toBeHidden();
  });

  test("reachable localhost:8080 navigates straight to the drill URL without opening preflight", async ({ page }) => {
    await page.route("http://localhost:8080/**", (route) =>
      route.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>Simulator</title>" }),
    );
    await page.goto(CH4);
    await cert(page, "CKAD").getByRole("link", { name: "Rehearse Application Deployment in Training mode" }).click();
    await expect(page).toHaveURL(DRILL);
  });

  for (const theme of ["light", "dark"] as const) {
    test(`axe: open simulator preflight dialog has no serious violations (${theme})`, async ({ page }) => {
      await pin(page, theme);
      await page.route("http://localhost:8080/**", (route) => route.abort("connectionrefused"));
      await page.goto(CH4);
      await cert(page, "CKAD").getByRole("link", { name: "Rehearse Application Deployment in Training mode" }).click();
      await expect(page.locator("dialog.sim-preflight")).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).analyze();
      const bad = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
    });
  }
});

test.describe("chapter checkpoint (phone, touch)", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("drill links are replaced by the open-on-the-computer line and the setup link", async ({ page }) => {
    await page.goto(CH4);
    const cp = checkpoint(page);
    await expect(cp.getByRole("link", { name: /Rehearse/ })).toHaveCount(0);
    await expect(cp.locator("[data-touch-note]")).toBeVisible();
    await expect(cp).toContainText("Open this page on the computer where the simulator runs");
    await expect(cp.getByRole("link", { name: "Set up the simulator" })).toHaveAttribute("href", SETUP);
    await expect(cp.getByRole("link", { name: "Set up the simulator" })).toHaveCount(1);
    // Requirements still read on a phone.
    await expect(cert(page, "CKAD").locator("[data-req]")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });

  test("the same holds without JavaScript", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await page.goto(CH4);
    await expect(checkpoint(page).getByRole("link", { name: /Rehearse/ })).toHaveCount(0);
    await expect(checkpoint(page).locator("[data-touch-note]")).toBeVisible();
    await ctx.close();
  });
});

test.describe("narrow window with a mouse", () => {
  test("390px wide, fine pointer: drill links stay (a laptop with a small window)", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(CH4);
    await expect(cert(page, "CKAD").getByRole("link", { name: "Rehearse Application Deployment in Training mode" })).toBeVisible();
    await expect(checkpoint(page).locator("[data-touch-note]")).toBeHidden();
  });
});

test.describe("setup page", () => {
  const steps = (page: Page) => page.locator("[data-step]:visible");
  const commands = (page: Page) => page.locator("[data-step] [data-cmd]:visible");
  const lines = async (page: Page) => (await commands(page).locator("[data-command]").allTextContents()).map((l) => l.trim());
  const pick = (page: Page, os: string) => page.getByRole("radio", { name: os }).check();

  test("shows the requirements, modes and links", async ({ page }) => {
    await page.goto(SETUP);
    await expect(page.getByRole("heading", { level: 1, name: "Set up the simulator" })).toBeVisible();
    await expect(page.locator('[data-req-cert="CKAD"]')).toContainText("4GB");
    await expect(page.locator('[data-req-cert="CKA"]')).toContainText("8GB");
    await expect(page.locator('[data-req-cert="KCNA"]')).toContainText("No cluster");
    await expect(page.locator("main")).toContainText("http://localhost:8080");
    await expect(page.locator("[data-mode]")).toHaveCount(3);
    await expect(page.locator("[data-mode] .best")).toHaveCount(1);
    await expect(page.locator('[data-mode="training"] .best')).toBeVisible();
    await expect(page.getByRole("link", { name: "The full install guide" })).toHaveAttribute("href", course.install);
    await expect(page.getByRole("link", { name: "How the simulator checks your work" })).toHaveAttribute(
      "href",
      `${course.landing}${course.landingAnchors.grading}`,
    );
  });

  test("the system switch shows that system's steps and commands only", async ({ page }) => {
    await page.goto(SETUP);
    await pick(page, "macOS");
    await expect(steps(page)).toHaveCount(6);
    expect(await lines(page)).toEqual(["xcode-select --install", CLONE, "cd kubestronaut-sim", "./sim doctor", "./sim up"]);
    await pick(page, "Linux");
    await expect(steps(page)).toHaveCount(6);
    expect(await lines(page)).toContain("sudo apt install python3 curl");
    await pick(page, "Windows");
    await expect(steps(page)).toHaveCount(5);
    const win = await lines(page);
    expect(win).toContain("wsl --install");
    expect(win).toContain(".\\sim.ps1 up");
    expect(win.filter((l) => l.startsWith("./sim"))).toEqual([]);
    // The part about stopping follows the switch too.
    await expect(page.locator('[data-later="stop"] [data-command]:visible')).toHaveText(".\\sim.ps1 down");
    await expect(page.locator('[data-later="update"] [data-command]:visible')).toHaveText(".\\sim.ps1 update");
  });

  for (const [agent, os] of [
    ["Mozilla/5.0 (Windows NT 10.0; Win64; x64)", "win"],
    ["Mozilla/5.0 (X11; Linux x86_64)", "linux"],
  ] as const) {
    test(`opens on the reader's own system: ${os}`, async ({ browser, baseURL }) => {
      const ctx = await browser.newContext({ userAgent: agent, baseURL });
      const page = await ctx.newPage();
      await page.goto(SETUP);
      await expect(page.locator(`input[name="os"][value="${os}"]`)).toBeChecked();
      await ctx.close();
    });
  }

  test("each command has its own copy button, which says Copied and copies that command", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto(SETUP);
    await pick(page, "macOS");
    await expect(commands(page).locator("[data-copy]")).toHaveCount(await commands(page).count());
    const btn = page.locator('[data-step="get"] [data-copy]:visible');
    await btn.click();
    await expect(btn).toContainText("Copied");
    await expect(page.locator("[data-copy-status]")).toContainText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(`${CLONE}\ncd kubestronaut-sim`);
    await expect(btn).not.toContainText("Copied", { timeout: 5000 });
  });

  test("copy fails honestly when there is no clipboard", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
    });
    await page.goto(SETUP);
    const btn = page.locator('[data-step="start"] [data-copy]:visible');
    await btn.click();
    await expect(btn).toContainText("Copy failed");
    await expect(page.locator("[data-copy-status]")).toContainText("failed");
  });

  test("no JavaScript: the commands and the system switch work, and the copy buttons stay hidden", async ({ browser, baseURL }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await ctx.newPage();
    await page.goto(SETUP);
    expect(await lines(page)).toContain("./sim up");
    await pick(page, "Windows");
    expect(await lines(page)).toContain(".\\sim.ps1 up");
    await expect(page.locator("[data-copy]:visible")).toHaveCount(0);
    await ctx.close();
  });

  for (const [w, h] of [[1440, 900], [390, 844], [320, 640]] as const) {
    test(`${w}px: nothing scrolls sideways`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.goto(SETUP);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
      for (const pre of await page.locator("[data-cmd] pre:visible").all()) expect(await pre.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    });
  }

  for (const theme of ["light", "dark"] as const) {
    for (const [w, h] of [[320, 640], [390, 844], [1440, 900]] as const) {
      test(`axe: no serious violations on /practice/ at ${w}px (${theme})`, async ({ page }) => {
        await page.setViewportSize({ width: w, height: h });
        await pin(page, theme);
        await page.goto(SETUP);
        const { violations } = await new AxeBuilder({ page }).analyze();
        const bad = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
        expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      });
    }
    test(`axe: no serious violations on the chapter checkpoint (${theme})`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await pin(page, theme);
      await page.goto(CH4);
      const { violations } = await new AxeBuilder({ page }).include("#checkpoint").analyze();
      const bad = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
    });
  }
});

test("the install commands live on the setup page only", async ({ request }) => {
  /** The page's words: a command's parts are in tags of their own, which would hide it from a search of the markup. */
  const words = (html: string) => html.replace(/<[^>]*>/g, "");
  for (const path of ["./", CH4, LESSON_4_4]) {
    const res = await request.get(path);
    expect(res.ok()).toBe(true);
    const html = words(await res.text());
    expect(html, path).not.toContain("git clone");
    expect(html, path).not.toContain("./sim doctor");
    expect(html, path).not.toContain("./sim up");
  }
  const setup = words(await (await request.get(SETUP)).text());
  expect(setup).toContain("git clone");
  expect(setup).toContain("./sim up");
});

for (const width of [390, 1440]) {
  test(`${width}: a chapter's exam details keep their answers closed, open by key, and fit the page`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("./04-workloads/");
    const section = page.locator("[data-exam-details]");
    await expect(section.locator("[data-lesson-details]")).toHaveCount(chapter4.lessons.filter((l) => l.status === "ready").length);
    const first = section.locator("details").first();
    await expect(first.locator(".answer")).toBeHidden();
    await first.locator("summary").focus();
    await page.keyboard.press("Enter");
    await expect(first.locator(".answer")).toBeVisible();
    await expect(first.locator(".source a")).toHaveAttribute("href", /^https:\/\/kubernetes\.io\//);
    const rows = section.locator("details");
    for (let i = 1; i < (await rows.count()); i++) await rows.nth(i).locator("summary").click();
    await expect(section.locator("details:not([open])")).toHaveCount(0);
    expect(await section.innerText()).not.toMatch(/<\/?(b|code)>/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test("a chapter with no exam details shows no such section", async ({ page }) => {
  await page.goto("./20-ai-agents-operations/");
  await expect(page.locator("[data-exam-details]")).toHaveCount(0);
});
