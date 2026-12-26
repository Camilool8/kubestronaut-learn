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

/**
 * `ring` with its corners rounded by up to `r` tiles (less where a side is short): what is cut from paper or metal has
 * no spikes. A corner that turns less than 25 degrees is a point of a curve and stays.
 */
export function soften(ring: Ring, r: number, steps = 6): Ring {
  const n = ring.length;
  return ring.flatMap((p, i) => {
    const [a, b] = [ring[(i + n - 1) % n]!, ring[(i + 1) % n]!];
    const [la, lb] = [Math.hypot(a[0] - p[0], a[1] - p[1]), Math.hypot(b[0] - p[0], b[1] - p[1])];
    if (!la || !lb) return [p];
    const [ua, ub] = [[(a[0] - p[0]) / la, (a[1] - p[1]) / la], [(b[0] - p[0]) / lb, (b[1] - p[1]) / lb]] as [[number, number], [number, number]];
    if (ua[0] * ub[0] + ua[1] * ub[1] < -Math.cos((25 * Math.PI) / 180)) return [p];
    const k = Math.min(r, la * 0.45, lb * 0.45);
    return Array.from({ length: steps + 1 }, (_, j): [number, number] => {
      const t = j / steps;
      const [q0, q2] = [(1 - t) ** 2 * k, t ** 2 * k];
      return [p[0] + ua[0] * q0 + ub[0] * q2, p[1] + ua[1] * q0 + ub[1] * q2];
    });
  });
}

/** A circle of diameter `size`: a cylinder (a datastore, a queue). */
export const disc = (size: number, steps = 72): Ring => turn(size / 2, size / 2, size / 2, 0, 360, steps).slice(0, -1);

/** A circle about a centre, for marks on a top face (a hole, a head). */
const dot = (cx: number, cy: number, r: number, steps = 32): Ring => turn(cx, cy, r, 0, 360, steps).slice(0, -1);

/** A rectangle w by d with corners rounded by r. */
function roundRect(w: number, d: number, r: number): Ring {
  const k = Math.min(r, w / 2, d / 2);
  return [...turn(w - k, d - k, k, 0, 90, 8), ...turn(k, d - k, k, 90, 180, 8), ...turn(k, k, k, 180, 270, 8), ...turn(w - k, k, k, 270, 360, 8)];
}

/** A key lying along x, its bow at the back and its teeth towards the viewer: a credential. 1.3 by 0.64 tiles. */
export function key(): { ring: Ring; hole: Ring; w: number; d: number } {
  const [cx, cy, r, half] = [0.32, 0.32, 0.32, 0.09];
  const join = (Math.asin(half / r) * 180) / Math.PI;
  const ring: Ring = [
    [1.3, cy - half], [1.3, 0.62], [1.16, 0.62], [1.16, cy + half], [1.06, cy + half], [1.06, 0.56], [0.92, 0.56], [0.92, cy + half],
    ...turn(cx, cy, r, join, 360 - join, 30),
  ];
  return { ring: soften(ring, 0.045), hole: dot(0.27, cy, 0.12), w: 1.3, d: 0.64 };
}

/** A luggage tag: a rectangle with its back end cut to a point, and a hole there. 1.05 by 0.58 tiles. */
export function tag(): { ring: Ring; hole: Ring; w: number; d: number } {
  const [w, d] = [1.05, 0.58];
  return { ring: soften([[0.26, 0], [w, 0], [w, d], [0.26, d], [0, d * 0.66], [0, d * 0.34]], 0.08), hole: dot(0.22, d / 2, 0.075), w, d };
}

/** An identity card: a rounded card with a head and shoulders on it, and a slot for a lanyard. 0.78 by 1 tiles. */
export function badge(): { ring: Ring; marks: Ring[]; w: number; d: number } {
  const [w, d] = [0.78, 1];
  const shoulders: Ring = [...turn(w / 2, 0.84, 0.25, 180, 360, 12).map(([x, y]) => [x, 0.84 + (y - 0.84) * 0.9] as [number, number])];
  return { ring: roundRect(w, d, 0.1), marks: [dot(w / 2, 0.42, 0.135), shoulders, [[0.27, 0.1], [0.51, 0.1], [0.51, 0.16], [0.27, 0.16]]], w, d };
}

