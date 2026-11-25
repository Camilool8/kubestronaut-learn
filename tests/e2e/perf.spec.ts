import { test, expect } from "@playwright/test";
import { chapters } from "../../src/curriculum/chapters";
import { lessonPath } from "../../src/curriculum/urls";

const chapter = chapters.find((c) => c.id === "04")!;
const URL = lessonPath(chapter, chapter.lessons.find((l) => l.id === "4.4")!);

test.use({ viewport: { width: 390, height: 844 } });

/** Spec §11's mid-tier mobile profile: 4x CPU slowdown, ~150ms round trip, ~1.6 Mbps down and 750 Kbps up. */
const KBPS = 1024 / 8; // bytes per second in one Kbps
const NETWORK = { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * KBPS, uploadThroughput: 750 * KBPS };

test("lesson 4.4 stays inside the performance budget on a throttled phone", async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", NETWORK);

  // Observers are registered before any page script runs; buffered entries catch what already happened.
  await page.addInitScript(() => {
    const w = window as unknown as { __lcp: number; __cls: number };
    w.__lcp = 0;
    w.__cls = 0;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) w.__lcp = e.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const e of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) w.__cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  });

  await page.goto(URL);
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("[data-lesson][data-ready]")).toBeAttached();
  await expect(page.locator("[data-lesson][data-busy]")).toHaveCount(0, { timeout: 15000 });

  await page.locator('[data-controls] button[data-go="next"]').click();
  await expect(page.locator('[data-controls] button[data-step-dot][aria-current="step"]')).toHaveAttribute("data-step-dot", "2");
  await expect(page.locator("[data-lesson][data-busy]")).toHaveCount(0, { timeout: 15000 });

  // Let the last layout and paint entries flush.
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const { lcp, cls } = await page.evaluate(() => {
    const w = window as unknown as { __lcp: number; __cls: number };
    return { lcp: w.__lcp, cls: w.__cls };
  });
  console.log(`perf 4.4 @390x844, CPU 4x, 150ms RTT, 1.6Mbps/750Kbps: LCP ${lcp.toFixed(0)}ms, CLS ${cls.toFixed(4)}`);

  expect(lcp).toBeGreaterThan(0);
  expect(lcp).toBeLessThan(2500);
  expect(cls).toBeLessThan(0.1);
});
