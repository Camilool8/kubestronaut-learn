// @vitest-environment jsdom
/*
 * The Kubernetes scene builders (engine/builders.ts): each draws with the shape primitives and declares what it draws
 * (bounds.ts), so a lesson's build is a list of builder calls.
 */
import { fillList, floor, flow, link, LINK_STYLES, listSticker, ownerLink, padLines, pod, POD_OPACITY, POD_SIZE, podStatus, resource, slots, spot, stamp, stampText } from "../../src/engine/builders";
import { geometryOf, rectOf, stickerHeight, union } from "../../src/engine/bounds";
import { cornerRadius, faceMatrix, iso, levelMatrix, plate, rimPoint } from "../../src/engine/iso";
import { TERMINATING_OPACITY } from "../../src/engine/motion";
import { BOX_KINDS, ICON_IDS, SHADOW_LAYERS } from "../../src/engine/shapes";
import { createLoop, type Segment } from "../../src/engine/tween";

const NS = "http://www.w3.org/2000/svg";
const group = () => document.body.appendChild(document.createElementNS(NS, "svg")).appendChild(document.createElementNS(NS, "g")) as SVGGElement;
afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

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
      kind: "network",
      cls: "service",
      at,
      size,
      icon: "svc",
      mark: { pad: 0.16, cls: "svc-mark" },
      sticker: { title: "web", sub: ["10.1.0.11"], offset: [0, 96] },
    });
    expect(g.parentNode).toBe(parent);
    expect(g.getAttribute("class")).toBe("service");
    expect([...g.children].map((c) => c.getAttribute("class"))).toEqual(["ground-shadow", "svc-mark", "box box--network", "decal decal--svc", "sticker"]);
    expect(g.querySelector(".sticker-title")!.textContent).toBe("web");
    expect(g.querySelector(".sticker-sub")!.textContent).toBe("10.1.0.11");
  });

  test("without mark, icon or sticker it draws the shadow and the box; its class defaults to the kind", () => {
    const g = resource(group(), { kind: "controller", at, size });
    expect(g.getAttribute("class")).toBe("controller");
    expect([...g.children].map((c) => c.getAttribute("class"))).toEqual(["ground-shadow", "box box--controller"]);
  });

  test("declares the bounds of the box's drawn rings (plate() at base and top, at its corner radius), with its shadow", () => {
    const g = resource(group(), { kind: "network", at, size });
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

  test("a sticker anchors at the top's corner on its own side, off the icon, or at its own anchor (tiles)", () => {
    const top = resource(group(), { kind: "controller", at, size, sticker: { title: "web", offset: [-36, -40] } });
    expect(geometryOf(top).stickers[0]!.anchor).toEqual(iso(...rimPoint({ ...at, ...size }, "left")));
    const right = resource(group(), { kind: "controller", at, size, sticker: { title: "web", offset: [36, -40] } });
    expect(geometryOf(right).stickers[0]!.anchor).toEqual(iso(...rimPoint({ ...at, ...size }, "right")));
    const side = resource(group(), { kind: "controller", at, size, sticker: { title: "web", offset: [-36, -40], anchor: [1, 2.85, 0.5] } });
    expect(geometryOf(side).stickers[0]).toMatchObject({ anchor: iso(1, 2.85, 0.5), offset: [-36, -40], title: "web", lines: 0 });
  });

  test("an icon placed in a corner sits on the top face at its offset and size", () => {
    const g = resource(group(), { kind: "set", at, size: { w: 5.6, d: 2.5, h: 0.45 }, icon: { id: "rs", at: { x: 0.3, y: 1.2 }, size: 1 } });
    const decal = g.querySelector(".decal--rs")!;
    const want = levelMatrix(at.x + 0.8, at.y + 1.7, 0.45, 1).map((n) => Math.round(n * 100) / 100);
    expect(decal.getAttribute("transform")).toBe(`matrix(${want.join(" ")})`);
  });
});

