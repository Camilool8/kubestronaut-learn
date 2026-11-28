// @vitest-environment jsdom
/*
 * The stamp's boost on a small stage (src/client/lesson/stage/stamp.ts, through the stage's framing): the stamp grows
 * (--stamp-boost, about its left centre) so its text stays 12px on screen, and the frame the camera heads to holds the
 * stamp at the boost it is drawn with. A boosted stamp at the scene's right edge widens the frame, which lowers the
 * zoom and asks for a larger boost again: the frame and the drawn boost must agree (foundation-grade Task 7 review).
 */
import { createLabels } from "../../src/client/lesson/stage/framing";
import { lessonSignal, type LessonCtx, type LessonRoot } from "../../src/client/lesson/context";
import type { CaptionsCard } from "../../src/client/lesson/cards/captions";
import { resource, stamp } from "../../src/engine/builders";
import { createCamera, type Rect } from "../../src/engine/camera";
import { geometryOf } from "../../src/engine/bounds";
import { setOpacity, type ActorView, type SceneScript } from "../../src/engine/scene";
import { STICKER_FONTS } from "../../src/engine/text";
import type { LessonDef } from "../../src/lessons/define";

const NS = "http://www.w3.org/2000/svg";
const STAGE = 1000;

/**
 * Step 0: a block with the stamp at its right. Step 1: a block `far` away (in tiles), so the whole scene is wider than
 * step 0. `font`: the stamp text's size in scene units, small so a 1000px stage boosts it well over 1.
 */
function mount(far: { x: number; y: number }, font: number) {
  const script: SceneScript<number> = {
    labelKeys: [],
    build(root) {
      const size = { w: 2, d: 2, h: 0.5 };
      return new Map([
        ["box", resource(root, { kind: "controller", at: { x: 0, y: 0, z: 0 }, size })],
        ["far", resource(root, { kind: "controller", at: { ...far, z: 0 }, size })],
        ["stamp", stamp(root, { at: [4, -2, 0], text: "rev 2" })],
      ]);
    },
    view: (s): Record<string, ActorView> => ({ box: { o: 1 }, stamp: { o: s === 0 ? 1 : 0 }, far: { o: s === 1 ? 1 : 0 } }),
    render(actors, s) {
      setOpacity(actors.get("box")!, 1);
      setOpacity(actors.get("stamp")!, s === 0 ? 1 : 0);
      setOpacity(actors.get("far")!, s === 1 ? 1 : 0);
    },
    plan: () => [],
    reduce: (s) => s,
  };
  document.body.innerHTML = '<div data-lesson><svg data-scene viewBox="0 0 100 100"></svg></div>';
  const root = document.querySelector<LessonRoot>("[data-lesson]")!;
  const svg = root.querySelector<SVGSVGElement>("svg")!;
  Object.defineProperty(svg, "clientWidth", { value: STAGE });
  Object.defineProperty(svg, "clientHeight", { value: STAGE });
  const actors = svg.appendChild(document.createElementNS(NS, "g")) as SVGGElement;
  const map = script.build(actors, {});
  for (const [id, el] of map) el.setAttribute("data-actor", id);
  script.render(map, 0);
  actors.querySelector<SVGTextElement>(".stamp-text")!.style.fontSize = `${font}px`;
  const def = { id: "t.1", scene: script, steps: [{ state: 0 }, { state: 1 }] } as unknown as LessonDef<unknown>;
  const ctx = { root, def, signal: lessonSignal(), reduceMotion: () => false } as unknown as LessonCtx;
  const captions = { mode() {}, hold() {} } as unknown as CaptionsCard;
  const cam = createCamera(svg, { reducedMotion: () => true, onChange() {} });
  const labels = createLabels(ctx, svg, actors, { captions, fonts: STICKER_FONTS, current: () => cam.current() });
  return { svg, labels, cam, stampEl: map.get("stamp")! };
}

const inside = (r: Rect, f: Rect) => r.x >= f.x - 0.01 && r.y >= f.y - 0.01 && r.x + r.w <= f.x + f.w + 0.01 && r.y + r.h <= f.y + f.h + 0.01;

for (const [where, far, font] of [
  // The stamp is the whole scene's right edge: the whole scene must hold it boosted, or the frame cannot.
  ["at the whole scene's right edge", { x: -14, y: 14 }, 4],
  // The stamp is its step's right edge inside a wider scene: growing it widens the frame, which asks for more boost.
  ["at its step's right edge", { x: 12, y: -12 }, 1.5],
] as const) {
  test(`a boosted stamp ${where} lies inside the frame at the boost it is drawn with, its text 12px`, () => {
    const { svg, labels, cam, stampEl } = mount(far, font);
    const frame = labels.frame({ states: [0] })!;
    labels.setCamera(cam, frame);
    const boost = Number(svg.style.getPropertyValue("--stamp-boost"));
    expect(boost).toBeGreaterThan(1.1);
    // The stamp as drawn: its declared box grown by the boost about its left centre (lesson.css .stamp-body).
    const o = geometryOf(stampEl).object!;
    const drawn = { x: o.x, y: o.y + (o.h * (1 - boost)) / 2, w: o.w * boost, h: o.h * boost };
    expect(inside(drawn, frame), JSON.stringify({ boost, drawn, frame })).toBe(true);
    // And its text is 12px on screen at that frame.
    const scale = Math.min(STAGE / frame.w, STAGE / frame.h);
    expect(font * boost * scale).toBeGreaterThanOrEqual(12 - 1e-6);
  });
}

test("stamp separates .stamp-body CSS scale from .stamp-tilt SVG rotation so left-center boost never shifts the rotation pivot", async () => {
  const { stampEl } = mount({ x: -14, y: 14 }, 4);
  const body = stampEl.querySelector(".stamp-body")!;
  const tilt = body.querySelector(".stamp-tilt")!;
  expect(body.hasAttribute("transform")).toBe(false);
  expect(tilt.getAttribute("transform")).toMatch(/^rotate\(-8 /);

  const fsMod = "node:fs";
  const fs = (await import(/* @vite-ignore */ fsMod)) as { readFileSync(p: string, enc: string): string };
  const { declarations } = await import("./helpers/css-source");
  const css = fs.readFileSync("src/styles/scene.css", "utf8");
  const rule = Object.fromEntries(
    declarations(css, "src/styles/scene.css")
      .filter((d) => d.selector === ".scene .stamp-body")
      .map((d) => [d.prop, d.value]),
  );
  expect(rule).toEqual({
    "transform-box": "fill-box",
    "transform-origin": "left center",
    scale: "var(--stamp-boost, 1)",
  });
});
