import type { Page } from "@playwright/test";

const ROLES = [
  "display", "page-title", "section-title", "step-title", "card-title", "lead", "reading-title", "reading", "body", "body-strong", "small-body", "label",
  "row", "caption", "caption-strong", "eyebrow", "code", "code-inline", "code-meta", "counter", "stat", "brand",
] as const;

/**
 * The `"<px>/<weight>/<face>"` key of every role at the current viewport, read by probing an element styled
 * `font: var(--font-<role>)`. The face (the first family of the computed font-family, unquoted, lower case) counts: a
 * role is Sans or Mono, so Mono at a Sans role's size is no role.
 * code-inline is `0.9em`, so its key depends on the parent and the census checks it apart.
 */
export async function roleSet(page: Page): Promise<Set<string>> {
  const keys = await page.evaluate((roles) => {
    const out: string[] = [];
    for (const role of roles) {
      const probe = document.createElement("span");
      probe.style.font = `var(--font-${role})`;
      document.body.append(probe);
      const cs = getComputedStyle(probe);
      const face = cs.fontFamily.split(",")[0]!.trim().replace(/^["']|["']$/g, "").toLowerCase();
      out.push(`${parseFloat(cs.fontSize)}/${cs.fontWeight}/${face}`);
      probe.remove();
    }
    return out;
  }, [...ROLES]);
  return new Set(keys);
}

export type TextNode = { text: string; size: number; weight: number; face: string; lineHeight: string; selector: string };

/** Visible, non-empty text nodes under `root` (default `body`), outside `svg`. */
export async function textNodes(page: Page, root = "body"): Promise<TextNode[]> {
  return page.evaluate((rootSel) => {
    const out: TextNode[] = [];
    const describe = (el: Element): string => {
      const cls = [...el.classList].slice(0, 2).map((c) => `.${c}`).join("");
      return `${el.tagName.toLowerCase()}${cls}`;
    };
    const walker = document.createTreeWalker(document.querySelector(rootSel) ?? document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const text = (n.textContent ?? "").trim();
      const el = n.parentElement;
      if (!text || !el || el.closest("svg, script, style, noscript, template")) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      const r = range.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none" || el.closest("[hidden], [inert]")) continue;
      if (el.closest(".visually-hidden")) continue; // clipped to 1px: read by screen readers, not seen
      out.push({
        text: text.slice(0, 40),
        size: parseFloat(cs.fontSize),
        weight: Number(cs.fontWeight),
        face: cs.fontFamily.split(",")[0]!.trim().replace(/^["']|["']$/g, "").toLowerCase(),
        lineHeight: cs.lineHeight,
        selector: describe(el),
      });
    }
    return out;
  }, root);
}

export type Target = { selector: string; h: number; w: number; fragments: number[] };

/**
 * Visible elements matching `selector` (outside `svg`) with their box size. `fragments` is the height of each
 * `getClientRects()` entry, which is what a wrapped inline link is measured by.
 */
export async function targets(page: Page, selector = "a"): Promise<Target[]> {
  return page.evaluate((sel) => {
    const out: Target[] = [];
    for (const el of document.querySelectorAll(sel)) {
      if (el.closest("svg, [hidden], [inert], .visually-hidden, template")) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none") continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const cls = [...el.classList].slice(0, 2).map((c) => `.${c}`).join("");
      out.push({
        selector: `${el.tagName.toLowerCase()}${cls} "${(el.textContent ?? "").trim().slice(0, 24)}"`,
        h: r.height,
        w: r.width,
        fragments: [...el.getClientRects()].map((q) => q.height),
      });
    }
    return out;
  }, selector);
}
