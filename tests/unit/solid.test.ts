// @vitest-environment jsdom
/*
 * Solids that are not boxes (iso.ts extrusion, shapes.ts drawSolid, builders.ts solid and door): any plan outline lifted
 * with straight sides, drawn with a box's parts so scene.css colours it by kind, and inked like a box.
 */
import { door, resource, solid } from "../../src/engine/builders";
import { geometryOf } from "../../src/engine/bounds";
import { extrusion, faceMatrix, iso, prism } from "../../src/engine/iso";
import { iconSymbols } from "../../src/engine/icons";
import { cloud, disc, key, soften } from "../../src/engine/outlines";

const NS = "http://www.w3.org/2000/svg";
const group = () => document.body.appendChild(document.createElementNS(NS, "svg")).appendChild(document.createElementNS(NS, "g")) as SVGGElement;
afterEach(() => document.body.replaceChildren());

const count = (d: string, cmd: string) => d.split(cmd).length - 1;
const square: [number, number][] = [[0, 0], [2, 0], [2, 1], [0, 1]];

test("a square outline gives a box: one side of each tone, the same top, and three vertical lines", () => {
  const p = extrusion(square, 0, 1);
  const box = prism({ x: 0, y: 0, z: 0, w: 2, d: 1, h: 1, kind: "pod" }, 0);
  expect(count(p.left, "Z")).toBe(1);
  expect(count(p.right, "Z")).toBe(1);
  const corners = (d: string) => new Set(d.replace(/[MZ]/g, "").split("L"));
  expect(corners(p.top)).toEqual(corners(box.top));
  // Two base lines (one per side that shows) and three verticals: the two silhouette corners and the front crease.
  expect(count(p.edges, "M")).toBe(5);
});

test("the winding of the outline does not matter", () => {
  const a = extrusion(square, 0, 1);
  const b = extrusion([...square].reverse(), 0, 1);
  expect(count(b.left, "Z")).toBe(1);
  expect(count(b.right, "Z")).toBe(1);
  expect(count(b.edges, "M")).toBe(count(a.edges, "M"));
});

test("a cylinder is inked at its two silhouette lines only, and bands add lines round the sides that show", () => {
  const p = extrusion(disc(1), 0, 1);
  const sides = count(p.left, "Z") + count(p.right, "Z");
  expect(sides).toBeGreaterThan(10);
  expect(count(p.edges, "M") - sides).toBe(2);
  const banded = extrusion(disc(1), 0, 1, [0.3, 0.6]);
  expect(count(banded.edges, "M")).toBe(count(p.edges, "M") + 2 * sides);
});

test("a concave outline does not ink what the solid itself hides", () => {
  // A U open towards the back: the inner faces of its arms face the viewer but sit behind the front bar.
  const u: [number, number][] = [[0, 0], [0.2, 0], [0.2, 0.2], [0.8, 0.2], [0.8, 0], [1, 0], [1, 1], [0, 1]];
  const low = extrusion(u, 0, 0.05);
  const tall = extrusion(u, 0, 5);
  expect(count(tall.edges, "M")).toBeLessThan(count(low.edges, "M"));
});

test("solid draws a box's parts in a box's order, its marks on top, and declares its points", () => {
  const k = key();
  const g = solid(group(), { kind: "credential", at: { x: 1, y: 2, z: 0 }, h: 0.1, shape: k, marks: [k.hole], sticker: { title: "Token", offset: [20, -30] } });
  expect(g.getAttribute("class")).toBe("credential");
  const parts = [...g.querySelector(".box")!.children].map((c) => c.getAttribute("class"));
  // Its curves turn from the left tone to the right one in several overlays of the right face.
  expect(parts.filter((c, i) => c !== parts[i - 1])).toEqual(["face-left", "face-right", "shade", "face-top", "sheen", "bevel", "edges", "outline"]);
  expect(parts.filter((c) => c === "face-right").length).toBeGreaterThan(3);
  expect([...g.children].map((c) => c.getAttribute("class"))).toEqual(["ground-shadow", "box box--credential", "mark", "sticker"]);
  expect(g.querySelector(".mark")!.getAttribute("fill-rule")).toBe("evenodd");
  const box = geometryOf(g).object!;
  const [x] = iso(1 + k.w, 2, 0);
  expect(box.x + box.w).toBeGreaterThanOrEqual(x - 1);
});

