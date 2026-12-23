// @vitest-environment node
/*
 * Ink on every block face reaches 3:1 (WCAG non-text contrast) in both themes: the base faces and the muted
 * terminating and succeeded Pod faces, read straight from the tokens in scene.css so a new or changed colour cannot slip under it.
 *
 * The ink is drawn over the faces' overlays too (shapes.ts drawBox: the shade over both sides, the sheen over the
 * top, then the outline). Each overlay is a gradient from nothing to its peak, and the outline runs along the face's
 * whole edge, which reaches the peak: the shade's peak is the sides' bottom edge (the silhouette), the sheen's is the
 * top's back corner. So each face is held to 3:1 at both ends of its overlay: flat, and composited with the peak.
 */
import { LINK_STYLES } from "../../src/engine/builders";
import { TERMINATING_OPACITY } from "../../src/engine/motion";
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
  // The edge tokens live in learn.css: the lessons' scenes and the home page's hero share them.
  for (const m of fs.readFileSync("src/styles/learn.css", "utf8").matchAll(/--(edge-[ld]):\s*(#[0-9a-fA-F]{6})\s*;/g)) tokens.set(m[1]!, m[2]!);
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
  for (const kind of ["pod", "pod-alt"]) {
    for (const face of ["top", "left", "right"]) {
      for (const theme of ["l", "d"]) expect(tokens.has(`face-${kind}-${face}-muted-${theme}`), `${kind} ${face} muted ${theme}`).toBe(true);
    }
  }
});

test("every kind's top face is lighter than its left face in both themes (light from above)", () => {
  const dark: string[] = [];
  for (const kind of FILLED) {
    for (const theme of ["l", "d"]) {
      const top = luminance(rgb(tokens.get(`face-${kind}-top-${theme}`)!));
      const left = luminance(rgb(tokens.get(`face-${kind}-left-${theme}`)!));
      if (!(top > left)) dark.push(`${kind} ${theme}`);
    }
  }
  expect(dark).toEqual([]);
});

test("ink reaches 3:1 on the ground in both themes (the ink outline is each block's boundary)", () => {
  for (const theme of ["l", "d"]) {
    const ink = rgb(tokens.get(`ink-${theme}`)!);
    const ground = rgb(tokens.get(`scene-ground-${theme}`)!);
    expect(contrast(ink, ground), `ink on ground (${theme})`).toBeGreaterThanOrEqual(3);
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

/**
 * The carried kinds (a chip, a credential) are light in both themes, so that a small carried thing stands out; nothing
 * is drawn on them in ink, only in edge (their outline, a hole, a glyph).
 */
const CARRIED = /^face-(chip|credential)-/;

test("the carried kinds keep 3:1 against the edge on every face, and their top against the ground, in both themes", () => {
  const faces = [...tokens].filter(([name]) => /-[ld]$/.test(name) && CARRIED.test(name));
  expect(faces).toHaveLength(12);
  const low: string[] = [];
  for (const [name, hex] of faces) {
    const theme = name.slice(-1);
    const top = /-top-[ld]$/.test(name);
    const peak = rgbaTokens.get(`${top ? "sheen" : "shade"}-peak-${theme}`)!;
    const edge = rgb(tokens.get(`edge-${theme}`)!);
    for (const [where, face] of [["flat", rgb(hex)], ["under its overlay", over(rgb(hex), peak)]] as const) {
      const c = contrast(face, edge);
      if (c < 3) low.push(`${name} ${where}: ${c.toFixed(2)}:1 against the edge`);
    }
    if (theme === "d" && top) {
      const c = contrast(rgb(hex), rgb(tokens.get("scene-ground-d")!));
      if (c < 3) low.push(`${name}: ${c.toFixed(2)}:1 against the ground`);
    }
  }
  expect(low).toEqual([]);
});

test("ink reaches 3:1 on every face token in both themes, flat and under the peak of its overlay", () => {
  const faces = [...tokens].filter(([name]) => /^face-.+-[ld]$/.test(name) && !CARRIED.test(name));
  expect(faces.length).toBeGreaterThanOrEqual(66);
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

/** The declarations of every rule whose selector list names `selector` (as written: `a, b { }` counts for both). */
const ruleFor = (selector: string) =>
  Object.fromEntries(
    declarations(sceneCss, "src/styles/scene.css")
      .filter((d) => d.selector.split(",").map((s) => s.trim().replace(/\s+/g, " ")).includes(selector))
      .map((d) => [d.prop, d.value]),
  );

test("every status light's edge reads: light fill vs ink, dark fill vs both base Pod left faces, at 3:1", () => {
  // The light sits on the Pod's front (left) face. In the light theme its 1px ink edge is what separates it, so the
  // fill must read against the ink; in the dark theme the ink is light, so the fill must read against the face itself.
  // `pending` and `terminating` are hollow (ground-filled), `succeeded` is a solid ink dot: no fill colour to judge.
  const base = ruleFor(".scene .status-light");
  const fill = (state: string) => ruleFor(`.scene .status-light[data-status="${state}"]`).fill ?? base.fill!;
  expect(fill("pending")).toBe("var(--scene-ground)");
  expect(fill("terminating")).toBe("var(--scene-ground)");
  expect(fill("succeeded")).toBe("var(--ink)");
  const judged = ["starting", "ready", "failed"];
  expect(judged.map(fill)).toEqual(["var(--status-starting)", "var(--status-ready)", "var(--status-failed)"]);
  const low: string[] = [];
  for (const state of judged) {
    const onInk = contrast(themed(fill(state), "l"), rgb(tokens.get("ink-l")!));
    if (onInk < 3) low.push(`${state} light vs ink ${onInk.toFixed(2)}`);
    for (const face of ["face-pod-left-d", "face-pod-alt-left-d"]) {
      const onFace = contrast(themed(fill(state), "d"), rgb(tokens.get(face)!));
      if (onFace < 3) low.push(`${state} dark vs ${face} ${onFace.toFixed(2)}`);
    }
  }
  expect(low).toEqual([]);
  // The ring carries the state too, so it is never hue alone: dashed while waiting, dotted while going, solid at rest.
  const dash = (state: string) => ruleFor(`.scene .status-ring[data-status="${state}"]`)["stroke-dasharray"] ?? "none";
  expect(["pending", "starting", "ready", "terminating", "succeeded", "failed"].map(dash)).toEqual(["3 3", "3 3", "none", "1 3", "none", "none"]);
});

test("each link style has its own dash, or an arrowhead", () => {
  const dash = { owner: "1 7", selector: "6 3", mount: "none", call: "none" } as const;
  // A mount and a call are both solid: the call is thinner and is the only one with an arrowhead.
  expect(ruleFor(".scene .call-link")["stroke-width"]).toBe("var(--stroke-label)");
  expect(ruleFor(".scene .call-head").fill).toBe("var(--ink)");
  expect(Object.keys(dash)).toEqual([...LINK_STYLES]);
  for (const style of LINK_STYLES) {
    const r = ruleFor(`.scene .${style}-link`);
    expect(r.stroke, style).toBe("var(--ink)");
    expect(r.fill, style).toBe("none");
    expect(r["stroke-dasharray"] ?? "none", style).toBe(dash[style]);
  }
  expect(ruleFor(".scene .selector-link")["stroke-width"]).toBe("var(--stroke-label)");
  expect(ruleFor(".scene .selector-link")["stroke-linecap"]).toBe("butt");
  expect(ruleFor(".scene .mount-link")["stroke-width"]).toBe("var(--stroke-mark)");
  expect(ruleFor(".scene .mount-link")["stroke-linecap"]).toBe("round");
  expect(ruleFor(".scene .mount-link")["stroke-linejoin"]).toBe("round");
});

test("a strike reads against its casing at 3:1, faded with a terminating Pod and at full strength on a failed one", () => {
  // Each strike lies on a casing a hair wider on each side, in the ground colour, so it reads whatever face it crosses.
  // A terminating Pod fades as a whole (TERMINATING_OPACITY on the actor), so strike and casing are both composited
  // over what lies behind the Pod: the ground, a ReplicaSet slab's top, a Node's top.
  const casing = ruleFor(".scene .strike-casing");
  expect(ruleFor(".scene .strike-back-casing")).toEqual(casing);
  expect(casing.stroke).toBe("var(--scene-ground)");
  expect(casing["stroke-width"]).toBe("var(--stroke-strike-casing)");
  expect(casing["stroke-linecap"]).toBe("round");
  // Left out of rendering until shown (not transparent): a hidden casing must not grow the Pod's painted bounds.
  expect(casing.display).toBe("none");
  expect(casing.opacity).toBeUndefined();
  const width = declarations(sceneCss, "src/styles/scene.css").find((d) => d.prop === "--stroke-strike-casing")?.value;
  expect(width).toBe("calc(var(--stroke-strike) + 2 * var(--stroke-hair))");
  expect(ruleFor(".scene .strike").stroke).toBe("var(--ink)");
  // Each casing shows exactly when its strike does.
  for (const [strike, shown] of [
    [".scene .is-terminating .strike", true],
    [".scene .is-failed .strike", true],
    [".scene .is-failed .strike-back", true],
    [".scene .is-terminating .strike-back", false],
  ] as const) {
    expect(ruleFor(strike).opacity, strike).toBe(shown ? "1" : undefined);
    expect(ruleFor(`${strike}-casing`).display, `${strike}-casing`).toBe(shown ? "inline" : undefined);
  }
  const mix = (top: RGB, under: RGB, a: number): RGB => over(under, [...top, a] as [number, number, number, number]);
  const low: string[] = [];
  for (const theme of ["l", "d"] as const) {
    const ink = rgb(tokens.get(`ink-${theme}`)!);
    const ground = rgb(tokens.get(`scene-ground-${theme}`)!);
    for (const behind of ["scene-ground", "face-set-top", "face-node-top"]) {
      const bg = rgb(tokens.get(`${behind}-${theme}`)!);
      for (const a of [TERMINATING_OPACITY, 1]) {
        const c = contrast(mix(ink, bg, a), mix(ground, bg, a));
        if (c < 3) low.push(`${theme} over ${behind} at ${a}: ${c.toFixed(2)}`);
      }
    }
  }
  expect(low).toEqual([]);
});

/*
 * Foundation rule, "Edges and ink" (docs/visual-vocabulary.md): the outline of every solid thing is the edge, the
 * darkest thing in the drawing in both themes; marks that carry meaning are ink, light on dark. A pale edge in dark
 * mode turns solid blocks into wireframes.
 */
test("the edge is darker than the ground and every face, in both themes", () => {
  for (const theme of ["l", "d"] as const) {
    const edge = luminance(rgb(tokens.get(`edge-${theme}`)!));
    expect(edge, `ground ${theme}`).toBeLessThan(luminance(rgb(tokens.get(`scene-ground-${theme}`)!)));
    for (const [name, hex] of tokens) {
      if (!name.startsWith("face-") || !name.endsWith(`-${theme}`)) continue;
      expect(edge, name).toBeLessThan(luminance(rgb(hex)));
    }
  }
  // In dark mode the ink is the light one and the edge the dark one: they are never the same colour there.
  expect(luminance(rgb(tokens.get("ink-d")!))).toBeGreaterThan(0.5);
  expect(luminance(rgb(tokens.get("edge-d")!))).toBeLessThan(0.02);
});

test("solid things are outlined in edge; marks are drawn in ink", () => {
  // `rule` matches a selector as written (these two hold a comma inside :is(), which `ruleFor` would split on).
  expect(rule(".scene .box :is(.outline, .edges)").stroke).toBe("var(--edge)");
  expect(rule(".scene .box--ghost :is(.outline, .edges)").stroke).toBe("var(--ink)");
  for (const sel of [".scene .sticker-face", ".scene .stamp-face", ".scene .stamp-inner"]) expect(ruleFor(sel).stroke, sel).toBe("var(--edge)");
  expect(ruleFor(".scene .sticker-shadow").fill).toBe("var(--edge)");
  for (const sel of [".scene .sticker line", ".scene .sticker-dot", ".scene .status-ring", ".scene .strike"])
    expect(ruleFor(sel).stroke, sel).toBe("var(--ink)");
  for (const theme of ["l", "d"]) expect(sceneCss).toContain(`--edge: var(--edge-${theme});`);
  expect(sceneCss).toContain("--edge: light-dark(var(--edge-l), var(--edge-d));");
});
