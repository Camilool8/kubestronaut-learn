// @vitest-environment jsdom
/*
 * The stage's sticker slides (src/client/lesson/stage/framing.ts) for an actor that `place` moved: the sticker is drawn
 * in the actor's own coordinates, and the engine translates the actor by iso(at), so the slide must compare the
 * sticker with the frame in those coordinates (phase 2 final review, I2).
 */
import { createLabels } from "../../src/client/lesson/stage/framing";
import { lessonSignal, type LessonCtx, type LessonRoot } from "../../src/client/lesson/context";
import type { CaptionsCard } from "../../src/client/lesson/cards/captions";
import { resource } from "../../src/engine/builders";
import { createCamera, type Rect } from "../../src/engine/camera";
import { iso } from "../../src/engine/iso";
import { drawSticker } from "../../src/engine/shapes";
import { place, setOpacity, type ActorView, type SceneScript } from "../../src/engine/scene";
import { STICKER_FONTS } from "../../src/engine/text";
import type { LessonDef } from "../../src/lessons/define";

const NS = "http://www.w3.org/2000/svg";
const BOX = { x: 0, y: 0, z: 0, w: 2, d: 2, h: 0.5 };

/** One actor with a sticker to its right; the state is where it stands, in tiles along x. */
const script: SceneScript<number> = {
  labelKeys: [],
  build(root) {
    const g = resource(root, { kind: "controller", at: BOX, size: BOX, sticker: { title: "Deployment web", sub: ["replicas: 3"], offset: [30, -30] } });
    return new Map([["box", g]]);
  },
  view: (x): Record<string, ActorView> => ({ box: x ? { o: 1, at: { x, y: 0, z: 0 } } : { o: 1 } }),
  render(actors, x) {
    const g = actors.get("box")!;
    setOpacity(g, 1);
    place(g, { x, y: 0, z: 0 });
  },
  plan: () => [],
  reduce: (s) => s,
};

function mount(x: number) {
  document.body.innerHTML = '<div data-lesson><svg data-scene viewBox="0 0 100 100"></svg></div>';
  const root = document.querySelector<LessonRoot>("[data-lesson]")!;
  const svg = root.querySelector<SVGSVGElement>("svg")!;
  Object.defineProperty(svg, "clientWidth", { value: 1000 });
  Object.defineProperty(svg, "clientHeight", { value: 1000 });
  const actors = svg.appendChild(document.createElementNS(NS, "g")) as SVGGElement;
  const map = script.build(actors, {});
  for (const [id, el] of map) el.setAttribute("data-actor", id);
  script.render(map, x);
  const def = { id: "t.1", scene: script, steps: [{ state: 0 }, { state: x }] } as unknown as LessonDef<unknown>;
  const ctx = { root, def, signal: lessonSignal(), reduceMotion: () => false } as unknown as LessonCtx;
  const captions = { mode() {}, hold() {} } as unknown as CaptionsCard;
  const cam = createCamera(svg, { reducedMotion: () => true, onChange() {} });
  const labels = createLabels(ctx, svg, actors, { captions, fonts: STICKER_FONTS, current: () => cam.current() });
  const sticker = actors.querySelector<SVGGElement>(".sticker")!;
  return { labels, cam, sticker };
}

/** The sticker face's box in scene units, as drawn plus the actor's place and the slide's translate. */
function faceOnScreen(sticker: SVGGElement, x: number): Rect {
  const face = sticker.querySelector(".sticker-face")!;
  const n = (k: string) => Number(face.getAttribute(k));
  const slide = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(face.getAttribute("transform") ?? "");
  const [px, py] = iso(x, 0, 0);
  return { x: n("x") + px + Number(slide?.[1] ?? 0), y: n("y") + py + Number(slide?.[2] ?? 0), w: n("width"), h: n("height") };
}

const inside = (r: Rect, f: Rect) => r.x >= f.x && r.y >= f.y && r.x + r.w <= f.x + f.w && r.y + r.h <= f.y + f.h;

test("a placed actor's sticker that fits the frame where it stands is not slid", () => {
  const X = 6;
  const { labels, cam, sticker } = mount(X);
  const face = faceOnScreen(sticker, X);
  // A frame around the sticker where the actor stands: the drawn place (x 0) lies far left of it.
  const frame = { x: face.x - 20, y: face.y - 200, w: face.w + 40, h: face.h + 400 };
  expect(inside(faceOnScreen(sticker, 0), frame)).toBe(false);
  labels.setCamera(cam, frame);
  expect(sticker.querySelector(".sticker-face")!.hasAttribute("transform")).toBe(false);
  expect(inside(faceOnScreen(sticker, X), frame)).toBe(true);
});

test("a placed actor's sticker that overflows the frame where it stands slides inside it", () => {
  const X = 6;
  const { labels, cam, sticker } = mount(X);
  const face = faceOnScreen(sticker, X);
  // The frame's right edge cuts the sticker where the actor stands (the drawn place would fit it untouched).
  const frame = { x: face.x - 400, y: face.y - 200, w: 400 + face.w / 2, h: face.h + 400 };
  expect(inside(faceOnScreen(sticker, 0), frame)).toBe(true);
  labels.setCamera(cam, frame);
  expect(inside(faceOnScreen(sticker, X), frame)).toBe(true);
});

