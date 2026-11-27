// @vitest-environment jsdom
import { boundsOf, slideSticker, drawBox, drawDecal, drawLink, drawOutline, drawShadow, drawSticker, drawTopIcon, fitViewBox, sceneDefs, SHADOW_LAYERS } from "../../src/engine/shapes";
import { boxFaces, cornerRadius, iso, plate, prism, type Pt } from "../../src/engine/iso";
import { geometryOf } from "../../src/engine/bounds";
import { currentStickerFonts, textWidth } from "../../src/engine/text";
import { iconSymbols } from "../../src/engine/icons";

const NS = "http://www.w3.org/2000/svg";
const group = () => document.createElementNS(NS, "g") as SVGGElement;

/** A ring of points as the M/L/Z polyline the engine writes (two decimals). */
const ringPath = (pts: [number, number][]) =>
  "M" + pts.map(([x, y]) => `${Math.round(x * 100) / 100} ${Math.round(y * 100) / 100}`).join("L") + "Z";

test("drawBox paints prism fills, then shade, sheen, inner edges and the outline", () => {
  const parent = group();
  const b = { x: 0, y: 0, z: 0, w: 5.6, d: 2.5, h: 0.45, kind: "rs" };
  const g = drawBox(parent, b);
  expect(g.getAttribute("class")).toBe("box box--rs");
  const parts = Array.from(g.children);
  expect(parts.map((p) => p.tagName)).toEqual(["path", "path", "path", "path", "path", "path", "path"]);
  expect(parts.map((p) => p.getAttribute("class"))).toEqual(["face-left", "face-right", "shade", "face-top", "sheen", "edges", "outline"]);
  expect(g.querySelector(".shade")!.getAttribute("fill")).toBe("url(#ks-shade)");
  expect(g.querySelector(".sheen")!.getAttribute("fill")).toBe("url(#ks-sheen)");
  // The geometry is prism's, at the box's own corner radius.
  const p = prism(b, cornerRadius(b.w, b.d));
  expect(g.querySelector(".face-top")!.getAttribute("d")).toBe(p.top);
  // The left fill runs on under the right face, so the two sides meet without a hairline of ground between them.
  expect(g.querySelector(".face-left")!.getAttribute("d")).toBe(p.left + p.right);
  expect(g.querySelector(".face-right")!.getAttribute("d")).toBe(p.right);
  expect(g.querySelector(".outline")!.getAttribute("d")).toBe(p.outline);
  expect(g.querySelector(".edges")!.getAttribute("d")).toBe("");
  expect(g.parentNode).toBe(parent);
});

test("a Pod-sized drawBox is sharp: straight lines only, and it keeps its front edge", () => {
  const g = drawBox(group(), { x: 0, y: 0, z: 0, w: 0.88, d: 1.056, h: 0.86, kind: "pod-new" });
  for (const cls of ["face-left", "face-right", "face-top", "outline", "edges"]) {
    expect(g.querySelector(`.${cls}`)!.getAttribute("d")).not.toMatch(/[QqAaCcSsTt]/);
  }
  expect(g.querySelector(".edges")!.getAttribute("d")).not.toBe("");
});

