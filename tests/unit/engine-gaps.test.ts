// @vitest-environment jsdom
/*
 * Four things the first scenes needed: a block that stays lit, a sticker whose text changes between steps, a link with
 * several bends, and markers that do not sit on top of each other on a small stage.
 */
import { link, lit, resource } from "../../src/engine/builders";
import { geometryOf, stickerLayoutWidth } from "../../src/engine/bounds";
import { iso } from "../../src/engine/iso";
import { stickerText } from "../../src/engine/shapes";
import { rewind } from "../../src/engine/storyboard";
import { currentStickerFonts } from "../../src/engine/text";
import type { ActorView } from "../../src/engine/scene";
import { spread } from "../../src/client/lesson/stage/markers";
import { declarations } from "./helpers/css-source";

const NS = "http://www.w3.org/2000/svg";
const group = () => document.body.appendChild(document.createElementNS(NS, "svg")).appendChild(document.createElementNS(NS, "g")) as SVGGElement;
afterEach(() => document.body.replaceChildren());
const box = { at: { x: 0, y: 0, z: 0 }, size: { w: 1, d: 1, h: 1 } };

test("lit marks the actor, and scene.css draws a lit outline in the highlight colour at twice the weight", async () => {
  const g = resource(group(), { kind: "pod", ...box });
  lit(g, true);
  expect(g.hasAttribute("data-lit")).toBe(true);
  lit(g, false);
  expect(g.hasAttribute("data-lit")).toBe(false);
  const mod = "node:fs"; // variable specifier: no @types/node in this repo
  const fs = (await import(/* @vite-ignore */ mod)) as { readFileSync(p: string, enc: string): string };
  const css = declarations(fs.readFileSync("src/styles/scene.css", "utf8"), "src/styles/scene.css");
  const of = (selector: string, prop: string) => css.find((d) => d.selector === selector && d.prop === prop)?.value;
  expect(of(".scene [data-lit] > .box :is(.outline, .edges)", "stroke")).toBe("var(--lit)");
  expect(of(".scene [data-lit] > .box :is(.outline, .edges)", "stroke-width")).toBe("var(--stroke-lit-box)");
  // The highlight keeps 3:1 against the ground in both themes (WCAG non-text contrast).
  const src = fs.readFileSync("src/styles/scene.css", "utf8");
  const hex = (name: string) => new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`).exec(src)![1]!;
  const lum = (h: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  for (const theme of ["l", "d"]) {
    const [a, b] = [lum(hex(`lit-${theme}`)), lum(hex(`scene-ground-${theme}`))];
    expect((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), `lit on ground (${theme})`).toBeGreaterThanOrEqual(3);
  }
});

test("a sticker drawn with other titles is as wide as the widest, and stickerText writes title and lines", () => {
  const short = resource(group(), { kind: "pod", ...box, sticker: { title: "a", sub: ["x"], offset: [10, -30] } });
  const roomy = resource(group(), { kind: "pod", ...box, sticker: { title: "a", sub: ["x"], offset: [10, -30], alts: ["a much longer title"] } });
  const fonts = currentStickerFonts();
  const [s, r] = [geometryOf(short).stickers[0]!, geometryOf(roomy).stickers[0]!];
  expect(stickerLayoutWidth(r, fonts)).toBeGreaterThan(stickerLayoutWidth(s, fonts));
  expect(Number(roomy.querySelector(".sticker-face")!.getAttribute("width"))).toBeCloseTo(stickerLayoutWidth(r, fonts), 1);
  const sticker = roomy.querySelector(".sticker")!;
  stickerText(sticker, { title: "a much longer title", sub: ["y"] });
  expect(sticker.querySelector(".sticker-title")!.textContent).toBe("a much longer title");
  expect(sticker.querySelector(".sticker-sub")!.textContent).toBe("y");
  stickerText(sticker, { sub: [] });
  expect(sticker.querySelector(".sticker-title")!.textContent).toBe("a much longer title");
  expect(sticker.querySelector(".sticker-sub")!.textContent).toBe("");
});

test("a link takes several bends, in order", () => {
  const g = link(group(), [0, 0, 0], [3, 3, 0], { via: [[0, 2, 0], [3, 2, 0]] });
  const pts = g.querySelector("path")!.getAttribute("d")!.slice(1).split("L");
  expect(pts).toHaveLength(4);
  const [x, y] = iso(0, 2, 0);
  expect(pts[1]!.split(" ").map(Number)[0]).toBeCloseTo(x, 1);
  expect(pts[1]!.split(" ").map(Number)[1]).toBeCloseTo(y, 1);
  expect(link(group(), [0, 0, 0], [3, 3, 0], { via: [0, 2, 0] }).querySelector("path")!.getAttribute("d")!.split("L")).toHaveLength(3);
});

test("a rewind pulses an actor whose title or light changes", () => {
  type S = { word: string; on: boolean };
  const view = (s: S): Record<string, ActorView> => ({ tag: { o: 1, title: s.word }, lamp: { o: 1, lit: s.on } });
  expect(rewind(view, { word: "a", on: true }, { word: "b", on: false })).toMatchObject([
    { actor: "tag", action: "pulse", set: { word: "b" } },
    { actor: "lamp", action: "pulse", set: { on: false } },
  ]);
});

test("markers closer than their size move apart, stay near their anchors, and far ones do not move", () => {
  const anchors: [number, number][] = [[100, 100], [104, 102], [108, 98], [400, 400]];
  const out = spread(anchors, 1);
  const dist = (a: number[], b: number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!);
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) expect(dist(out[i]!, out[j]!), `${i}-${j}`).toBeGreaterThanOrEqual(24);
  out.forEach((p, i) => expect(dist(p, anchors[i]!)).toBeLessThanOrEqual(44.01));
  expect(out[3]).toEqual([400, 400]);
  // At twice the zoom the same anchors are twice as far apart on screen, so they need half the room.
  const zoomed = spread(anchors, 2);
  expect(dist(zoomed[0]!, zoomed[1]!)).toBeLessThan(dist(out[0]!, out[1]!));
});

test("markers at one anchor stay together: several wordings of one sticker show one at a time", () => {
  expect(spread([[10, 10], [10, 10], [10.2, 10]], 1)).toEqual([[10, 10], [10, 10], [10.2, 10]]);
});