test("a door lies on the block's front face: a smooth arch on a sill, off the block's own outline", () => {
  const parent = group();
  resource(parent, { kind: "control-plane", at: { x: 1, y: 1, z: 0 }, size: { w: 2, d: 1.5, h: 1.2 } });
  const g = door(parent, { at: { x: 1, y: 1, z: 0 }, d: 1.5, x: 0.7, w: 0.6, h: 0.8 });
  expect(g.getAttribute("class")).toBe("door");
  const pts = g.querySelector("path")!.getAttribute("d")!.slice(1, -1).split("L").map((p) => p.split(" ").map(Number));
  // Back on the face: tiles along it from the block's left end, and up it.
  const [a, b, , d, e, f] = faceMatrix(1, 1, 0, 1.5);
  const face = pts.map(([x, y]) => [(x! - e) / a, (y! - f - (b * (x! - e)) / a) / d] as const);
  expect(face[0]![0]).toBeCloseTo(0.7, 2);
  expect(face.at(-1)![0]).toBeCloseTo(1.3, 2);
  expect(face[0]![1]).toBeGreaterThan(0.02);
  expect(Math.max(...face.map((p) => p[1]))).toBeCloseTo(0.8, 2);
  // Every point of the arch is on its circle to a thousandth of a tile: rounding never leaves it stepped.
  for (const [u, v] of face.slice(1, -1)) expect(Math.hypot(u - 1, v - 0.5)).toBeCloseTo(0.3, 3);
});

test("the component icons are inlined without the name upstream draws under the glyph", async () => {
  const mod = "node:fs"; // variable specifier: no @types/node in this repo
  const fs = (await import(/* @vite-ignore */ mod)) as { readFileSync(p: string, enc: string): string };
  const all = iconSymbols(["api", "kubelet", "k-proxy"]);
  expect(all).not.toContain("<text");
  expect(all).not.toContain("tspan");
  for (const id of ["api", "kubelet", "k-proxy"]) {
    expect(fs.readFileSync(`public/icons/k8s/${id}.svg`, "utf8"), id).toContain("<text");
    expect(all).toContain(`<symbol id="k8s-${id}"`);
  }
});

test("soften rounds a corner and leaves a curve alone", () => {
  const cut = soften(square, 0.2, 4);
  expect(cut).toHaveLength(4 * 5);
  for (const [x, y] of square) expect(Math.min(...cut.map((p) => Math.hypot(p[0] - x, p[1] - y)))).toBeGreaterThan(0.05);
  expect(soften(disc(1), 0.2)).toEqual(disc(1));
});

test("a cloud's outline is one even line: no jump and no spike where two lobes meet", () => {
  const { ring } = cloud(3);
  const side = (i: number): [number, number] => {
    const [a, b] = [ring[i % ring.length]!, ring[(i + 1) % ring.length]!];
    return [b[0] - a[0], b[1] - a[1]];
  };
  ring.forEach((_, i) => {
    const [a, b] = [side(i), side(i + 1)];
    expect(Math.hypot(...a)).toBeLessThan(0.12);
    expect((a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b)), `turn at ${i}`).toBeGreaterThan(Math.cos((50 * Math.PI) / 180));
  });
});

test("an empty slot casts no shadow; a solid's shadow has the solid's own outline", () => {
  const at = { x: 0, y: 0, z: 0 };
  expect(resource(group(), { kind: "ghost", at, size: { w: 1, d: 1, h: 1 } }).querySelector(".ground-shadow")).toBeNull();
  const round = solid(group(), { kind: "node", at, h: 1, shape: { ring: disc(1), w: 1, d: 1 } });
  expect(count(round.querySelector(".ground-shadow path")!.getAttribute("d")!, "L")).toBe(disc(1).length - 1);
});
