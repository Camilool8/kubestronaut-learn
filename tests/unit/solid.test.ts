// @vitest-environment jsdom
/*
 * Solids that are not boxes (iso.ts extrusion, shapes.ts drawSolid, builders.ts solid and door): any plan outline lifted
 * with straight sides, drawn with a box's parts so scene.css colours it by kind, and inked like a box.
 */
import { door, resource, solid } from "../../src/engine/builders";
import { geometryOf } from "../../src/engine/bounds";
import { extrusion, faceMatrix, iso, prism } from "../../src/engine/iso";
import { iconSymbols } from "../../src/engine/icons";
import { disc, key } from "../../src/engine/outlines";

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
  expect([...g.querySelector(".box")!.children].map((c) => c.getAttribute("class"))).toEqual(["face-left", "face-right", "shade", "face-top", "sheen", "edges", "outline"]);
  expect([...g.children].map((c) => c.getAttribute("class"))).toEqual(["ground-shadow", "box box--credential", "mark", "sticker"]);
  expect(g.querySelector(".mark")!.getAttribute("fill-rule")).toBe("evenodd");
  const box = geometryOf(g).object!;
  const [x] = iso(1 + k.w, 2, 0);
  expect(box.x + box.w).toBeGreaterThanOrEqual(x - 1);
});

test("a door lies on the block's front face: an arch from the floor, mapped by the face's matrix", () => {
  const parent = group();
  resource(parent, { kind: "control-plane", at: { x: 1, y: 1, z: 0 }, size: { w: 2, d: 1.5, h: 1.2 } });
  const g = door(parent, { at: { x: 1, y: 1, z: 0 }, d: 1.5, x: 0.7, w: 0.6, h: 0.8 });
  expect(g.getAttribute("class")).toBe("door");
  const m = g.getAttribute("transform")!.slice(7, -1).split(" ").map(Number);
  faceMatrix(1, 1, 0, 1.5).forEach((v, i) => expect(m[i]).toBeCloseTo(v, 1));
  const d = g.querySelector("path")!.getAttribute("d")!;
  expect(d.startsWith("M0.7 0L0.7 0.5")).toBe(true);
  expect(d.endsWith("L1.3 0Z")).toBe(true);
});

test("the component icons are inlined without the name upstream draws under the glyph", async () => {
  const mod = "node:fs"; // variable specifier: no @types/node in this repo
  const fs = (await import(/* @vite-ignore */ mod)) as { readFileSync(p: string, enc: string): string };
  const all = iconSymbols(["api", "sched", "c-m", "kubelet", "k-proxy", "c-c-m"]);
  expect(all).not.toContain("<text");
  expect(all).not.toContain("tspan");
  for (const id of ["api", "sched", "c-m", "kubelet", "k-proxy", "c-c-m"]) {
    expect(fs.readFileSync(`public/icons/k8s/${id}.svg`, "utf8"), id).toContain("<text");
    expect(all).toContain(`<symbol id="k8s-${id}"`);
  }
});
