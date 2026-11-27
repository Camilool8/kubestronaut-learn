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

/** SVG matrix(a b c d e f) mapping the unit square onto the w-by-d parallelogram at (x, y, z). */
export function decalMatrix(
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
): [number, number, number, number, number, number] {
  const o = iso(x, y, z);
  const px = iso(x + w, y, z);
  const py = iso(x, y + d, z);
  return [px[0] - o[0], px[1] - o[1], py[0] - o[0], py[1] - o[1], o[0], o[1]];
}

/* ---------------------------------------------------------------- rounded in plan */

/**
 * A block's corner radius in tiles: sharp under 1.5 tiles, otherwise a tenth of the shorter side, at most 0.3. Pods
 * stay sharp; ReplicaSet slabs get 0.25, the Deployment 0.3, the Service 0.17.
 */
export function cornerRadius(w: number, d: number): number {
  const s = Math.min(w, d);
  return s < 1.5 ? 0 : Math.min(0.1 * s, 0.3);
}

/** Segments per 90 degrees of a rounded corner. */
const ARC_STEPS = 6;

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
 * (leftmost) and -45 degrees (rightmost); the front corner's 45-degree point is where the two visible sides meet.
 * - `left`: the y+d side, from the leftmost point to the front point;
 * - `right`: the x+w side, from the front point to the rightmost point;
 * - `back`: the hidden rest, from the rightmost point round to the leftmost.
 * (The split follows Algo Lab's `roundedRectOutline`, app.js.)
 */
function footprint(x: number, y: number, w: number, d: number, r: number) {
  const k = Math.max(0, Math.min(r, w / 2, d / 2));
  const [x0, x1, y0, y1] = [x + k, x + w - k, y + k, y + d - k];
  return {
    left: [...arc(x0, y1, k, 135, 90), ...arc(x1, y1, k, 90, 45)],
    right: [...arc(x1, y1, k, 45, 0), ...arc(x1, y0, k, 0, -45)],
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

export interface BoxPaths {
  top: string;
  left: string;
  right: string;
  /** The silhouette (closed) and the top's front rim (open): the box's ink. */
  outline: string;
  /** The vertical front edge, drawn only on a sharp box; "" when the box is rounded. */
  edges: string;
}

/**
 * A block rounded in plan: the footprint's corners are rounded by `radius` tiles and the footprint lifted to the base
 * and the top, so the vertical sides stay straight and only the top and base rings curve (polylines, `ARC_STEPS` per
 * 90 degrees). The side faces meet on a vertical line at the front corner; on a sharp box that line is the front
 * edge, inked by `edges`. (After Algo Lab's `createIso().prism`, app.js; our tile, rim and ink.)
 */
export function prism(b: BoxSpec, radius: number): BoxPaths {
  const { x, y, z, w, d, h } = b;
  const f = footprint(x, y, w, d, radius);
  const [tL, tR, tB] = [lift(f.left, z + h), lift(f.right, z + h), lift(f.back, z + h)];
  const [bL, bR] = [lift(f.left, z), lift(f.right, z)];
  const front = tR[0]!;
  return {
    top: poly([...tL, ...tR, ...tB], true),
    left: poly([...tL, ...bL.slice().reverse()], true),
    right: poly([...tR, ...bR.slice().reverse()], true),
    outline: poly([...tB, ...bL, ...bR], true) + poly([...tL, ...tR], false),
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
