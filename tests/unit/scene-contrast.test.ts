// @vitest-environment node
/*
 * Ink on every block face reaches 3:1 (WCAG non-text contrast) in both themes: the base faces and the muted
 * terminating-Pod faces, read straight from the tokens in scene.css so a new or changed colour cannot slip under it.
 *
 * The ink is drawn over the faces' overlays too (shapes.ts drawBox: the shade over both sides, the sheen over the
 * top, then the outline). Each overlay is a gradient from nothing to its peak, and the outline runs along the face's
 * whole edge, which reaches the peak: the shade's peak is the sides' bottom edge (the silhouette), the sheen's is the
 * top's back corner. So each face is held to 3:1 at both ends of its overlay: flat, and composited with the peak.
 */
import { BOX_KINDS, sceneDefs } from "../../src/engine/shapes";
import { declarations } from "./helpers/css-source";

/** Every `--name: #rrggbb;` hex token in scene.css (the first definition of each name). */
const tokens = new Map<string, string>();
/** Every `--name: rgba(r, g, b, a);` token in scene.css (the first definition of each name). */
const rgbaTokens = new Map<string, [number, number, number, number]>();
let sceneCss = "";
beforeAll(async () => {
  const mod = "node:fs"; // variable specifier: no @types/node in this repo
  const fs = (await import(/* @vite-ignore */ mod)) as { readFileSync(p: string, enc: string): string };
  const css = fs.readFileSync("src/styles/scene.css", "utf8");
  sceneCss = css;
  for (const m of css.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) if (!tokens.has(m[1]!)) tokens.set(m[1]!, m[2]!);
  for (const m of css.matchAll(/--([\w-]+):\s*rgba\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*\)\s*;/g))
    if (!rgbaTokens.has(m[1]!)) rgbaTokens.set(m[1]!, [Number(m[2]), Number(m[3]), Number(m[4]), Number(m[5])]);
});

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
/** `top` painted over `under` at its alpha (source-over in sRGB, as SVG composites). */
const over = (under: RGB, top: [number, number, number, number]): RGB =>
  under.map((v, i) => v * (1 - top[3]) + top[i]! * top[3]) as RGB;

/** Every box kind but the ghost (an outline only): each must have its own face colours. */
const FILLED = BOX_KINDS.filter((k) => k !== "ghost");

test("every box kind (shapes.ts BOX_KINDS) has its three face rules in scene.css", () => {
  // A kind is a `box--<kind>` face set: a kind added to BOX_KINDS without its rules would draw unfilled faces.
  for (const kind of FILLED) {
    for (const face of ["top", "left", "right"]) {
      expect(rule(`.scene .box--${kind} .face-${face}`), `${kind} ${face}`).toEqual({ fill: `var(--face-${kind}-${face})` });
    }
  }
});

test("scene.css defines ink and every face colour, base and muted, for both themes", () => {
  expect(tokens.get("ink-l")).toBeDefined();
  expect(tokens.get("ink-d")).toBeDefined();
  for (const kind of FILLED) {
    for (const face of ["top", "left", "right"]) {
      for (const theme of ["l", "d"]) expect(tokens.has(`face-${kind}-${face}-${theme}`), `${kind} ${face} ${theme}`).toBe(true);
    }
  }
  for (const kind of ["pod-old", "pod-new"]) {
    for (const face of ["top", "left", "right"]) {
      for (const theme of ["l", "d"]) expect(tokens.has(`face-${kind}-${face}-muted-${theme}`)).toBe(true);
    }
  }
});

