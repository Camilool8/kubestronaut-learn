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

export type StickerGeometry = {
  anchor: Pt;
  offset: Pt;
  title: string;
  /** The sub lines the sticker's box is drawn for (its height). */
  lines: number;
  /** The sub lines as drawn (render may change their text; the view's `sub` then says what they show). */
  sub: string[];
};

export type ActorGeometry = { object: Rect | null; sticker: StickerGeometry | null };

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

/**
 * Adds to what `el` draws: an object rect joins the union; a sticker replaces any sticker declared on `el` before (the
 * last one drawn into the same group wins). An actor carries one sticker: geometryOf takes the actor's own, else the
 * first a group inside it declared. The shape primitives call it on the group they draw into; a lesson calls it for a
 * shape it draws itself.
 */
export function declare(el: SVGGElement, g: Partial<ActorGeometry>): void {
  const was = declared.get(el) ?? { object: null, sticker: null };
  declared.set(el, { object: join(was.object, g.object ?? null), sticker: g.sticker ?? was.sticker });
}

/** What `el` and every group inside it declared. */
export function geometryOf(el: SVGGElement): ActorGeometry {
  let out: ActorGeometry = declared.get(el) ?? { object: null, sticker: null };
  for (const g of el.querySelectorAll("g")) {
    const d = declared.get(g);
    if (d) out = { object: join(out.object, d.object), sticker: out.sticker ?? d.sticker };
  }
  return out;
}

/** The sticker's box (face, shadow and anchor dot), scaled by `scale` about its anchor. */
function stickerBounds(s: StickerGeometry, shown: readonly string[] | undefined, scale: number, fonts: StickerFonts): Rect {
  const width = stickerWidth(s.title, shown ? [...s.sub, ...shown] : s.sub, fonts);
  const face = stickerFace(s.anchor, s.offset, width, s.lines);
  const [ax, ay] = s.anchor;
  const { shadow, dot } = STICKER;
  const box = union({ x: face.x, y: face.y, w: face.w + shadow, h: face.h + shadow }, { x: ax - dot, y: ay - dot, w: 2 * dot, h: 2 * dot });
  return { x: ax + (box.x - ax) * scale, y: ay + (box.y - ay) * scale, w: box.w * scale, h: box.h * scale };
}

const shift = (r: Rect, [dx, dy]: Pt): Rect => ({ x: r.x + dx, y: r.y + dy, w: r.w, h: r.h });

/**
 * What a state shows, from the actors' declared geometry and the scene's view of the state: `objects` is the union of
 * the shown actors' objects (opacity over 0), `all` adds their stickers at `labelScale`. A shown actor moved by
 * `place` is moved by its `at`. Null when no shown actor declares an object.
 */
export function contentOf(
  actors: Map<string, SVGGElement>,
  view: Record<string, ActorView>,
  o: { labelScale: number; fonts: StickerFonts },
): { all: Rect; objects: Rect } | null {
  let objects: Rect | null = null;
  let stickers: Rect | null = null;
  for (const [id, v] of Object.entries(view)) {
    const el = actors.get(id);
    if (!el || !(v.o > 0)) continue;
    const g = geometryOf(el);
    const by = v.at ? iso(v.at.x, v.at.y, v.at.z) : ([0, 0] as Pt);
    if (g.object) objects = join(objects, shift(g.object, by));
    if (g.sticker) stickers = join(stickers, shift(stickerBounds(g.sticker, v.sub, o.labelScale, o.fonts), by));
  }
  return objects ? { all: join(objects, stickers)!, objects } : null;
}

/** How far the whole-scene bound reaches past what the steps show, in scene units. */
export const SCENE_PAD = 24;

/**
 * The whole scene: the union of what every view shows (contentOf, stickers at label scale 1), padded SCENE_PAD. The
 * camera never shows more than this (its `full`) and zooms in at most 2x on it, and the page without JavaScript shows
 * it as the svg's viewBox. Pass every step's view, so an actor that `place` moves is bounded where each step puts it.
 * Pure (declared geometry and text widths), so it runs at build time as in the browser. Null when no view shows an
 * object.
 */
export function sceneBounds(
  actors: Map<string, SVGGElement>,
  views: readonly Record<string, ActorView>[],
  o: { fonts: StickerFonts; pad?: number },
): Rect | null {
  let all: Rect | null = null;
  for (const v of views) all = join(all, contentOf(actors, v, { labelScale: 1, fonts: o.fonts })?.all ?? null);
  const pad = o.pad ?? SCENE_PAD;
  return all && { x: all.x - pad, y: all.y - pad, w: all.w + 2 * pad, h: all.h + 2 * pad };
}

