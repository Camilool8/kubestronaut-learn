import { boxFaces, decalMatrix, iso, TILE } from "../../src/engine/iso";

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