test("each overlay runs from nothing to the peak scene.css sets per theme", () => {
  // sceneDefs: the shade fades in towards the bottom (its last stop is the peak), the sheen out from its first stop;
  // the other stop is fully transparent. The peak stop's attributes are only a fallback: scene.css paints it with
  // --shade-peak / --sheen-peak (a colour with its alpha, per theme) at stop-opacity 1.
  const defs = sceneDefs();
  const stops = (id: string) =>
    [...(new RegExp(`<linearGradient id="${id}"[^>]*>(.*?)</linearGradient>`).exec(defs)?.[1] ?? "").matchAll(/<stop ([^>]*)\/>/g)].map(
      (m) => Number(/stop-opacity="([\d.]+)"/.exec(m[1]!)?.[1]),
    );
  expect(stops("ks-shade")).toHaveLength(2);
  expect(stops("ks-shade")[0]).toBe(0);
  expect(stops("ks-sheen")).toHaveLength(2);
  expect(stops("ks-sheen")[1]).toBe(0);
  const rule = (selector: string) =>
    Object.fromEntries(declarations(sceneCss, "src/styles/scene.css").filter((d) => d.selector === selector).map((d) => [d.prop, d.value]));
  expect(rule(".scene #ks-shade stop:last-child")).toEqual({ "stop-color": "var(--shade-peak)", "stop-opacity": "1" });
  expect(rule(".scene #ks-sheen stop:first-child")).toEqual({ "stop-color": "var(--sheen-peak)", "stop-opacity": "1" });
  for (const theme of ["l", "d"]) {
    expect(rgbaTokens.get(`shade-peak-${theme}`)?.slice(0, 3), `shade-peak-${theme}`).toEqual([0, 0, 0]);
    expect(rgbaTokens.get(`sheen-peak-${theme}`)?.slice(0, 3), `sheen-peak-${theme}`).toEqual([255, 255, 255]);
  }
});

test("ink reaches 3:1 on every face token in both themes, flat and under the peak of its overlay", () => {
  const faces = [...tokens].filter(([name]) => /^face-.+-[ld]$/.test(name));
  expect(faces.length).toBeGreaterThanOrEqual(42);
  const low: string[] = [];
  for (const [name, hex] of faces) {
    const theme = name.slice(-1);
    const ink = rgb(tokens.get(`ink-${theme}`)!);
    const top = /-top(-muted)?-[ld]$/.test(name);
    const peak = rgbaTokens.get(`${top ? "sheen" : "shade"}-peak-${theme}`);
    expect(peak, `${top ? "sheen" : "shade"}-peak-${theme}`).toBeDefined();
    const flat = contrast(rgb(hex), ink);
    const under = contrast(over(rgb(hex), peak!), ink);
    if (flat < 3) low.push(`${name} flat ${flat.toFixed(2)}:1`);
    if (under < 3) low.push(`${name} under the ${top ? "sheen" : "shade"} ${under.toFixed(2)}:1`);
  }
  expect(low).toEqual([]);
});

/** A `var(--name)` colour of scene.css in one theme, from its `--name-l` / `--name-d` token. */
const themed = (value: string, theme: "l" | "d"): RGB => {
  const name = /^var\(--([\w-]+)\)$/.exec(value)?.[1];
  const hex = name && tokens.get(`${name}-${theme}`);
  if (!hex) throw new Error(`${value} is not a themed scene.css colour`);
  return rgb(hex);
};
const rule = (selector: string) =>
  Object.fromEntries(declarations(sceneCss, "src/styles/scene.css").filter((d) => d.selector === selector).map((d) => [d.prop, d.value]));

test("the runtime effects (builders.ts flow and spot) read on the ground: their rim reaches 3:1 in both themes", () => {
  // A spot's meaning is where its plate ends: the rim against the ground around it, and the plate against the ground.
  // A bead is a small dot: its ink against the ground, and its fill against its ink.
  const spot = rule(".scene .spot");
  const bead = rule(".scene .bead");
  for (const theme of ["l", "d"] as const) {
    const ground = rgb(tokens.get(`scene-ground-${theme}`)!);
    expect(contrast(themed(spot.stroke!, theme), ground), `spot rim on ground (${theme})`).toBeGreaterThanOrEqual(3);
    expect(contrast(themed(bead.stroke!, theme), ground), `bead ink on ground (${theme})`).toBeGreaterThanOrEqual(3);
    expect(contrast(themed(bead.fill!, theme), ground), `bead fill on ground (${theme})`).toBeGreaterThanOrEqual(3);
  }
  // Neither may hide what is under it with a filter or a mask (the scene rule).
  for (const r of [spot, bead]) expect(Object.keys(r).filter((p) => p === "filter" || p === "mask")).toEqual([]);
});
