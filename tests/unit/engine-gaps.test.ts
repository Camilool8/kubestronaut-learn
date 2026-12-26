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
import { separate } from "../../src/client/lesson/stage/slides";
import { container, pod } from "../../src/engine/builders";
import { cloud, loopGlyph, note, shieldGlyph, slotsGlyph, splitGlyph, switchGlyph, tickGlyph } from "../../src/engine/outlines";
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
  // Each bend is a rounded turn about its point, in order.
  const bends = (el: Element) => [...el.querySelector("path")!.getAttribute("d")!.matchAll(/Q(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  const at = [iso(0, 2, 0), iso(3, 2, 0)];
  expect(bends(g)).toHaveLength(2);
  bends(g).forEach((p, i) => p.forEach((v, k) => expect(v).toBeCloseTo(at[i]![k]!, 1)));
  expect(bends(link(group(), [0, 0, 0], [3, 3, 0], { via: [0, 2, 0] }))).toHaveLength(1);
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

describe("separate: the stickers of one picture keep apart", () => {
  const area = { x: 0, y: 0, w: 400, h: 300 };
  const apart = (a: { x: number; y: number; w: number; h: number }, b: typeof a) => a.x + a.w <= b.x + 0.5 || b.x + b.w <= a.x + 0.5 || a.y + a.h <= b.y + 0.5 || b.y + b.h <= a.y + 0.5;
  const move = (b: { x: number; y: number; w: number; h: number }, [x, y]: [number, number]) => ({ ...b, x: b.x + x, y: b.y + y });

  test("overlapping boxes part, stay inside the frame, and a lone one does not move", () => {
    const boxes = [{ x: 100, y: 100, w: 80, h: 30 }, { x: 120, y: 110, w: 80, h: 30 }, { x: 0, y: 0, w: 50, h: 30 }];
    const dots: [number, number][] = [[10, 290], [390, 290], [200, 290]];
    const out = separate(boxes, [[0, 1], [0, 2], [1, 2]], dots, area, 6).map((d, i) => move(boxes[i]!, d));
    expect(apart(out[0]!, out[1]!)).toBe(true);
    expect(out[2]).toEqual(boxes[2]);
    for (const b of out) expect(b.x >= 0 && b.y >= 0 && b.x + b.w <= 400 && b.y + b.h <= 300).toBe(true);
  });

  test("boxes that never show together may overlap; a box leaves a block of its own picture", () => {
    const boxes = [{ x: 100, y: 100, w: 80, h: 30 }, { x: 100, y: 100, w: 80, h: 30 }];
    const dots: [number, number][] = [[10, 290], [390, 290]];
    expect(separate(boxes, [], dots, area, 6)).toEqual([[0, 0], [0, 0]]);
    const block = { x: 120, y: 90, w: 60, h: 60 };
    const [d] = separate(boxes, [], dots, area, 6, [[0, block]]);
    expect(apart(move(boxes[0]!, d!), block)).toBe(true);
  });
});

test("a container has ribbed sides, and a Pod that differs has a band: neither is told apart by hue alone", () => {
  expect(container(group(), box).querySelector(".ribs")!.getAttribute("d")!.split("M").length).toBeGreaterThan(5);
  expect(pod(group(), { kind: "pod-alt", at: box.at }).querySelector(".band")).not.toBeNull();
  expect(pod(group(), { kind: "pod", at: box.at }).querySelector(".band")).toBeNull();
});

test("every sign and outline is a closed shape inside its own size", () => {
  const inside = (ring: [number, number][], w: number, d: number, slack = 0.12) => ring.every(([x, y]) => x >= -slack * w && y >= -slack * d && x <= w * (1 + slack) && y <= d * (1 + slack));
  for (const ring of [...slotsGlyph(1), ...loopGlyph(1), ...splitGlyph(1), ...tickGlyph(1), ...shieldGlyph(1), ...switchGlyph(1, true), ...switchGlyph(1, false)]) expect(ring.length > 3 && inside(ring, 1, 1)).toBe(true);
  expect(slotsGlyph(1)).toHaveLength(7); // four places, three of them hollow
  expect(switchGlyph(1, true)).not.toEqual(switchGlyph(1, false));
  const sky = cloud(3);
  expect(inside(sky.ring, sky.w, sky.d, 0.25)).toBe(true);
  const paper = note(2);
  expect([paper.ring, ...paper.marks].every((r) => inside(r, paper.w, paper.d, 0))).toBe(true);
});

test("a call ends in an arrowhead at the receiver", () => {
  const g = link(group(), [0, 0, 0], [3, 0, 0], { style: "call" });
  const head = g.querySelector(".call-head")!.getAttribute("d")!.slice(1, -1).split("L").map((p) => p.split(" ").map(Number));
  const [x, y] = iso(3, 0, 0);
  // Its rounded tip reaches the receiver's end of the line, and the line stops inside the head.
  expect(Math.min(...head.map((p) => Math.hypot(p[0]! - x, p[1]! - y)))).toBeLessThan(1);
  const end = g.querySelector(".call-link")!.getAttribute("d")!.split("L").at(-1)!.split(" ").map(Number);
  expect(Math.hypot(end[0]! - x, end[1]! - y)).toBeCloseTo(8, 1);
});
