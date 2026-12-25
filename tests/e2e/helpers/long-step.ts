import type { Page } from "@playwright/test";

/**
 * Makes one step of 4.4 long, whatever the lesson says today: the served page gets extra paragraphs in that step.
 * The card and scroll tests need a step much taller than the one after it, and docs/WRITING.md keeps real steps short.
 */
export async function withLongStep(page: Page, id: string): Promise<void> {
  await page.route(/\/4-4-replicasets-deployments\/$/, async (route) => {
    const response = await route.fetch();
    const html = await response.text();
    const step = html.indexOf(`data-step-id="${id}"`);
    const at = html.indexOf('<div class="step-sources"', step);
    if (step < 0 || at < 0) throw new Error(`4.4 has no step "${id}" to lengthen`);
    const filler = `<p>${"More text to read in this step. ".repeat(9)}</p>`.repeat(2);
    await route.fulfill({ response, body: html.slice(0, at) + filler + html.slice(at) });
  });
}
