/** Isometric projection helpers. Pure functions, no DOM. */
import { num2, r2, ringPath } from "./num";

export type Pt = [number, number];

export const TILE = 40;
const COS30 = Math.cos(Math.PI / 6);

/** Project grid coordinates (x right-down, y left-down, z up) to screen space. */
export function iso(x: number, y: number, z: number, scale: number = TILE): Pt {
  return [(x - y) * COS30 * scale, (x + y) * 0.5 * scale - z * scale];
}

export interface BoxSpec {
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
  kind: string;
}

/** The three visible faces of a box. Top is the z+h plane, left the y+d face, right the x+w face. */
export function boxFaces(b: BoxSpec): { top: Pt[]; left: Pt[]; right: Pt[] } {
  const { x, y, z, w, d, h } = b;
  return {
    top: [iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)],
    left: [iso(x, y + d, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x, y + d, z)],
    right: [iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x + w, y, z)],
  };
}

/**
 * SVG matrix(a b c d e f) mapping the unit square onto the plane z, `size` tiles across and centred on (cx, cy), turned
 * 45 degrees on the plan: it lies on the floor and faces the reader, level on screen, so a sign on it reads upright.
 */
export function levelMatrix(cx: number, cy: number, z: number, size: number): [number, number, number, number, number, number] {
  const o = iso(cx, cy, z);
  const across = Math.SQRT2 * COS30 * TILE * size;
  const down = Math.SQRT1_2 * TILE * size;
  return [across, 0, 0, down, o[0] - across / 2, o[1] - down / 2];
}

/* ---------------------------------------------------------------- rounded in plan */

/**
 * A block's corner radius in tiles: 0.16 of the shorter side, at most 0.32. Every block is rounded, so a Pod (0.14), a
 * kubelet (0.19) and a node (0.32) belong to one family.
 */
export function cornerRadius(w: number, d: number): number {
  return Math.min(0.16 * Math.min(w, d), 0.32);
}

/** How far a rounded corner's middle lies inside the sharp corner, along each axis, in radii: 1 - 1/sqrt(2). */
const CORNER_INSET = 1 - Math.SQRT1_2;

/**
 * A block's top corners as they look, on its rounded rim: the leftmost point, the rightmost, the one at the back and the
 * one in front. A leader starts at one of these, so its dot sits on the block.
 */
export function rimPoint(b: { x: number; y: number; z: number; w: number; d: number; h: number }, side: "left" | "right" | "back" | "front", radius = cornerRadius(b.w, b.d)): [number, number, number] {
  const k = radius * CORNER_INSET;
  const x = side === "left" || side === "back" ? b.x + k : b.x + b.w - k;
  const y = side === "right" || side === "back" ? b.y + k : b.y + b.d - k;
  return [x, y, b.z + b.h];
}

/** Segments per 90 degrees of a rounded corner: at the largest radius each is off the true arc by under 0.03 units. */
const ARC_STEPS = 12;

/** The steps by which an extruded solid's tone turns from the left face's to the right one's round a curve. */
const TURN_STEPS = 12;

/**
 * Overlays of the right face's tone that turn a curve from the left tone to the right one: `d(k)` is the part of the
 * sides that has turned at least k of TURN_STEPS, each part inside the one before, so they stack without seams.
 */
function turnOf(d: (k: number) => string): { d: string; alpha: number }[] {
  return Array.from({ length: TURN_STEPS - 1 }, (_, i) => ({ d: d(i + 1), alpha: r2(1 / (TURN_STEPS - i)) })).filter((t) => t.d);
}

/**
 * Points on a plan-space arc about (cx, cy) from angle a0 to a1 (degrees; 0 is +x, 90 is +y), `ARC_STEPS` per 90
 * degrees. A zero radius is the corner itself.
 */
function arc(cx: number, cy: number, r: number, a0: number, a1: number): [number, number][] {
  if (r <= 0) return [[cx, cy]];
  const n = Math.max(1, Math.round((Math.abs(a1 - a0) / 90) * ARC_STEPS));
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
}

/**
 * The footprint x..x+w, y..y+d with its corners rounded by `r` tiles, in three runs that meet end to end. On screen a
 * plan point sits at x - y, so the silhouette's sides fall where a corner's outward normal points at 135 degrees
 * (leftmost) and -45 degrees (rightmost). The front corner belongs to the left run; its tone turns along it (`corner`).
 * - `left`: the y+d side and the front corner, from the leftmost point to where the x+w side starts;
 * - `right`: the x+w side, on to the rightmost point;
 * - `back`: the hidden rest, from the rightmost point round to the leftmost.
 */
