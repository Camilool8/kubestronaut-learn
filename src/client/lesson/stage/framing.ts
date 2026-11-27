/*
 * What the camera frames and how the stage labels what it shows. The stage's size is cached (measured at start-up and
 * on a resize, never in a camera frame). The camera frames a state from the geometry the actors declared when they were
 * drawn and the scene's view of that state (engine/bounds.ts contentOf; sticker text by canvas, engine/text.ts), so it
 * knows a step's frame before the step plays, and reads no DOM to know it. Stickers scale by --label-scale on narrow
 * stages and slide inside the frame (slideSticker). Stickers or markers (with the caption list) is decided once per
 * stage size, never per step. The label mode, the sticker slides and the stamp boost are decided once per camera move,
 * for the frame it heads to (labelsFor). Frame cost (spec "Engine"): a camera frame writes the viewBox, the floor fade
 * and the markers' sizes, from the cached stage size; it reads no layout. A play is framed with what it moves (a move's
 * path and arc, a hop, a shake: bounds.ts motionBounds) and the stamp at the boost it will have (two passes, frame).
 */
import { slideSticker, stickerSub } from "../../../engine/shapes";
import { contentOf as declaredContent, motionBounds, sceneBounds } from "../../../engine/bounds";
import type { StickerFonts } from "../../../engine/text";
import { r2 } from "../../../engine/num";
import { fitFrame, labelScale, moveFor, type createCamera, type Rect } from "../../../engine/camera";
import { all, fellBack, type LessonCtx } from "../context";
import type { CaptionsCard } from "../cards/captions";
import { addMarkers, frameContent, guarded, joinAll, MIN_LABEL_PX, placeOf, playsMove, same, sizeMarkers, smallestText, stampBoostAt, valid } from "./geometry";
import type { Content, Framing } from "./geometry";
import { onLateFonts, refitStickers } from "./fonts";
/** Stickers keep this far (screen px) from the stage's edges: they slide in rather than being cut off. */
const LABEL_INSET_PX = 6;

export type Camera = ReturnType<typeof createCamera>;
export type { Framing };

export interface Labels {
  /** The whole-scene bound (bounds.ts sceneBounds over every step and what each play moves), or null. */
  full(): Rect | null;
  /** Re-reads the stage's size (start-up and resizes only). */
  measureStage(): void;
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
  const motionOf = (from: unknown, to: unknown): Rect | null =>
    guarded(() => motionBounds(byId, def.scene.plan(from, to), def.scene.view(from)));
  // The whole-scene bound, "full" for the camera, which never shows more and zooms in at most 2x on it: every step's
  // content from the declared geometry, stickers at label scale 1 (grown ones slide in, slideSticker), and what every
  // play between neighbouring steps moves.
  const motion = playsMove(def.steps, motionOf);
  const bound = () => guarded(() => sceneBounds(byId, def.steps.map((st) => def.scene.view(st.state)), { fonts: o.fonts, motion }));
  let full = bound();

