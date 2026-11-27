/*
 * Builders for Kubernetes scenes: what a lesson's `build` is made of. Each draws with the shape primitives
 * (shapes.ts), so it declares the geometry it draws (bounds.ts) and the camera frames it without reading the DOM:
 * - `resource`: one object (a Deployment, a ReplicaSet slab, a Pod, a Service...): shadow, optional marker, box, icon
 *   and sticker, in its own group, which is usually the actor;
 * - `slots`: a row of places on a slab (a ReplicaSet's Pods), with the dashed ghosts that mark the empty ones;
 * - `ownerLink`: the dashed link from an owner to what it owns;
 * - `floor`: the ground grid;
 * - `flow` and `spot`: runtime effects on the scene's tween loop (SceneHandle.loop), so they stop with the scene:
 *   beads that travel a route (traffic, a watch stream) and a transient highlight plate.
 * Positions are grid tiles (iso.ts): x right-down, y left-down, z up.
 * (Technique after Algo Lab: scene-engine.js `emitBeads` and `spot`; our own code and look.)
 */
import { cornerRadius, iso, plate, type Pt } from "./iso";
import { drawBox, drawDecal, drawLink, drawOutline, drawShadow, drawSticker, drawTopIcon, svgEl, type IconId } from "./shapes";
import { EASE, type Loop, type Pt3, type Segment } from "./tween";

type At = { x: number; y: number; z: number };
type Size = { w: number; d: number; h: number };

/** A top icon's side as a fraction of the top face's shorter side. */
const ICON_FRAC = 0.66;

export interface ResourceOptions {
  /** The box kind (scene.css colours it by `box--<kind>`): "deploy", "rs", "pod-old", "svc"... */
  kind: string;
  /** The group's class (scene.css and the page may select on it); the kind when left out. */
  cls?: string;
  at: At;
  size: Size;
  /** An icon centred on the top face, or one placed at `at` (tiles from the box's back corner) at `size` tiles. */
  icon?: IconId | { id: IconId; at: { x: number; y: number }; size: number };
  /**
   * A sticker: its leader starts at `anchor` (tiles; the top face's centre when left out) and its box's near corner
   * sits `offset` (screen units) from it.
   */
  sticker?: { title: string; sub?: string[]; offset: Pt; anchor?: Pt3 };
  /** A flat marker under the box, `pad` tiles out from its footprint (e.g. "a Service sends traffic here"). */
  mark?: { pad: number; cls: string };
}

/**
 * One object, in a group of its own appended to `parent`: contact shadow, the optional marker, the box, the icon and the
 * sticker, in that paint order. It declares the bounds of what it draws: the box's rings (plate() at base and top,
 * rounded by its corner radius), the shadow's plates, the marker's plate and the sticker's layout.
 */
export function resource(parent: SVGGElement, o: ResourceOptions): SVGGElement {
  const g = svgEl(parent, "g", { class: o.cls ?? o.kind });
  const b = { ...o.at, ...o.size, kind: o.kind };
  drawShadow(g, b);
  if (o.mark) drawOutline(g, b, o.mark.pad, o.mark.cls);
  drawBox(g, b);
  if (typeof o.icon === "string") drawTopIcon(g, o.icon, b, ICON_FRAC);
  else if (o.icon) drawDecal(g, o.icon.id, b.x + o.icon.at.x, b.y + o.icon.at.y, b.z + b.h, o.icon.size, o.icon.size);
  if (o.sticker) {
    const { title, sub, offset, anchor = [b.x + b.w / 2, b.y + b.d / 2, b.z + b.h] } = o.sticker;
    drawSticker(g, iso(...anchor), offset, title, sub);
  }
  return g;
}

/**
 * `count` places in a row along x, `pitch` tiles apart, for boxes of `size`, the row centred on the area `on` (a
 * slab's top, or the part of it the row should use) and standing on its z. Draws a dashed ghost box in each, into
 * `parent` under any sticker it already carries; `at(i)` is where the i-th box stands.
 */
export function slots(
  parent: SVGGElement,
  o: { on: At & { w: number; d: number }; count: number; size: Size; pitch: number },
): { at(i: number): At; ghosts: SVGGElement[] } {
  const x0 = o.on.x + (o.on.w - ((o.count - 1) * o.pitch + o.size.w)) / 2;
  const y0 = o.on.y + (o.on.d - o.size.d) / 2;
  const at = (i: number): At => ({ x: x0 + i * o.pitch, y: y0, z: o.on.z });
  const label = parent.querySelector(":scope > .sticker");
  const ghosts = Array.from({ length: o.count }, (_, i) => {
    const ghost = drawBox(parent, { ...at(i), ...o.size, kind: "ghost" });
    ghost.classList.add("ghost");
    if (label) parent.insertBefore(ghost, label);
    return ghost;
  });
  return { at, ghosts };
}

/** An owner link from `from` to `to` (tiles), through `via` when given, straight otherwise. Declares its points. */
export function ownerLink(parent: SVGGElement, from: Pt3, to: Pt3, via?: Pt3): SVGPathElement {
  const bend = via ?? ([0, 1, 2].map((k) => (from[k]! + to[k]!) / 2) as Pt3);
  return drawLink(parent, iso(...from), iso(...bend), iso(...to));
}

