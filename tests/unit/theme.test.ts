// @vitest-environment jsdom
import { beforeEach, expect, test } from "vitest";
import { applyPref, readPref, savePref, THEME_KEY } from "../../src/theme/theme";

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
