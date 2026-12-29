import { test as base } from "@playwright/test";

export * from "@playwright/test";

/**
 * Playwright's `test` without the strip that `scrollbar-gutter: stable` (global.css) keeps free for a scrollbar. Phones
 * and macOS draw scrollbars over the page, so the strip is 0 there. On Linux, where the pull request checks run, it is
 * 15px, and a 390px page would be laid out at 375px.
 */
export const test = base.extend({
  context: async ({ context }, use) => {
    await context.addInitScript(() => {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(":root { scrollbar-gutter: auto !important; }");
      document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    });
    await use(context);
  },
});
