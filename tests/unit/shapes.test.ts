// @vitest-environment jsdom
import { drawBox, drawDecal, drawLink, drawOutline, drawSticker, fitViewBox, sceneDefs } from "../../src/engine/shapes";
import { iso } from "../../src/engine/iso";
import { iconSymbols } from "../../src/engine/icons";

const NS = "http://www.w3.org/2000/svg";
const group = () => document.createElementNS(NS, "g") as SVGGElement;

test("drawBox appends four polygons in paint order", () => {
  const parent = group();
  const g = drawBox(parent, { x: 0, y: 0, z: 0, w: 1, d: 1, h: 1, kind: "pod-new" });
  expect(g.getAttribute("class")).toBe("box box--pod-new");
  const polys = Array.from(g.children);
  expect(polys.map((p) => p.tagName)).toEqual(["polygon", "polygon", "polygon", "polygon"]);
  expect(polys.map((p) => p.getAttribute("class"))).toEqual([
    "face-left",
    "face-right",
    "hatch",
    "face-top",
  ]);
  expect(g.parentNode).toBe(parent);
});

test("drawDecal places a <use> under the decal matrix", () => {
  const g = drawDecal(group(), "pod", 0, 0, 1, 1, 1);
  expect(g.getAttribute("transform")).toMatch(/^matrix\(/);
  expect(g.querySelector("use")?.getAttribute("href")).toBe("#k8s-pod");
});

test("drawSticker has a line, two rects and the title text", () => {
  const g = drawSticker(group(), [0, 0], [40, -30], "web-7d9");
  expect(g.getAttribute("class")).toBe("sticker");
  expect(g.querySelectorAll("line")).toHaveLength(1);
  expect(g.querySelectorAll("rect")).toHaveLength(2);
  const texts = g.querySelectorAll("text");
  expect(texts).toHaveLength(1);
  expect(texts[0].textContent).toBe("web-7d9");
  // sized without layout APIs (jsdom): shadow and face have a positive width
  for (const r of g.querySelectorAll("rect")) {
    expect(Number(r.getAttribute("width"))).toBeGreaterThan(0);
  }
});

test("drawSticker adds a sub line and widens to fit it", () => {
  const a = drawSticker(group(), [0, 0], [10, 10], "a");
  const b = drawSticker(group(), [0, 0], [10, 10], "a", "a much longer subtitle");
  expect(b.querySelectorAll("text")).toHaveLength(2);
  const w = (g: SVGGElement) => Number(g.querySelector("rect")!.getAttribute("width"));
  expect(w(b)).toBeGreaterThan(w(a));
});

test("drawSticker stacks several sub lines and grows 15px per extra line", () => {
  const one = drawSticker(group(), [0, 0], [10, 10], "Service web", "10.1.0.11");
  const two = drawSticker(group(), [0, 0], [10, 10], "Service web", ["10.1.0.11  10.1.0.12", "10.1.0.13"]);
  const h = (g: SVGGElement) => Number(g.querySelector(".sticker-face")!.getAttribute("height"));
  expect(h(two) - h(one)).toBe(15);
  const subs = [...two.querySelectorAll(".sticker-sub")];
  expect(subs.map((t) => t.textContent)).toEqual(["10.1.0.11  10.1.0.12", "10.1.0.13"]);
  expect(Number(subs[1]!.getAttribute("y")) - Number(subs[0]!.getAttribute("y"))).toBe(15);
  // Sized for the widest line.
  const w = (g: SVGGElement) => Number(g.querySelector(".sticker-face")!.getAttribute("width"));
  expect(w(two)).toBeGreaterThan(w(one));
});

test("drawOutline draws the padded footprint on its plane", () => {
  const p = drawOutline(group(), { x: 1, y: 2, z: 0.5, w: 1, d: 1 }, 0.25, "svc-mark");
  expect(p.getAttribute("class")).toBe("svc-mark");
  const pts = p.getAttribute("points")!.split(" ").map((xy) => xy.split(",").map(Number));
  const want = [iso(0.75, 1.75, 0.5), iso(2.25, 1.75, 0.5), iso(2.25, 3.25, 0.5), iso(0.75, 3.25, 0.5)];
  pts.forEach((pt, i) => {
    expect(pt[0]).toBeCloseTo(want[i]![0], 1);
    expect(pt[1]).toBeCloseTo(want[i]![1], 1);
  });
});

test("drawLink returns an owner-link path through the via point", () => {
  const p = drawLink(group(), [0, 0], [5, 5], [10, 0]);
  expect(p.getAttribute("class")).toBe("owner-link");
  expect(p.getAttribute("d")).toContain("5");
});

test("fitViewBox pads the union of node bboxes", () => {
  const svg = document.createElementNS(NS, "svg") as SVGSVGElement;
  const n = group() as unknown as SVGGraphicsElement;
  // jsdom has no layout: stub the bounding box
  (n as any).getBBox = () => ({ x: 10, y: 20, width: 100, height: 50 });
  fitViewBox(svg, [n], 8);
  expect(svg.getAttribute("viewBox")).toBe("2 12 116 66");
});

test("iconSymbols inlines the four unaltered resource icons as symbols", () => {
  const s = iconSymbols();
  for (const id of ["pod", "rs", "deploy", "svc"]) {
    expect(s).toContain(`<symbol id="k8s-${id}" viewBox="0 0 18.035334 17.500378">`);
  }
  expect(s).not.toContain("<svg");
  expect(s).not.toContain("<?xml");
  expect(s).toContain("#326ce5");
});

test("sticker sub font is at least 12px in CSS and in the measured width", async () => {
  const mod = "node:fs"; // variable specifier: no @types/node in this repo
  const fs = (await import(/* @vite-ignore */ mod)) as { readFileSync(p: string, enc: string): string };
  const css = fs.readFileSync("src/styles/scene.css", "utf8");
  const m = /\.sticker-sub\s*\{[^}]*font:\s*\d+\s+([\d.]+)px/.exec(css);
  expect(Number(m?.[1])).toBeGreaterThanOrEqual(12);
  const g = drawSticker(group(), [0, 0], [10, 10], "t", "x".repeat(10));
  const w = Number(g.querySelector("rect")!.getAttribute("width"));
  expect(w).toBeGreaterThanOrEqual(10 * 12 * 0.6 + 22 - 0.01);
});

test("sceneDefs carries its own hatch stroke and scene token scope", () => {
  const s = sceneDefs();
  expect(s).toContain('id="ks-hatch"');
  expect(s).toContain("stroke:var(--hatch)");
  expect(s.startsWith('<g class="scene">')).toBe(true);
});

test("iconSymbols output has no duplicate ids", () => {
  const ids = [...iconSymbols().matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  expect(ids.sort()).toEqual(["k8s-deploy", "k8s-pod", "k8s-rs", "k8s-svc"]);
});
