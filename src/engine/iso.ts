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
