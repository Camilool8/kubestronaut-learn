/*
 * What a scene shows, as geometry, with no DOM reads: each shape primitive (shapes.ts) declares what it draws on the
 * group it draws into, and the camera frames a state from those declarations and the scene's view of the state
 * (scene.ts `view`). A primitive declares the bounds of the points it actually draws (a rounded block's base and top
 * rings, never its projected corners), so the frame equals the drawn shapes' own bounding box (getBBox: fill
 * geometry, no stroke). A sticker declares its layout; its width comes from canvas text widths (text.ts) when the
 * camera asks, scaled by the stage's label scale about its anchor, as scene.css scales it.
 */
import { iso, type Pt } from "./iso";
import { textWidth, type StickerFonts } from "./text";
import type { Rect } from "./camera";
import type { ActorView } from "./scene";
import type { Phase } from "./timeline";
import type { Pt3 } from "./tween";
import { pivotOf, PRESETS } from "./motion";

export type StickerGeometry = {
  anchor: Pt;
  offset: Pt;
  title: string;
  /** The sub lines the sticker's box is drawn for (its height). */
  lines: number;
  /** The sub lines as drawn (render may change their text; the view's `sub` then says what they show). */
  sub: string[];
  /** Other titles the sticker will show (shapes.ts stickerText): its box is as wide as the widest of them. */
  alts?: readonly string[];
};

/** What an actor draws: the union of its objects, and every sticker drawn into it (its own first, in drawing order). */
export type ActorGeometry = { object: Rect | null; stickers: readonly StickerGeometry[] };

/** drawSticker's layout, in scene units before the label scale. */
export const STICKER = {
  /** Text inset from the box's left and right edges. */
  pad: 11,
  /** Pitch of the sub lines. */
  line: 15,
  /** The face's corner radius. */
  radius: 9,
  /** The hard shadow sits this far right of and below the face. */
  shadow: 3,
  /** The anchor dot's radius. */
  dot: 3.5,
} as const;

/** A sticker box's height: 30 for a title alone, 44 with one sub line, 15 more per extra line. */
export const stickerHeight = (lines: number): number => (lines > 0 ? 44 + (lines - 1) * STICKER.line : 30);

/** A sticker box's width: its widest text in the sticker fonts, plus the padding either side. */
export function stickerWidth(title: string, sub: readonly string[], fonts: StickerFonts): number {
  return Math.max(textWidth(title, fonts.title), ...sub.map((s) => textWidth(s, fonts.sub))) + 2 * STICKER.pad;
}

/** A drawn sticker's width: `stickerWidth` of its title and lines (plus `shown`), or of its widest other title. */
export function stickerLayoutWidth(s: StickerGeometry, fonts: StickerFonts, shown: readonly string[] = []): number {
  const sub = [...s.sub, ...shown];
  return Math.max(stickerWidth(s.title, sub, fonts), ...(s.alts ?? []).map((t) => stickerWidth(t, [], fonts)));
}

/** The sticker's face: its anchor-side corner at anchor + offset, to the left of it when offset x is negative. */
export function stickerFace(anchor: Pt, offset: Pt, width: number, lines: number): Rect {
  const tx = anchor[0] + offset[0];
  const ty = anchor[1] + offset[1];
  const h = stickerHeight(lines);
  return { x: offset[0] < 0 ? tx - width : tx, y: ty - h / 2, w: width, h };
}

export function union(a: Rect, b: Rect): Rect {
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y };
}
const join = (a: Rect | null, b: Rect | null): Rect | null => (a && b ? union(a, b) : (a ?? b));

