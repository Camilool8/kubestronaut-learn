/** Isometric projection helpers. Pure functions, no DOM. */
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

/* ---------------------------------------------------------------- rounded geometry (screen space) */

const fmt = (n: number) => String(Math.round(n * 100) / 100);
const P = (p: Pt) => `${fmt(p[0])} ${fmt(p[1])}`;
const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** The point `r` along the segment from `v` towards `to`. */
const toward = (v: Pt, to: Pt, r: number): Pt => {
  const len = dist(v, to);
  return len > 0 ? lerp(v, to, r / len) : v;
};

/**
 * One filleted corner of a closed ring: cut `r` (at most 45% of the shorter neighbouring edge) along both edges and
 * curve through the corner as a quadratic. `m` is the curve's midpoint, `qa` / `qc` the control points of its two
 * halves (de Casteljau at t = 0.5), so a face can take just one half of the corner.
 */
interface Corner {
  v: Pt;
  a: Pt;
  c: Pt;
  m: Pt;
  qa: Pt;
  qc: Pt;
}
function corners(ring: Pt[], radius: number): Corner[] {
  return ring.map((v, i) => {
    const prev = ring[(i + ring.length - 1) % ring.length]!;
    const next = ring[(i + 1) % ring.length]!;
    const r = Math.max(0, Math.min(radius, 0.45 * dist(v, prev), 0.45 * dist(v, next)));
    const a = toward(v, prev, r);
    const c = toward(v, next, r);
    const qa = lerp(a, v, 0.5);
    const qc = lerp(v, c, 0.5);
    return { v, a, c, qa, qc, m: lerp(qa, qc, 0.5) };
  });
}

/** A closed path through `ring` with every corner rounded by up to `radius` screen units. */
export function roundedPolygon(ring: Pt[], radius: number): string {
  const cs = corners(ring, radius);
  return `M${P(cs[0]!.a)}` + cs.map((k, i) => `${i ? `L${P(k.a)}` : ""}Q${P(k.v)} ${P(k.c)}`).join("") + "Z";
}

export interface BoxPaths {
  top: string;
  left: string;
  right: string;
  /** The rounded silhouette (six filleted corners). */
  outline: string;
  /** The three inner edges, from the front-top corner to each face boundary. */
  edges: string;
}

/**
 * A box drawn with a rounded silhouette. In isometric projection the inner edge that meets each silhouette corner
 * (left-top, right-top, front-bottom) is exactly that corner's bisector, so each face takes one half of the corner's
 * fillet and the three faces tile the rounded outline with no gaps or overlaps. The corner the three faces share
 * (front-top) is inside the silhouette and stays sharp.
 */
export function roundedBox(b: BoxSpec, radius: number): BoxPaths {
  const { x, y, z, w, d, h } = b;
  // Silhouette, clockwise from the back-top corner.
  const ring: Pt[] = [
    iso(x, y, z + h), // 0 back-top
    iso(x + w, y, z + h), // 1 right-top
    iso(x + w, y, z), // 2 right-bottom
    iso(x + w, y + d, z), // 3 front-bottom
    iso(x, y + d, z), // 4 left-bottom
    iso(x, y + d, z + h), // 5 left-top
  ];
  const k = corners(ring, radius);
  const C = iso(x + w, y + d, z + h);
  const full = (i: number) => `L${P(k[i]!.a)}Q${P(k[i]!.v)} ${P(k[i]!.c)}`;
  const firstHalf = (i: number) => `L${P(k[i]!.a)}Q${P(k[i]!.qa)} ${P(k[i]!.m)}`;
  const secondHalf = (i: number) => `M${P(k[i]!.m)}Q${P(k[i]!.qc)} ${P(k[i]!.c)}`;
  return {
    top: `${secondHalf(5)}${full(0)}${firstHalf(1)}L${P(C)}Z`,
    right: `${secondHalf(1)}${full(2)}${firstHalf(3)}L${P(C)}Z`,
    left: `${secondHalf(3)}${full(4)}${firstHalf(5)}L${P(C)}Z`,
    outline: roundedPolygon(ring, radius),
    edges: [1, 3, 5].map((i) => `M${P(C)}L${P(k[i]!.m)}`).join(""),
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
