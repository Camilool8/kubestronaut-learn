import { test, expect, type Page } from "./helpers/test";
import AxeBuilder from "@axe-core/playwright";

const CLUSTER = "/kubestronaut-learn/cluster/";
const WAYS = ["clicks", "commands", "build"] as const;
const SYSTEMS = ["mac", "win", "linux"] as const;
const DISTROS = ["ubuntu", "debian", "fedora", "arch"] as const;
type Choice = { way?: string; os?: string; distro?: string };

/** Every page a reader can have: the three ways on each system, and on Linux with each distribution. */
const COMBOS: Required<Choice>[] = WAYS.flatMap((way) =>
  SYSTEMS.flatMap((os) => (os === "linux" ? DISTROS : (["ubuntu"] as const)).map((distro) => ({ way, os, distro }))),
);

const choose = async (page: Page, c: Choice) => {
  for (const [name, value] of Object.entries(c)) await page.locator(`input[name="${name}"][value="${value}"]`).check();
};
const chosen = (page: Page) => page.locator("[data-cluster] input:checked").evaluateAll((els) => els.map((e) => (e as HTMLInputElement).value));
const steps = (page: Page) => page.locator(".steps > li:visible > h3");
const commands = async (page: Page) => (await page.locator("[data-command]:visible").allTextContents()).map((l) => l.trim());

test.describe("the choices", () => {
  test("the recommended way is chosen, and says so", async ({ page }) => {
    await page.goto(CLUSTER);
    await expect(page.getByRole("heading", { level: 1, name: "Your own cluster" })).toBeVisible();
    await expect(page.getByRole("radio", { name: /With clicks/ })).toBeChecked();
    await expect(page.locator(".best")).toHaveText("Recommended");
    await expect(page.locator("[data-way]:visible")).toHaveCount(1);
  });

  test("each way, system and Linux shows its own steps", async ({ page }) => {
    await page.goto(CLUSTER);
    await choose(page, { way: "commands", os: "mac" });
    expect(await commands(page)).toContain("brew install kind kubectl");
    await expect(page.locator('input[name="distro"]:visible')).toHaveCount(0);
    await choose(page, { os: "linux", distro: "fedora" });
    const fedora = await commands(page);
    expect(fedora).toContain("sudo dnf install -y curl");
    expect(fedora.filter((l) => /\b(brew|apt-get|pacman)\b/.test(l))).toEqual([]);
    await choose(page, { distro: "arch" });
    expect((await commands(page)).filter((l) => /\b(brew|apt-get|dnf)\b/.test(l))).toEqual([]);
    await choose(page, { way: "build", os: "win" });
    expect(await commands(page)).toContain("winget install Canonical.Multipass");
  });

  test("a command says which window it goes in, in that system's words", async ({ page }) => {
    await page.goto(CLUSTER);
    const launch = page.locator(".run:visible", { hasText: "multipass launch 24.04 --name cp" });
    await choose(page, { way: "build", os: "win" });
    await expect(launch.locator(".where")).toHaveText("In PowerShell");
    await choose(page, { os: "mac" });
    await expect(launch.locator(".where")).toHaveText("In a terminal on your computer");
    await choose(page, { way: "commands", os: "win" });
    await expect(page.locator(".run:visible", { hasText: "kind create cluster --name learn" }).first().locator(".where")).toHaveText("In the Ubuntu window");
  });

  test("they are still there after the restart that some steps ask for", async ({ page }) => {
    await page.goto(CLUSTER);
    await choose(page, { way: "commands", os: "linux", distro: "arch" });
    await page.reload();
    expect(await chosen(page)).toEqual(["commands", "linux", "arch"]);
  });

  test.describe("a stored choice that means nothing", () => {
  test.use({ userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" });
  for (const stored of ["not json", "null", "[]", "7", '{"way":"gone","os":5}']) {
    test(`is left out, and the reader's system is found: ${stored}`, async ({ page }) => {
      const errors: Error[] = [];
      page.on("pageerror", (e) => errors.push(e));
      await page.addInitScript((v) => localStorage.setItem("ks-cluster", v), stored);
      await page.goto(CLUSTER);
      expect((await chosen(page))[0]).toBe("clicks");
      await expect(page.locator('input[name="os"][value="win"]')).toBeChecked();
      await expect(steps(page).first()).toBeVisible();
      expect(errors).toEqual([]);
    });
  }
  });

  for (const [agent, os] of [
    ["Mozilla/5.0 (Windows NT 10.0; Win64; x64)", "win"],
    ["Mozilla/5.0 (X11; Linux x86_64)", "linux"],
  ] as const) {
    test(`the first visit opens on the reader's own system: ${os}`, async ({ browser, baseURL }) => {
      const ctx = await browser.newContext({ userAgent: agent, baseURL });
      const page = await ctx.newPage();
      await page.goto(CLUSTER);
      await expect(page.locator(`input[name="os"][value="${os}"]`)).toBeChecked();
      await ctx.close();
    });
  }

  test("without JavaScript, the choices and steps work and the copy buttons stay hidden", async ({ browser, baseURL }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await ctx.newPage();
    await page.goto(CLUSTER);
    await expect(steps(page).first()).toBeVisible();
    await choose(page, { way: "build", os: "linux", distro: "debian" });
    expect(await commands(page)).toContain("sudo apt-get install -y snapd dbus-user-session");
    await expect(page.locator("[data-copy]:visible")).toHaveCount(0);
    await ctx.close();
  });
});

test("on Windows, Ubuntu comes first, and the installer's picture says to choose WSL 2", async ({ page }) => {
  await page.goto(CLUSTER);
  await choose(page, { way: "clicks", os: "win" });
  await expect(steps(page).nth(0)).toHaveText("Get an Ubuntu window");
  await expect(steps(page).nth(1)).toHaveText("Install Docker Desktop");
  await expect(page.locator('[data-picture="win-installer"]:visible .legend')).toContainText("WSL 2 must be chosen");
});

test("every reader's page ends with how to remove it all, for their own system", async ({ page }) => {
  await page.goto(CLUSTER);
  const own = { mac: /brew uninstall|Docker\.app|com\.canonical\.multipass/, win: /wsl --uninstall|winget uninstall/, ubuntu: /apt-get purge|snap remove/, debian: /apt-get purge/, fedora: /dnf remove/, arch: /pacman -Rns/ };
  for (const c of COMBOS) {
    await choose(page, { way: c.way, os: c.os, ...(c.os === "linux" && { distro: c.distro }) });
    const last = page.locator("[data-way]:visible .after").last();
    const name = Object.values(c).join(" ");
    await expect(last.getByRole("heading", { level: 2 }), name).toHaveText("Remove everything");
    const lines = (await last.locator("[data-command]:visible").allTextContents()).join("\n");
    for (const [who, re] of Object.entries(own)) {
      if (who === (c.os === "linux" ? c.distro : c.os)) expect(lines, name).toMatch(re);
      else if (!(["ubuntu", "debian"].includes(who) && c.os === "linux")) expect(lines, `${name} against ${who}`).not.toMatch(re);
    }
  }
});

test("a copy button copies its own block, without the sign", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(CLUSTER);
  await choose(page, { way: "build", os: "mac" });
  await page.locator(".run:visible", { hasText: "multipass launch 24.04 --name cp" }).locator("[data-copy]").click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "multipass launch 24.04 --name cp --cpus 2 --memory 2G --disk 15G\nmultipass launch 24.04 --name worker --cpus 2 --memory 2G --disk 15G",
  );
});