test("a sticker slides again when its actor's place changes, though its text did not", () => {
  const { labels, cam, sticker } = mount(0);
  const face = faceOnScreen(sticker, 0);
  const frame = { x: face.x - 400, y: face.y - 200, w: 400 + face.w + 40, h: face.h + 400 };
  labels.setCamera(cam, frame);
  expect(sticker.querySelector(".sticker-face")!.hasAttribute("transform")).toBe(false);
  // render moves the actor 6 tiles along x: its sticker now overflows the frame's right edge.
  place(sticker.closest<SVGGElement>("[data-actor]")!, { x: 6, y: 0, z: 0 });
  labels.slideChanged();
  expect(inside(faceOnScreen(sticker, 6), frame)).toBe(true);
});

test("the whole scene holds what every play moves, except under reduced motion, where nothing travels", () => {
  // A play from 0 to 1 that hops the box over a 4-tile arc on its way: only full motion draws that arc.
  const hopping: SceneScript<number> = { ...script, plan: (a, b) => (a === 0 && b === 1 ? [{ at: 0, actor: "box", action: "move", duration: 820, to: { x: 1, y: 0, z: 0 }, arc: 4 }] : []) };
  const fullWith = (reduced: boolean | (() => boolean)) => {
    document.body.innerHTML = '<div data-lesson><svg data-scene viewBox="0 0 100 100"></svg></div>';
    const root = document.querySelector<LessonRoot>("[data-lesson]")!;
    const svg = root.querySelector<SVGSVGElement>("svg")!;
    Object.defineProperty(svg, "clientWidth", { value: 1000 });
    Object.defineProperty(svg, "clientHeight", { value: 1000 });
    const actors = svg.appendChild(document.createElementNS(NS, "g")) as SVGGElement;
    const map = hopping.build(actors, {});
    for (const [id, el] of map) el.setAttribute("data-actor", id);
    hopping.render(map, 0);
    const def = { id: "t.1", scene: hopping, steps: [{ state: 0 }, { state: 1 }] } as unknown as LessonDef<unknown>;
    const ctx = { root, def, signal: lessonSignal(), reduceMotion: typeof reduced === "function" ? reduced : () => reduced } as unknown as LessonCtx;
    const captions = { mode() {}, hold() {} } as unknown as CaptionsCard;
    return createLabels(ctx, svg, actors, { captions, fonts: STICKER_FONTS, current: () => null });
  };
  const moving = fullWith(false).full()!;
  const still = fullWith(true).full()!;
  // The arc lifts the box 4 tiles (160 units) above where either step shows it.
  expect(still.y - moving.y).toBeGreaterThan(100);
  expect(still.h).toBeLessThan(moving.h - 100);

  // The OS setting changes mid-lesson: the next frame asked for measures the whole scene again, both ways.
  let reduced = false;
  const labels = fullWith(() => reduced);
  expect(labels.full()).toEqual(moving);
  reduced = true;
  labels.frame({ states: [0] });
  expect(labels.full()).toEqual(still);
  reduced = false;
  labels.frame({ states: [1] });
  expect(labels.full()).toEqual(moving);
});

test("a group with two stickers is framed with both: neither has to slide in", () => {
  // The Deployment's sticker to its right, a second sticker drawn into the same group far to its left.
  const two: SceneScript<number> = {
    ...script,
    build(root) {
      const g = resource(root, { kind: "controller", at: BOX, size: BOX, sticker: { title: "Deployment web", sub: ["replicas: 3"], offset: [30, -30] } });
      drawSticker(g, iso(0, 2, 0), [-260, 40], "ReplicaSet web-7f", ["pods: 3"]);
      return new Map([["box", g]]);
    },
  };
  document.body.innerHTML = '<div data-lesson><svg data-scene viewBox="0 0 100 100"></svg></div>';
  const root = document.querySelector<LessonRoot>("[data-lesson]")!;
  const svg = root.querySelector<SVGSVGElement>("svg")!;
  Object.defineProperty(svg, "clientWidth", { value: 1000 });
  Object.defineProperty(svg, "clientHeight", { value: 1000 });
  const actors = svg.appendChild(document.createElementNS(NS, "g")) as SVGGElement;
  const map = two.build(actors, {});
  for (const [id, el] of map) el.setAttribute("data-actor", id);
  two.render(map, 0);
  const def = { id: "t.1", scene: two, steps: [{ state: 0 }] } as unknown as LessonDef<unknown>;
  const ctx = { root, def, signal: lessonSignal(), reduceMotion: () => false } as unknown as LessonCtx;
  const captions = { mode() {}, hold() {} } as unknown as CaptionsCard;
  const cam = createCamera(svg, { reducedMotion: () => true, onChange() {} });
  const labels = createLabels(ctx, svg, actors, { captions, fonts: STICKER_FONTS, current: () => cam.current() });
  const frame = labels.frame({ states: [0] })!;
  labels.setCamera(cam, frame);
  const stickers = [...actors.querySelectorAll<SVGGElement>(".sticker")];
  expect(stickers).toHaveLength(2);
  for (const st of stickers) {
    expect(st.querySelector(".sticker-face")!.hasAttribute("transform")).toBe(false);
    expect(inside(faceOnScreen(st, 0), frame)).toBe(true);
  }
});