test("drawShadow feathers the footprint with stacked plate layers, rounded in plan, no filter", () => {
  const r = { x: 0, y: 0, z: 0, w: 2.4, d: 1.7 };
  const sh = drawShadow(group(), r);
  expect(sh.getAttribute("class")).toBe("ground-shadow");
  const layers = [...sh.querySelectorAll("path")];
  expect(layers).toHaveLength(SHADOW_LAYERS.length);
  expect(layers.map((l) => Number(l.getAttribute("fill-opacity")))).toEqual(SHADOW_LAYERS.map((l) => l.opacity));
  // Each layer is the footprint grown by its `grow`, nudged 0.1 towards the viewer, rounded concentrically.
  const shift = 0.1;
  SHADOW_LAYERS.forEach(({ grow }, i) => {
    const ring = plate(
      { x: r.x - grow + shift, y: r.y - grow + shift, z: r.z, w: r.w + 2 * grow, d: r.d + 2 * grow },
      cornerRadius(r.w, r.d) + grow,
    );
    expect(layers[i]!.getAttribute("d")).toBe(ringPath(ring));
  });
  // Widest first, so the darker cores paint over the halo.
  const width = (d: string) => { const xs = [...d.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map((m) => Number(m[1])); return Math.max(...xs) - Math.min(...xs); };
  const widths = layers.map((l) => width(l.getAttribute("d")!));
  expect(widths[0]).toBeGreaterThan(widths[1]!);
  expect(widths[1]).toBeGreaterThan(widths[2]!);
  expect(sh.querySelector("[filter]")).toBeNull();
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

/** The bounds of screen points. */
const rectOf = (pts: Pt[]) => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
};
const expectRect = (got: { x: number; y: number; w: number; h: number } | null, want: { x: number; y: number; w: number; h: number }) => {
  expect(got).not.toBeNull();
  for (const k of ["x", "y", "w", "h"] as const) expect(got![k], k).toBeCloseTo(want[k], 9);
};

describe("what the primitives declare (the camera's geometry: the points they draw)", () => {
  test("drawBox declares the bounds of plate() at its base and top, at its corner radius", () => {
    const parent = group();
    const b = { x: -0.4, y: 0.3, z: 0, w: 3.2, d: 3.2, h: 0.7, kind: "deploy" }; // the Deployment
    drawBox(parent, b);
    const r = cornerRadius(b.w, b.d);
    expect(r).toBe(0.3);
    const { object, sticker } = geometryOf(parent);
    expectRect(object, rectOf([...plate(b, r), ...plate({ ...b, z: b.z + b.h }, r)]));
    expect(sticker).toBeNull();
    // Rounded in plan, the drawn rings sit inside the projected corners: 2r(1 - 1/sqrt 2) cos30 x 40 on x (20.3 r)
    // and 2r(1 - 1/sqrt 2) x 20 on y (11.7 r).
    const f = boxFaces(b);
    const corners = rectOf([...f.top, ...f.left, ...f.right]);
    expect(object!.x - corners.x).toBeCloseTo(6.1, 1);
    expect(corners.x + corners.w - (object!.x + object!.w)).toBeCloseTo(6.1, 1);
    expect(object!.y - corners.y).toBeCloseTo(3.5, 1);
    expect(corners.y + corners.h - (object!.y + object!.h)).toBeCloseTo(3.5, 1);
  });

  test("a sharp drawBox declares its projected corners", () => {
    const parent = group();
    const b = { x: 1, y: 2, z: 0.45, w: 0.88, d: 1.056, h: 0.86, kind: "pod-new" };
    drawBox(parent, b);
    const f = boxFaces(b);
    expectRect(geometryOf(parent).object, rectOf([...f.top, ...f.left, ...f.right]));
  });

  test("drawShadow declares the union of its grown plates, each at its grown radius", () => {
    const parent = group();
    const r = { x: 0.6, y: 5.6, z: 0, w: 2.4, d: 1.7 };
    drawShadow(parent, r);
    const pts = SHADOW_LAYERS.flatMap(({ grow }) =>
      plate({ x: r.x - grow + 0.1, y: r.y - grow + 0.1, z: r.z, w: r.w + 2 * grow, d: r.d + 2 * grow }, cornerRadius(r.w, r.d) + grow),
    );
    expectRect(geometryOf(parent).object, rectOf(pts));
  });

  test("drawOutline declares its grown plate; drawLink its three points", () => {
    const parent = group();
    const r = { x: 0.6, y: 5.6, z: 0, w: 2.4, d: 1.7 };
    drawOutline(parent, r, 0.16, "svc-mark");
    expectRect(geometryOf(parent).object, rectOf(plate({ x: 0.44, y: 5.44, z: 0, w: 2.72, d: 2.02 }, cornerRadius(2.4, 1.7) + 0.16)));
    const link = group();
    drawLink(link, [0, 10], [50, -4], [90, 30]);
    expectRect(geometryOf(link).object, { x: 0, y: -4, w: 90, h: 34 });
  });

  test("geometryOf unions what an actor's primitives declare, its sub-groups included", () => {
    const actor = group();
    const inner = actor.appendChild(group());
    drawBox(actor, { x: 0, y: 0, z: 0, w: 1, d: 1, h: 1, kind: "pod-new" });
    drawBox(inner, { x: 3, y: 0, z: 0, w: 1, d: 1, h: 1, kind: "pod-new" });
    const a = geometryOf(actor).object!;
    const one = boxFaces({ x: 0, y: 0, z: 0, w: 1, d: 1, h: 1, kind: "" });
    const two = boxFaces({ x: 3, y: 0, z: 0, w: 1, d: 1, h: 1, kind: "" });
    expectRect(a, rectOf([...one.top, ...one.left, ...one.right, ...two.top, ...two.left, ...two.right]));
    expect(geometryOf(group())).toEqual({ object: null, sticker: null });
  });

  test("drawSticker declares its anchor, offset, title and sub lines, and adds no object", () => {
    const parent = group();
    drawSticker(parent, [5, 6], [-36, -40], "Deployment web", "replicas: 3");
    expect(geometryOf(parent)).toEqual({
      object: null,
      sticker: { anchor: [5, 6], offset: [-36, -40], title: "Deployment web", lines: 1, sub: ["replicas: 3"] },
    });
  });
});

test("drawSticker widens by textWidth: the widest of its title and sub lines, in the sticker fonts, plus its padding", () => {
  const fonts = currentStickerFonts();
  // jsdom has no canvas: textWidth estimates 0.6 x the font size per character.
  expect(textWidth("abcd", fonts.title)).toBeCloseTo(0.6 * 13 * 4, 9);
  const w = (g: SVGGElement) => Number(g.querySelector(".sticker-face")!.getAttribute("width"));
  const title = drawSticker(group(), [0, 0], [10, 10], "Deployment web", "x");
  expect(w(title)).toBeCloseTo(Math.round((textWidth("Deployment web", fonts.title) + 22) * 100) / 100, 9);
  const sub = drawSticker(group(), [0, 0], [10, 10], "a", ["short", "a much longer subtitle"]);
  expect(w(sub)).toBeCloseTo(Math.round((textWidth("a much longer subtitle", fonts.sub) + 22) * 100) / 100, 9);
});

test("drawOutline draws the padded footprint on its plane as a plate, rounded in plan", () => {
  const r = { x: 1, y: 2, z: 0.5, w: 1, d: 1 };
  const p = drawOutline(group(), r, 0.25, "svc-mark");
  expect(p.getAttribute("class")).toBe("svc-mark");
  const d = p.getAttribute("d")!;
  expect(d).not.toMatch(/[QqAaCcSsTt]/);
  // A sharp footprint grown by `pad` rounds its corners by `pad` (a true offset).
  expect(d).toBe(ringPath(plate({ x: 0.75, y: 1.75, z: 0.5, w: 1.5, d: 1.5 }, 0.25)));
  // A rounded footprint keeps its own radius plus the pad.
  const svc = { x: 0, y: 0, z: 0, w: 2.4, d: 1.7 };
  expect(drawOutline(group(), svc, 0.16, "svc-mark").getAttribute("d")).toBe(
    ringPath(plate({ x: -0.16, y: -0.16, z: 0, w: 2.72, d: 2.02 }, cornerRadius(2.4, 1.7) + 0.16)),
  );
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

describe("slideSticker", () => {
  // Anchor at (100, 100); box 30 right and 40 up of it: face x 130..130+w, y 38..82 (44 tall, one sub line).
  const make = () => drawSticker(group(), [100, 100], [30, -40], "web", "nginx");
  const face = (g: SVGGElement) => g.querySelector(".sticker-face")!;
  const line = (g: SVGGElement) => g.querySelector("line")!;
  const width = (g: SVGGElement) => Number(face(g).getAttribute("width"));
  const tr = (g: SVGGElement) => face(g).getAttribute("transform");
  const end = (g: SVGGElement) => [Number(line(g).getAttribute("x2")), Number(line(g).getAttribute("y2"))];

  test("a box inside the frame stays as drawn", () => {
    const g = make();
    slideSticker(g, { x: 0, y: 0, w: 1000, h: 1000 }, 1, 6);
    expect(tr(g)).toBeNull();
    expect(end(g)).toEqual([130, 60]);
  });

  test("a box that slides past its anchor gets a leader straight up from the anchor to its bottom edge", () => {
    const g = make();
    const w = width(g);
    // No room right of the anchor: the box slides left until it spans the anchor's x.
    slideSticker(g, { x: 0, y: -1000, w: 100 + 20, h: 3000 }, 1, 0);
    const [dx, dy] = tr(g)!.match(/-?[\d.]+/g)!.map(Number);
    expect(130 + dx + w + 3).toBeCloseTo(120, 1); // right edge (shadow included) at the frame's edge
    expect(dy).toBeLessThan(0); // and it rose along the slope
    // Every part but the leader and the dot moves together.
    for (const part of g.querySelectorAll("rect, text")) expect(part.getAttribute("transform")).toBe(tr(g));
    expect(g.querySelector(".sticker-dot")!.getAttribute("transform")).toBeNull();
    const [x2, y2] = end(g);
    expect(x2).toBe(100); // straight up
    expect(y2).toBeCloseTo(38 + 44 + dy, 1); // to the box's bottom edge
  });

  test("a box still to one side of its anchor gets a leader to its near side, level with the anchor where it can", () => {
    const g = make();
    // The frame's top edge cuts the box: it slides down only, and stays right of the anchor.
    slideSticker(g, { x: 0, y: 50, w: 1000, h: 1000 }, 1, 0);
    expect(tr(g)).toBe("translate(0 12)");
    const [x2, y2] = end(g);
    expect(x2).toBe(130); // its left side
    expect(y2).toBe(50 + 44 - 9); // as near the anchor's level as the rounded corner allows
  });

  test("with no room either side it slides in sideways and rises along the floor's slope (scale-aware)", () => {
    const g = make();
    const w = width(g);
    const scale = 2;
    // Right edge cuts the scaled box (it spans 160..160+2w+6 in scene units); the left side has less room still.
    const frame = { x: 90, y: -1000, w: 70 + 2 * w - 40, h: 3000 };
    slideSticker(g, frame, scale, 0);
    const [dx, dy] = tr(g)!.match(/-?[\d.]+/g)!.map(Number);
    expect(dx).toBeCloseTo(-20 - 3, 1); // 40 + 6 shadow units over in scene units = 23 local units
    expect(dy).toBeCloseTo(-23 * Math.tan(Math.PI / 6), 1); // above its anchor, so up
    // The box (face plus shadow) now ends at the frame's right edge.
    expect(100 + (130 + dx + w + 3 - 100) * scale).toBeCloseTo(frame.x + frame.w, 1);
  });

  test("it is idempotent and undoes itself once the frame has room again", () => {
    const g = make();
    const tight = { x: 0, y: -1000, w: 100 + 20, h: 3000 };
    slideSticker(g, tight, 1, 6);
    const once = [tr(g), ...end(g)];
    slideSticker(g, tight, 1, 6);
    expect([tr(g), ...end(g)]).toEqual(once);
    slideSticker(g, { x: 0, y: 0, w: 1000, h: 1000 }, 1, 6);
    expect(tr(g)).toBeNull();
    expect(end(g)).toEqual([130, 60]);
  });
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

test("sceneDefs carries the shade and sheen gradients and no filters", () => {
  const s = sceneDefs();
  expect(s).toContain('id="ks-shade"');
  expect(s).toContain('id="ks-sheen"');
  expect(s).not.toContain("<filter");
  expect(s).not.toContain("ks-hatch");
});

test("iconSymbols output has no duplicate ids", () => {
  const ids = [...iconSymbols().matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  expect(ids.sort()).toEqual(["k8s-deploy", "k8s-pod", "k8s-rs", "k8s-svc"]);
});