test("the join command shows sudo in front, and hides the token", async ({ page }) => {
  await page.goto(CLUSTER);
  await choose(page, { way: "build" });
  const worker = page.locator(".window:visible", { hasText: "kubeadm join" }).filter({ hasText: "The worker window" });
  await expect(worker).toContainText(/sudo.*kubeadm join/s);
  await expect(worker).toContainText("•••");
  await expect(worker.locator("mark")).toHaveCount(2);
});

test("a lesson's Try it part links here", async ({ page }) => {
  await page.goto("./04-workloads/4-4-replicasets-deployments/");
  await expect(page.locator('a[href="/kubestronaut-learn/cluster/"]', { hasText: "Make your own cluster" }).first()).toBeAttached();
});

for (const width of [320, 390, 768, 1440]) {
  test(`${width}px: no choice makes the page scroll sideways, and each picture's marks sit on it`, async ({ page }) => {
    test.slow();
    await page.setViewportSize({ width, height: 900 });
    await page.goto(CLUSTER);
    for (const c of COMBOS) {
      await choose(page, { way: c.way, os: c.os, ...(c.os === "linux" && { distro: c.distro }) });
      const name = Object.values(c).join(" ");
      expect(await page.evaluate(() => document.documentElement.scrollWidth), name).toBeLessThanOrEqual(width);
      const off = await page.locator(".frame:visible").evaluateAll((frames) =>
        frames.flatMap((f) => {
          const img = f.querySelector("img")!.getBoundingClientRect();
          const svg = f.querySelector("svg")!.getBoundingClientRect();
          const same = Math.abs(img.width - svg.width) < 2 && Math.abs(img.height - svg.height) < 2;
          return same && img.height > 40 ? [] : [`${f.closest<HTMLElement>("[data-picture]")!.dataset.picture}: ${img.width}x${img.height} against ${svg.width}x${svg.height}`];
        }),
      );
      expect(off, name).toEqual([]);
      if (c.way === "clicks") expect(await page.locator(".frame:visible").count(), name).toBeGreaterThan(5);
    }
  });
}

for (const theme of ["dark", "light"] as const) {
  for (const way of WAYS) {
    test(`axe: ${way}, ${theme}`, async ({ page }) => {
      await page.addInitScript((v) => localStorage.setItem("ks-theme", v), theme);
      await page.goto(CLUSTER);
      for (const os of SYSTEMS) {
        await choose(page, { way, os });
        // The switch fades to the chosen colour: axe must not measure it half way.
        await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`), os).toEqual([]);
      }
    });
  }
}
