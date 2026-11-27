/*
 * The sticker slides: a sticker whose box would leave the frame slides inside it (engine/shapes.ts slideSticker),
 * LABEL_INSET_PX from the stage's edges. A sticker is drawn in its actor's own coordinates, and the engine translates
 * the actor by where `place` put it, so the frame is moved into those coordinates first. A slide depends on the frame,
 * the label scale, the sticker's text (its size) and its actor's place: each sticker remembers what it last slid for,
 * so a phase slides again only the ones whose text or place changed. WeakMap and attribute reads, no layout.
 */
import { slideSticker, stickerSub } from "../../../engine/shapes";
import { iso } from "../../../engine/iso";
import { restingOf } from "../../../engine/scene";
import type { Rect } from "../../../engine/camera";

/** Stickers keep this far (screen px) from the stage's edges: they slide in rather than being cut off. */
const LABEL_INSET_PX = 6;

/**
 * Where `place` put the actor that carries `el` (and any actor around it), in scene units: the engine translates the
 * actor by this, so `el`'s own coordinates are the scene's moved back by it. WeakMap reads, no layout.
 */
export function placeOf(el: Element): [number, number] {
  let [dx, dy] = [0, 0];
  for (let a = el.closest("[data-actor]"); a; a = a.parentElement?.closest("[data-actor]") ?? null) {
    const r = restingOf(a);
    const [x, y] = iso(r.x, r.y, r.z);
    dx += x;
    dy += y;
  }
  return [dx, dy];
}

export interface Slides {
  /** Slides every sticker inside `frame`, at `scale` screen px per unit and the label scale `labels`. */
  all(frame: Rect, scale: number, labels: number): void;
  /** Slides again, inside `frame`, only the stickers whose text or actor's place changed since they last slid. */
  changed(frame: Rect, scale: number, labels: number): void;
  /** Forgets what every sticker last slid for (late fonts resized them): the next `changed` slides them all. */
  clear(): void;
}

export function createSlides(stickers: readonly SVGGElement[]): Slides {
  /** What a sticker's slide depends on besides the frame: its text (its size) and its actor's place. */
  const key = (st: SVGGElement) => `${stickerSub(st)}@${placeOf(st).join(",")}`;
  const slid = new Map<SVGGElement, string>();
  /** The frame moved into the sticker's own coordinates (its actor's place undone), then the slide. */
  function one(st: SVGGElement, frame: Rect, scale: number, labels: number): void {
    const [dx, dy] = placeOf(st);
    slideSticker(st, { x: frame.x - dx, y: frame.y - dy, w: frame.w, h: frame.h }, labels, LABEL_INSET_PX / scale);
    slid.set(st, key(st));
  }
  return {
    all(frame, scale, labels) {
      for (const st of stickers) one(st, frame, scale, labels);
    },
    changed(frame, scale, labels) {
      for (const st of stickers) if (key(st) !== slid.get(st)) one(st, frame, scale, labels);
    },
    clear: () => slid.clear(),
  };
}