/** The bounds of screen points. */
export function rectOf(pts: readonly Pt[]): Rect {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, y] of pts) {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

const declared = new WeakMap<Element, ActorGeometry>();
/** Bumped by every declare(): a memoised geometryOf from an older generation is stale. */
let generation = 0;
const memo = new WeakMap<Element, { generation: number; geometry: ActorGeometry }>();

/**
 * Adds to what `el` draws: an object rect joins the union; a sticker joins the group's stickers (a group can hold
 * several). The shape primitives call it on the group they draw into; a lesson calls it for a shape it draws itself.
 */
export function declare(el: SVGGElement, g: { object?: Rect | null; sticker?: StickerGeometry }): void {
  const was = declared.get(el) ?? { object: null, stickers: [] };
  declared.set(el, { object: join(was.object, g.object ?? null), stickers: g.sticker ? [...was.stickers, g.sticker] : was.stickers });
  generation++;
}

/** Each drawn sticker's own layout, keyed by its `.sticker` group: a late web font resizes each one (stage/fonts.ts). */
const layouts = new WeakMap<Element, StickerGeometry>();
export const keepStickerLayout = (sticker: Element, s: StickerGeometry): void => void layouts.set(sticker, s);
/** The layout drawSticker drew `sticker` with, or null for a group it did not draw. */
export const stickerLayoutOf = (sticker: Element): StickerGeometry | null => layouts.get(sticker) ?? null;

/**
 * What `el` and every group inside it declared. Memoised per element until the next declare() anywhere (the camera
 * asks for every actor on every frame decision; a scene declares only while it is built). Nodes are never removed
 * from a live scene (the scene contract), so a declare() is the only change that can make an answer stale.
 */
export function geometryOf(el: SVGGElement): ActorGeometry {
  const m = memo.get(el);
  if (m && m.generation === generation) return m.geometry;
  let out: ActorGeometry = declared.get(el) ?? { object: null, stickers: [] };
  for (const g of el.querySelectorAll("g")) {
    const d = declared.get(g);
    if (d) out = { object: join(out.object, d.object), stickers: [...out.stickers, ...d.stickers] };
  }
  memo.set(el, { generation, geometry: out });
  return out;
}

/** The sticker's box (face, shadow and anchor dot), scaled by `scale` about its anchor. */
function stickerBounds(s: StickerGeometry, shown: readonly string[] | undefined, scale: number, fonts: StickerFonts): Rect {
  const width = stickerLayoutWidth(s, fonts, shown);
  const face = stickerFace(s.anchor, s.offset, width, s.lines);
  const [ax, ay] = s.anchor;
  const { shadow, dot } = STICKER;
  const box = union({ x: face.x, y: face.y, w: face.w + shadow, h: face.h + shadow }, { x: ax - dot, y: ay - dot, w: 2 * dot, h: 2 * dot });
  return { x: ax + (box.x - ax) * scale, y: ay + (box.y - ay) * scale, w: box.w * scale, h: box.h * scale };
}

const shift = (r: Rect, [dx, dy]: Pt): Rect => ({ x: r.x + dx, y: r.y + dy, w: r.w, h: r.h });

/** `r` scaled by `k` about its left-centre: a stamp's boost (scene.css `.stamp-body`, transform-origin left center). */
const fromLeft = (r: Rect, k: number): Rect => ({ x: r.x, y: r.y + (r.h * (1 - k)) / 2, w: r.w * k, h: r.h * k });

/**
 * What a state shows, from the actors' declared geometry and the scene's view of the state: `objects` is the union of
 * the shown actors' objects (opacity over 0), `all` adds their stickers at `labelScale`. A shown actor moved by
 * `place` is moved by its `at`. A stamp (an actor `.stamp`) counts at `stampBoost` (default 1), the scale its text
 * keeps 12px with on a small stage. Null when no shown actor declares an object.
 */
export function contentOf(
  actors: Map<string, SVGGElement>,
  view: Record<string, ActorView>,
  o: { labelScale: number; fonts: StickerFonts; stampBoost?: number },
): { all: Rect; objects: Rect } | null {
  const boost = o.stampBoost ?? 1;
  let objects: Rect | null = null;
  let stickers: Rect | null = null;
  for (const [id, v] of Object.entries(view)) {
    const el = actors.get(id);
    if (!el || !(v.o > 0)) continue;
    const g = geometryOf(el);
    const by = v.at ? iso(v.at.x, v.at.y, v.at.z) : ([0, 0] as Pt);
    const object = g.object && boost !== 1 && el.classList.contains("stamp") ? fromLeft(g.object, boost) : g.object;
    if (object) objects = join(objects, shift(object, by));
    // The view's `sub` speaks for the actor's own sticker (the first); any other keeps the lines it was drawn with.
    g.stickers.forEach((s, k) => (stickers = join(stickers, shift(stickerBounds(s, k === 0 ? v.sub : undefined, o.labelScale, o.fonts), by))));
  }
  return objects ? { all: join(objects, stickers)!, objects } : null;
}

type Tiles = { x: number; y: number; z: number };
const ORIGIN: Tiles = { x: 0, y: 0, z: 0 };
const tiles = ([x, y, z]: Pt3): Tiles => ({ x, y, z });

/** Where a polyline is at the fraction `u` of its length (tween.ts samples a move's path the same way). */
function along(points: Tiles[], u: number): Tiles {
  const lens = points.slice(1).map((b, i) => Math.hypot(b.x - points[i]!.x, b.y - points[i]!.y, b.z - points[i]!.z));
  let d = u * lens.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lens.length; i++) {
    const [a, b, len] = [points[i]!, points[i + 1]!, lens[i]!];
    if (d <= len || i === lens.length - 1) {
      const k = len > 0 ? Math.min(d / len, 1) : 1;
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k };
    }
    d -= len;
  }
  return points.at(-1)!;
}