  /**
   * The scene's own box, unless it has no usable size yet (before layout, display: none). Measured at start-up and by
   * the svg's ResizeObserver (the director's refitCamera), never during a camera move.
   */
  let stage: { w: number; h: number } | null = null;
  function measureStage(): void {
    const w = svg.clientWidth;
    const h = svg.clientHeight;
    stage = Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0 ? { w, h } : null;
  }
  /** Screen px per scene unit when the camera shows `r` (the svg's default xMidYMid meet). */
  const scaleAt = (r: Rect): number => (stage ? Math.min(stage.w / r.w, stage.h / r.h) : 0);
  /** Stickers grow on narrow stages (camera.ts labelScale); kept for the slides and the label mode. */
  let labels = 1;
  function scaleLabels(): void {
    if (!stage) return;
    labels = r2(labelScale(stage.w));
    svg.style.setProperty("--label-scale", String(labels));
  }
  measureStage();
  scaleLabels();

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
      useMarkers = !!stage && def.steps.some((st) => smallAt(stickerFrame(contentOf(st.state))));
    }
    return useMarkers;
  }

  const stickers = all<SVGGElement>(actors, ".sticker");
  /** What a sticker's slide depends on besides the frame: its text (its size) and its actor's place. */
  const slideKey = (st: SVGGElement) => `${stickerSub(st)}@${placeOf(st).join(",")}`;
  /** Each sticker's key when it last slid: a phase slides again only the stickers whose text or place changed. */
  const slid = new Map<SVGGElement, string>();
  /** The frame moved into the sticker's own coordinates (its actor's place undone), then the slide. */
  function slideOne(st: SVGGElement, frame: Rect, scale: number): void {
    const [dx, dy] = placeOf(st);
    slideSticker(st, { x: frame.x - dx, y: frame.y - dy, w: frame.w, h: frame.h }, labels, LABEL_INSET_PX / scale);
    slid.set(st, slideKey(st));
  }

  /** The stamp's font size in scene units (scene.css; its boost scales the stamp, not the font), or 0 with no stamp. */
  const stampEl = actors.querySelector(".stamp-text");
  const stampFont = stampEl ? parseFloat(getComputedStyle(stampEl).fontSize) : 0;
  const boostAt = (frame: Rect): number => stampBoostAt(stampFont, scaleAt(frame));
  let stampBoost = NaN;
  /** The stage's label mode, as labelsFor last decided it. */
  let small = false;
  let labelFrame: Rect | null = null;

  function markersAt(r: Rect): void {
    if (small) sizeMarkers(markers, scaleAt(r));
  }

  /**
   * Once per camera move or set, for the frame it heads to: the label mode (markersHere, on the cached stage size), the
   * stickers slid inside that frame, and the stamp's boost (written only when it changes).
   */
  function labelsFor(frame: Rect): void {
    if (fellBack(ctx.root)) return;
    const scale = scaleAt(frame);
    if (!(scale > 0)) return;
    labelFrame = frame;
    small = markersHere();
    svg.toggleAttribute("data-small-labels", small);
    o.captions.mode(small);
    // Keeps every sticker's box inside `frame` (slideSticker).
    if (!small) for (const st of stickers) slideOne(st, frame, scale);
    const here = o.current();
    if (here) markersAt(here);
    const boost = boostAt(frame);
    if (boost !== stampBoost) {
      stampBoost = boost;
      svg.style.setProperty("--stamp-boost", String(boost));
    }
  }

  /** What the camera frames (the last `frame` asked for) and the camera itself, for a refit. */
  let framed: Framing | null = null;
  let camera: Camera | null = null;
  function frame(f: Framing): Rect | null {
    framed = f;
    const m = f.motion ? { all: f.motion, objects: f.motion } : null;
    const at = (boost: number) => frameFor(joinAll([...f.states.map((s) => contentOf(s, boost)), m]));
    // The boost depends on the frame's zoom and the frame on the boosted stamp: frame it at rest, then once more with
    // the boost that frame gives it. labelsFor then writes the boost of the frame the camera heads to.
    const first = at(1);
    const boost = first ? boostAt(first) : 1;
    return boost === 1 ? first : at(boost);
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
    if (frame === here) markersAt(frame);
    else cam.set(frame);
    o.captions.hold();
  }

  function slideChanged(): void {
    const scale = labelFrame ? scaleAt(labelFrame) : 0;
    if (small || !labelFrame || !(scale > 0)) return;
    for (const st of stickers) if (slideKey(st) !== slid.get(st)) slideOne(st, labelFrame, scale);
  }

  function refit(): void {
    if (!camera || fellBack(ctx.root)) return;
    measureStage();
    scaleLabels();
    setCamera(camera, framed ? frame(framed) : null);
  }

  // Late web fonts: the stickers' boxes and the whole-scene bound are measured again, the slides and the label mode
  // decided again, and the camera refits, when any of it changed.
  onLateFonts(ctx, () => {
    const [was, resized] = [full, refitStickers(actors, o.fonts)];
    full = bound();
    if (!resized && was && full && same(was, full)) return;
    slid.clear();
    modeKey = "";
    refit();
  });

  const api = { measureStage, motionOf, frame, moveCamera, setCamera, markersAt, slideChanged, refit };
  return { ...api, full: () => full, contentOf: (state) => contentOf(state) };
}
