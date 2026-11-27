import { boxFaces, cornerRadius, decalMatrix, faceMatrix, iso, plate, prism, TILE, type Pt } from "../../src/engine/iso";

const near = (a: number[], b: number[]) => {
  expect(a).toHaveLength(b.length);
  a.forEach((v, i) => expect(v).toBeCloseTo(b[i], 9));
};

test("iso projection", () => {
  const c = Math.cos(Math.PI / 6);
  expect(TILE).toBe(40);
  near(iso(1, 0, 0), [c * 40, 20]);
  near(iso(0, 1, 0), [-c * 40, 20]);
  near(iso(0, 0, 1), [0, -40]);
});

test("iso honours an explicit scale", () => {
  near(iso(0, 0, 1, 10), [0, -10]);
});

test("box faces share edges", () => {
  const f = boxFaces({ x: 0, y: 0, z: 0, w: 2, d: 1, h: 1, kind: "rs" });
  for (const [face, p] of [
    [f.top, iso(2, 1, 1)],
    [f.right, iso(2, 0, 0)],
    [f.left, iso(0, 1, 0)],
  ] as const) {
    expect(face).toHaveLength(4);
    expect(face.some((q) => Math.abs(q[0] - p[0]) < 1e-9 && Math.abs(q[1] - p[1]) < 1e-9)).toBe(true);
  }
});

test("decal maps unit square corners", () => {
  const [a, b, c, d, e, f] = decalMatrix(1, 2, 0.5, 3, 2);
  const map = (u: number, v: number) => [a * u + c * v + e, b * u + d * v + f];
  near(map(0, 0), iso(1, 2, 0.5));
  near(map(1, 0), iso(4, 2, 0.5));
  near(map(0, 1), iso(1, 4, 0.5));
  near(map(1, 1), iso(4, 4, 0.5));
});

/** The x,y pairs a path's commands pass through, in order. */
const pathPts = (d: string) => [...d.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);

test("cornerRadius: sharp under 1.5 tiles, else a tenth of the shorter side, at most 0.3", () => {
  expect(cornerRadius(0.88, 1.056)).toBe(0); // a Pod
  expect(cornerRadius(3.2, 3.2)).toBe(0.3); // the Deployment (0.32 capped)
  expect(cornerRadius(5.6, 2.5)).toBe(0.25); // a ReplicaSet slab
  expect(cornerRadius(2.4, 1.7)).toBeCloseTo(0.17, 9); // the Service
  expect(cornerRadius(1.49, 9)).toBe(0);
  expect(cornerRadius(1.5, 9)).toBeCloseTo(0.15, 9);
});

/** The distinct vertices of each subpath of a polyline path (M/L/Z only), in order. */
const subpaths = (d: string): number[][][] =>
  d
    .split("M")
    .filter(Boolean)
    .map((s) => pathPts(s).filter((p, i, a) => i === 0 || p[0] !== a[i - 1]![0] || p[1] !== a[i - 1]![1]));
const r2 = (p: Pt | number[]) => [Math.round(p[0]! * 100) / 100, Math.round(p[1]! * 100) / 100];
const sameSet = (a: number[][], b: number[][]) => {
  expect(a).toHaveLength(b.length);
  for (const p of b) expect(a.some((q) => Math.abs(q[0]! - p[0]!) < 0.011 && Math.abs(q[1]! - p[1]!) < 0.011)).toBe(true);
};
/** The silhouette's two vertical edges: the ring's points with the smallest and the largest x, top and base. */
const verticals = (ring: number[][]) => {
  const xs = ring.map((p) => p[0]!);
  return [Math.min(...xs), Math.max(...xs)].map((x) => ring.filter((p) => Math.abs(p[0]! - x) < 1e-9));
};