describe("scene.css hides only what it means to", () => {
  /** Every selector of a scene.css rule that sets `opacity: 0` or `display: none` (each selector of a comma list). */
  const hiders = async () => {
    const mod = "node:fs";
    const fs = (await import(/* @vite-ignore */ mod)) as { readFileSync(p: string, enc: string): string };
    const { declarations } = await import("./helpers/css-source");
    const css = fs.readFileSync("src/styles/scene.css", "utf8");
    return declarations(css, "src/styles/scene.css")
      .filter((d) => ((d.prop === "opacity" && d.value === "0") || (d.prop === "display" && d.value === "none")) && !d.selector.startsWith("@"))
      .flatMap((d) => d.selector.split(",").map((s) => s.trim()));
  };

  test("a resource of every kind, its group class left to the kind, is not hidden by a scene.css rule", async () => {
    const selectors = await hiders();
    expect(selectors.length).toBeGreaterThan(0);
    const svg = document.body.appendChild(document.createElementNS(NS, "svg"));
    svg.setAttribute("class", "scene");
    const root = svg.appendChild(document.createElementNS(NS, "g")) as SVGGElement;
    const hidden: string[] = [];
    for (const kind of BOX_KINDS) {
      const g = resource(root, { kind, at: { x: 0, y: 0, z: 0 }, size: { w: 2, d: 2, h: 0.5 } });
      for (const sel of selectors) if (g.matches(sel)) hidden.push(`${kind} by ${sel}`);
    }
    expect(hidden).toEqual([]);
    // The rule it once collided with still hides an empty slot's ghost.
    const slab = resource(root, { kind: "set", at: { x: 0, y: 0, z: 0 }, size: { w: 5.6, d: 2.5, h: 0.45 } });
    const ghost = slots(slab, { on: { x: 2, y: 0.6, z: 0.45, w: 3, d: 1.1 }, count: 1, size: POD_SIZE, pitch: 1.15 }).ghosts[0]!;
    expect(selectors.some((sel) => ghost.matches(sel))).toBe(true);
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
    const parent = resource(group(), { kind: "set", at: { x: 4, y: 0, z: 0 }, size: { w: 5.6, d: 2.5, h: 0.45 }, sticker: { title: "rs", offset: [34, -44] } });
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

test("ownerLink draws an owner-link through `via` in tiles in a group of its own, and declares its points; without via it runs straight", () => {
  const parent = group();
  const g = ownerLink(parent, [2.8, 1.9, 0.7], [4.6, 0.65, 0.45], { via: [3.7, 0.65, 0.7], cls: "link link--a" });
  expect(g.parentNode).toBe(parent);
  expect(g.getAttribute("class")).toBe("link link--a");
  const path = g.querySelector("path")!;
  const pts = [iso(2.8, 1.9, 0.7), iso(3.7, 0.65, 0.7), iso(4.6, 0.65, 0.45)];
  const r = (n: number) => Math.round(n * 100) / 100;
  expect(path.getAttribute("class")).toBe("owner-link");
  const [from, bend, to] = pts.map(([x, y]) => `${r(x)} ${r(y)}`);
  // The bend is rounded: the line turns about the point it is given.
  expect(path.getAttribute("d")).toMatch(new RegExp(`^M${from}L[-\\d. ]+Q${bend} [-\\d. ]+L${to}$`));
  expect(geometryOf(g).object).toEqual(rectOf(pts));
  const straight = ownerLink(group(), [0, 0, 0], [2, 0, 0]);
  expect(straight.getAttribute("class")).toBe("link");
  const [, mid] = straight.querySelector("path")!.getAttribute("d")!.split("L");
  expect(mid).toBe(`${r(iso(1, 0, 0)[0])} ${r(iso(1, 0, 0)[1])}`);
});

test("floor draws the grid as one path of segments over its extent on z 0, declares nothing", () => {
  const parent = group();
  const g = floor(parent, { x0: -2, y0: -2, x1: 12, y1: 7.5 });
  expect(g.getAttribute("class")).toBe("ground");
  // One element, so a gradient stroke is paid for once per repaint (WebKit), not once per line.
  expect(g.children).toHaveLength(1);
  const segments = g.querySelector("path.ground-grid")!.getAttribute("d")!.split("M").slice(1);
  expect(segments).toHaveLength(15 + 10); // x = -2..12, y = -2..7
  const [x1, y1] = iso(-2, -2, 0);
  const [x2, y2] = iso(-2, 7.5, 0);
  const r = (n: number) => String(Math.round(n * 100) / 100);
  expect(segments[0]).toBe(`${r(x1)} ${r(y1)}L${r(x2)} ${r(y2)}`);
  expect(geometryOf(g).object).toBeNull();
});

describe("link", () => {
  test("draws one `<style>-link` path per style in a group of its own, through `via`, and declares its points", () => {
    expect([...LINK_STYLES]).toEqual(["owner", "selector", "mount", "call"]);
    for (const style of LINK_STYLES) {
      const parent = group();
      const g = link(parent, [2.8, 1.9, 0.7], [4.6, 0.65, 0.45], { style, via: [3.7, 0.65, 0.7], cls: `link link--${style}` });
      expect(g.parentNode).toBe(parent);
      expect(g.getAttribute("class")).toBe(`link link--${style}`);
      const paths = g.querySelectorAll("path");
      // A call also has its arrowhead.
      expect([...paths].map((p) => p.getAttribute("class"))).toEqual(style === "call" ? ["call-link", "call-head"] : [`${style}-link`]);
      expect(paths[0]!.getAttribute("class")).toBe(`${style}-link`);
      expect(geometryOf(g).object).toEqual(rectOf([iso(2.8, 1.9, 0.7), iso(3.7, 0.65, 0.7), iso(4.6, 0.65, 0.45)]));
    }
  });

  test("a selector link is a `.selector-link`; without a style it is an owner link, and ownerLink still draws one", () => {
    const selector = link(group(), [0, 0, 0], [2, 0, 0], { style: "selector" });
    expect([...selector.querySelectorAll("path")].map((p) => p.getAttribute("class"))).toEqual(["selector-link"]);
    expect(selector.getAttribute("class")).toBe("link");
    expect(link(group(), [0, 0, 0], [2, 0, 0]).querySelector("path")!.getAttribute("class")).toBe("owner-link");
    expect(ownerLink(group(), [0, 0, 0], [2, 0, 0]).querySelector("path")!.getAttribute("class")).toBe("owner-link");
  });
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

  test("leaves nothing in the loop: its node count stays bounded over many intervals, and stop empties it", async () => {
    const c = clock();
    const loop = createLoop(c);
    const parent = group();
    // One bead every 300ms, each on the route for one second: at most 4 on screen, plus the emitter.
    const f = flow(loop, parent, { route, every: 300, speed: 4, reduced: () => false });
    let most = 0;
    for (let t = 0; t < 30_000; t += 100) {
      c.advance(100);
      await flush();
      most = Math.max(most, loop.size());
      expect(loop.size()).toBe(parent.querySelectorAll(".bead").length + 1);
    }
    expect(most).toBeLessThanOrEqual(6);
    f.stop();
    await flush();
    expect(loop.size()).toBe(0);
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
  test("an `every` under one frame (0, negative, NaN) is clamped to one frame and reported, not run in a tight loop", async () => {
    const reported: unknown[] = [];
    vi.stubGlobal("reportError", (e: unknown) => reported.push(e));
    for (const every of [0, -5, NaN]) {
      const c = clock();
      const loop = createLoop(c);
      let runs = 0;
      const counted = { ...loop, run: (el: SVGGraphicsElement, segs: Segment[]) => {
        if (++runs > 1000) throw new Error("tight loop");
        return loop.run(el, segs);
      } };
      const f = flow(counted, group(), { route, every, speed: 4, reduced: () => false });
      await flush();
      expect(runs, `every ${every}`).toBeLessThan(10);
      c.advance(160);
      await flush();
      expect(runs, `every ${every}`).toBeLessThan(60);
      f.stop();
    }
    expect(reported).toHaveLength(3);
  });

  test("requests no frame or polling timer while reduced motion is on, listens for media change, and cleans up on stop", async () => {
    vi.useFakeTimers();
    let frames = 0;
    const c = clock();
    const loop = createLoop({ ...c, frame: (cb) => (frames++, c.frame(cb)) });
    const parent = group();
    let reduced = true;
    const listeners = new Set<() => void>();
    vi.stubGlobal("matchMedia", (q: string) => ({
      matches: q === "(prefers-reduced-motion: reduce)" && reduced,
      addEventListener: (_e: string, cb: () => void) => listeners.add(cb),
      removeEventListener: (_e: string, cb: () => void) => listeners.delete(cb),
    }));
    const f = flow(loop, parent, { route, every: 300, speed: 4, reduced: () => reduced });
    expect(vi.getTimerCount()).toBe(0);
    expect(listeners.size).toBe(1);
    await vi.advanceTimersByTimeAsync(3000);
    c.advance(3000);
    expect(frames).toBe(0);
    expect(parent.querySelectorAll(".bead")).toHaveLength(0);
    expect(f.live()).toBe(true);
    reduced = false;
    for (const cb of [...listeners]) cb();
    expect(listeners.size).toBe(0);
    expect(parent.querySelectorAll(".bead")).toHaveLength(1);
    expect(frames).toBeGreaterThan(0);
    f.stop();
    expect(f.live()).toBe(false);
    // Stopping while reduced removes the media listener; destroying the loop leaves it non-live and quiet.
    reduced = true;
    const g = flow(loop, parent, { route, every: 300, speed: 4, reduced: () => reduced });
    expect(listeners.size).toBe(1);
    g.stop();
    expect(listeners.size).toBe(0);
    const h = flow(loop, parent, { route, every: 300, speed: 4, reduced: () => reduced });
    loop.destroy();
    expect(h.live()).toBe(false);
    reduced = false;
    for (const cb of [...listeners]) cb();
    expect(parent.querySelectorAll(".bead")).toHaveLength(0);
    expect(vi.getTimerCount()).toBe(0);
  });

  test("puts its beads before `before` when given (under the actors), else last", () => {
    const c = clock();
    const loop = createLoop(c);
    const root = group();
    const actor = resource(root, { kind: "controller", at: { x: 0, y: 0, z: 0 }, size: { w: 2, d: 2, h: 0.5 } });
    const f = flow(loop, root, { route, every: 300, speed: 4, reduced: () => false, before: actor });
    expect(actor.previousElementSibling!.getAttribute("class")).toBe("bead");
    f.stop();
  });

  test("live() is false once it stops, its loop is destroyed, or the scene's effects end it", async () => {
    const c = clock();
    const loop = createLoop(c);
    const f = flow(loop, group(), { route, every: 300, speed: 4, reduced: () => false });
    expect(f.live()).toBe(true);
    loop.destroy();
    expect(f.live()).toBe(false);
  });
});

describe("spot", () => {
  test("shows a highlight plate and resolves after its ms on the loop's clock, then removes it", async () => {
    const c = clock();
    const loop = createLoop(c);
    const parent = group();
    let done = false;
    void spot(loop, parent, { x: 1, y: 1, w: 2, d: 2 }, { ms: 600, reduced: () => false }).then(() => (done = true));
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

  test("goes under the actors (right after the floor, else first) and leaves the loop when done", async () => {
    const c = clock();
    const loop = createLoop(c);
    const root = group();
    floor(root, { x0: 0, y0: 0, x1: 2, y1: 2 });
    const actor = resource(root, { kind: "controller", at: { x: 0, y: 0, z: 0 }, size: { w: 2, d: 2, h: 0.5 } });
    const done = spot(loop, root, { x: 0, y: 0, w: 2, d: 2 }, { ms: 300, reduced: () => false });
    expect([...root.children].map((el) => el.getAttribute("class"))).toEqual(["ground", "spot", "controller"]);
    expect(actor.previousElementSibling!.getAttribute("class")).toBe("spot");
    const bare = group();
    resource(bare, { kind: "controller", at: { x: 0, y: 0, z: 0 }, size: { w: 2, d: 2, h: 0.5 } });
    void spot(loop, bare, { x: 0, y: 0, w: 2, d: 2 }, { ms: 300, reduced: () => false });
    expect(bare.firstElementChild!.getAttribute("class")).toBe("spot");
    expect(loop.size()).toBe(2);
    c.advance(300);
    await done;
    await flush();
    expect(loop.size()).toBe(0);
  });

  test("a second spot on the same root paints over the first: it goes in after it, still under the actors", async () => {
    const c = clock();
    const loop = createLoop(c);
    const root = group();
    floor(root, { x0: 0, y0: 0, x1: 2, y1: 2 });
    resource(root, { kind: "controller", at: { x: 0, y: 0, z: 0 }, size: { w: 2, d: 2, h: 0.5 } });
    void spot(loop, root, { x: 0, y: 0, w: 2, d: 2 }, { ms: 300, reduced: () => false });
    const first = root.querySelector(":scope > .spot");
    void spot(loop, root, { x: 1, y: 1, w: 1, d: 1 }, { ms: 300, reduced: () => false });
    expect([...root.children].map((el) => el.getAttribute("class"))).toEqual(["ground", "spot", "spot", "controller"]);
    expect(root.children[1]).toBe(first);
    const bare = group();
    void spot(loop, bare, { x: 0, y: 0, w: 1, d: 1 }, { ms: 300, reduced: () => false });
    const one = bare.firstElementChild;
    void spot(loop, bare, { x: 0, y: 0, w: 1, d: 1 }, { ms: 300, reduced: () => false });
    expect(bare.firstElementChild).toBe(one);
    expect(bare.children).toHaveLength(2);
  });

  test("defaults to 900ms", async () => {
    const c = clock();
    const loop = createLoop(c);
    let done = false;
    void spot(loop, group(), { x: 0, y: 0, w: 1, d: 1 }, { reduced: () => false }).then(() => (done = true));
    c.advance(890);
    await flush();
    expect(done).toBe(false);
    c.advance(10);
    await flush();
    expect(done).toBe(true);
  });

  test("under reduced motion (its `reduced` option, not the OS query) it changes opacity only (no scale)", async () => {
    const mm = vi.fn(() => ({ matches: false }));
    vi.stubGlobal("matchMedia", mm);
    const c = clock();
    const loop = createLoop(c);
    const parent = group();
    void spot(loop, parent, { x: 0, y: 0, w: 1, d: 1 }, { ms: 400, reduced: () => true });
    const el = parent.querySelector("path.spot")!;
    for (let t = 0; t < 400; t += 16) {
      c.advance(16);
      expect(el.getAttribute("transform") ?? "").not.toContain("scale");
    }
    expect(mm).not.toHaveBeenCalled();
  });
});

describe("pod with a sticker", () => {
  test("draws and declares the sticker it is given, like resource", () => {
    const g = pod(group(), { kind: "pod", at: { x: 1, y: 0, z: 0 }, sticker: { title: "web-1", sub: ["10.1.0.1"], offset: [20, -20] } });
    expect(g.querySelector(".sticker .sticker-title")!.textContent).toBe("web-1");
    expect(geometryOf(g).stickers[0]?.title).toBe("web-1");
  });
});

describe("icons", () => {
  test("every ICON_IDS entry has its symbol in iconSymbols()", async () => {
    const { iconSymbols } = await import("../../src/engine/icons");
    const symbols = iconSymbols();
    for (const id of ICON_IDS) expect(symbols, id).toContain(`<symbol id="k8s-${id}"`);
    expect([...symbols.matchAll(/<symbol id="k8s-/g)]).toHaveLength(ICON_IDS.length);
  });
});

describe("pod", () => {
  const at = { x: 6.65, y: 0, z: 0.45 };

  test("draws shadow, mark, box, the Pod icon and its status face, in that paint order", () => {
    const parent = group();
    const g = pod(parent, { kind: "pod", at, mark: { pad: 0.08, cls: "svc-mark" }, id: "b-0" });
    expect(g.parentNode).toBe(parent);
    expect(g.getAttribute("class")).toBe("pod");
    expect(g.dataset.pod).toBe("b-0");
    expect([...g.children].map((c) => c.getAttribute("class"))).toEqual(["ground-shadow", "svc-mark", "box box--pod", "decal decal--pod", "pod-face"]);
    const face = g.querySelector(".pod-face")!;
    const r = (n: number) => Math.round(n * 100) / 100;
    expect(face.getAttribute("transform")).toBe(`matrix(${faceMatrix(at.x, at.y, at.z, POD_SIZE.d).map(r).join(" ")})`);
    expect([...face.children].map((c) => `${c.tagName} ${c.getAttribute("class")}`)).toEqual([
      "circle status-ring",
      "circle status-light",
      "line strike-casing",
      "line strike-back-casing",
      "line strike",
      "line strike-back",
    ]);
    // The two strikes cross corner to corner, 0.12 in from the face's edges: one rising, one falling (an X). Each lies
    // on a casing along the same line, both casings under both strikes so the X reads as one mark.
    const ends = (sel: string) => ["x1", "y1", "x2", "y2"].map((k) => Number(face.querySelector(sel)!.getAttribute(k)));
    expect(ends(".strike")).toEqual([0.12, r(POD_SIZE.h - 0.12), r(POD_SIZE.w - 0.12), 0.12]);
    expect(ends(".strike-back")).toEqual([0.12, 0.12, r(POD_SIZE.w - 0.12), r(POD_SIZE.h - 0.12)]);
    expect(ends(".strike-casing")).toEqual(ends(".strike"));
    expect(ends(".strike-back-casing")).toEqual(ends(".strike-back"));
    // The face lies inside the front face's edges (face units: x along the Pod's width, y up its height).
    const light = face.querySelector(".status-light")!;
    expect(Number(light.getAttribute("cx"))).toBe(r(POD_SIZE.w / 2));
    expect(Number(light.getAttribute("cy"))).toBe(r(POD_SIZE.h / 2));
  });

  test("declares what a resource of the Pod's size declares: its box's rings, shadow and mark (rounded, so inside its corners)", () => {
    const g = pod(group(), { kind: "pod-alt", at, mark: { pad: 0.08, cls: "svc-mark" } });
    const same = resource(group(), { kind: "pod-alt", at, size: POD_SIZE, icon: "pod", mark: { pad: 0.08, cls: "svc-mark" } });
    expect(geometryOf(g)).toEqual(geometryOf(same));
    const b = { ...at, ...POD_SIZE };
    const corners = rectOf([...plate(b, 0), ...plate({ ...b, z: b.z + b.h }, 0)]);
    expect(geometryOf(g).object!.y).toBeGreaterThan(corners.y);
  });

  test("podStatus shows each state: data-state, the face's data-status, and the class of each marked state", () => {
    const g = pod(group(), { kind: "pod", at });
    const states = ["absent", "pending", "starting", "ready", "terminating", "succeeded", "failed"] as const;
    const marks = { "is-terminating": "terminating", "is-done": "succeeded", "is-failed": "failed" } as const;
    // Twice round, so a class set by one state is cleared by the next.
    for (const state of [...states, ...states]) {
      podStatus(g, state);
      expect(g.dataset.state).toBe(state);
      for (const [cls, on] of Object.entries(marks)) expect(g.classList.contains(cls), `${state} ${cls}`).toBe(state === on);
      for (const part of g.querySelectorAll(".status-light, .status-ring")) expect(part.getAttribute("data-status")).toBe(state);
    }
    expect(POD_OPACITY).toEqual({ absent: 0, pending: 1, starting: 1, ready: 1, terminating: TERMINATING_OPACITY, succeeded: 1, failed: 1 });
  });
});

describe("stamp", () => {
  test("draws a tilted face, inner rule and text inside .stamp-tilt under an untransformed .stamp-body, and declares the tilted face's corners", () => {
    const g = stamp(group(), { at: [7.8, 0.65, 0.45], text: "rev 10", template: "rev {n}" });
    expect(g.getAttribute("class")).toBe("stamp");
    expect(g.dataset.template).toBe("rev {n}");
    const body = g.querySelector(".stamp-body")!;
    expect(body.hasAttribute("transform")).toBe(false);
    expect([...body.children].map((c) => c.getAttribute("class"))).toEqual(["stamp-tilt"]);
    const tilt = body.querySelector(".stamp-tilt")!;
    const [cx, cy] = iso(7.8, 0.65, 0.45);
    const r = (n: number) => Math.round(n * 100) / 100;
    expect(tilt.getAttribute("transform")).toBe(`rotate(-8 ${r(cx)} ${r(cy)})`);
    expect([...tilt.children].map((c) => c.getAttribute("class"))).toEqual(["stamp-face", "stamp-inner", "stamp-text"]);
    expect(tilt.querySelector(".stamp-text")!.textContent).toBe("rev 10");
    // Width fits the text at 16px (0.62 em per character) plus 24, at least 72; the face is 34 tall.
    const width = Math.max("rev 10".length * 16 * 0.62 + 24, 72);
    expect(Number(tilt.querySelector(".stamp-face")!.getAttribute("width"))).toBe(r(width));
    const a = (-8 * Math.PI) / 180;
    const turn = (x: number, y: number): [number, number] => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
    const hw = r(width) / 2;
    expect(geometryOf(g).object).toEqual(rectOf([turn(-hw, -17), turn(hw, -17), turn(hw, 17), turn(-hw, 17)]));
  });

  test("stampText fills the template's placeholders", () => {
    const g = stamp(group(), { at: [0, 0, 0], text: "rev 10", template: "rev {n}" });
    stampText(g, { n: 3 });
    expect(g.querySelector(".stamp-text")!.textContent).toBe("rev 3");
  });
});

describe("listSticker", () => {
  const o = { anchor: [1.8, 7.3, 0.25] as [number, number, number], offset: [0, 96] as [number, number], title: "Service web", lines: 4, widest: "10.1.0.33" };

  test("draws a sticker with room for every line, keeps its full height, and declares the full list", () => {
    const parent = group();
    const g = listSticker(parent, { ...o, cls: "sticker--svc" });
    expect(g.getAttribute("class")).toBe("sticker sticker--svc");
    expect([...g.querySelectorAll(".sticker-sub")].map((t) => t.textContent)).toEqual(padLines([], 4).fill("10.1.0.33"));
    const face = g.querySelector<SVGRectElement>(".sticker-face")!;
    expect(face.dataset.height).toBe(String(stickerHeight(4)));
    const room = g.querySelector(".sticker-room")!;
    expect(room.getAttribute("visibility")).toBe("hidden");
    expect(Number(room.getAttribute("height"))).toBe(stickerHeight(4) + 3); // face plus its 3-unit hard shadow
    expect(geometryOf(parent).stickers[0]).toMatchObject({ anchor: iso(...o.anchor), offset: o.offset, title: o.title, lines: 4, sub: padLines([], 4).fill("10.1.0.33") });
  });

  test("fillList writes the lines and fits the box to those in use, a title alone when there are none; idempotent", () => {
    const g = listSticker(group(), o);
    const height = () => Number(g.querySelector(".sticker-face")!.getAttribute("height"));
    const subs = () => [...g.querySelectorAll(".sticker-sub")].map((t) => t.textContent);
    fillList(g, padLines(["10.1.0.11", "10.1.0.12"], 4));
    expect(subs()).toEqual(["10.1.0.11", "10.1.0.12", "", ""]);
    expect(height()).toBe(stickerHeight(2));
    fillList(g, padLines(["10.1.0.11", "10.1.0.12"], 4));
    expect(height()).toBe(stickerHeight(2));
    expect(Number(g.querySelector(".sticker-shadow")!.getAttribute("height"))).toBe(stickerHeight(2));
    fillList(g, []);
    expect(subs()).toEqual(["", "", "", ""]);
    expect(height()).toBe(stickerHeight(0));
    const width = () => Number(g.querySelector(".sticker-face")!.getAttribute("width"));
    const alone = width();
    fillList(g, padLines(["10.1.0.11"], 4));
    expect(width()).toBeGreaterThanOrEqual(alone);
    expect(Number(g.querySelector("line")!.getAttribute("y2"))).toBeCloseTo(Number(g.querySelector(".sticker-face")!.getAttribute("y")) + height() / 2, 1);
    fillList(g, padLines(["a", "b", "c", "d"], 4));
    expect(height()).toBe(stickerHeight(4));
  });
});
