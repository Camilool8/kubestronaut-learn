/*
 * What the camera frames and how the stage labels what it shows. The stage's size is cached (measured at start-up and
 * on a resize, never in a camera frame). The camera frames a state from the geometry the actors declared when they were
 * drawn and the scene's view of that state (engine/bounds.ts contentOf; sticker text by canvas, engine/text.ts), so it
 * knows a step's frame before the step plays, and reads no DOM to know it. Stickers scale by --label-scale on narrow
 * stages and slide inside the frame (slideSticker). Stickers or markers (with the caption list) is decided once per
 * stage size, never per step. The label mode, the sticker slides and the stamp boost are decided once per camera move,
 * for the frame it heads to (labelsFor). Frame cost (spec "Engine"): a camera frame writes the viewBox, the floor fade
 * and the markers' sizes, from the cached stage size; it reads no layout.
 */
import { slideSticker, stickerSub, svgEl } from "../../../engine/shapes";
import { contentOf as declaredContent, sceneBounds } from "../../../engine/bounds";
import type { StickerFonts } from "../../../engine/text";
import { fitFrame, labelScale, moveFor, type createCamera, type Rect } from "../../../engine/camera";
import { all, fellBack, type LessonCtx } from "../context";
import type { CaptionsCard } from "../cards/captions";
import { frameContent, placeOf, same, valid, type Content } from "./geometry";

const MIN_LABEL_PX = 12;
/** Stickers keep this far (screen px) from the stage's edges: they slide in rather than being cut off. */
const LABEL_INSET_PX = 6;

export type Camera = ReturnType<typeof createCamera>;

export interface Labels {
  /** The whole-scene bound (bounds.ts sceneBounds over every step), or null. */
  full: Rect | null;
  /** Re-reads the stage's size (start-up and resizes only). */
  measureStage(): void;
  /** Sets the stickers' scale for the stage's width. */
  scaleLabels(): void;
  /** What a state leaves shown, from the declared geometry; null if it cannot tell. */
  contentOf(state: unknown): Content | null;
  /** The frame that shows `content` on the stage as it is now; null while the stage has no size. */
  frameFor(content: Content | null): Rect | null;
  /** Moves the camera to `to`, labels decided first; false when the change is under 1.5% (the camera stays). */
  moveCamera(cam: Camera, to: Rect): Promise<boolean>;
  /** Puts the camera on `f` at once (or keeps its frame), labels decided for it; then the caption list's hold. */
  setCamera(cam: Camera, f: Rect | null): void;
  /** Marker sizes for the frame on screen: a constant size on screen, whatever the zoom. Writes only. */
  markersAt(r: Rect): void;
  /** Slides again the stickers whose text (and so size) or whose actor's place changed since they last slid. */
  slideChanged(): void;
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
  // The whole-scene bound, "full" for the camera, which never shows more and zooms in at most 2x on it: every step's
  // content from the declared geometry, stickers at label scale 1 (grown ones slide in, slideSticker).
  const full = guarded(() => sceneBounds(byId, def.steps.map((st) => def.scene.view(st.state)), { fonts: o.fonts }));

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
    labels = Math.round(labelScale(stage.w) * 100) / 100;
    svg.style.setProperty("--label-scale", String(labels));
  }
  measureStage();
  scaleLabels();

  /**
   * The stickers count at their drawn size whether they show or markers stand in for them, so the frame never depends
   * on that switch.
   */
  function contentOf(state: unknown): Content | null {
    return guarded(() => declaredContent(byId, def.scene.view(state), { labelScale: labels, fonts: o.fonts }));
  }

  /** The smallest sticker text, in scene units (before the label scale). */
  const stickerFont = Math.min(
    ...all<SVGTextElement>(actors, ".sticker text").map((t) => parseFloat(getComputedStyle(t).fontSize)).filter((n) => n > 0),
    MIN_LABEL_PX,
  );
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
  let stampBoost = NaN;
  /** The stage's label mode, as labelsFor last decided it. */
  let small = false;
  let labelFrame: Rect | null = null;

  function markersAt(r: Rect): void {
    const scale = scaleAt(r);
    if (!small || !(scale > 0)) return;
    for (const m of markers) {
      m.circle.setAttribute("r", String(11 / scale));
      m.text.setAttribute("font-size", String(MIN_LABEL_PX / scale));
    }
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
    // Rounded up so floating point never leaves the text a hair under 12px.
    const boost = stampFont > 0 ? Math.max(1, Math.ceil((MIN_LABEL_PX / (stampFont * scale)) * 100) / 100) : 1;
    if (boost !== stampBoost) {
      stampBoost = boost;
      svg.style.setProperty("--stamp-boost", String(boost));
    }
  }

  async function moveCamera(cam: Camera, to: Rect): Promise<boolean> {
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

  return { full, measureStage, scaleLabels, contentOf, frameFor, moveCamera, setCamera, markersAt, slideChanged };
}

/** A lesson's `view` throwing is reported, and the camera then has nothing to frame. */
function guarded<T>(fn: () => T | null): T | null {
  try {
    return fn();
  } catch (err) {
    reportError(err);
    return null;
  }
}

/** A numbered marker at each sticker's anchor, shown instead of the sticker when labels would be too small. */
function addMarkers(actors: SVGGElement): { circle: SVGCircleElement; text: SVGTextElement }[] {
  return all<SVGGElement>(actors, ".sticker").map((sticker, i) => {
    const dot = sticker.querySelector(".sticker-dot");
    const x = dot?.getAttribute("cx") ?? "0";
    const y = dot?.getAttribute("cy") ?? "0";
    const g = svgEl(sticker.parentNode as Element, "g", { class: "caption-marker", "aria-hidden": "true" });
    sticker.after(g);
    const circle = svgEl(g, "circle", { cx: x, cy: y });
    const text = svgEl(g, "text", { x, y, "text-anchor": "middle", "dominant-baseline": "central" });
    text.textContent = String(i + 1);
    return { circle, text };
  });
}