function footprint(x: number, y: number, w: number, d: number, r: number) {
  const k = Math.max(0, Math.min(r, w / 2, d / 2));
  const [x0, x1, y0, y1] = [x + k, x + w - k, y + k, y + d - k];
  return {
    left: [...arc(x0, y1, k, 135, 90), ...arc(x1, y1, k, 90, 0)],
    right: [...arc(x1, y1, k, 0, 0).slice(0, 1), ...arc(x1, y0, k, 0, -45)],
    back: [...arc(x1, y0, k, -45, -90), ...arc(x0, y0, k, -90, -180), ...arc(x0, y1, k, 180, 135)],
  };
}

/** Drops each point equal (to the path's two decimals) to the one before it, and a last point equal to the first. */
function dedupe(pts: Pt[], closed: boolean): Pt[] {
  const out = pts.filter((p, i) => i === 0 || r2(p[0]) !== r2(pts[i - 1]![0]) || r2(p[1]) !== r2(pts[i - 1]![1]));
  const [a, z] = [out[0], out[out.length - 1]];
  if (closed && out.length > 1 && a && z && r2(a[0]) === r2(z[0]) && r2(a[1]) === r2(z[1])) out.pop();
  return out;
}
/** A polyline path through `pts` (two decimals), closed with Z when `closed`. */
const poly = (pts: Pt[], closed: boolean) => {
  const ring = dedupe(pts, closed);
  return closed ? ringPath(ring) : `M${ring.map((p) => `${num2(p[0])} ${num2(p[1])}`).join("L")}`;
};
const lift = (pts: [number, number][], z: number): Pt[] => pts.map(([px, py]) => iso(px, py, z));

/**
 * The footprint of `r` on its plane z, its corners rounded by `radius` tiles, as screen points from the leftmost point
 * through the front. Radius 0 gives the four projected corners.
 */
export function plate(r: { x: number; y: number; z: number; w: number; d: number }, radius: number): Pt[] {
  const f = footprint(r.x, r.y, r.w, r.d, radius);
  return dedupe(lift([...f.left, ...f.right, ...f.back], r.z), true);
}

/** A band round a block's two visible sides, between the heights `lo` and `hi`, following its rounded corners. */
export function skirt(r: { x: number; y: number; w: number; d: number }, radius: number, lo: number, hi: number): Pt[] {
  const f = footprint(r.x, r.y, r.w, r.d, radius);
  const run = [...f.left, ...f.right];
  return dedupe([...lift(run, hi), ...lift(run, lo).reverse()], true);
}

export interface BoxPaths {
  top: string;
  left: string;
  right: string;
  /** The silhouette (closed): the box's ink. */
  outline: string;
  /** The top's front rim, where the top turns into the sides: drawn as light, not ink. */
  bevel: string;
  /** The front corner of a rounded box: a gradient of the right tone runs across it; "" on a sharp box. */
  corner: string;
  /** Overlays of the right tone that turn a curved solid's sides from the left tone to the right one (`extrusion`). */
  turn: { d: string; alpha: number }[];
  /** The vertical front edge, drawn only on a sharp box; "" when the box is rounded. */
  edges: string;
}

/**
 * A block rounded in plan: the footprint's corners are rounded by `radius` tiles and the footprint lifted to the base
 * and the top, so the vertical sides stay straight and only the top and base rings curve (polylines, `ARC_STEPS` per
 * 90 degrees). Across the front corner the left tone turns into the right one (`corner`); on a sharp box the two meet on
 * the front edge, inked by `edges`. The right face starts a hair inside the corner, so no seam shows where they meet.
 */
export function prism(b: BoxSpec, radius: number): BoxPaths {
  const { x, y, z, w, d, h } = b;
  const f = footprint(x, y, w, d, radius);
  const [tL, tR, tB] = [lift(f.left, z + h), lift(f.right, z + h), lift(f.back, z + h)];
  const [bL, bR] = [lift(f.left, z), lift(f.right, z)];
  const front = tR[0]!;
  /** Where the front corner's arc starts in the left run: its last ARC_STEPS + 1 points. */
  const from = f.left.length - 1 - ARC_STEPS;
  const last = radius > 0 ? tL.length - 2 : tL.length;
  return {
    top: poly([...tL, ...tR, ...tB], true),
    left: poly([...tL, ...bL.slice().reverse()], true),
    right: poly([...tL.slice(last), ...tR, ...[...bL.slice(last), ...bR].reverse()], true),
    outline: poly([...tB, ...bL, ...bR], true),
    bevel: poly([...tL, ...tR], false),
    corner: radius > 0 ? poly([...tL.slice(from), ...bL.slice(from).reverse()], true) : "",
    turn: [],
    edges: radius > 0 ? "" : poly([front, bR[0]!], false),
  };
}

/**
 * SVG matrix(a b c d e f) for drawing on a box's left face (the y+d plane): face unit u runs along +x from the
 * face's bottom-left corner, v runs up (+z). Grid units in, screen units out.
 */
