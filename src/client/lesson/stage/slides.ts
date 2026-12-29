/*
 * The sticker slides: a sticker whose box would leave the frame slides inside it (engine/shapes.ts slideSticker),
 * LABEL_INSET_PX from the stage's edges. A sticker is drawn in its actor's own coordinates, and the engine translates
 * the actor by where `place` put it, so the frame is moved into those coordinates first. A slide depends on the frame,
 * the label scale, the sticker's text (its size) and its actor's place: each sticker remembers what it last slid for,
 * so a phase slides again only the ones whose text or place changed. WeakMap and attribute reads, no layout.
 */
import { fromLeft, geometryOf } from "../../../engine/bounds";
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
/** A sticker that still hides more than this of an object (see `hidden`) after the pushes looks for a free place. */
const HIDES = 0.25;
/** Covering an anchor dot is as bad as hiding this much (see `hidden`) of an object. */
const DOT_COST = 0.15;

/**
 * Where `place` put the actor that carries `el` (and any actor around it), in scene units: the engine translates the
 * actor by this, so `el`'s own coordinates are the scene's moved back by it. WeakMap reads, no layout.
 */
function placeOf(el: Element): [number, number] {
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

const shared = (a: Rect, b: Rect): number =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
/** How much of an object `a` hides: 0 for nothing, 2 for all of it. Its top, where the icon is, counts twice. */
const hidden = (a: Rect, object: Rect): number => {
  const top = { ...object, h: object.h * 0.6 };
  return shared(a, object) / (object.w * object.h) + shared(a, top) / (top.w * top.h);
};
const near = (a: Rect, b: Rect, gap: number): boolean =>
  a.x < b.x + b.w + gap - 0.01 && b.x < a.x + a.w + gap - 0.01 && a.y < b.y + b.h + gap - 0.01 && b.y < a.y + a.h + gap - 0.01;

/** Whether the line from `p` to `q` runs through `r` (the slab test). */
function crosses(p: readonly [number, number], q: readonly [number, number], r: Rect): boolean {
  let [t0, t1] = [0, 1];
  for (const [from, to, lo, hi] of [[p[0], q[0], r.x, r.x + r.w], [p[1], q[1], r.y, r.y + r.h]] as const) {
    const d = to - from;
    if (Math.abs(d) < 1e-9) {
      if (from <= lo || from >= hi) return false;
      continue;
    }
    const [a, b] = [(lo - from) / d, (hi - from) / d];
    t0 = Math.max(t0, Math.min(a, b));
    t1 = Math.min(t1, Math.max(a, b));
  }
  return t0 < t1;
}

/**
 * The best place for a box that the pushes left on an object: pushed out of one object onto the next, it cannot get
 * past them a little at a time. The places worth trying touch something: an edge of `area`, or, `gap` away, an object,
 * a label or a dot. It never lands on a label; of the rest it takes the one that hides the least, keeps lines off
 * labels and objects, then has the shortest line to its anchor. Where it is now is one of the places, so it never gets worse.
 */
function freePlace(box: Box, dot: readonly [number, number], blocks: readonly Rect[], plates: readonly Rect[], labels: readonly { box: Rect; dot: readonly [number, number] }[], area: Rect, gap: number): Box {
  const dots = [dot, ...labels.map((l) => l.dot)].map(([x, y]) => ({ x, y, w: 0, h: 0 }));
  const around = [...blocks, ...labels.map((l) => l.box), ...dots];
  const inside = (v: number, lo: number, size: number, own: number) => v >= lo - 0.01 && v + own <= lo + size + 0.01;
  const xs = [box.x, area.x, area.x + area.w - box.w, ...around.flatMap((r) => [r.x - box.w - gap, r.x + r.w + gap])].filter((x) => inside(x, area.x, area.w, box.w));
  const ys = [box.y, area.y, area.y + area.h - box.h, ...around.flatMap((r) => [r.y - box.h - gap, r.y + r.h + gap])].filter((y) => inside(y, area.y, area.h, box.h));
  const end = (b: Rect, [x, y]: readonly [number, number]): [number, number] => [Math.max(b.x, Math.min(x, b.x + b.w)), Math.max(b.y, Math.min(y, b.y + b.h))];
  let best = box;
  let least = Infinity;
  for (const x of xs)
    for (const y of ys) {
      const at = { ...box, x, y };
      const here = x === box.x && y === box.y;
      if (!here && labels.some((l) => near(at, l.box, gap))) continue;
      // A label may lie on a plate, but the open floor is better: what stands on the plate is hard to tell apart.
      const lies = plates.reduce((sum, r) => sum + shared(at, r) / (at.w * at.h), 0);
      const covers = blocks.reduce((sum, r) => sum + hidden(at, r), 0) + lies / 2 + DOT_COST * dots.filter((d) => near(at, d, 0)).length;
      const tip = end(at, dot);
      const crossed = labels.filter((l) => crosses(dot, tip, l.box) || crosses(l.dot, end(l.box, l.dot), at)).length;
      const over = blocks.filter((r) => crosses(dot, tip, { x: r.x + r.w * 0.2, y: r.y + r.h * 0.2, w: r.w * 0.6, h: r.h * 0.6 })).length;
      // In widths of the stage: a line across half of it is as bad as hiding an eighth of an object and its top.
      const cost = covers * 2 + crossed * 0.3 + over * 0.8 + (Math.hypot(tip[0] - dot[0], tip[1] - dot[1]) + Math.hypot(x - box.x, y - box.y) / 4) / area.w;
      if (cost < least) [best, least] = [at, cost];
    }
  return best;
}

/**
 * Moves boxes that overlap apart, a little at a time, and keeps each inside `area`: every pair in `pairs` ends `gap`
 * apart when there is room. A box also keeps off the anchor dots (`dots`) of the stickers it shows with, and off the
 * small objects of its picture (`blocks`: box index, rectangle), if need be by going round them (`freePlace`), then rather not onto one of the `plates` (the same pairs). Returns how far each box moved. Pure, and the same input always gives the same result, so labels never jump.
 */
export function separate(boxes: readonly Box[], pairs: readonly (readonly [number, number])[], dots: readonly (readonly [number, number])[], area: Rect, gap: number, blocks: readonly (readonly [number, Rect])[] = [], plates: readonly (readonly [number, Rect])[] = []): [number, number][] {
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
  at.forEach((b, i) => {
    const of = (all: readonly (readonly [number, Rect])[]) => all.filter(([j]) => j === i).map(([, r]) => r);
    const mine = of(blocks);
    const free = (box: Box) => mine.every((r) => hidden(box, r) <= HIDES);
    if (free(b)) return;
    const labels = pairs.flatMap(([a, c]) => (a === i ? [c] : c === i ? [a] : [])).map((j) => ({ box: at[j]!, dot: dots[j]! }));
    // A little less air between the labels is better than a hidden object.
    for (const air of [gap, gap / 3]) if (!free(at[i]!)) at[i] = freePlace(at[i]!, dots[i]!, mine, of(plates), labels, area, air);
  });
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
 * `boostAt` is how much larger than declared a frame draws its stamps.
 */
export function createSlides(stickers: readonly SVGGElement[], together?: readonly (readonly string[])[], objects?: ReadonlyMap<string, SVGGElement>, boostAt: (frame: Rect) => number = () => 1): Slides {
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
  /** The small objects and the stamps a sticker must not cover, as rectangles on the stage, and the plates and plots labels may lie on. */
  function objectsIn(frame: Rect): { blocks: [number, Rect][]; plates: [number, Rect][] } {
    const small = new Map<string, Rect>();
    const large = new Map<string, Rect>();
    const boost = boostAt(frame);
    for (const [id, el] of objects ?? []) {
      const declared = geometryOf(el).object;
      const seal = el.classList.contains("stamp");
      if (!declared || !(seal || el.querySelector(":scope > .box"))) continue;
      const o = seal ? fromLeft(declared, boost) : declared;
      const [dx, dy] = placeOf(el);
      // The rectangle round an isometric block has empty corners: a tenth of its width comes off each side.
      (o.w * o.h > SMALL_SHARE * frame.w * frame.h ? large : small).set(id, { x: o.x + dx + o.w * 0.1, y: o.y + dy, w: o.w * 0.8, h: o.h });
    }
    const by = (rects: Map<string, Rect>) => beside.flatMap((ids, i) => ids.flatMap((id): [number, Rect][] => (rects.has(id) ? [[i, rects.get(id)!]] : [])));
    return { blocks: by(small), plates: by(large) };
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
      const { blocks, plates } = objectsIn(frame);
      separate(boxes, pairs, dots, area, LABEL_GAP_PX / scale, blocks, plates).forEach(([x, y], i) => {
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