test("prism, radius 0: a sharp six-corner silhouette with straight vertical sides, the top rim and the front edge", () => {
  const b = { x: 1, y: 2, z: 0.5, w: 2, d: 1, h: 1, kind: "pod-new" };
  const p = prism(b, 0);
  for (const d of [p.top, p.left, p.right, p.outline, p.edges]) expect(d).not.toMatch(/[QqAaCcSsTt]/);
  const [ring, rim] = subpaths(p.outline);
  // The silhouette: six corners, back-top first, clockwise.
  sameSet(ring!, [iso(1, 2, 1.5), iso(3, 2, 1.5), iso(3, 2, 0.5), iso(3, 3, 0.5), iso(1, 3, 0.5), iso(1, 3, 1.5)].map(r2));
  expect(p.outline).toMatch(/^M[^M]*Z/); // the silhouette ring is closed
  // Both vertical silhouette edges keep one x from top to base.
  for (const side of verticals(ring!)) {
    expect(side).toHaveLength(2);
    expect(side[0]![0]).toBe(side[1]![0]);
  }
  // The top's front rim runs left-top, front-top, right-top.
  expect(rim).toEqual([iso(1, 3, 1.5), iso(3, 3, 1.5), iso(3, 2, 1.5)].map(r2));
  // The vertical front edge is the one inner edge.
  expect(subpaths(p.edges)).toEqual([[iso(3, 3, 1.5), iso(3, 3, 0.5)].map(r2)]);
  // Faces: the top is the four top corners, each side face four corners meeting at the front edge.
  sameSet(subpaths(p.top)[0]!, [iso(1, 2, 1.5), iso(3, 2, 1.5), iso(3, 3, 1.5), iso(1, 3, 1.5)].map(r2));
  sameSet(subpaths(p.left)[0]!, [iso(1, 3, 1.5), iso(3, 3, 1.5), iso(3, 3, 0.5), iso(1, 3, 0.5)].map(r2));
  sameSet(subpaths(p.right)[0]!, [iso(3, 3, 1.5), iso(3, 2, 1.5), iso(3, 2, 0.5), iso(3, 3, 0.5)].map(r2));
});

test("prism, radius 0.3: rounded in plan, four arcs on the top ring, vertical sides still vertical, no inner edges", () => {
  const b = { x: 0, y: 0, z: 0, w: 5.6, d: 2.5, h: 0.45, kind: "rs" };
  const p = prism(b, 0.3);
  for (const d of [p.top, p.left, p.right, p.outline]) expect(d).not.toMatch(/[QqAaCcSsTt]/);
  expect(p.edges).toBe("");
  // The top ring: four 90-degree arcs of 6 segments (7 points each) joined by the four straight sides.
  const top = subpaths(p.top)[0]!.filter((q, i, a) => i < a.length - 1 || q[0] !== a[0]![0] || q[1] !== a[0]![1]);
  expect(top).toHaveLength(28);
  const len = (a: number[], c: number[]) => Math.hypot(c[0]! - a[0]!, c[1]! - a[1]!);
  const sides = top.map((q, i) => len(q, top[(i + 1) % top.length]!));
  const chord = Math.max(...sides.filter((s) => s < 0.3 * 40));
  expect(sides.filter((s) => s > 0.3 * 40)).toHaveLength(4);
  expect(chord).toBeLessThan(0.3 * 40 * 0.4); // each arc segment spans 15 degrees
  // No ring point lies outside the sharp footprint, and the sharp corners themselves are cut.
  const sharp = [iso(0, 0, 0.45), iso(5.6, 0, 0.45), iso(5.6, 2.5, 0.45), iso(0, 2.5, 0.45)];
  for (const c of sharp) expect(top.some((q) => len(q, c) < 0.5)).toBe(false);
  // The silhouette's vertical edges: one x at top and base, at the leftmost and rightmost points.
  const [ring] = subpaths(p.outline);
  for (const side of verticals(ring!)) {
    expect(side).toHaveLength(2);
    expect(side[0]![0]).toBe(side[1]![0]);
    expect(Math.abs(side[0]![1]! - side[1]![1]!)).toBeCloseTo(0.45 * 40, 1);
  }
  // The left and right faces meet on the front arc's middle (its 45-degree point), exactly vertical.
  const shared = subpaths(p.left)[0]!.filter((q) => subpaths(p.right)[0]!.some((s) => s[0] === q[0] && s[1] === q[1]));
  expect(shared).toHaveLength(2);
  expect(shared[0]![0]).toBe(shared[1]![0]);
});

