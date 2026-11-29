import type { Page } from "@playwright/test";

/*
 * A lesson opens with the course sidebar folded away at 1260px and up ([lesson].astro, "ks-nav"). The camera, census
 * and sidebar tests were written with the sidebar showing: they call this before the page loads, so the lesson
 * opens as a reader who has unfolded it sees it. nav.spec's fold tests cover the default.
 */
export async function sidebarOpen(page: Page): Promise<void> {
  await page.addInitScript(() => {
    try {
      localStorage.setItem("ks-nav", '"open"');
    } catch {
      // Blocked storage: the lesson opens folded, as it does for that reader.
    }
  });
}
