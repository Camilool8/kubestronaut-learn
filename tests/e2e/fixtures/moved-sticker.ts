/*
 * A small stage for tests/e2e/moved-sticker.spec.ts, bundled by the spec and run in a blank page: one actor with a
 * sticker that a played `move` carries six tiles along x, framed and labelled by the lesson page's own stage code
 * (stage/labels.ts) and the real tween loop. Exposes `window.harness`.
 */
import { createLabels } from "../../../src/client/lesson/stage/labels";
import { lessonSignal, type LessonCtx, type LessonRoot } from "../../../src/client/lesson/context";
import type { CaptionsCard } from "../../../src/client/lesson/cards/captions";
import { joinContent } from "../../../src/client/lesson/stage/geometry";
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
  const ctx = { root, def, signal: lessonSignal() } as unknown as LessonCtx;
  const scene = createScene(svg, script, { reducedMotion: () => false });
  const actors = svg.querySelector<SVGGElement>(":scope > .scene-actors")!;
  const captions = { mode() {}, hold() {} } as unknown as CaptionsCard;
  const cam = createCamera(svg, { reducedMotion: () => true, onChange() {} });
  const labels = createLabels(ctx, svg, actors, { captions, fonts: STICKER_FONTS, current: () => cam.current() });
  // As the stage director: the phase events re-slide changed stickers; the camera frames from and to, plays, then the
  // target alone.
  scene.onPhase(() => labels.slideChanged());
  await scene.show(0);
  labels.setCamera(cam, labels.frameFor(joinContent(labels.contentOf(0)!, labels.contentOf(6)!)));
  await scene.show(6, { from: 0 });
  await labels.moveCamera(cam, labels.frameFor(labels.contentOf(6))!);
  const face = svg.querySelector(".sticker-face")!.getBoundingClientRect();
  const stage = svg.getBoundingClientRect();
  const inside = face.left >= stage.left && face.right <= stage.right && face.top >= stage.top && face.bottom <= stage.bottom;
  return { moved: actors.querySelector("[data-actor]")!.getAttribute("transform"), inside, face, stage, slid: svg.querySelector(".sticker-face")!.getAttribute("transform") };
}
