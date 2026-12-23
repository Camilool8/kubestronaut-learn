/*
 * The sticker slides: a sticker whose box would leave the frame slides inside it (engine/shapes.ts slideSticker),
 * LABEL_INSET_PX from the stage's edges. A sticker is drawn in its actor's own coordinates, and the engine translates
 * the actor by where `place` put it, so the frame is moved into those coordinates first. A slide depends on the frame,
 * the label scale, the sticker's text (its size) and its actor's place: each sticker remembers what it last slid for,
 * so a phase slides again only the ones whose text or place changed. WeakMap and attribute reads, no layout.
 */
import { geometryOf } from "../../../engine/bounds";
import { slideSticker, stickerSub } from "../../../engine/shapes";
import { iso } from "../../../engine/iso";
import { restingOf } from "../../../engine/scene";
import type { Rect } from "../../../engine/camera";

/** Stickers keep this far (screen px) from the stage's edges: they slide in rather than being cut off. */
const LABEL_INSET_PX = 6;
/** Stickers that show together keep this far (screen px) from each other. */
const LABEL_GAP_PX = 7;
/** An object over this share of the frame is ground for labels (a plate, a plot), not something to keep off. */
const SMALL_SHARE = 0.1;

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

type Box = Rect;

/**
 * Moves boxes that overlap apart, a little at a time, and keeps each inside `area`: every pair in `pairs` ends `gap`
 * apart when there is room. A box also keeps off the anchor dots (`dots`) of the stickers it shows with, and off the
 * small objects of its picture (`blocks`: box index, rectangle). Returns how far each box moved. Pure, and the same input always gives the same result, so labels never jump.
 */
export function separate(boxes: readonly Box[], pairs: readonly (readonly [number, number])[], dots: readonly (readonly [number, number])[], area: Rect, gap: number, blocks: readonly (readonly [number, Rect])[] = []): [number, number][] {
  const at = boxes.map((b) => ({ ...b }));
  const push = (a: Box, b: Readonly<Box>, share: number): boolean => {
    const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + gap;
    const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + gap;
    if (ox <= 0.01 || oy <= 0.01) return false;
    // Along the axis that needs the smaller move; boxes level with each other part the way their centres lie.
    const dir = (p: number, q: number) => (p <= q ? -1 : 1);
    if (ox < oy) {
      const d = dir(a.x + a.w / 2, b.x + b.w / 2) * ox;
      a.x += d * share;
      if (share < 1) (b as Box).x -= d * (1 - share);
    } else {
      const d = dir(a.y + a.h / 2, b.y + b.h / 2) * oy;
      a.y += d * share;
      if (share < 1) (b as Box).y -= d * (1 - share);
    }
    return true;
  };
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, hi));
  for (let pass = 0; pass < 240; pass++) {
    let moved = false;
    for (const [i, j] of pairs) {
      if (pass < 200) for (const [a, b] of [[i, j], [j, i]] as const) {
        const [x, y] = dots[b]!;
        if (push(at[a]!, { x, y, w: 0, h: 0 }, 1)) moved = true;
      }
      if (push(at[i]!, at[j]!, 0.5)) moved = true;
    }
    // Objects and anchor dots give way last: when a corner is too tight for both, labels stay readable and apart.
    if (pass < 200) for (const [i, r] of blocks) if (push(at[i]!, r, 1)) moved = true;
    for (const b of at) {
      b.x = clamp(b.x, area.x, area.x + area.w - b.w);
      b.y = clamp(b.y, area.y, area.y + area.h - b.h);
    }
    if (!moved) break;
  }
  return at.map((b, i) => [b.x - boxes[i]!.x, b.y - boxes[i]!.y]);
}

export interface Slides {
  /** Slides every sticker inside `frame`, at `scale` screen px per unit and the label scale `labels`. */
  all(frame: Rect, scale: number, labels: number): void;
  /** Slides again, inside `frame`, only the stickers whose text or actor's place changed since they last slid. */
  changed(frame: Rect, scale: number, labels: number): void;
  /** Forgets what every sticker last slid for (late fonts resized them): the next `changed` slides them all. */
  clear(): void;
}