/** A cloud, its flat side towards the viewer: something a provider runs, out of the reader's hands. */
export function cloud(size: number): { ring: Ring; w: number; d: number } {
  // Lobes in screen-like axes (u to the right, v towards the viewer), clockwise from the left one. The outline is walked
  // lobe by lobe, from where each leaves the one before to where it meets the next: true arcs, with no jump between them.
  const lobes: [number, number, number][] = [[-0.62, 0.2, 0.42], [-0.22, -0.28, 0.52], [0.34, -0.2, 0.46], [0.68, 0.24, 0.38], [0, 0.22, 0.42]];
  const n = lobes.length;
  /** Where two neighbours' circles cross, on the outside of the cloud. */
  const meet = lobes.map(([u1, v1, r1], i): [number, number] => {
    const [u2, v2, r2] = lobes[(i + 1) % n]!;
    const [du, dv] = [u2 - u1, v2 - v1];
    const gap = Math.hypot(du, dv);
    const along = (gap * gap + r1 * r1 - r2 * r2) / (2 * gap);
    const off = Math.sqrt(r1 * r1 - along * along);
    const at = (side: number): [number, number] => [u1 + (du * along - side * dv * off) / gap, v1 + (dv * along + side * du * off) / gap];
    const [p, q] = [at(1), at(-1)];
    return Math.hypot(...p) > Math.hypot(...q) ? p : q;
  });
  const deg = ([u, v]: [number, number], cu: number, cv: number) => (Math.atan2(v - cv, u - cu) * 180) / Math.PI;
  /** Each arc stops this many degrees short of the crossing, and a curve through the crossing joins the two. */
  const ease = 9;
  const arcs = lobes.map(([u, v, r], i) => {
    const from = deg(meet[(i + n - 1) % n]!, u, v);
    const to = from + ((((deg(meet[i]!, u, v) - from) % 360) + 360) % 360);
    return turn(u, v, r, from + ease, to - ease, 36);
  });
  const k = size / 2.1;
  const c = Math.SQRT1_2;
  const ring = arcs.flatMap((arc, i): Ring => {
    const [a, b, q] = [arc.at(-1)!, arcs[(i + 1) % n]![0]!, meet[i]!];
    const joint = [1, 2, 3, 4, 5].map((j): [number, number] => {
      const t = j / 6;
      const mix = (m: 0 | 1) => (1 - t) ** 2 * a[m] + 2 * t * (1 - t) * q[m] + t * t * b[m];
      return [mix(0), mix(1)];
    });
    return [...arc, ...joint];
  });
  return { ring: ring.map(([u, v]) => [size / 2 + (u + v * 1.15) * k * c, size / 2 + (v * 1.15 - u) * k * c]), w: size, d: size };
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
    return soften([...turn(c, c, r + half, a0, end, 24), p(r + 3 * half, base), p(r, tip), p(r - 3 * half, base), ...turn(c, c, r - half, end, a0, 24)], size * 0.035);
  };
  return [arrow(20), arrow(200)];
}

/** One point that fans out to three, with a gap at each end of a line: a load balancer, which spreads requests. */
export function splitGlyph(size: number): Ring[] {
  const [from, r, half] = [[size * 0.16, size / 2] as const, size * 0.13, size * 0.04];
  const ends = [0.13, 0.5, 0.87].map((v) => [size * 0.85, size * v] as const);
  const line = ([x, y]: readonly [number, number]): Ring => {
    const [dx, dy] = [x - from[0], y - from[1]];
    const len = Math.hypot(dx, dy);
    const [u, v] = [dx / len, dy / len];
    const p = (along: number, side: number): [number, number] => [from[0] + u * along - v * side, from[1] + v * along + u * side];
    const [a, b] = [r * 1.75, len - r * 1.45];
    return [p(a, -half), p(b, -half), p(b, half), p(a, half)];
  };
  return [dot(...from, r), ...ends.map((e) => dot(...e, r)), ...ends.map(line)];
}

/**
 * A sheet of paper with a folded corner and lines of writing: a note (an annotation). 0.9 by 1.1 tiles times `k`.
 * `fold` is the corner alone, for a sheet that carries an icon in place of the writing (a CustomResourceDefinition).
 */