test("plate: the footprint ring on its plane; radius 0 is the four projected corners", () => {
  const r = { x: 1, y: 2, z: 0.5, w: 2, d: 1 };
  const sharp = plate(r, 0);
  expect(sharp).toHaveLength(4);
  // From the leftmost corner, through the front.
  sharp.forEach((p, i) => near(p, [iso(1, 3, 0.5), iso(3, 3, 0.5), iso(3, 2, 0.5), iso(1, 2, 0.5)][i]!));
  const round = plate(r, 0.2);
  expect(round).toHaveLength(28);
  // Every point is on the plane: back in plan, it lies inside the footprint.
  const c = Math.cos(Math.PI / 6);
  for (const [sx, sy] of round) {
    const xy = sx / (c * 40); // x - y
    const sum = (sy + 0.5 * 40) / 20; // x + y
    const x = (xy + sum) / 2;
    const y = (sum - xy) / 2;
    expect(x).toBeGreaterThanOrEqual(1 - 1e-9);
    expect(x).toBeLessThanOrEqual(3 + 1e-9);
    expect(y).toBeGreaterThanOrEqual(2 - 1e-9);
    expect(y).toBeLessThanOrEqual(3 + 1e-9);
  }
});

test("faceMatrix maps face units onto the box's left face plane", () => {
  const [a, b2, c, d, e, f] = faceMatrix(1, 2, 0.5, 3);
  const map = (u: number, v: number) => [a * u + c * v + e, b2 * u + d * v + f];
  near(map(0, 0), iso(1, 5, 0.5));
  near(map(1, 0), iso(2, 5, 0.5));
  near(map(0, 1), iso(1, 5, 1.5));
});

/*
 * plate() is the ring prism() draws: its top ring at z + h, and at z the base ring whose visible part is the
 * silhouette's bottom. Task 9 declares a block's bounds from plate() (the points actually drawn, inset from the
 * projected corners when the block is rounded), so the two must not drift apart.
 */
test("plate equals prism's top ring at z + h and its base ring at z", () => {
  const pts = (path: string): string[] => [...path.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => `${m[1]} ${m[2]}`);
  const key = (p: Pt) => `${Math.round(p[0] * 100) / 100} ${Math.round(p[1] * 100) / 100}`;
  for (const b of [
    { x: 0, y: 0, z: 0, w: 0.88, d: 1.056, h: 1 }, // a Pod: sharp
    { x: 1, y: 2, z: 0.5, w: 3.2, d: 3.2, h: 0.6 }, // the Deployment: r 0.3
    { x: -2, y: 1, z: 0, w: 5.6, d: 2.5, h: 0.4 }, // a ReplicaSet slab: r 0.25
    { x: 3, y: -1, z: 0.2, w: 2.4, d: 1.7, h: 0.5 }, // the Service: r 0.17
  ]) {
    const r = cornerRadius(b.w, b.d);
    const p = prism({ ...b, kind: "pod-new" } as Parameters<typeof prism>[0], r);
    expect(pts(p.top), JSON.stringify(b)).toEqual(plate({ ...b, z: b.z + b.h }, r).map(key));
    // The silhouette's closed ring is the back of the top, then the base's left and right runs: every base point of
    // it is on plate(z), in order, and plate(z) adds only the hidden back run.
    const base = plate(b, r).map(key);
    const silhouette = pts(p.outline.split("Z")[0]!);
    const drawnBase = silhouette.filter((q) => base.includes(q));
    expect(drawnBase.length, JSON.stringify(b)).toBeGreaterThan(1);
    expect(drawnBase, JSON.stringify(b)).toEqual(base.slice(0, drawnBase.length));
  }
});
