// @vitest-environment jsdom
/*
 * The camera frames a step from geometry the shape primitives declare and from canvas text widths, with no measuring
 * copy (foundation-grade Task 9). The fixtures were captured by scripts/capture-4-4-frames.mjs from commit 8b1cf8e (the
 * measuring copy's getBBox union at 1440x900): 4-4-frames.json at label scale 1, 4-4-measure.json the sticker fonts, the
 * widths a 2D canvas gives for every sticker text in them, and the frames at the stage's own label scale.
 *
 * jsdom has no canvas: these tests stand in a 2D context whose measureText returns the captured widths, so the
 * geometry is checked with the browser's real text metrics.
 */
import frames from "./fixtures/4-4-frames.json";
import measured from "./fixtures/4-4-measure.json";
import { contentOf, declare, geometryOf, motionBounds, sceneBounds, union } from "../../src/engine/bounds";
import { stamp } from "../../src/engine/builders";
import { iso } from "../../src/engine/iso";
import type { Phase } from "../../src/engine/timeline";
import { setStickerFonts, textWidth } from "../../src/engine/text";
import { loadLesson } from "../../src/lessons/registry";

type Rect = { x: number; y: number; w: number; h: number };
const NS = "http://www.w3.org/2000/svg";
const widths = measured.widths as Record<string, Record<string, number>>;

/** A font only the cache test measures in (7px per character), so its first call is a real first call. */
const PROBE_FONT = "700 13px Probe";
const ctx = {
  font: "",
  measureText: vi.fn((text: string) => {
    const w = ctx.font === PROBE_FONT ? text.length * 7 : widths[ctx.font]?.[text];
    if (w === undefined) throw new Error(`no captured width for ${JSON.stringify(text)} in ${ctx.font}`);
    return { width: w };
  }),
};
vi.stubGlobal("CanvasRenderingContext2D", function CanvasRenderingContext2D() {});
HTMLCanvasElement.prototype.getContext = vi.fn(() => ctx) as unknown as HTMLCanvasElement["getContext"];

const { def, text } = await loadLesson("4.4");
const fonts = measured.fonts;

function mount() {
  setStickerFonts(fonts);
  const svg = document.body.appendChild(document.createElementNS(NS, "svg")) as SVGSVGElement;
  const root = svg.appendChild(document.createElementNS(NS, "g")) as SVGGElement;
  return def.scene.build(root, text.sceneLabels);
}

/** Every edge within 1 scene unit. */
function expectNear(got: Rect | undefined, want: Rect, what: string) {
  expect(got, what).toBeDefined();
  const edges = (r: Rect) => [r.x, r.y, r.x + r.w, r.y + r.h];
  const g = edges(got!);
  const miss = edges(want).map((v, i) => Math.round(Math.abs(g[i]! - v) * 100) / 100);
  expect(Math.max(...miss), `${what}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)} (left, top, right, bottom off by ${miss})`).toBeLessThanOrEqual(1);
}

test("the fixture has a frame for every 4.4 step", () => {
  expect(Object.keys(frames).sort()).toEqual(def.steps.map((s) => s.id).sort());
});

test("contentOf equals the measured frames at every 4.4 step (label scale 1)", () => {
  const actors = mount();
  for (const step of def.steps) {
    const got = contentOf(actors, def.scene.view(step.state), { labelScale: 1, fonts });
    const want = (frames as Record<string, { all: Rect; objects: Rect }>)[step.id]!;
    expectNear(got?.objects, want.objects, `${step.id} objects`);
    expectNear(got?.all, want.all, `${step.id} all`);
  }
});

test("contentOf scales the stickers about their anchors (the stage's label scale at 1440x900)", () => {
  const actors = mount();
  const { labelScale, frames: scaled } = measured.scaled as { labelScale: number; frames: Record<string, { all: Rect; objects: Rect }> };
  expect(labelScale).toBeGreaterThan(1);
  for (const step of def.steps) {
    const got = contentOf(actors, def.scene.view(step.state), { labelScale, fonts });
    expectNear(got?.objects, scaled[step.id]!.objects, `${step.id} objects`);
    expectNear(got?.all, scaled[step.id]!.all, `${step.id} all`);
  }
});

