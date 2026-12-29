/*
 * What the camera frames and how the stage labels what it shows. The stage's size is cached (measured at start-up and
 * on a resize, never in a camera frame). The camera frames a state from the geometry the actors declared when they were
 * drawn and the scene's view of that state (engine/bounds.ts contentOf; sticker text by canvas, engine/text.ts), so it
 * knows a step's frame before the step plays, and reads no DOM to know it. Stickers scale by --label-scale on narrow
 * stages and slide inside the frame (slides.ts). Stickers or markers (with the caption list) is decided once per
 * stage size, never per step. The label mode, the sticker slides and the stamp boost are decided once per camera move,
 * for the frame it heads to (labelsFor). Frame cost: a camera frame writes the viewBox, the floor fade
 * and the markers' sizes, from the cached stage size; it reads no layout. A play is framed with what it moves (a move's
 * path and arc, a hop, a shake: bounds.ts motionBounds; not under reduced motion, where nothing travels) and the stamp
 * at the boost it will be drawn with (stamp.ts).
 */
import { contentOf as declaredContent } from "../../../engine/bounds";
import type { StickerFonts } from "../../../engine/text";
import { r2 } from "../../../engine/num";
import { fitFrame, labelScale, moveFor, type createCamera, type Rect } from "../../../engine/camera";
import { all, fellBack, type LessonCtx } from "../context";
import type { CaptionsCard } from "../cards/captions";
import { frameContent, joinAll, MIN_LABEL_PX, same, valid, type Content, type Framing } from "./geometry";
import { addMarkers, placeMarkers, sizeMarkers, smallestText } from "./markers";
import { createSlides } from "./slides";
import { createStamp } from "./stamp";
import { createWhole, guarded } from "./whole";
import { onLateFonts, refitStickers } from "./fonts";

export type Camera = ReturnType<typeof createCamera>;
export type { Framing };

export interface Labels {
  /** The whole-scene bound (bounds.ts sceneBounds over every step and what each play moves), or null. */
  full(): Rect | null;
  /** Re-reads the stage's size (start-up and resizes only). */
  measureStage(): void;
  /** Screen px per scene unit when the camera shows `r`, on the stage as last measured; 0 while it has no size. */
  scaleAt(r: Rect): number;
  /** What a state leaves shown, from the declared geometry; null if it cannot tell. */
  contentOf(state: unknown): Content | null;
  /** What the play from `from` to `to` moves (bounds.ts motionBounds of the scene's plan), or null. */
  motionOf(from: unknown, to: unknown): Rect | null;
  /**
   * The frame that shows `f` on the stage as it is now, the stamp at the boost that frame gives it; null while the
   * stage has no size. `f` is remembered as what the camera frames, for a refit.
   */
  frame(f: Framing): Rect | null;
  /** Moves the camera to `to`, labels decided first; false when the change is under 1.5% (the camera stays). */
  moveCamera(cam: Camera, to: Rect): Promise<boolean>;
  /** Puts the camera on `f` at once (or keeps its frame), labels decided for it; then the caption list's hold. */
  setCamera(cam: Camera, f: Rect | null): void;
  /** Marker sizes for the frame on screen: a constant size on screen, whatever the zoom. Writes only. */
  markersAt(r: Rect): void;
  /** Slides again the stickers whose text (and so size) or whose actor's place changed since they last slid. */
  slideChanged(): void;
  /** A resize (and late web fonts): the stage measured again, the camera put at once on what it frames. */
  refit(): void;
}

