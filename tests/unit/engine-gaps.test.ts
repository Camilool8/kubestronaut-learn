// @vitest-environment jsdom
/*
 * Four things the first scenes needed: a block that stays lit, a sticker whose text changes between steps, a link with
 * several bends, and markers that do not sit on top of each other on a small stage.
 */
import { caption, link, lit, resource, stamp } from "../../src/engine/builders";
import { geometryOf, stickerLayoutWidth } from "../../src/engine/bounds";
import { iso } from "../../src/engine/iso";
import { stickerText } from "../../src/engine/shapes";
import { rewind } from "../../src/engine/storyboard";
import { currentStickerFonts } from "../../src/engine/text";
import type { ActorView } from "../../src/engine/scene";
import { spread } from "../../src/client/lesson/stage/markers";
import { createSlides, separate } from "../../src/client/lesson/stage/slides";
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

  /** The largest share of a block that a box hides. */
  const hides = (b: { x: number; y: number; w: number; h: number }, blocks: readonly (typeof b)[]) =>
    Math.max(...blocks.map((r) => (Math.max(0, Math.min(b.x + b.w, r.x + r.w) - Math.max(b.x, r.x)) * Math.max(0, Math.min(b.y + b.h, r.y + r.h) - Math.max(b.y, r.y))) / (r.w * r.h)));

  test("a box pushed out of one block onto the next goes round them, and stays near its anchor", () => {
    const boxes = [{ x: 160, y: 150, w: 120, h: 40 }, { x: 260, y: 60, w: 120, h: 40 }];
    const blocks = [{ x: 160, y: 90, w: 50, h: 50 }, { x: 220, y: 170, w: 50, h: 50 }, { x: 80, y: 40, w: 50, h: 50 }];
    const out = separate(boxes, [[0, 1]], [[185, 90], [245, 220]], area, 6, blocks.map((b) => [0, b] as const)).map((d, i) => move(boxes[i]!, d));
    expect(hides(out[0]!, blocks)).toBe(0);
    expect(apart(out[0]!, out[1]!)).toBe(true);
    expect(out[0]!.x).toBeLessThan(185); // right above its anchor at 185, 90
    expect(out[0]!.y + out[0]!.h).toBeGreaterThan(70);
  });

  test("two labels among three blocks never end on a block or on each other, wherever they start", () => {
    let seed = 7;
    const upTo = (n: number) => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return Math.floor(((seed / 2147483648) * n) / 10) * 10;
    };
    for (let k = 0; k < 1500; k++) {
      const boxes = [0, 1].map(() => ({ x: upTo(280), y: upTo(250), w: 120, h: 40 }));
      const blocks = [0, 1, 2].map(() => ({ x: upTo(350), y: upTo(250), w: 50, h: 50 }));
      const dots: [number, number][] = [[blocks[0]!.x + 25, blocks[0]!.y], [blocks[1]!.x + 25, blocks[1]!.y + 50]];
      const out = separate(boxes, [[0, 1]], dots, area, 6, [0, 1].flatMap((i) => blocks.map((b) => [i, b] as const))).map((d, i) => move(boxes[i]!, d));
      const picture = JSON.stringify({ boxes, blocks });
      expect(apart(out[0]!, out[1]!), picture).toBe(true);
      for (const b of out) {
        expect(hides(b, blocks), picture).toBeLessThanOrEqual(0.25);
        expect(b.x >= 0 && b.y >= 0 && b.x + b.w <= 400 && b.y + b.h <= 300, picture).toBe(true);
      }
    }
  });

  /** Two labels of 150 by 50, each about one of two blocks of 60 (its dot is the middle of the top edge). */
  const two = (at: [number, number][], corners: [number, number][]) => {
    const boxes = at.map(([x, y]) => ({ x, y, w: 150, h: 50 }));
    const blocks = corners.map(([x, y]) => ({ x, y, w: 60, h: 60 }));
    const dots = blocks.map((b): [number, number] => [b.x + 30, b.y]);
    const pairs = boxes.flatMap((_, i) => blocks.map((b) => [i, b] as const));
    return { blocks, dots, placed: separate(boxes, [[0, 1]], dots, area, 9, pairs).map((d, i) => move(boxes[i]!, d)) };
  };

  test("a place that is only free with less air is better than a part of an object", () => {
    const { blocks, placed } = two([[70, 130], [170, 0]], [[240, 30], [120, 30]]);
    for (const b of placed) expect(hides(b, blocks)).toBe(0);
  });

  test("a stuck box does not go where its line would run under another label", () => {
    const { dots, placed } = two([[60, 60], [80, 20]], [[180, 190], [110, 70]]);
    // The first label's line goes down from its right end; the second label stays clear of it.
    const from = placed[0]!.x + placed[0]!.w;
    const lowest = Math.max(from, dots[0]![0]);
    expect(placed[1]!.x).toBeGreaterThan(lowest);
  });

  test("when it must hide a part of an object, it leaves the top, where the icon is", () => {
    const block = { x: 0, y: 0, w: 100, h: 100 };
    const boxes = [{ x: 0, y: 10, w: 100, h: 60 }];
    const [d] = separate(boxes, [], [[50, 100]], block, 6, [[0, block]]);
    expect(d![1]).toBeCloseTo(30);
  });

  test("a box that only touches the corner of a block stays with its anchor", () => {
    const boxes = [{ x: 60, y: 185, w: 90, h: 40 }, { x: 100, y: 0, w: 200, h: 60 }];
    const plate = { x: 100, y: 100, w: 120, h: 100 };
    const out = separate(boxes, [[0, 1]], [[160, 200], [160, 100]], { ...area, h: 226 }, 6, [[0, plate], [0, { x: 0, y: 100, w: 94, h: 80 }], [0, { x: 226, y: 100, w: 174, h: 126 }]]).map((d, i) => move(boxes[i]!, d));
    expect(Math.hypot(out[0]!.x - boxes[0]!.x, out[0]!.y - boxes[0]!.y)).toBeLessThan(30);
  });

  test("a stuck box prefers the open floor to a plate, which it may lie on", () => {
    const boxes = [{ x: 160, y: 150, w: 120, h: 40 }];
    const blocks = [{ x: 160, y: 90, w: 50, h: 50 }, { x: 220, y: 170, w: 50, h: 50 }];
    const place = (plates: { x: number; y: number; w: number; h: number }[]) => move(boxes[0]!, separate(boxes, [], [[185, 90]], area, 6, blocks.map((b) => [0, b] as const), plates.map((p) => [0, p] as const))[0]!);
    const plate = { x: 100, y: 0, w: 200, h: 88 };
    expect(hides(place([]), [plate])).toBeGreaterThan(0.2);
    expect(hides(place([plate]), [plate])).toBeLessThan(0.05);
    expect(hides(place([plate]), blocks)).toBeLessThanOrEqual(0.25);
  });

  test("a box stays on a corner of its object rather than draw its line through the object", () => {
    // At the top edge, with a neighbour on its left: the only free floor is under the object.
    const object = { x: 160, y: 40, w: 70, h: 60 };
    const boxes = [{ x: 205, y: 0, w: 190, h: 60 }, { x: 0, y: 0, w: 150, h: 60 }];
    const out = separate(boxes, [[0, 1]], [[195, 40], [40, 100]], area, 6, [[0, object]]).map((d, i) => move(boxes[i]!, d));
    expect(out[0]!.y).toBeLessThan(40);
  });

  test("with no free place it covers as little as it can, and stays inside the frame", () => {
    const tight = { x: 0, y: 0, w: 100, h: 60 };
    const [d] = separate([{ x: 10, y: 15, w: 80, h: 30 }], [], [[50, 30]], tight, 6, [[0, { x: 5, y: 5, w: 90, h: 50 }]]);
    const out = move({ x: 10, y: 15, w: 80, h: 30 }, d!);
    expect(out.x >= 0 && out.y >= 0 && out.x + out.w <= 100 && out.y + out.h <= 60).toBe(true);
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

test("a label keeps off a stamp at the size a small stage draws it", () => {
  // The label starts just right of the stamp: free of it at its own size, on it once the stamp has grown to the right.
  const place = (boost: number) => {
    const root = group();
    const seal = stamp(root, { at: [0, 0, 0], text: "Pending" });
    const o = geometryOf(seal).object!;
    const label = caption(root, { title: "node-2", anchor: [6, -6, 0], offset: [0, 40] });
    const face = label.querySelector(".sticker-face")!;
    const dot = label.querySelector(".sticker-dot")!;
    // Drawn where the test needs it, whatever the text measures here.
    face.setAttribute("x", String(o.x + o.w + 4));
    face.setAttribute("y", String(o.y));
    face.setAttribute("width", "60");
    face.setAttribute("height", String(o.h));
    dot.setAttribute("cx", String(o.x + o.w + 90));
    dot.setAttribute("cy", String(o.y + 60));
    label.setAttribute("data-actor", "label");
    const objects = new Map([["seal", seal], ["label", label]]);
    createSlides([label.querySelector<SVGGElement>(".sticker") ?? label], [["seal", "label"]], objects, () => boost).all({ x: -400, y: -400, w: 800, h: 800 }, 1, 1);
    const [dx, dy] = /translate\((\S+) (\S+)\)/.exec(face.getAttribute("transform") ?? "")?.slice(1).map(Number) ?? [0, 0];
    const at = { x: o.x + o.w + 4 + dx!, y: o.y + dy!, w: 60, h: o.h };
    const drawn = { x: o.x, y: o.y + (o.h * (1 - boost)) / 2, w: o.w * boost, h: o.h * boost };
    const w = Math.min(at.x + at.w, drawn.x + drawn.w) - Math.max(at.x, drawn.x);
    const h = Math.min(at.y + at.h, drawn.y + drawn.h) - Math.max(at.y, drawn.y);
    return { moved: Math.hypot(dx!, dy!), hides: w > 0 && h > 0 ? (w * h) / (drawn.w * drawn.h) : 0 };
  };
  expect(place(1).moved).toBe(0);
  expect(place(2).hides).toBe(0);
});
