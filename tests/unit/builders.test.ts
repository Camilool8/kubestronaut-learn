// @vitest-environment jsdom
/*
 * The Kubernetes scene builders (engine/builders.ts): each draws with the shape primitives and declares what it draws
 * (bounds.ts), so a lesson's build is a list of builder calls.
 */
import { floor, flow, ownerLink, resource, slots, spot } from "../../src/engine/builders";
import { geometryOf, rectOf, union } from "../../src/engine/bounds";
import { cornerRadius, iso, plate } from "../../src/engine/iso";
import { SHADOW_LAYERS } from "../../src/engine/shapes";
import { createLoop } from "../../src/engine/tween";

const NS = "http://www.w3.org/2000/svg";
const group = () => document.body.appendChild(document.createElementNS(NS, "svg")).appendChild(document.createElementNS(NS, "g")) as SVGGElement;
afterEach(() => document.body.replaceChildren());

/** A hand-driven clock: frames run only when the test advances time, 16ms apart. */
function clock() {
  let t = 0;
  const queue = new Map<number, FrameRequestCallback>();
  let id = 0;
  return {
    now: () => t,
    frame: (cb: FrameRequestCallback) => (queue.set(++id, cb), id),
    cancel: (i: number) => void queue.delete(i),
    advance(ms: number) {
      const end = t + ms;
      while (t < end) {
        t = Math.min(end, t + 16);
        const cbs = [...queue.values()];
        queue.clear();
        for (const cb of cbs) cb(t);
      }
    },
  };
}
const flush = () => new Promise<void>((r) => setTimeout(r, 0));

describe("resource", () => {
  const at = { x: 1, y: 2, z: 0 };
  const size = { w: 2.4, d: 1.7, h: 0.5 };

  test("draws shadow, mark, box, icon and sticker, in that paint order, in a group of its own", () => {
    const parent = group();
    const g = resource(parent, {
      kind: "svc",
      cls: "service",
      at,
      size,
      icon: "svc",
      mark: { pad: 0.16, cls: "svc-mark" },
      sticker: { title: "web", sub: ["10.1.0.11"], offset: [0, 96] },
    });
    expect(g.parentNode).toBe(parent);
    expect(g.getAttribute("class")).toBe("service");
    expect([...g.children].map((c) => c.getAttribute("class"))).toEqual(["ground-shadow", "svc-mark", "box box--svc", "decal decal--svc", "sticker"]);
    expect(g.querySelector(".sticker-title")!.textContent).toBe("web");
    expect(g.querySelector(".sticker-sub")!.textContent).toBe("10.1.0.11");
  });

  test("without mark, icon or sticker it draws the shadow and the box; its class defaults to the kind", () => {
    const g = resource(group(), { kind: "deploy", at, size });
    expect(g.getAttribute("class")).toBe("deploy");
    expect([...g.children].map((c) => c.getAttribute("class"))).toEqual(["ground-shadow", "box box--deploy"]);
  });

  test("declares the bounds of the box's drawn rings (plate() at base and top, at its corner radius), with its shadow", () => {
    const g = resource(group(), { kind: "svc", at, size });
    const b = { ...at, ...size };
    const radius = cornerRadius(b.w, b.d);
    const rings = rectOf([...plate(b, radius), ...plate({ ...b, z: b.z + b.h }, radius)]);
    const shadow = rectOf(
      SHADOW_LAYERS.flatMap(({ grow }) =>
        plate({ x: b.x - grow + 0.1, y: b.y - grow + 0.1, z: b.z, w: b.w + 2 * grow, d: b.d + 2 * grow }, radius + grow),
      ),
    );
    expect(geometryOf(g).object).toEqual(union(rings, shadow));
    // The top edge is the top ring's, below the projected back corner: rounded, not the box's corners.
    expect(geometryOf(g).object!.y).toBe(rings.y);
    expect(rings.y).toBeGreaterThan(iso(b.x, b.y, b.z + b.h)[1]);
  });

  test("a sticker anchors at the top face's centre by default, or at its own anchor (tiles)", () => {
    const top = resource(group(), { kind: "deploy", at, size, sticker: { title: "web", offset: [-36, -40] } });
    expect(geometryOf(top).sticker!.anchor).toEqual(iso(at.x + size.w / 2, at.y + size.d / 2, at.z + size.h));
    const side = resource(group(), { kind: "deploy", at, size, sticker: { title: "web", offset: [-36, -40], anchor: [1, 2.85, 0.5] } });
    expect(geometryOf(side).sticker).toMatchObject({ anchor: iso(1, 2.85, 0.5), offset: [-36, -40], title: "web", lines: 0 });
  });

  test("an icon placed in a corner sits on the top face at its offset and size", () => {
    const g = resource(group(), { kind: "rs", at, size: { w: 5.6, d: 2.5, h: 0.45 }, icon: { id: "rs", at: { x: 0.3, y: 1.2 }, size: 1 } });
    const decal = g.querySelector(".decal--rs")!;
    const [ox, oy] = iso(at.x + 0.3, at.y + 1.2, 0.45);
    expect(decal.getAttribute("transform")).toContain(`${Math.round(ox * 100) / 100} ${Math.round(oy * 100) / 100})`);
  });
});