export function createLabels(
  ctx: LessonCtx,
  svg: SVGSVGElement,
  actors: SVGGElement,
  o: { captions: CaptionsCard; fonts: StickerFonts; current(): Rect | null },
): Labels {
  const { def } = ctx;
  const markers = addMarkers(actors);
  /** The live actors by id: what they declared when drawn is what the camera frames. */
  const byId = new Map(all<SVGGElement>(actors, "[data-actor]").map((el) => [el.dataset.actor!, el]));

  /**
   * The scene's own box, unless it has no usable size yet (before layout, display: none). Measured at start-up and by
   * the svg's ResizeObserver (the director's refitCamera), never during a camera move.
   */
  let stage: { w: number; h: number } | null = null;
  function measureStage(): void {
    // clientWidth and clientHeight are whole pixels: a stage 213.6px tall reads as 214, the scale comes out a hair
    // large and text sized to exactly 12px renders at 11.98. The box's own size is used where it is the smaller.
    const box = svg.getBoundingClientRect();
    const w = box.width > 0 ? Math.min(svg.clientWidth, box.width) : svg.clientWidth;
    const h = box.height > 0 ? Math.min(svg.clientHeight, box.height) : svg.clientHeight;
    stage = Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0 ? { w, h } : null;
  }
  /** The svg's default xMidYMid meet. */
  const scaleAt = (r: Rect): number => (stage ? Math.min(stage.w / r.w, stage.h / r.h) : 0);
  /** Stickers grow on small stages (camera.ts labelScale); kept for the slides and the label mode. */
  let labels = 1;
  function scaleLabels(): void {
    if (!stage) return;
    labels = r2(labelScale(stage.w, stage.h));
    svg.style.setProperty("--label-scale", String(labels));
  }
  measureStage();
  scaleLabels();

  const stamp = createStamp(svg, actors, scaleAt);
  // The whole scene (whole.ts), measured again on a resize (the stamp's boost follows the stage) and late fonts.
  const whole = createWhole(ctx, byId, { fonts: o.fonts, stamp });
  const bound = () => whole.bound(stage && stage.w / stage.h);
  let full = bound();

  /**
   * The stickers count at their drawn size whether they show or markers stand in for them, so the frame never depends
   * on that switch.
   */
  function contentOf(state: unknown, stampBoost = 1): Content | null {
    return guarded(() => declaredContent(byId, def.scene.view(state), { labelScale: labels, fonts: o.fonts, stampBoost }));
  }

  /** The smallest sticker text, in scene units (before the label scale). */
  const stickerFont = smallestText(actors);
  /** The frame for `content` with stickers: the widest that keeps their text readable (frameContent). */
  const stickerFrame = (content: Content | null): Rect | null => {
    if (!stage || !full) return null;
    const aspect = stage.w / stage.h;
    // 1% short of the limit, so rounding in the screen transform never leaves text a hair under 12px.
    const readW = ((stage.w * labels * stickerFont) / MIN_LABEL_PX) * 0.99;
    return valid(content ? frameContent(content, full, aspect, readW) : fitFrame(full, full, aspect));
  };
  /** The frame for `content` in the stage's label mode: with markers, the objects alone (the stickers are hidden). */
  function frameFor(content: Content | null): Rect | null {
    if (!stage || !full) return null;
    if (!content || !markersHere()) return stickerFrame(content);
    return valid(fitFrame(content.objects, full, stage.w / stage.h));
  }

  /** Whether sticker text at `frame` would be under 12px on the stage as it is now. */
  const smallAt = (frame: Rect | null): boolean => !!stage && !!frame && (stage.w / frame.w) * stickerFont * labels < MIN_LABEL_PX - 0.01;
  /**
   * The stage's label mode, decided once per stage size and never per step (so it never switches mid-lesson): markers
   * and the caption list on every step if any step's sticker text would be under 12px, stickers on every step
   * otherwise. A resize decides again.
   */
  let modeKey = "";
  let useMarkers = false;
  function markersHere(): boolean {
    const key = stage ? `${stage.w}x${stage.h}x${labels}` : "";
    if (key !== modeKey) {
      modeKey = key;
      const each = def.steps.map((st) => contentOf(st.state));
      useMarkers = !!stage && (def.scene.still ? smallAt(stickerFrame(joinAll(each))) : each.some((c) => smallAt(stickerFrame(c))));
    }
    return useMarkers;
  }

  const shownAt = (state: unknown) => Object.entries(def.scene.view(state)).flatMap(([id, v]) => (v.o > 0 ? [id] : []));
  const slides = createSlides(all<SVGGElement>(actors, ".sticker"), def.scene.still ? def.steps.map((s) => shownAt(s.state)) : undefined, byId, stamp.boostAt);
  /** The stage's label mode, as labelsFor last decided it. */
  let small = false;
  let labelFrame: Rect | null = null;

  /** At every camera frame: labels stay inside what the camera shows now, so none is cut off while it moves. */
  function markersAt(r: Rect): void {
    if (!small) {
      if (labelFrame) slides.all(r, scaleAt(r), labels);
      return;
    }
    sizeMarkers(svg, scaleAt(r));
    // Markers whose anchors lie close together move apart, so each number can be read (markers.ts spread).
    placeMarkers(markers, scaleAt(r));
  }

  /**
   * Once per camera move or set, for the frame it heads to: the label mode (markersHere, on the cached stage size) and
   * the stamp's boost (written only when it changes). The stickers follow the camera itself (markersAt).
   */
  function labelsFor(frame: Rect): void {
    if (fellBack(ctx.root)) return;
    const scale = scaleAt(frame);
    if (!(scale > 0)) return;
    labelFrame = frame;
    small = markersHere();
    svg.toggleAttribute("data-small-labels", small);
    o.captions.mode(small);
    const here = o.current();
    if (here) markersAt(here);
    stamp.write(frame);
  }

  /** What the camera frames (the last `frame` asked for) and the camera itself, for a refit. */
  let framed: Framing | null = null;
  let camera: Camera | null = null;
  function frame(asked: Framing): Rect | null {
    // A still camera frames every step at once, whatever is asked for (scene.ts `still`).
    const f = def.scene.still ? { states: def.steps.map((s) => s.state), motion: null } : asked;
    framed = f;
    if (whole.stale()) remeasure(); // the OS's reduced-motion setting changed mid-lesson
    const m = f.motion ? { all: f.motion, objects: f.motion } : null;
    // The boost depends on the frame's zoom and the frame on the boosted stamp: settled together (stamp.ts), so
    // labelsFor writes the boost the frame was made with.
    return stamp.frame((boost) => frameFor(joinAll([...f.states.map((s) => contentOf(s, boost)), m])));
  }

  async function moveCamera(cam: Camera, to: Rect): Promise<boolean> {
    camera = cam;
    if (moveFor(cam.current(), to).skip) {
      // Under 1.5%: leave the view alone, with the labels decided for it (a cancelled move may have left them on
      // another frame).
      const here = cam.current();
      if (!labelFrame || !same(labelFrame, here)) labelsFor(here);
      return false;
    }
    labelsFor(to);
    await cam.moveTo(to);
    return true;
  }
  /** Start-up and resizes only. */
  function setCamera(cam: Camera, f: Rect | null): void {
    camera = cam;
    const here = cam.current();
    const frame = f && !same(f, here) ? f : here;
    labelsFor(frame);
    if (frame !== here) cam.set(frame);
    markersAt(frame);
    o.captions.hold();
  }

  function slideChanged(): void {
    const scale = labelFrame ? scaleAt(labelFrame) : 0;
    if (small || !labelFrame || !(scale > 0)) return;
    slides.changed(labelFrame, scale, labels);
  }

  /** The stage and the whole scene measured again; true when the bound changed (the label mode is then decided again). */
  function remeasure(): boolean {
    measureStage();
    scaleLabels();
    const was = full;
    full = bound();
    const changed = !was || !full || !same(was, full);
    if (changed) modeKey = "";
    return changed;
  }

  function refit(): void {
    if (!camera || fellBack(ctx.root)) return;
    remeasure();
    setCamera(camera, framed ? frame(framed) : null);
  }

  // Late web fonts: the stickers' boxes and the whole-scene bound are measured again, the slides and the label mode
  // decided again, and the camera refits, when any of it changed.
  onLateFonts(ctx, () => {
    const resized = refitStickers(actors, o.fonts);
    if (!remeasure() && !resized) return;
    slides.clear();
    modeKey = "";
    if (camera) setCamera(camera, framed ? frame(framed) : null);
  });

  const api = { measureStage, motionOf: whole.motionOf, frame, moveCamera, setCamera, markersAt, slideChanged, refit };
  return { ...api, scaleAt, full: () => full, contentOf: (state) => contentOf(state) };
}