export function note(k = 1): { ring: Ring; marks: Ring[]; fold: Ring[]; w: number; d: number } {
  const [w, d, fold] = [0.9 * k, 1.1 * k, 0.28 * k];
  const line = (y: number, len: number): Ring => [[0.16 * k, y * k], [len * k, y * k], [len * k, (y + 0.07) * k], [0.16 * k, (y + 0.07) * k]];
  // The fold is a line round its corner, not a dark patch, which would read as a bite out of the sheet.
  const corner: Ring = [[w - fold, 0.02 * k], [w - 0.02 * k, fold], [w - fold, fold]];
  const stroke = 0.05 * k;
  const inner: Ring = [[w - fold + stroke, 0.02 * k + stroke * 2.4], [w - 0.02 * k - stroke * 2.4, fold - stroke], [w - fold + stroke, fold - stroke]];
  return { ring: soften([[0, 0], [w - fold, 0], [w, fold], [w, d], [0, d]], 0.07 * k), fold: [corner, inner], marks: [corner, inner, line(0.42, 0.72), line(0.6, 0.72), line(0.78, 0.5)], w, d };
}

/** A program's window: a frame, a title bar with three buttons, and a prompt. For a program that is no Kubernetes object. */
export function windowGlyph(size: number): Ring[] {
  const [w, d, line, bar] = [size, size * 0.86, size * 0.075, size * 0.25];
  const body = moved(roundRect(w - 2 * line, d - bar - line, line * 0.6), line, bar);
  const buttons = [0.15, 0.31, 0.47].map((k) => dot(k * size, bar / 2, size * 0.05, 16));
  const [px, py, arm, t] = [size * 0.2, size * 0.38, size * 0.15, size * 0.075];
  const chevron: Ring = [[px, py], [px + t * 1.3, py], [px + t * 1.3 + arm, py + arm], [px + t * 1.3, py + 2 * arm], [px, py + 2 * arm], [px + arm, py + arm]];
  const cursor: Ring = [[size * 0.52, py + 2 * arm - t], [size * 0.78, py + 2 * arm - t], [size * 0.78, py + 2 * arm], [size * 0.52, py + 2 * arm]];
  return [roundRect(w, d, size * 0.1), body, ...buttons, chevron, cursor];
}

/** A tick: a check that was passed. */
export function tickGlyph(size: number): Ring[] {
  const p = (x: number, y: number): [number, number] => [x * size, y * size];
  // Drawn turned, so that it stands upright on a top face as the reader sees it.
  return [[p(0.02, 0.66), p(0.16, 0.52), p(0.42, 0.7), p(0.84, 0.02), p(0.98, 0.14), p(0.5, 0.94)]];
}

/** A shield: a rule that protects Pods, such as a PodDisruptionBudget. A heavy outline with a solid heart. */
export function shieldGlyph(size: number): Ring[] {
  // As the reader sees it: `u` to the right and `v` down, from the top corner of the face at (0, 0) to its front one at (0, 2).
  const half: [number, number][] = [[0, 0.24], [0.26, 0.44], [0.56, 0.58], [0.55, 1.05], [0.38, 1.46], [0, 1.9]];
  const outline = [...half, ...half.slice(1, -1).reverse().map(([u, v]): [number, number] => [-u, v])];
  const shape = (k: number): Ring =>
    outline.map(([u, v]) => {
      const [du, dv] = [u * k, 1.02 + (v - 1.02) * k];
      return [((dv + du) / 2) * size, ((dv - du) / 2) * size];
    });
  return [shape(1), shape(0.74), shape(0.42)];
}

/** A switch: a feature gate. Off is a hollow track with its knob at one end; on is a filled one with the knob at the other. */
export function switchGlyph(size: number, on: boolean): Ring[] {
  const [d, line] = [size * 0.5, size * 0.075];
  const y = (size - d) / 2;
  const track = moved(roundRect(size, d, d / 2), 0, y);
  const knob = dot(on ? size - d / 2 : d / 2, size / 2, d * (on ? 0.32 : 0.24));
  return on ? [track, knob] : [track, moved(roundRect(size - 2 * line, d - 2 * line, d / 2 - line), line, y + line), knob];
}

/** A gear: the operating system, or its kernel, that other things run on. */
export function gearGlyph(size: number, teeth = 8): Ring[] {
  const [c, tip, root] = [size / 2, size / 2, size * 0.37];
  const p = (r: number, deg: number): [number, number] => [c + r * Math.cos((deg * Math.PI) / 180), c + r * Math.sin((deg * Math.PI) / 180)];
  const step = 360 / teeth;
  const ring = Array.from({ length: teeth }, (_, i): Ring => {
    const a = i * step;
    return [p(root, a - step * 0.3), p(tip, a - step * 0.19), p(tip, a + step * 0.19), p(root, a + step * 0.3)];
  }).flat();
  return [soften(ring, size * 0.03), dot(c, c, size * 0.17)];
}