describe("slots", () => {
  const on = { x: 4, y: 1, z: 0.45, w: 5, d: 2 };
  const size = { w: 0.88, d: 1.056, h: 0.86 };

  test("places count slots pitch apart, the row centred on `on`", () => {
    const s = slots(group(), { on, count: 3, size, pitch: 1.15 });
    const xs = [0, 1, 2].map((i) => s.at(i).x);
    expect(xs[1]! - xs[0]!).toBeCloseTo(1.15, 10);
    expect(xs[2]! - xs[1]!).toBeCloseTo(1.15, 10);
    expect((xs[0]! + xs[2]! + size.w) / 2).toBeCloseTo(on.x + on.w / 2, 10);
    expect(s.at(1).y + size.d / 2).toBeCloseTo(on.y + on.d / 2, 10);
    expect(s.at(2).z).toBe(on.z);
  });

  test("draws one ghost box per slot, declared, under a sticker its parent already carries", () => {
    const parent = resource(group(), { kind: "rs", at: { x: 4, y: 0, z: 0 }, size: { w: 5.6, d: 2.5, h: 0.45 }, sticker: { title: "rs", offset: [34, -44] } });
    const s = slots(parent, { on, count: 3, size, pitch: 1.15 });
    expect(s.ghosts).toHaveLength(3);
    for (const g of s.ghosts) expect(g.getAttribute("class")).toBe("box box--ghost ghost");
    expect(parent.lastElementChild!.getAttribute("class")).toBe("sticker");
    const right = plate({ ...s.at(2), w: size.w, d: size.d }, 0)
      .concat(plate({ ...s.at(2), z: on.z + size.h, w: size.w, d: size.d }, 0))
      .reduce((m, p) => Math.max(m, p[0]), -Infinity);
    expect(geometryOf(parent).object!.x + geometryOf(parent).object!.w).toBeGreaterThanOrEqual(right);
  });
});

test("ownerLink draws an owner-link through `via` in tiles, and declares its points; without via it runs straight", () => {
  const parent = group();
  const path = ownerLink(parent, [2.8, 1.9, 0.7], [4.6, 0.65, 0.45], [3.7, 0.65, 0.7]);
  const pts = [iso(2.8, 1.9, 0.7), iso(3.7, 0.65, 0.7), iso(4.6, 0.65, 0.45)];
  const r = (n: number) => Math.round(n * 100) / 100;
  expect(path.getAttribute("class")).toBe("owner-link");
  expect(path.getAttribute("d")).toBe(`M${pts.map(([x, y]) => `${r(x)} ${r(y)}`).join("L")}`);
  expect(geometryOf(parent).object).toEqual(rectOf(pts));
  const straight = ownerLink(group(), [0, 0, 0], [2, 0, 0]);
  const [, mid] = straight.getAttribute("d")!.split("L");
  expect(mid).toBe(`${r(iso(1, 0, 0)[0])} ${r(iso(1, 0, 0)[1])}`);
});