export function faceMatrix(x: number, y: number, z: number, d: number): [number, number, number, number, number, number] {
  const o = iso(x, y + d, z);
  const u = iso(x + 1, y + d, z);
  const v = iso(x, y + d, z + 1);
  return [u[0] - o[0], u[1] - o[1], v[0] - o[0], v[1] - o[1], o[0], o[1]];
}

/* ---------------------------------------------------------------- extruded outlines */

export interface SolidPaths extends BoxPaths {
  /** Every screen point drawn, for bounds. */
  points: Pt[];
}

/** Whether the plan point (x, y) lies inside the closed plan ring (even-odd). */
function insideRing(ring: readonly (readonly [number, number])[], x: number, y: number): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]!;
    const [xj, yj] = ring[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** A crease between two visible sides is inked when their normals differ by more than this (cosine of 35 degrees). */
const CREASE_COS = Math.cos((35 * Math.PI) / 180);

/**
 * A solid with any plan outline: the closed plan `ring` (tiles; either winding, concave allowed) lifted from z to z+h
 * with straight vertical sides. The viewer looks along (1, 1), so a side shows when its outward normal has a positive
 * x + y; it takes the left tone when the normal points along +y, the right one along +x, and turns from one to the other
 * between them (`turn`), so a cylinder reads as round. The top rim over a side that shows is light (`bevel`). Ink: the
 * rest of the top rim, the base of every side that shows, and a vertical line where a side that shows
 * meets one that does not (the silhouette) or meets another at a sharp crease; a smooth curve gets no vertical lines.
 * A point the solid itself hides (a notch behind a tooth) is not inked: a point at height t is hidden when moving it
 * towards the viewer by up to h - t lands inside the ring. `bands` adds lines round the visible sides at those heights
 * (a cylinder's rings).
 */
export function extrusion(ringIn: readonly (readonly [number, number])[], z: number, h: number, bands: readonly number[] = []): SolidPaths {
  let area = 0;
  for (let i = 0; i < ringIn.length; i++) {
    const [ax, ay] = ringIn[i]!;
    const [bx, by] = ringIn[(i + 1) % ringIn.length]!;
    area += ax * by - bx * ay;
  }
  const ring = area < 0 ? [...ringIn].reverse() : [...ringIn];
  const n = ring.length;
  const at = (i: number) => ring[((i % n) + n) % n]!;
  const normal = (i: number): [number, number] => {
    const [ax, ay] = at(i);
    const [bx, by] = at(i + 1);
    const len = Math.hypot(bx - ax, by - ay) || 1;
    return [(by - ay) / len, -(bx - ax) / len];
  };
  const shows = (i: number) => {
    const [nx, ny] = normal(i);
    return nx + ny > 1e-6;
  };
  const hidden = (x: number, y: number, t: number) => {
    for (let k = 1; k <= 4; k++) {
      const s = ((h - t) * k) / 4;
      if (insideRing(ring, x + s, y + s)) return true;
    }
    return false;
  };
  const seg = (a: Pt, b: Pt) => `M${num2(a[0])} ${num2(a[1])}L${num2(b[0])} ${num2(b[1])}`;
  let left = "";
  let right = "";
  let edges = "";
  let back = "";
  let bevel = "";
  const turned = Array.from({ length: TURN_STEPS }, () => "");
  const points: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const [ax, ay] = at(i);
    const [bx, by] = at(i + 1);
    points.push(iso(ax, ay, z), iso(ax, ay, z + h));
    const [nx, ny] = normal(i);
    if (shows(i)) {
      const quad = ringPath([iso(ax, ay, z + h), iso(bx, by, z + h), iso(bx, by, z), iso(ax, ay, z)]);
      // How far this side has turned from the left tone (normal along +y) to the right one (along +x).
      const turnedBy = 1 - (Math.atan2(ny, nx) * 2) / Math.PI;
      if (turnedBy > 1 - 1e-6) right += quad;
      else left += quad;
      for (let k = 1; k < TURN_STEPS; k++) if (turnedBy >= k / TURN_STEPS - 1e-6) turned[k] += quad;
      bevel += seg(iso(ax, ay, z + h), iso(bx, by, z + h));
      for (const t of [0, ...bands]) {
        if (!hidden((ax + bx) / 2, (ay + by) / 2, t)) edges += seg(iso(ax, ay, z + t), iso(bx, by, z + t));
      }
    } else back += seg(iso(ax, ay, z + h), iso(bx, by, z + h));
    const [px, py] = normal(i - 1);
    const [a, b] = [shows(i - 1), shows(i)];
    const crease = a && b && px * nx + py * ny < CREASE_COS;
    if ((a !== b || crease) && !hidden(ax, ay, h / 2)) edges += seg(iso(ax, ay, z + h), iso(ax, ay, z));
  }
  const top = ringPath(ring.map(([x, y]) => iso(x, y, z + h)));
  const turn = turnOf((k) => (turned[k] === right ? "" : turned[k]!));
  return { top, left, right, outline: back, bevel, corner: "", turn, edges, points };
}
