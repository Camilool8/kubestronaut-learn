/*
 * Small stages for tests/e2e/moved-sticker.spec.ts, bundled by the spec and run in a blank page, framed and labelled by
 * the lesson page's own stage code (stage/framing.ts) and the real tween loop. `run`: one actor with a sticker that a
 * played `move` carries six tiles along x. `arc`: one block that a `move` lifts on a 1.5-tile arc through a corner.
 * Exposes `window.harness`.
 */
import { createLabels } from "../../../src/client/lesson/stage/framing";
import { lessonSignal, type LessonCtx, type LessonRoot } from "../../../src/client/lesson/context";
import type { CaptionsCard } from "../../../src/client/lesson/cards/captions";
import { resource } from "../../../src/engine/builders";
import { createCamera } from "../../../src/engine/camera";
import { createScene, place, setOpacity, type ActorView, type SceneScript } from "../../../src/engine/scene";
import { STICKER_FONTS } from "../../../src/engine/text";
import type { LessonDef } from "../../../src/lessons/define";

const BOX = { x: 0, y: 0, z: 0, w: 2, d: 2, h: 0.5 };
const MOVE_MS = 820;

const script: SceneScript<number> = {
  labelKeys: [],
  build(root) {
    const g = resource(root, { kind: "controller", at: BOX, size: BOX, sticker: { title: "Deployment web", sub: ["replicas: 3"], offset: [30, -30] } });
    return new Map([["box", g]]);
  },
  view: (x): Record<string, ActorView> => ({ box: { o: 1, at: { x, y: 0, z: 0 } } }),
  render(actors, x) {
    const g = actors.get("box")!;
    setOpacity(g, 1);
    place(g, { x, y: 0, z: 0 });
  },
  plan: (from, to) => (from === to ? [] : [{ at: 0, actor: "box", action: "move", duration: MOVE_MS, to: { x: to, y: 0, z: 0 } }]),
  reduce: (_s, p) => p.to!.x,
};

export async function run(): Promise<{ moved: string | null; inside: boolean; face: DOMRect; stage: DOMRect; slid: string | null }> {
  document.body.innerHTML = '<div data-lesson><svg data-scene viewBox="0 0 100 100" style="display:block;width:1000px;height:700px"></svg></div>';
  const root = document.querySelector<LessonRoot>("[data-lesson]")!;
  const svg = root.querySelector<SVGSVGElement>("svg")!;
  const def = { id: "fixture", scene: script, steps: [{ state: 0 }, { state: 6 }] } as unknown as LessonDef<unknown>;
  const ctx = { root, def, signal: lessonSignal(), reduceMotion: () => false } as unknown as LessonCtx;
  const scene = createScene(svg, script, { reducedMotion: () => false });
  const actors = svg.querySelector<SVGGElement>(":scope > .scene-actors")!;
  const captions = { mode() {}, hold() {} } as unknown as CaptionsCard;
  const cam = createCamera(svg, { reducedMotion: () => true, onChange() {} });
  const labels = createLabels(ctx, svg, actors, { captions, fonts: STICKER_FONTS, current: () => cam.current() });
  // As the stage director: the phase events re-slide changed stickers; the camera frames from and to, plays, then the
  // target alone.
  scene.onPhase(() => labels.slideChanged());
  await scene.show(0);
  labels.setCamera(cam, labels.frame({ states: [0, 6], motion: labels.motionOf(0, 6) }));
  await scene.show(6, { from: 0 });
  await labels.moveCamera(cam, labels.frame({ states: [6] })!);
  const face = svg.querySelector(".sticker-face")!.getBoundingClientRect();
  const stage = svg.getBoundingClientRect();
  const inside = face.left >= stage.left && face.right <= stage.right && face.top >= stage.top && face.bottom <= stage.bottom;
  return { moved: actors.querySelector("[data-actor]")!.getAttribute("transform"), inside, face, stage, slid: svg.querySelector(".sticker-face")!.getAttribute("transform") };
}