test("floor draws the grid lines over its extent on z 0, declares nothing", () => {
  const parent = group();
  const g = floor(parent, { x0: -2, y0: -2, x1: 12, y1: 7.5 });
  expect(g.getAttribute("class")).toBe("ground");
  const lines = [...g.querySelectorAll("line.ground-grid")];
  expect(lines).toHaveLength(15 + 10); // x = -2..12, y = -2..7
  const [x1, y1] = iso(-2, -2, 0);
  const [x2, y2] = iso(-2, 7.5, 0);
  const r = (n: number) => String(Math.round(n * 100) / 100);
  expect(["x1", "y1", "x2", "y2"].map((k) => lines[0]!.getAttribute(k))).toEqual([r(x1), r(y1), r(x2), r(y2)]);
  expect(geometryOf(g).object).toBeNull();
});

describe("flow", () => {
  const route: [number, number, number][] = [
    [0, 0, 0],
    [2, 0, 0],
    [2, 2, 0],
  ];

  test("adds no bead under reduced motion", () => {
    const c = clock();
    const loop = createLoop(c);
    const parent = group();
    const f = flow(loop, parent, { route, every: 200, speed: 4, reduced: () => true });
    c.advance(1000);
    expect(parent.querySelectorAll(".bead")).toHaveLength(0);
    f.stop();
  });

  test("sends a bead along the route every `every` ms on the loop; each leaves at the end; stop clears them", async () => {
    const c = clock();
    const loop = createLoop(c);
    const parent = group();
    // 4 tiles at 4 tiles/s: one second per bead.
    const f = flow(loop, parent, { route, every: 300, speed: 4, reduced: () => false });
    expect(parent.querySelectorAll(".bead")).toHaveLength(1);
    const bead = parent.querySelector(".bead")!;
    c.advance(500); // halfway: at the corner
    expect(bead.getAttribute("transform")).toBe(`translate(${Math.round(iso(2, 0, 0)[0] * 100) / 100} ${iso(2, 0, 0)[1]})`);
    await flush();
    expect(parent.querySelectorAll(".bead").length).toBeGreaterThan(1);
    c.advance(600);
    await flush();
    expect(bead.isConnected).toBe(false);
    f.stop();
    await flush();
    expect(parent.querySelectorAll(".bead")).toHaveLength(0);
    c.advance(1000);
    await flush();
    expect(parent.querySelectorAll(".bead")).toHaveLength(0);
  });

  test("stops with its loop: a destroyed loop sends no more beads", async () => {
    const c = clock();
    const loop = createLoop(c);
    const parent = group();
    flow(loop, parent, { route, every: 300, speed: 4, reduced: () => false });
    c.advance(100);
    loop.destroy();
    await flush();
    expect(parent.querySelectorAll(".bead")).toHaveLength(0);
    c.advance(1000);
    await flush();
    expect(parent.querySelectorAll(".bead")).toHaveLength(0);
  });
});

describe("spot", () => {
  test("shows a highlight plate and resolves after its ms on the loop's clock, then removes it", async () => {
    const c = clock();
    const loop = createLoop(c);
    const parent = group();
    let done = false;
    void spot(loop, parent, { x: 1, y: 1, w: 2, d: 2 }, 600).then(() => (done = true));
    const plateEl = parent.querySelector("path.spot")!;
    expect(plateEl).not.toBeNull();
    c.advance(300);
    expect(Number(plateEl.getAttribute("opacity"))).toBe(1);
    c.advance(290);
    await flush();
    expect(done).toBe(false);
    c.advance(10);
    await flush();
    expect(done).toBe(true);
    expect(plateEl.isConnected).toBe(false);
  });

  test("defaults to 900ms", async () => {
    const c = clock();
    const loop = createLoop(c);
    let done = false;
    void spot(loop, group(), { x: 0, y: 0, w: 1, d: 1 }).then(() => (done = true));
    c.advance(890);
    await flush();
    expect(done).toBe(false);
    c.advance(10);
    await flush();
    expect(done).toBe(true);
  });

  test("under reduced motion it changes opacity only (no scale)", async () => {
    const mm = vi.fn(() => ({ matches: true }));
    vi.stubGlobal("matchMedia", mm);
    const c = clock();
    const loop = createLoop(c);
    const parent = group();
    void spot(loop, parent, { x: 0, y: 0, w: 1, d: 1 }, 400);
    const el = parent.querySelector("path.spot")!;
    for (let t = 0; t < 400; t += 16) {
      c.advance(16);
      expect(el.getAttribute("transform") ?? "").not.toContain("scale");
    }
    vi.unstubAllGlobals();
  });
});
