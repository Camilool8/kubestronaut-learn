// @vitest-environment jsdom
/*
 * Web fonts that arrive after the lesson built its live scene (boot.ts waits for them only so long): sticker widths
 * were measured by canvas in the fallback fonts. When the fonts load (document.fonts `loadingdone`), the stage clears
 * the text-width cache, measures the stickers again (their drawn boxes and the camera's bounds) and puts the camera on
 * the same step's frame, as a resize does.
 */
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createLabels } from "../../src/client/lesson/stage/framing";
import { endLesson, lessonSignal, type LessonCtx, type LessonRoot } from "../../src/client/lesson/context";
import type { CaptionsCard } from "../../src/client/lesson/cards/captions";
import { resource } from "../../src/engine/builders";
import { iso } from "../../src/engine/iso";
import { drawSticker } from "../../src/engine/shapes";
import { createCamera } from "../../src/engine/camera";
import { setOpacity, type ActorView, type SceneScript } from "../../src/engine/scene";
import { clearTextWidths, STICKER_FONTS, setStickerFonts } from "../../src/engine/text";
import type { LessonDef } from "../../src/lessons/define";

vi.mock("../../src/engine/text", async (importOriginal) => {
  const real = await importOriginal<typeof import("../../src/engine/text")>();
  return { ...real, clearTextWidths: vi.fn(() => real.clearTextWidths?.()) };
});

const NS = "http://www.w3.org/2000/svg";
const BOX = { x: 0, y: 0, z: 0, w: 2, d: 2, h: 0.5 };

/** The canvas: every character this wide, in px. The fallback font is narrow; the web font, once loaded, wider. */
let perChar = 6;
const canvas = { font: "", measureText: (t: string) => ({ width: t.length * perChar }) };
vi.stubGlobal("CanvasRenderingContext2D", function CanvasRenderingContext2D() {});
HTMLCanvasElement.prototype.getContext = (() => canvas) as unknown as HTMLCanvasElement["getContext"];

const script: SceneScript<number> = {
  labelKeys: [],
  build(root) {
    const g = resource(root, { kind: "controller", at: BOX, size: BOX, sticker: { title: "Deployment web", sub: ["replicas: 3"], offset: [30, -30] } });
    return new Map([["box", g]]);
  },
  view: (): Record<string, ActorView> => ({ box: { o: 1 } }),
  render(actors) {
    setOpacity(actors.get("box")!, 1);
  },
  plan: () => [],
  reduce: (s) => s,
};

let fonts: EventTarget;
let signal: AbortSignal;
beforeEach(() => {
  perChar = 6;
  fonts = new EventTarget();
  Object.defineProperty(document, "fonts", { value: fonts, configurable: true });
  vi.mocked(clearTextWidths).mockClear();
});
afterEach(() => {
  endLesson(signal);
});

function mount(scene: SceneScript<number> = script) {
  // Earlier tests in this file measured these texts already: start from an empty cache, in the fallback font.
  clearTextWidths();
  vi.mocked(clearTextWidths).mockClear();
  setStickerFonts(STICKER_FONTS);
  document.body.innerHTML = '<div data-lesson><svg data-scene viewBox="0 0 100 100"></svg></div>';
  const root = document.querySelector<LessonRoot>("[data-lesson]")!;
  const svg = root.querySelector<SVGSVGElement>("svg")!;
  Object.defineProperty(svg, "clientWidth", { value: 600 });
  Object.defineProperty(svg, "clientHeight", { value: 400 });
  const actors = svg.appendChild(document.createElementNS(NS, "g")) as SVGGElement;
  const map = scene.build(actors, {});
  for (const [id, el] of map) el.setAttribute("data-actor", id);
  scene.render(map, 0);
  const def = { id: "t.1", scene, steps: [{ state: 0 }] } as unknown as LessonDef<unknown>;
  signal = lessonSignal();
  const ctx = { root, def, signal, reduceMotion: () => false } as unknown as LessonCtx;
  const captions = { mode() {}, hold() {} } as unknown as CaptionsCard;
  const cam = createCamera(svg, { reducedMotion: () => true, onChange() {} });
  const labels = createLabels(ctx, svg, actors, { captions, fonts: STICKER_FONTS, current: () => cam.current() });
  labels.setCamera(cam, labels.frame({ states: [0] }));
  return { labels, cam, svg };
}

const faceWidth = (svg: SVGSVGElement) => Number(svg.querySelector(".sticker-face")!.getAttribute("width"));

test("late fonts: the text widths are measured again and the camera is re-set on the same step's frame", () => {
  const { labels, cam, svg } = mount();
  const before = cam.current();
  const narrow = faceWidth(svg);
  const set = vi.spyOn(cam, "set");
  perChar = 9; // the web font has arrived: the same texts are wider
  fonts.dispatchEvent(new Event("loadingdone"));
  expect(clearTextWidths).toHaveBeenCalledTimes(1);
  // The sticker's drawn box takes the new width ("Deployment web" is the widest text: 14 characters, 11 padding each side).
  expect(faceWidth(svg)).toBeGreaterThan(narrow);
  expect(faceWidth(svg)).toBeCloseTo(14 * 9 + 22, 5);
  // The camera is on the step's frame as the stage now measures it: wider than before.
  const want = labels.frame({ states: [0] })!;
  expect(set).toHaveBeenCalledTimes(1);
  expect(set.mock.calls[0]![0]).toEqual(want);
  expect(want.w).toBeGreaterThan(before.w);
});

test("after the lesson ends, a fonts event does nothing", () => {
  const { cam } = mount();
  const set = vi.spyOn(cam, "set");
  endLesson(signal);
  signal = lessonSignal(); // afterEach ends this one
  perChar = 9;
  fonts.dispatchEvent(new Event("loadingdone"));
  expect(clearTextWidths).not.toHaveBeenCalled();
  expect(set).not.toHaveBeenCalled();
});

test("late fonts refit every sticker, also two drawn into one group", () => {
  // The group declares only its last sticker to the camera; each sticker keeps its own layout for the refit.
  const two: SceneScript<number> = {
    ...script,
    build(root) {
      const g = resource(root, { kind: "controller", at: BOX, size: BOX, sticker: { title: "Deployment web", sub: ["replicas: 3"], offset: [30, -30] } });
      drawSticker(g, iso(1, 1, 0), [-40, 30], "ReplicaSet web-7f", ["pods: 3"]);
      return new Map([["box", g]]);
    },
  };
  const { svg } = mount(two);
  const widths = () => [...svg.querySelectorAll(".sticker-face")].map((f) => Number(f.getAttribute("width")));
  expect(widths()).toEqual([14 * 6 + 22, 17 * 6 + 22]);
  perChar = 9;
  fonts.dispatchEvent(new Event("loadingdone"));
  expect(widths()).toEqual([14 * 9 + 22, 17 * 9 + 22]);
  // The box drawn left of its anchor keeps its anchor-side (right) edge.
  const left = svg.querySelectorAll(".sticker-face")[1]!;
  const [ax] = iso(1, 1, 0);
  expect(Number(left.getAttribute("x")) + Number(left.getAttribute("width"))).toBeCloseTo(ax - 40, 1);
});