const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * The ground grid on z 0: a line along y at every whole x from x0 to x1, and one along x at every whole step from y0
 * up to y1, each running the extent's full length. Lines (not a pattern), so the stage's edge fade strokes them
 * (client/lesson/stage/geometry.ts edgeFade). Declares nothing: the camera frames the objects, not the floor.
 */
export function floor(parent: SVGGElement, e: { x0: number; y0: number; x1: number; y1: number }): SVGGElement {
  const g = svgEl(parent, "g", { class: "ground" });
  const line = (a: Pt, b: Pt) => svgEl(g, "line", { class: "ground-grid", x1: r2(a[0]), y1: r2(a[1]), x2: r2(b[0]), y2: r2(b[1]) });
  for (let i = e.x0; i <= e.x1; i++) line(iso(i, e.y0, 0), iso(i, e.y1, 0));
  for (let j = e.y0; j <= e.y1; j++) line(iso(e.x0, j, 0), iso(e.x1, j, 0));
  return g;
}

/** A bead's radius (screen units) and the share of its trip over which it fades in. */
const BEAD_R = 4;
const BEAD_FADE = 0.15;

/**
 * Beads along `route` (tiles), one every `every` ms, at `speed` tiles per second, each a `.bead` circle in `parent`
 * that leaves at the route's end. Runs on the scene's loop, so the beads stop with the scene (a destroyed loop ends
 * them); `stop()` ends them earlier. Nothing is sent under reduced motion (`reduced` is read before every bead).
 */
export function flow(
  loop: Loop,
  parent: SVGGElement,
  o: { route: Pt3[]; every: number; speed: number; reduced: () => boolean },
): { stop(): void } {
  const beads = new Set<SVGCircleElement>();
  const [first, ...rest] = o.route;
  const last = rest.at(-1);
  let stopped = !first || !last;
  const length = o.route.slice(1).reduce((n, p, i) => n + Math.hypot(...([0, 1, 2].map((k) => p[k]! - o.route[i]![k]!) as Pt3)), 0);
  const ms = (length / Math.max(o.speed, 1e-6)) * 1000;

  const send = () => {
    const bead = svgEl(parent, "circle", { class: "bead", r: BEAD_R });
    beads.add(bead);
    loop.snap(bead, { x: first![0], y: first![1], z: first![2], o: 0 });
    const trip: Segment = { to: { x: last![0], y: last![1], z: last![2], o: 1 }, ms, ease: EASE.linear, path: rest.slice(0, -1), opaqueBy: BEAD_FADE };
    void loop.run(bead, [trip]).then(() => {
      beads.delete(bead);
      bead.remove();
    });
  };
  // The emitter is a node of its own on the loop, never drawn: each run is one interval. A run that did not reach its
  // end (halted, or its loop destroyed) sends no more.
  const clock = parent.ownerDocument.createElementNS("http://www.w3.org/2000/svg", "g") as SVGGElement;
  const tick = () => {
    if (stopped) return;
    if (!o.reduced()) send();
    loop.snap(clock, { x: 0 });
    void loop.run(clock, [{ to: { x: 1 }, ms: o.every, ease: EASE.linear }]).then(() => {
      if (loop.props(clock).x === 1) tick();
    });
  };
  tick();
  return {
    stop() {
      stopped = true;
      loop.halt(clock);
      for (const bead of beads) {
        loop.halt(bead);
        bead.remove();
      }
      beads.clear();
    },
  };
}

/** The OS asks for reduced motion (read at each call). */
function reducedMotion(): boolean {
  return typeof globalThis.matchMedia === "function" && globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** How far a spot's plate reaches past the rectangle, in tiles. */
const SPOT_PAD = 0.18;

/**
 * A transient highlight plate under the rectangle x..x+w, y..y+d on the plane z (0 when left out): a `.spot` path
 * appended to `parent` that fades in (growing from 0.92 about its centre), holds, and fades out over `ms`, then is
 * removed. Under reduced motion it only fades. Runs on the scene's loop; resolves when it ends, is halted or the loop
 * is destroyed.
 */
export function spot(loop: Loop, parent: SVGGElement, r: { x: number; y: number; w: number; d: number; z?: number }, ms = 900): Promise<void> {
  const z = r.z ?? 0;
  const ring = plate({ x: r.x - SPOT_PAD, y: r.y - SPOT_PAD, z, w: r.w + 2 * SPOT_PAD, d: r.d + 2 * SPOT_PAD }, cornerRadius(r.w, r.d) + SPOT_PAD);
  const el = svgEl(parent, "path", { class: "spot", d: `M${ring.map((p) => `${r2(p[0])} ${r2(p[1])}`).join("L")}Z` });
  const reduced = reducedMotion();
  loop.add(el, iso(r.x + r.w / 2, r.y + r.d / 2, z));
  loop.snap(el, { o: 0, s: reduced ? 1 : 0.92 });
  return loop
    .run(el, [
      { to: { o: 1, s: 1 }, ms: ms * 0.3, ease: EASE.out },
      { to: { o: 1 }, ms: ms * 0.3 },
      { to: { o: 0 }, ms: ms * 0.4, ease: EASE.inOut },
    ])
    .then(() => el.remove());
}
