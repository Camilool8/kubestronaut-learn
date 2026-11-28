/*
 * The stage's pure geometry: what a state shows (Content), the camera's frame for it (frameContent), the stamp's boost
 * for a zoom, and small rectangle helpers. Numbers in, numbers out: no DOM, no state. The DOM the stage draws lives in
 * fade.ts, markers.ts, slides.ts and stamp.ts; framing.ts puts them together.
 */
import { CAMERA, fitFrame, union, type Rect } from "../../../engine/camera";

/**
 * What a state shows, from the geometry its actors declared (engine/bounds.ts contentOf): `all` includes the stickers
 * at their label scale, `objects` leaves them out (a sticker that does not fit the frame slides into it, slideSticker).
 */
export type Content = { all: Rect; objects: Rect };

export const joinContent = (a: Content, b: Content): Content => ({ all: union(a.all, b.all), objects: union(a.objects, b.objects) });
/** Every content given joined; null when none is. */
export const joinAll = (list: (Content | null)[]): Content | null =>
  list.reduce<Content | null>((a, b) => (a && b ? joinContent(a, b) : (a ?? b)), null);

/** What the camera frames: what `states` show, and what a play between them moves (`motion`: motionBounds). */
export type Framing = { states: unknown[]; motion?: Rect | null };

/**
 * The camera's frame for `content`: everything, stickers included, when that frame still leaves sticker text 12px or
 * more (no wider than `readW` units). Otherwise as wide as readable labels allow around the objects, leaning towards
 * the stickers, and the stickers slide in from the edges (slideSticker). If the objects alone need more than that, the
 * objects' frame: labels are then too small and the markers take over (framing.ts labelsFor).
 * That middle frame is kept inside the whole scene's fit only along an axis where everything (with its margins) does
 * not fit it. Along an axis where it does, the frame stays centred on everything: on a tall stage (a phone) the frame
 * is taller than what it shows, and keeping it inside the fit would push it to one end and leave the spare room as
 * an empty floor on the other.
 */
export function frameContent(content: Content, full: Rect, aspect: number, readW: number): Rect {
  const whole = fitFrame(content.all, full, aspect);
  if (whole.w <= readW + 0.01) return whole;
  const tight = fitFrame(content.objects, full, aspect);
  if (tight.w >= readW) return tight;
  const fullFit = fitFrame(full, full, aspect);
  const w = readW;
  const h = w / aspect;
  const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), Math.max(lo, hi));
  // Centred on everything with its margins, then moved only as far as it takes to keep the objects' frame inside,
  // and the whole scene's along an axis where everything does not fit.
  const { side, top, bottom } = CAMERA.margins;
  const cx = content.all.x + content.all.w / 2;
  const cy = content.all.y - top + (content.all.h + top + bottom) / 2;
  let x = clamp(cx - w / 2, tight.x + tight.w - w, tight.x);
  let y = clamp(cy - h / 2, tight.y + tight.h - h, tight.y);
  if (content.all.w + 2 * side > w) x = clamp(x, fullFit.x, fullFit.x + fullFit.w - w);
  if (content.all.h + top + bottom > h) y = clamp(y, fullFit.y, fullFit.y + fullFit.h - h);
  return { x, y, w, h };
}

/** Equal to the viewBox's own precision (a hundredth of a unit). */
export function same(a: Rect, b: Rect): boolean {
  return Math.abs(a.x - b.x) < 0.01 && Math.abs(a.y - b.y) < 0.01 && Math.abs(a.w - b.w) < 0.01 && Math.abs(a.h - b.h) < 0.01;
}

/** A valid frame (finite, with a size), or null. */
export const valid = (r: Rect): Rect | null => ([r.x, r.y, r.w, r.h].every(Number.isFinite) && r.w > 0 && r.h > 0 ? r : null);

/** No visible text under this size on screen, in px: sticker, marker and stamp text. */
export const MIN_LABEL_PX = 12;

/** How much the stamp grows at `scale` (screen px per unit) so its `font` (units) stays 12px; rounded up, never under. */
export const stampBoostAt = (font: number, scale: number): number =>
  font > 0 && scale > 0 ? Math.max(1, Math.ceil((MIN_LABEL_PX / (font * scale)) * 100) / 100) : 1;

/** What every play between neighbouring steps moves, both ways (`motionOf`, the labels' motionBounds of a plan). */
export function playsMove(steps: readonly { state: unknown }[], motionOf: (from: unknown, to: unknown) => Rect | null): Rect | null {
  let out: Rect | null = null;
  steps.forEach((st, i) => {
    const next = steps[i + 1];
    if (next) for (const m of [motionOf(st.state, next.state), motionOf(next.state, st.state)]) if (m) out = out ? union(out, m) : m;
  });
  return out;
}