test("sceneBounds is the union of every step's content at label scale 1, padded 24 (the measured fixture's union)", () => {
  const actors = mount();
  const views = def.steps.map((s) => def.scene.view(s.state));
  const all = Object.values(frames as Record<string, { all: Rect }>).map((f) => f.all);
  const x0 = Math.min(...all.map((r) => r.x));
  const y0 = Math.min(...all.map((r) => r.y));
  const x1 = Math.max(...all.map((r) => r.x + r.w));
  const y1 = Math.max(...all.map((r) => r.y + r.h));
  expectNear(sceneBounds(actors, views, { fonts })!, { x: x0 - 24, y: y0 - 24, w: x1 - x0 + 48, h: y1 - y0 + 48 }, "whole scene");
  expect(sceneBounds(actors, views.map((v) => Object.fromEntries(Object.keys(v).map((id) => [id, { o: 0 }]))), { fonts })).toBeNull();
});

test("contentOf leaves out hidden actors, and is null when nothing is shown", () => {
  const actors = mount();
  const v = def.scene.view(def.steps[0]!.state);
  const none = Object.fromEntries(Object.keys(v).map((id) => [id, { o: 0 }]));
  expect(contentOf(actors, none, { labelScale: 1, fonts })).toBeNull();
  const deployOnly = { ...none, deploy: { o: 1 } };
  const got = contentOf(actors, deployOnly, { labelScale: 1, fonts })!;
  const all = contentOf(actors, v, { labelScale: 1, fonts })!;
  expect(got.objects.w).toBeLessThan(all.objects.w);
  expect(got.all.x).toBeLessThan(got.objects.x); // the Deployment's sticker sits left of it
});

test("contentOf moves an actor by its `at` (tiles, as place records it)", () => {
  const actors = mount();
  const none = Object.fromEntries(Object.keys(def.scene.view(def.steps[0]!.state)).map((id) => [id, { o: 0 }]));
  const here = contentOf(actors, { ...none, deploy: { o: 1 } }, { labelScale: 1, fonts })!;
  const moved = contentOf(actors, { ...none, deploy: { o: 1, at: { x: 1, y: 0, z: 0 } } }, { labelScale: 1, fonts })!;
  // One tile along x is (cos 30 x 40, 20) on screen.
  expect(moved.objects.x - here.objects.x).toBeCloseTo(Math.cos(Math.PI / 6) * 40, 5);
  expect(moved.objects.y - here.objects.y).toBeCloseTo(20, 5);
  expect(moved.all.x - here.all.x).toBeCloseTo(Math.cos(Math.PI / 6) * 40, 5);
});

test("textWidth is cached per font: a second call does not measure again", () => {
  ctx.measureText.mockClear();
  const getContext = vi.mocked(HTMLCanvasElement.prototype.getContext);
  const canvases = getContext.mock.calls.length;
  expect(textWidth("web", PROBE_FONT)).toBe(21);
  expect(textWidth("web", PROBE_FONT)).toBe(21);
  expect(ctx.measureText).toHaveBeenCalledTimes(1);
  // The same text in another font is another entry, measured in that font.
  const seen: string[] = [];
  ctx.measureText.mockImplementationOnce((t: string) => (seen.push(ctx.font), { width: t.length * 9 }));
  expect(textWidth("web", "400 12px Probe")).toBe(27);
  expect(seen).toEqual(["400 12px Probe"]);
  expect(ctx.measureText).toHaveBeenCalledTimes(2);
  expect(getContext.mock.calls.length).toBe(canvases); // one canvas for the page, made by the first measurement
});

/* ------------------------------------------------------------------ what a step moves (motionBounds) */

/** One actor that declares a 10 x 10 object at the origin; `at` is where it stands (view). */
function oneBox() {
  const g = document.createElementNS(NS, "g") as SVGGElement;
  declare(g, { object: { x: 0, y: 0, w: 10, h: 10 } });
  return new Map([["a", g]]);
}
const BOX10 = { x: 0, y: 0, w: 10, h: 10 };
const at = (x: number, y: number, z: number): Rect => {
  const [sx, sy] = iso(x, y, z);
  return { x: BOX10.x + sx, y: BOX10.y + sy, w: BOX10.w, h: BOX10.h };
};
const covers = (outer: Rect, inner: Rect) =>
  outer.x <= inner.x + 1e-9 && outer.y <= inner.y + 1e-9 && outer.x + outer.w >= inner.x + inner.w - 1e-9 && outer.y + outer.h >= inner.y + inner.h - 1e-9;
