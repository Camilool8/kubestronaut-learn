/**
 * Plan outlines for solids that are not boxes (iso.ts extrusion): each returns a closed ring in tiles, in a frame whose
 * back corner is (0, 0), to be moved to where the solid stands. An object that is not a box is told apart by its
 * outline first; its colour and its icon come second.
 */
export type Ring = [number, number][];

const turn = (cx: number, cy: number, r: number, a0: number, a1: number, steps: number): Ring =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / steps) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });

export const moved = (ring: Ring, x: number, y: number): Ring => ring.map(([px, py]) => [px + x, py + y]);

/** A circle of diameter `size`: a cylinder (a datastore, a queue). */
export const disc = (size: number, steps = 40): Ring => turn(size / 2, size / 2, size / 2, 0, 360, steps).slice(0, -1);

/** A circle about a centre, for marks on a top face (a hole, a head). */
export const dot = (cx: number, cy: number, r: number, steps = 18): Ring => turn(cx, cy, r, 0, 360, steps).slice(0, -1);

/** A rectangle w by d with corners rounded by r. */
export function roundRect(w: number, d: number, r: number): Ring {
  const k = Math.min(r, w / 2, d / 2);
  return [...turn(w - k, d - k, k, 0, 90, 5), ...turn(k, d - k, k, 90, 180, 5), ...turn(k, k, k, 180, 270, 5), ...turn(w - k, k, k, 270, 360, 5)];
}

/** A key lying along x, its bow at the back and its teeth towards the viewer: a credential. 1.3 by 0.64 tiles. */
export function key(): { ring: Ring; hole: Ring; w: number; d: number } {
  const [cx, cy, r, half] = [0.32, 0.32, 0.32, 0.09];
  const join = (Math.asin(half / r) * 180) / Math.PI;
  const ring: Ring = [
    [1.3, cy - half], [1.3, 0.62], [1.16, 0.62], [1.16, cy + half], [1.06, cy + half], [1.06, 0.56], [0.92, 0.56], [0.92, cy + half],
    ...turn(cx, cy, r, join, 360 - join, 30),
  ];
  return { ring, hole: dot(0.27, cy, 0.12), w: 1.3, d: 0.64 };
}

/** A luggage tag: a rectangle with its back end cut to a point, and a hole there. 1.05 by 0.58 tiles. */
export function tag(): { ring: Ring; hole: Ring; w: number; d: number } {
  const [w, d] = [1.05, 0.58];
  return { ring: [[0.26, 0], [w, 0], [w, d], [0.26, d], [0, d * 0.66], [0, d * 0.34]], hole: dot(0.22, d / 2, 0.075), w, d };
}

/** An identity card: a rounded card with a head and shoulders on it, and a slot for a lanyard. 0.78 by 1 tiles. */
export function badge(): { ring: Ring; marks: Ring[]; w: number; d: number } {
  const [w, d] = [0.78, 1];
  const shoulders: Ring = [...turn(w / 2, 0.84, 0.25, 180, 360, 12).map(([x, y]) => [x, 0.84 + (y - 0.84) * 0.9] as [number, number])];
  return { ring: roundRect(w, d, 0.1), marks: [dot(w / 2, 0.42, 0.135), shoulders, [[0.27, 0.1], [0.51, 0.1], [0.51, 0.16], [0.27, 0.16]]], w, d };
}

/** A cloud, its flat side towards the viewer: something a provider runs, out of the reader's hands. */
export function cloud(size: number): { ring: Ring; w: number; d: number } {
  // Lobes in screen-like axes (u to the right, v towards the viewer), turned onto the plan at the end.
  const lobes: [number, number, number][] = [[-0.62, 0.2, 0.42], [-0.22, -0.28, 0.52], [0.34, -0.2, 0.46], [0.68, 0.24, 0.38], [0, 0.22, 0.42]];
  const reach = (a: number) => {
    const [cu, cv] = [Math.cos(a), Math.sin(a)];
    let far = 0;
    for (const [u, v, r] of lobes) {
      const along = u * cu + v * cv;
      const off2 = u * u + v * v - along * along;
      if (off2 <= r * r) far = Math.max(far, along + Math.sqrt(r * r - off2));
    }
    return cv > 0 ? Math.min(far, 0.62 / cv) : far;
  };
  const k = size / 2.1;
  const c = Math.SQRT1_2;
  const ring: Ring = Array.from({ length: 72 }, (_, i) => {
    const a = (i / 72) * 2 * Math.PI;
    const [u, v] = [reach(a) * Math.cos(a) * k, reach(a) * Math.sin(a) * k * 1.15];
    return [size / 2 + (u + v) * c, size / 2 + (v - u) * c];
  });
  return { ring, w: size, d: size };
}

/** Four places in a square, one of them filled: what the scheduler does (it picks a place for a Pod). */
export function slotsGlyph(size: number): Ring[] {
  const [s, line] = [size * 0.42, size * 0.09];
  const at = [0, size - s];
  return at.flatMap((x) =>
    at.flatMap((y) => {
      const outer = moved(roundRect(s, s, s * 0.2), x, y);
      return x === 0 && y > 0 ? [outer] : [outer, moved(roundRect(s - 2 * line, s - 2 * line, s * 0.1), x + line, y + line)];
    }),
  );
}

/** Two arrows chasing each other round a circle: a control loop, for what runs controllers. */
export function loopGlyph(size: number): Ring[] {
  const [c, r, half] = [size / 2, size * 0.38, size * 0.055];
  const arrow = (a0: number): Ring => {
    const end = a0 + 118;
    const tip = ((end + 34) * Math.PI) / 180;
    const base = (end * Math.PI) / 180;
    const p = (rad: number, a: number): [number, number] => [c + rad * Math.cos(a), c + rad * Math.sin(a)];
    return [...turn(c, c, r + half, a0, end, 14), p(r + 3 * half, base), p(r, tip), p(r - 3 * half, base), ...turn(c, c, r - half, end, a0, 14)];
  };
  return [arrow(20), arrow(200)];
}

/** A sheet of paper with a folded corner and lines of writing: a note (an annotation). 0.9 by 1.1 tiles times `k`. */
export function note(k = 1): { ring: Ring; marks: Ring[]; w: number; d: number } {
  const [w, d, fold] = [0.9 * k, 1.1 * k, 0.28 * k];
  const line = (y: number, len: number): Ring => [[0.16 * k, y * k], [len * k, y * k], [len * k, (y + 0.07) * k], [0.16 * k, (y + 0.07) * k]];
  const corner: Ring = [[w - fold, 0], [w, fold], [w - fold, fold]];
  return { ring: [[0, 0], [w - fold, 0], [w, fold], [w, d], [0, d]], marks: [corner, line(0.42, 0.72), line(0.6, 0.72), line(0.78, 0.5)], w, d };
}
