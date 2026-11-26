// @vitest-environment jsdom
import { boundsOf, drawBox, drawDecal, drawLink, drawOutline, drawShadow, drawSticker, drawTopIcon, fitViewBox, sceneDefs } from "../../src/engine/shapes";
import { iso } from "../../src/engine/iso";
import { iconSymbols } from "../../src/engine/icons";

const NS = "http://www.w3.org/2000/svg";
const group = () => document.createElementNS(NS, "g") as SVGGElement;

test("drawBox paints rounded fills, then shade, sheen, inner edges and one outline", () => {
  const parent = group();
  const g = drawBox(parent, { x: 0, y: 0, z: 0, w: 1, d: 1, h: 1, kind: "pod-new" });
  expect(g.getAttribute("class")).toBe("box box--pod-new");
  const parts = Array.from(g.children);
  expect(parts.map((p) => p.tagName)).toEqual(["path", "path", "path", "path", "path", "path", "path"]);
  expect(parts.map((p) => p.getAttribute("class"))).toEqual(["face-left", "face-right", "shade", "face-top", "sheen", "edges", "outline"]);
  expect(g.querySelector(".shade")!.getAttribute("fill")).toBe("url(#ks-shade)");
  expect(g.querySelector(".sheen")!.getAttribute("fill")).toBe("url(#ks-sheen)");
  // The outline is rounded: six quadratic corners.
  expect(g.querySelector(".outline")!.getAttribute("d")!.match(/Q/g)).toHaveLength(6);
  expect(g.parentNode).toBe(parent);
});

test("drawShadow is a blurred rounded footprint", () => {
  const sh = drawShadow(group(), { x: 0, y: 0, z: 0, w: 2, d: 1 });
  expect(sh.getAttribute("class")).toBe("ground-shadow");
  expect(sh.getAttribute("filter")).toBe("url(#ks-soft)");
  expect(sh.getAttribute("d")!.match(/Q/g)).toHaveLength(4);
});

test("drawTopIcon centres a square icon on the top face", () => {
  const g = drawTopIcon(group(), "pod", { x: 1, y: 2, z: 0, w: 0.8, d: 1.2, h: 0.5, kind: "pod-new" }, 0.5);
  const [a, b, c, d, e, f] = g.getAttribute("transform")!.replace(/^matrix\(|\)$/g, "").split(" ").map(Number);
  const map = (u: number, v: number) => [a! * u + c! * v + e!, b! * u + d! * v + f!];
  // A 0.4 x 0.4 square centred on the 0.8 x 1.2 top face at z = 0.5.
  const want = iso(1.2, 2.4, 0.5);
  expect(map(0, 0)[0]).toBeCloseTo(want[0], 1);
  expect(map(0, 0)[1]).toBeCloseTo(want[1], 1);
  const far = iso(1.6, 2.8, 0.5);
  expect(map(1, 1)[0]).toBeCloseTo(far[0], 1);
  expect(map(1, 1)[1]).toBeCloseTo(far[1], 1);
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

test("drawOutline draws the padded footprint on its plane, rounded", () => {
  const p = drawOutline(group(), { x: 1, y: 2, z: 0.5, w: 1, d: 1 }, 0.25, "svc-mark");
  expect(p.getAttribute("class")).toBe("svc-mark");
  const d = p.getAttribute("d")!;
  expect(d.match(/Q/g)).toHaveLength(4);
  // Each Q's control point is a corner of the padded footprint.
  const controls = [...d.matchAll(/Q(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  const want = [iso(0.75, 1.75, 0.5), iso(2.25, 1.75, 0.5), iso(2.25, 3.25, 0.5), iso(0.75, 3.25, 0.5)];
  controls.forEach((pt, i) => {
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

test("boundsOf is the union of the measurable nodes' boxes, or null", () => {
  const box = (b: { x: number; y: number; width: number; height: number } | null) => {
    const n = group() as unknown as SVGGraphicsElement;
    (n as any).getBBox = () => {
      if (!b) throw new Error("not rendered");
      return b;
    };
    return n;
  };
  expect(boundsOf([])).toBeNull();
  expect(boundsOf([box(null), box({ x: 0, y: 0, width: 0, height: 0 })])).toBeNull();
  expect(boundsOf([box({ x: 10, y: 20, width: 100, height: 50 }), box({ x: -5, y: 30, width: 10, height: 60 }), box(null)])).toEqual({
    x: -5,
    y: 20,
    w: 115,
    h: 70,
  });
});

test("a sticker scales about its anchor dot (transform-origin in user units)", () => {
  const g = drawSticker(group(), [12.345, -6.5], [30, -20], "web");
  expect(g.style.transformOrigin).toBe("12.35px -6.5px");
  const dot = g.querySelector(".sticker-dot")!;
  expect([dot.getAttribute("cx"), dot.getAttribute("cy")]).toEqual(["12.345", "-6.5"]);
});

test("stickers grow by --label-scale in scene.css", async () => {
  const mod = "node:fs";
  const fs = (await import(/* @vite-ignore */ mod)) as { readFileSync(p: string, enc: string): string };
  const css = fs.readFileSync("src/styles/scene.css", "utf8");
  expect(css).toMatch(/\.scene \.sticker\s*\{[^}]*scale:\s*var\(--label-scale,\s*1\)/);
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

test("sceneDefs carries the shade and sheen gradients and the soft blur", () => {
  const s = sceneDefs();
  expect(s).toContain('id="ks-shade"');
  expect(s).toContain('id="ks-sheen"');
  expect(s).toContain('id="ks-soft"');
  expect(s).not.toContain("ks-hatch");
});

test("iconSymbols output has no duplicate ids", () => {
  const ids = [...iconSymbols().matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  expect(ids.sort()).toEqual(["k8s-deploy", "k8s-pod", "k8s-rs", "k8s-svc"]);
});