/** A card, 1 by 1 tiles, with a sign on it: something of the operating system that a program sees, shares or is held to. */
export const CARD_SIGNS = ["files", "processes", "network", "cpu", "limit"] as const;
export type CardSign = (typeof CARD_SIGNS)[number];

const box = (x: number, y: number, w: number, d: number, r = 0.03): Ring => moved(roundRect(w, d, r), x, y);
/** A bar `t` wide from one point to another. */
const bar = ([ax, ay]: [number, number], [bx, by]: [number, number], t: number): Ring => {
  const n = Math.hypot(bx - ax, by - ay);
  const [ux, uy] = [(-(by - ay) / n) * (t / 2), ((bx - ax) / n) * (t / 2)];
  return [[ax + ux, ay + uy], [bx + ux, by + uy], [bx - ux, by - uy], [ax - ux, ay - uy]];
};
const SIGNS: Record<CardSign, () => Ring[]> = {
  // A folder: a tab, and a line across it.
  files: () => [soften([[0.18, 0.24], [0.42, 0.24], [0.5, 0.33], [0.82, 0.33], [0.82, 0.78], [0.18, 0.78]], 0.04), box(0.25, 0.43, 0.5, 0.055, 0.01)],
  // A list: three rows, each a dot and a line.
  processes: () => [0.28, 0.5, 0.72].flatMap((y) => [dot(0.25, y, 0.06, 20), box(0.38, y - 0.045, 0.42, 0.09)]),
  // Three hosts joined to a fourth. The joints stop at the discs: rings are filled even-odd, so an overlap would be a hole.
  network: () => [
    dot(0.5, 0.26, 0.12), dot(0.24, 0.74, 0.1), dot(0.5, 0.74, 0.1), dot(0.76, 0.74, 0.1),
    bar([0.44, 0.39], [0.3, 0.64], 0.05), bar([0.5, 0.4], [0.5, 0.63], 0.05), bar([0.56, 0.39], [0.7, 0.64], 0.05),
  ],
  // A chip with its pins.
  cpu: () => [
    box(0.28, 0.28, 0.44, 0.44, 0.05), box(0.4, 0.4, 0.2, 0.2, 0.03),
    ...[0.36, 0.5, 0.64].flatMap((k) => [box(k - 0.03, 0.16, 0.06, 0.09, 0.01), box(k - 0.03, 0.75, 0.06, 0.09, 0.01), box(0.16, k - 0.03, 0.09, 0.06, 0.01), box(0.75, k - 0.03, 0.09, 0.06, 0.01)]),
  ],
  // A dial and its needle.
  limit: () => [[...turn(0.5, 0.62, 0.36, 180, 360, 28), ...turn(0.5, 0.62, 0.26, 360, 180, 28)], bar([0.5, 0.62], [0.66, 0.44], 0.07), box(0.2, 0.72, 0.6, 0.07, 0.01)],
};
/** The Kubernetes project: a badge with seven sides, as its logo has, and a ship's wheel with seven spokes. */
export function helm(size: number): { ring: Ring; marks: Ring[]; w: number; d: number } {
  const c = size / 2;
  // A corner points to the back of the grid, so the badge stands upright as the reader sees it.
  const angles = Array.from({ length: 7 }, (_, i) => 225 + (i * 360) / 7);
  const p = (r: number, deg: number): [number, number] => [c + r * size * Math.cos((deg * Math.PI) / 180), c + r * size * Math.sin((deg * Math.PI) / 180)];
  const [inner, outer, hub] = [0.21, 0.265, 0.07];
  const spokes = angles.flatMap((a) => [bar(p(hub + 0.015, a), p(inner - 0.012, a), size * 0.04), bar(p(outer + 0.012, a), p(outer + 0.085, a), size * 0.055)]);
  return { ring: soften(angles.map((a) => p(0.5, a)), size * 0.06), marks: [dot(c, c, size * outer, 60), dot(c, c, size * inner, 60), dot(c, c, size * hub, 24), ...spokes], w: size, d: size };
}
export const cardSign = (sign: CardSign): { ring: Ring; marks: Ring[]; w: number; d: number } => ({ ring: roundRect(1, 1, 0.12), marks: SIGNS[sign](), w: 1, d: 1 });