/**
 * `together` lists, for every step, the actors it shows. When given (a still scene, whose stickers keep one place for
 * the whole lesson), stickers that show in the same step are kept apart, once per frame, for all steps at once.
 */
export function createSlides(stickers: readonly SVGGElement[], together?: readonly (readonly string[])[], objects?: ReadonlyMap<string, SVGGElement>): Slides {
  const owner = stickers.map((st) => st.closest("[data-actor]")?.getAttribute("data-actor") ?? "");
  const pairs: [number, number][] = [];
  if (together) {
    const shows = together.map((ids) => new Set(ids));
    for (let i = 0; i < stickers.length; i++)
      for (let j = i + 1; j < stickers.length; j++) if (shows.some((s) => s.has(owner[i]!) && s.has(owner[j]!))) pairs.push([i, j]);
  }
  /** The actors each sticker shows with, whose small objects it keeps off. */
  const beside: string[][] = owner.map((id) => (together ? [...new Set(together.filter((ids) => ids.includes(id)).flat())] : []));
  const nudges = new Map<SVGGElement, [number, number]>();
  /** The small objects a sticker must not cover, as rectangles on the stage: a plate or a plot is not one (labels lie on it). */
  function blocksIn(frame: Rect): [number, Rect][] {
    const rects = new Map<string, Rect>();
    for (const [id, el] of objects ?? []) {
      const o = geometryOf(el).object;
      if (!o || el.querySelector(":scope > .box") === null || o.w * o.h > SMALL_SHARE * frame.w * frame.h) continue;
      const [dx, dy] = placeOf(el);
      // The rectangle round an isometric block has empty corners: a tenth of its width comes off each side.
      rects.set(id, { x: o.x + dx + o.w * 0.1, y: o.y + dy, w: o.w * 0.8, h: o.h });
    }
    return beside.flatMap((ids, i) => ids.flatMap((id): [number, Rect][] => (rects.has(id) ? [[i, rects.get(id)!]] : [])));
  }
  /** What a sticker's slide depends on besides the frame: its text (its size) and its actor's place. */
  const key = (st: SVGGElement) => `${stickerSub(st)}@${placeOf(st).join(",")}`;
  const slid = new Map<SVGGElement, string>();
  /** The frame moved into the sticker's own coordinates (its actor's place undone), then the slide. */
  function one(st: SVGGElement, frame: Rect, scale: number, labels: number): Rect | null {
    const [dx, dy] = placeOf(st);
    const box = slideSticker(st, { x: frame.x - dx, y: frame.y - dy, w: frame.w, h: frame.h }, labels, LABEL_INSET_PX / scale, nudges.get(st));
    slid.set(st, key(st));
    return box;
  }
  const api: Slides = {
    all(frame, scale, labels) {
      nudges.clear();
      const local = stickers.map((st) => one(st, frame, scale, labels));
      if (!together || local.some((b) => !b)) return;
      // On the stage: each sticker's own coordinates, moved by where its actor stands.
      const at = stickers.map(placeOf);
      const boxes = local.map((b, i) => ({ ...b!, x: b!.x + at[i]![0], y: b!.y + at[i]![1] }));
      const dots = stickers.map((st, i): [number, number] => {
        const dot = st.querySelector(".sticker-dot");
        return [Number(dot?.getAttribute("cx")) + at[i]![0], Number(dot?.getAttribute("cy")) + at[i]![1]];
      });
      const inset = LABEL_INSET_PX / scale;
      const area = { x: frame.x + inset, y: frame.y + inset, w: frame.w - 2 * inset, h: frame.h - 2 * inset };
      separate(boxes, pairs, dots, area, LABEL_GAP_PX / scale, blocksIn(frame)).forEach(([x, y], i) => {
        if (Math.hypot(x, y) < 0.01) return;
        nudges.set(stickers[i]!, [x, y]);
        one(stickers[i]!, frame, scale, labels);
      });
    },
    changed(frame, scale, labels) {
      const stale = stickers.filter((st) => key(st) !== slid.get(st));
      // Stickers kept apart are placed together: one that changed can move its neighbours.
      if (stale.length && together) return api.all(frame, scale, labels);
      for (const st of stale) one(st, frame, scale, labels);
    },
    clear: () => slid.clear(),
  };
  return api;
}
