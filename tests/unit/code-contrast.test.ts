// @vitest-environment node
/*
 * The code panel's syntax colours (learn.css --code-*) and its plain text (--machine-text) each reach 4.5:1 on the
 * panel (--machine-surface), on a live line's tint over the panel, and on a dimmed line (the text at the dim opacity
 * over the panel). The tint and the opacity are read from CodePanel.astro's own rules, so changing either re-checks
 * every colour. The panel is dark in both themes, so one set of colours serves both.
 */
import { cssSources, declarations, type Declaration } from "./helpers/css-source";

type RGB = [number, number, number];
const rgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
const luminance = (c: RGB) => {
  const [r, g, b] = c.map((v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: RGB, b: RGB) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};
/** `top` at `alpha` over `under` (source-over in sRGB, as the browser composites). */
const over = (under: RGB, top: RGB, alpha: number): RGB => under.map((v, i) => v * (1 - alpha) + top[i]! * alpha) as RGB;

const sources = cssSources();
const decls = (file: string): Declaration[] => sources.filter((s) => s.file === file).flatMap((s) => declarations(s.css, s.file));
const hexToken = (file: string, name: string): string => {
  const d = decls(file).find((x) => x.prop === name);
  expect(d, `${name} in ${file}`).toBeDefined();
  expect(d!.value, `${name} is a #rrggbb colour`).toMatch(/^#[0-9a-fA-F]{6}$/);
  return d!.value;
};

const PANEL = "src/components/CodePanel.astro";
const panel = decls(PANEL);
const surface = rgb(hexToken("src/styles/tokens.css", "--machine-surface"));
const text = hexToken("src/styles/tokens.css", "--machine-text");
const codeTokens = decls("src/styles/learn.css").filter((d) => d.prop.startsWith("--code-"));

const tintDecl = panel.find((d) => d.selector === "li.is-hl" && d.prop === "background");
const tintMatch = /^rgba\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*\)$/.exec(tintDecl?.value ?? "");
const dimDecl = panel.find((d) => d.selector === ".code:has(li.is-hl) li:not(.is-hl) .line" && d.prop === "opacity");

test("the panel's live tint and dim opacity are where this test reads them", () => {
  expect(tintMatch, "li.is-hl background: rgba(...)").not.toBeNull();
  expect(Number(dimDecl?.value), "the dimmed lines' opacity").toBeGreaterThan(0);
});

test("learn.css defines the seven code colours", () => {
  expect(codeTokens.map((d) => d.prop).sort()).toEqual(
    ["--code-anchor", "--code-comment", "--code-dash", "--code-doc", "--code-key", "--code-literal", "--code-string"].sort(),
  );
});

describe("every code colour reads at 4.5:1", () => {
  const tint = over(surface, [Number(tintMatch![1]), Number(tintMatch![2]), Number(tintMatch![3])], Number(tintMatch![4]));
  const dim = Number(dimDecl!.value);
  const colours: [string, string][] = [...codeTokens.map((d): [string, string] => [d.prop, d.value]), ["--machine-text", text]];
  test.each(colours)("%s (%s) on the panel, on the live tint and dimmed", (name, value) => {
    expect(value, `${name} is a #rrggbb colour`).toMatch(/^#[0-9a-fA-F]{6}$/);
    const c = rgb(value);
    expect(contrast(c, surface), `${name} on the panel`).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c, tint), `${name} on the live tint`).toBeGreaterThanOrEqual(4.5);
    expect(contrast(over(surface, c, dim), surface), `${name} dimmed to ${dim}`).toBeGreaterThanOrEqual(4.5);
  });
});

/** OKLab (Ottosson) of an sRGB colour, ×100 so a difference reads in the usual ΔE units. */
const oklab = (c: RGB): number[] => {
  const [r, g, b] = c.map((v) => {
    const x = v / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  }) as RGB;
  const [l, m, s] = [
    0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b,
    0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b,
    0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b,
  ].map(Math.cbrt) as RGB;
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ].map((v) => v * 100);
};
const deltaE = (a: RGB, b: RGB) => Math.hypot(...oklab(a).map((v, i) => v - oklab(b)[i]!));
/**
 * The owner's complaint was grey text: a token must look coloured next to plain text, on a dimmed line too. The first
 * key colour (#aac9fd, the text's own hue) was 4.0 from the text dimmed and read as grey; every colour now clears 6.
 */
const MIN_DELTA_E = 6;

test.each(codeTokens.map((d): [string, string] => [d.prop, d.value]))("%s (%s) stands apart from plain text, full and dimmed", (name, value) => {
  const dim = Number(dimDecl!.value);
  const [c, t] = [rgb(value), rgb(text)];
  expect(deltaE(c, t), `${name} vs --machine-text`).toBeGreaterThanOrEqual(MIN_DELTA_E);
  expect(deltaE(over(surface, c, dim), over(surface, t, dim)), `${name} vs --machine-text, dimmed`).toBeGreaterThanOrEqual(MIN_DELTA_E);
});

test("every .tok-* rule in the code panel sets only its colour, from a --code-* token", () => {
  const rules = panel.filter((d) => d.selector.includes(".tok-"));
  const kinds = new Set(rules.map((d) => /\.tok-([a-z]+)/.exec(d.selector)![1]));
  expect([...kinds].sort()).toEqual(["anchor", "comment", "dash", "doc", "key", "literal", "string"]);
  for (const d of rules) {
    expect(d.prop, d.selector).toBe("color");
    expect(d.value, d.selector).toMatch(/^var\(--code-[a-z]+\)$/);
  }
});

/** tokens.css's own block for a theme: the first one is light, the next one is the dark theme a reader chooses. */
const theme = (selector: string) => new Map(decls("src/styles/tokens.css").filter((d) => d.selector === selector).map((d) => [d.prop, d.value]));
const SYNTAX = ["key", "string", "number", "comment", "flag", "variable"];

describe.each([":root", ':root[data-theme="dark"]'])("code on the page, %s", (selector) => {
  const tokens = theme(selector);
  test.each(SYNTAX)("--syntax-%s reads at 4.5:1 in a command box, and is not the text's colour", (name) => {
    const [c, box, plain] = [`--syntax-${name}`, "--surface-raised", "--text"].map((t) => rgb(tokens.get(t)!)) as [RGB, RGB, RGB];
    expect(contrast(c, box)).toBeGreaterThanOrEqual(4.5);
    expect(deltaE(c, plain)).toBeGreaterThanOrEqual(MIN_DELTA_E);
  });
});

test("a manifest has the same colours in the code panel and, in the dark theme, in Try it", () => {
  const dark = theme(':root[data-theme="dark"]');
  const pairs = { key: "key", string: "string", literal: "number", comment: "comment", dash: "flag", doc: "flag", anchor: "variable" };
  for (const [code, syntax] of Object.entries(pairs)) {
    expect(hexToken("src/styles/learn.css", `--code-${code}`), code).toBe(dark.get(`--syntax-${syntax}`));
  }
});