/**
 * Where a step's motion takes its actors (motion.ts PRESETS, in tiles), for the camera to keep in frame while the
 * step plays: for a `move` its end, every path point and its arc's peak (halfway along, lifted by the arc); for a
 * `hop` the object lifted by its arc; for a `shake` the object at its widest swing either side along x. Each is the
 * actor's declared object rect moved there. `view` is the state the plan starts from: a move starts where it places
 * the actor (its `at`), and each move hands its end to the actor's next phase. Shows and hides, pulses and the like
 * move nothing; null when no phase moves anything.
 */
export function motionBounds(actors: Map<string, SVGGElement>, phases: readonly Phase[], view: Record<string, ActorView>): Rect | null {
  const where = new Map<string, Tiles>();
  let out: Rect | null = null;
  for (const phase of [...phases].sort((a, b) => a.at - b.at)) {
    if (phase.action !== "move" && phase.action !== "hop" && phase.action !== "shake") continue;
    const el = actors.get(phase.actor);
    const object = el && geometryOf(el).object;
    if (!object) continue;
    const from = where.get(phase.actor) ?? view[phase.actor]?.at ?? ORIGIN;
    const reach: Tiles[] = [];
    for (const seg of PRESETS[phase.action](phase)) {
      if (phase.action === "move") {
        const to = { ...from, ...seg.to };
        const line = [from, ...(seg.path ?? []).map(tiles), to];
        // A move that scales is framed at its end size, about the point it scales about (motion.ts scaleAbout).
        const about = seg.to.s === undefined ? null : pivotOf(el);
        if (about) {
          const s = seg.to.s!;
          const small = { x: about[0] + (object.x - about[0]) * s, y: about[1] + (object.y - about[1]) * s, w: object.w * s, h: object.h * s };
          out = join(out, shift(small, iso(to.x, to.y, to.z)));
        } else reach.push(...line.slice(1));
        if (seg.arc) {
          const mid = along(line, 0.5);
          reach.push({ ...mid, z: mid.z + seg.arc });
        }
        where.set(phase.actor, to);
      } else {
        // A preset's x, y, z are offsets from the resting place; a hop's arc lifts it on the way.
        const at = { x: from.x + (seg.to.x ?? 0), y: from.y + (seg.to.y ?? 0), z: from.z + (seg.to.z ?? 0) };
        reach.push(at);
        if (seg.arc) reach.push({ ...at, z: at.z + seg.arc });
      }
    }
    for (const p of reach) out = join(out, shift(object, iso(p.x, p.y, p.z)));
  }
  return out;
}

/** How far the whole-scene bound reaches past what the steps show, in scene units. */
export const SCENE_PAD = 24;

/**
 * The whole scene: the union of what every view shows (contentOf, stickers at label scale 1), padded SCENE_PAD. The
 * camera never shows more than this (its `full`) and zooms in at most 2x on it, and the page without JavaScript shows
 * it as the svg's viewBox. Pass every step's view, so an actor that `place` moves is bounded where each step puts it,
 * and (for the camera) `motion`, what the steps' plays move (motionBounds), so it can frame a move's whole arc, and
 * `stampBoost`, the boost a stamp has on the stage (default 1, as the page without JavaScript draws it). Pure
 * (declared geometry and text widths), so it runs at build time as in the browser. Null when no view shows an object.
 */
export function sceneBounds(
  actors: Map<string, SVGGElement>,
  views: readonly Record<string, ActorView>[],
  o: { fonts: StickerFonts; pad?: number; motion?: Rect | null; stampBoost?: number },
): Rect | null {
  let all: Rect | null = null;
  for (const v of views) all = join(all, contentOf(actors, v, { labelScale: 1, fonts: o.fonts, stampBoost: o.stampBoost })?.all ?? null);
  if (all) all = join(all, o.motion ?? null);
  const pad = o.pad ?? SCENE_PAD;
  return all && { x: all.x - pad, y: all.y - pad, w: all.w + 2 * pad, h: all.h + 2 * pad };
}