/**
 * A block with no sticker that a `move` carries across the floor on a 1.5-tile arc, through a corner that lies outside
 * what either state shows (tiles: state 0 or 1). Halfway along is the corner, so the arc's peak is there.
 */
const ARC = 1.5;
const ARC_TO = { x: 3, y: -3, z: 0 };
const ARC_VIA: [number, number, number] = [0, -3, 0];
const arcScript: SceneScript<number> = {
  labelKeys: [],
  build(root) {
    return new Map([["box", resource(root, { kind: "controller", at: BOX, size: BOX })]]);
  },
  view: (s): Record<string, ActorView> => ({ box: { o: 1, ...(s ? { at: ARC_TO } : {}) } }),
  render(actors, s) {
    const g = actors.get("box")!;
    setOpacity(g, 1);
    place(g, s ? ARC_TO : { x: 0, y: 0, z: 0 });
  },
  plan: (from, to) => (from === to ? [] : [{ at: 0, actor: "box", action: "move", duration: MOVE_MS, to: to ? ARC_TO : { x: 0, y: 0, z: 0 }, path: [ARC_VIA], arc: ARC }]),
  reduce: (_s, p) => (p.to!.x ? 1 : 0),
};

type Box = { left: number; top: number; right: number; bottom: number };

/**
 * Plays 0 -> 1 as the stage director does (the camera on what both states show and what the step moves, then the
 * play), and reads the block's box and the stage's on every animation frame of the play.
 */
export async function arc(): Promise<{ frames: number; outside: { box: Box; stage: Box }[]; peak: number; top: number }> {
  document.body.innerHTML = '<div data-lesson><svg data-scene viewBox="0 0 100 100" style="display:block;width:900px;height:420px"></svg></div>';
  const root = document.querySelector<LessonRoot>("[data-lesson]")!;
  const svg = root.querySelector<SVGSVGElement>("svg")!;
  const def = { id: "fixture-arc", scene: arcScript, steps: [{ state: 0 }, { state: 1 }] } as unknown as LessonDef<unknown>;
  const ctx = { root, def, signal: lessonSignal(), reduceMotion: () => false } as unknown as LessonCtx;
  const scene = createScene(svg, arcScript, { reducedMotion: () => false });
  const actors = svg.querySelector<SVGGElement>(":scope > .scene-actors")!;
  const captions = { mode() {}, hold() {} } as unknown as CaptionsCard;
  const cam = createCamera(svg, { reducedMotion: () => true, onChange() {} });
  const labels = createLabels(ctx, svg, actors, { captions, fonts: STICKER_FONTS, current: () => cam.current() });
  await scene.show(0);
  labels.setCamera(cam, labels.frame({ states: [0] }));
  await labels.moveCamera(cam, labels.frame({ states: [0, 1], motion: labels.motionOf(0, 1) })!);
  const block = actors.querySelector<SVGGElement>("[data-actor]")!;
  const edges = (r: DOMRect): Box => ({ left: r.left, top: r.top, right: r.right, bottom: r.bottom });
  const outside: { box: Box; stage: Box }[] = [];
  let frames = 0;
  let peak = Infinity;
  let playing = true;
  const sample = () => {
    if (!playing) return;
    const box = edges(block.getBoundingClientRect());
    const stage = edges(svg.getBoundingClientRect());
    frames++;
    peak = Math.min(peak, box.top);
    if (box.left < stage.left - 0.5 || box.top < stage.top - 0.5 || box.right > stage.right + 0.5 || box.bottom > stage.bottom + 0.5) {
      outside.push({ box, stage });
    }
    requestAnimationFrame(sample);
  };
  requestAnimationFrame(sample);
  await scene.show(1, { from: 0 });
  playing = false;
  return { frames, outside, peak, top: svg.getBoundingClientRect().top };
}
