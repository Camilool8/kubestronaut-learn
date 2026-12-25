// @vitest-environment jsdom
// @ts-expect-error node types are not installed; vitest runs in node
import { readFileSync } from "node:fs";
import baseAstro from "../../src/layouts/Base.astro?raw";
import { beforeEach, expect, test, vi } from "vitest";
import {
  applyPref,
  readPref,
  recolourEdges,
  savePref,
  setThemeColor,
  switchTheme,
  THEME_COLOR,
  THEME_KEY,
} from "../../src/theme/theme";

beforeEach(() => {
  document.head.innerHTML = '<meta name="color-scheme" content="light dark">';
  document.documentElement.removeAttribute("data-theme");
});

test("readPref", () => {
  expect(readPref(null)).toBe("system");
  expect(readPref({ getItem: () => "dark" })).toBe("dark");
  expect(readPref({ getItem: () => "light" })).toBe("light");
  expect(readPref({ getItem: () => "system" })).toBe("system");
  expect(readPref({ getItem: () => null })).toBe("system");
  expect(readPref({ getItem: () => "purple" })).toBe("system");
  expect(
    readPref({
      getItem: () => {
        throw new Error("blocked");
      },
    }),
  ).toBe("system");
});

test("applyPref", () => {
  const meta = () => document.querySelector('meta[name="color-scheme"]')!.getAttribute("content");
  applyPref(document, "dark");
  expect(meta()).toBe("dark");
  expect(document.documentElement.dataset.theme).toBe("dark");
  applyPref(document, "light");
  expect(meta()).toBe("light");
  expect(document.documentElement.dataset.theme).toBe("light");
  applyPref(document, "system");
  expect(meta()).toBe("light dark");
  expect(document.documentElement.hasAttribute("data-theme")).toBe(false);
});

test("savePref", () => {
  const calls: string[] = [];
  const storage = {
    setItem: (k: string, v: string) => calls.push(`set ${k}=${v}`),
    removeItem: (k: string) => calls.push(`remove ${k}`),
  };
  savePref(storage, "dark");
  savePref(storage, "system");
  expect(calls).toEqual([`set ${THEME_KEY}=dark`, `remove ${THEME_KEY}`]);
  expect(() => savePref(null, "dark")).not.toThrow();
  const bad = {
    setItem: () => {
      throw new Error("full");
    },
    removeItem: () => {
      throw new Error("full");
    },
  };
  expect(() => savePref(bad, "light")).not.toThrow();
  expect(() => savePref(bad, "system")).not.toThrow();
});

test("setThemeColor writes the meta content", () => {
  document.head.innerHTML = '<meta name="theme-color" content="#000000">';
  const content = () => document.querySelector('meta[name="theme-color"]')!.getAttribute("content");
  setThemeColor(document, "dark");
  expect(content()).toBe(THEME_COLOR.dark);
  setThemeColor(document, "light");
  expect(content()).toBe(THEME_COLOR.light);
  document.head.innerHTML = "";
  expect(() => setThemeColor(document, "dark")).not.toThrow();
});

test("switchTheme applies directly without the API or under reduced motion", () => {
  const apply = vi.fn();
  switchTheme(document, apply, false);
  expect(apply).toHaveBeenCalledTimes(1);
  const start = vi.fn();
  const doc = { startViewTransition: start } as unknown as Document;
  switchTheme(doc, apply, true);
  expect(apply).toHaveBeenCalledTimes(2);
  expect(start).not.toHaveBeenCalled();
});

test("switchTheme goes through startViewTransition otherwise", () => {
  const apply = vi.fn();
  const start = vi.fn((cb: () => void) => {
    cb();
    return { finished: Promise.resolve() };
  });
  const doc = { startViewTransition: start, documentElement: document.documentElement } as unknown as Document;
  switchTheme(doc, apply, false);
  expect(start).toHaveBeenCalledTimes(1);
  expect(apply).toHaveBeenCalledTimes(1);
});

test("THEME_COLOR equals the --bg token in tokens.css and the pre-paint script", () => {
  const css: string = readFileSync("src/styles/tokens.css", "utf8");
  const bg = (block: RegExp) => css.match(block)![1].match(/--bg:\s*(#[0-9a-fA-F]{6})/)![1].toLowerCase();
  expect(bg(/^:root\s*\{([\s\S]*?)^\}/m)).toBe(THEME_COLOR.light);
  expect(bg(/^:root\[data-theme="dark"\]\s*\{([\s\S]*?)^\}/m)).toBe(THEME_COLOR.dark);
  expect(bg(/prefers-color-scheme: dark\)\s*\{[^{]*\{([\s\S]*?)^\s*\}/m)).toBe(THEME_COLOR.dark);
  // The static meta tag also carries the light value, so look inside the pre-paint inline script itself.
  const prePaint = (baseAstro as string).match(/<script is:inline>([\s\S]*?)<\/script>/)?.[1] ?? "";
  expect(prePaint).toContain("ks-theme");
  expect(prePaint).toContain(THEME_COLOR.light);
  expect(prePaint).toContain(THEME_COLOR.dark);
});

test("switchTheme: a quick second switch keeps data-theme-fade until the latest transition finishes", async () => {
  const root = document.documentElement;
  root.removeAttribute("data-theme-fade");
  const finishers: Array<() => void> = [];
  const start = vi.fn((cb: () => void) => {
    cb();
    return { finished: new Promise<void>((r) => finishers.push(r)) };
  });
  const doc = { startViewTransition: start, documentElement: root } as unknown as Document;
  switchTheme(doc, () => {}, false);
  switchTheme(doc, () => {}, false);
  expect(root.hasAttribute("data-theme-fade")).toBe(true);
  finishers[0]();
  await Promise.resolve();
  await Promise.resolve();
  expect(root.hasAttribute("data-theme-fade")).toBe(true);
  finishers[1]();
  await Promise.resolve();
  await Promise.resolve();
  expect(root.hasAttribute("data-theme-fade")).toBe(false);
});

test("recolourEdges marks the page for two frames, then clears it", () => {
  const frames: (() => void)[] = [];
  recolourEdges(document, (cb) => frames.push(cb));
  const on = () => document.documentElement.hasAttribute("data-recolour");
  expect(on()).toBe(true);
  frames.shift()!();
  expect(on()).toBe(true);
  frames.shift()!();
  expect(on()).toBe(false);
  expect(frames).toEqual([]);
});