const phase = (p: Partial<Phase>): Phase => ({ at: 0, actor: "a", action: "move", duration: 820, ...p });

test("motionBounds covers a move's path points, its end and its arc's peak", () => {
  const actors = oneBox();
  // From (0,0,0) through (0,4,0) to (4,4,0): eight tiles long, so halfway is the path point, lifted by the arc there.
  const move = phase({ to: { x: 4, y: 4, z: 0 }, path: [[0, 4, 0]], arc: 1 });
  const got = motionBounds(actors, [move], { a: { o: 1 } })!;
  expect(got).not.toBeNull();
  for (const [what, r] of [
    ["path point", at(0, 4, 0)],
    ["end", at(4, 4, 0)],
    ["peak", at(0, 4, 1)],
  ] as const) {
    expect(covers(got, r), `${what}: ${JSON.stringify({ got, r })}`).toBe(true);
  }
  // Without a path, the peak is halfway along the straight line, from where the view places the actor.
  const straight = motionBounds(actors, [phase({ to: { x: 3, y: -3, z: 0 }, arc: 1.5 })], { a: { o: 1, at: { x: 1, y: 1, z: 0 } } })!;
  expect(covers(straight, at(2, -1, 1.5)), JSON.stringify(straight)).toBe(true);
  expect(straight.y).toBeCloseTo(at(2, -1, 1.5).y, 6); // nothing above the peak
});

test("motionBounds: a hop lifts the object 0.4 tile where it stands; a shake widens it 0.08 tile along x", () => {
  const actors = oneBox();
  const view = { a: { o: 1, at: { x: 1, y: 0, z: 0 } } };
  const hop = motionBounds(actors, [phase({ action: "hop", duration: 420 })], view)!;
  expect(hop).toEqual(union(at(1, 0, 0), at(1, 0, 0.4)));
  // The shake's swings (motion.ts): 0.08 tile along +x first, then each smaller; the widest towards -x is the second,
  // 0.064 tile.
  const shake = motionBounds(actors, [phase({ action: "shake", duration: 480 })], view)!;
  const want = union(at(1.08, 0, 0), at(1 - 0.064, 0, 0));
  for (const k of ["x", "y", "w", "h"] as const) expect(shake[k], k).toBeCloseTo(want[k], 6);
});

test("motionBounds is null for a plan that moves nothing", () => {
  const actors = oneBox();
  const plan = [phase({ action: "show", duration: 560 }), phase({ action: "hide", duration: 420, at: 600 })];
  expect(motionBounds(actors, plan, { a: { o: 1 } })).toBeNull();
  expect(motionBounds(actors, [], { a: { o: 1 } })).toBeNull();
});

test("contentOf with stampBoost scales a stamp about its left-centre: wider to the right only", () => {
  const svg = document.body.appendChild(document.createElementNS(NS, "svg")) as SVGSVGElement;
  const root = svg.appendChild(document.createElementNS(NS, "g")) as SVGGElement;
  const actors = new Map([["s", stamp(root, { at: [0, 0, 0], text: "rev 1" })]]);
  const view = { s: { o: 1 } };
  const one = contentOf(actors, view, { labelScale: 1, fonts })!.objects;
  const two = contentOf(actors, view, { labelScale: 1, fonts, stampBoost: 2 })!.objects;
  expect(two.x).toBeCloseTo(one.x, 6);
  expect(two.w).toBeCloseTo(2 * one.w, 6);
  expect(two.h).toBeCloseTo(2 * one.h, 6);
  expect(two.y + two.h / 2).toBeCloseTo(one.y + one.h / 2, 6);
  // A boost of 1 (or none) leaves the stamp as declared.
  expect(contentOf(actors, view, { labelScale: 1, fonts, stampBoost: 1 })!.objects).toEqual(one);
});

test("geometryOf is memoised per element until a declare() inside it", () => {
  const actor = document.createElementNS(NS, "g") as SVGGElement;
  const inner = actor.appendChild(document.createElementNS(NS, "g")) as SVGGElement;
  declare(inner, { object: { x: 0, y: 0, w: 5, h: 5 } });
  const first = geometryOf(actor);
  expect(geometryOf(actor)).toBe(first);
  declare(inner, { object: { x: 10, y: 0, w: 5, h: 5 } });
  const second = geometryOf(actor);
  expect(second).not.toBe(first);
  expect(second.object).toEqual({ x: 0, y: 0, w: 15, h: 5 });
});
