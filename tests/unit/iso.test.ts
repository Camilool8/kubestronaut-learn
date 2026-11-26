import { boxFaces, decalMatrix, faceMatrix, iso, roundedBox, roundedPolygon, TILE } from "../../src/engine/iso";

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
const has = (d: string, p: number[]) => pathPts(d).some((q) => Math.abs(q[0]! - p[0]!) < 0.011 && Math.abs(q[1]! - p[1]!) < 0.011);

test("roundedPolygon fillets every corner with a quadratic through it", () => {
  const sq = [
    [0, 0],
    [100, 0],
    [100, 50],
    [0, 50],
  ] as [number, number][];
  const d = roundedPolygon(sq, 8);
  expect(d.startsWith("M")).toBe(true);
  expect(d.trim().endsWith("Z")).toBe(true);
  expect(d.match(/Q/g)).toHaveLength(4);
  // Each corner is cut 8px along both edges, and the corner itself is only a control point.
  expect(has(d, [8, 0])).toBe(true);
  expect(has(d, [0, 8])).toBe(true);
  expect(has(d, [92, 0])).toBe(true);
  // The radius never exceeds 45% of the shorter edge at a corner.
  const thin = roundedPolygon([[0, 0], [100, 0], [100, 4], [0, 4]], 8);
  expect(has(thin, [1.8, 0])).toBe(true);
});

test("roundedBox: the three faces meet at the box's centre corner and tile the rounded outline", () => {
  const b = { x: 0, y: 0, z: 0, w: 2, d: 1, h: 1, kind: "rs" };
  const p = roundedBox(b, 6);
  const C = iso(2, 1, 1);
  for (const face of [p.top, p.left, p.right]) expect(has(face, C)).toBe(true);
  expect(p.outline.match(/Q/g)).toHaveLength(6);
  // The outline never passes through a sharp silhouette corner: corners are control points only.
  const corners = [iso(0, 0, 1), iso(2, 0, 1), iso(2, 0, 0), iso(2, 1, 0), iso(0, 1, 0), iso(0, 1, 1)];
  const ends = p.outline.split(/[MLQZ]/).map((s) => s.trim()).filter(Boolean).flatMap((seg) => {
    const pts = pathPts(seg);
    return pts.length === 2 ? [pts[1]!] : pts; // a Q segment's end point; M/L points as they are
  });
  for (const c of corners) expect(ends.some((q) => Math.abs(q[0]! - c[0]) < 0.01 && Math.abs(q[1]! - c[1]) < 0.01)).toBe(false);
  // Adjacent faces share the split point of the corner between them (the corner's bisector is their inner edge).
  const shared = (a: string, z: string) => pathPts(a).filter((q) => has(z, q)).length;
  expect(shared(p.top, p.right)).toBeGreaterThanOrEqual(2);
  expect(shared(p.top, p.left)).toBeGreaterThanOrEqual(2);
  expect(shared(p.left, p.right)).toBeGreaterThanOrEqual(2);
  // Three inner edges, each from the centre corner.
  expect(p.edges.match(/M/g)).toHaveLength(3);
});

test("faceMatrix maps face units onto the box's left face plane", () => {
  const [a, b2, c, d, e, f] = faceMatrix(1, 2, 0.5, 3);
  const map = (u: number, v: number) => [a * u + c * v + e, b2 * u + d * v + f];
  near(map(0, 0), iso(1, 5, 0.5));
  near(map(1, 0), iso(2, 5, 0.5));
  near(map(0, 1), iso(1, 5, 1.5));
});
