import { iso } from "./iso";
import { num2 } from "./num";

/*
 * One requestAnimationFrame loop for every moving scene node. Each node carries props (offsets in tiles from where
 * `build` drew it, opacity and scale) and a queue of segments; a frame interpolates the running segment of each moving
 * node and writes one `transform` and one `opacity` attribute, and only when they change. The loop runs only while a
 * segment is live. A new run starts from the node's current props, and halting leaves them where they are, so an
 * interrupt carries on from what is on screen.
 *
 * Technique after Algo Lab (scene-engine.js `createScene`: one rAF `frame`, per-actor `queue` and `startNextTween`,
 * `samplePolyline`, `z += arc * sin(PI * eased)`, opacity over the first 40%); the code is ours.
 */

/** A point in tiles: x, y, z (z up). */
export type Pt3 = [number, number, number];

/** x, y, z in tiles as offsets from where `build` drew the node; `o` opacity; `s` uniform and `sx`/`sy` axis scale. */
export type Props = { x: number; y: number; z: number; o: number; s: number; sx: number; sy: number };

export const REST: Props = Object.freeze({ x: 0, y: 0, z: 0, o: 1, s: 1, sx: 1, sy: 1 });

export type Ease = (t: number) => number;

/** CSS cubic-bezier(x1, y1, x2, y2) as a function of time: Newton steps on x, bisection where the slope is flat. */
export function bezier(x1: number, y1: number, x2: number, y2: number): Ease {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const X = (s: number) => ((ax * s + bx) * s + cx) * s;
  const dX = (s: number) => (3 * ax * s + 2 * bx) * s + cx;
  const Y = (s: number) => ((ay * s + by) * s + cy) * s;
  return (t) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let s = t;
    for (let i = 0; i < 8; i++) {
      const err = X(s) - t;
      if (Math.abs(err) < 1e-7) return Y(s);
      const d = dX(s);
      if (Math.abs(d) < 1e-6) break;
      s -= err / d;
    }
    let lo = 0;
    let hi = 1;
    s = t;
    for (let i = 0; i < 40; i++) {
      const x = X(s);
      if (Math.abs(x - t) < 1e-7) break;
      if (x < t) lo = s;
      else hi = s;
      s = (lo + hi) / 2;
    }
    return Y(s);
  };
}

/** The motion table's curves (docs/visual-vocabulary.md, "Motion"). */
export const EASE = {
  linear: ((t: number) => t) as Ease,
  /** The default: cubic in-out. */
  inOut: bezier(0.65, 0, 0.35, 1),
  /** Settling after an impact or into place. */
  out: bezier(0.2, 0.8, 0.2, 1),
  /** Falling: slow at the top, fastest on landing. */
  gravity: bezier(0.55, 0, 1, 0.45),
  /** Subtle tactile settle (> 1) for a stamp, without a tacky bounce. */
  overshoot: bezier(0.22, 1.18, 0.36, 1),
};

/**
 * One leg of a run: from the node's props when the leg starts to `to` (props left out keep their value) over `ms`.
 * `path` adds waypoints, sampled at equal arc length; `arc` lifts z by `arc * sin(PI * eased)`; `opaqueBy` makes a
 * rising opacity reach its target at that fraction of the leg (linear in time; a falling opacity follows its curve).
 * With `named`, only those props follow `ease` (and `path` and `arc`); the others follow `restEase` (else `ease`), so
 * a prop a phase only carries back to rest never takes on the phase's overshoot. Without `named`, every prop is named.
 */
export interface Segment {
  to: Partial<Props>;
  ms: number;
  ease?: Ease;
  path?: Pt3[];
  arc?: number;
  opaqueBy?: number;
  named?: readonly (keyof Props)[];
  restEase?: Ease;
}

export interface Loop {
  /** Registers a node with the point it scales about (its own user units). Re-adding keeps its props. */
  add(el: SVGGraphicsElement, pivot: [number, number]): void;
  /** Replaces the node's segments with these, starting from its current props; resolves when they end or are halted. */
  run(el: SVGGraphicsElement, segments: Segment[]): Promise<void>;
  /** Drops the node's running and queued segments; its props stay where they are. */
  halt(el: SVGGraphicsElement): void;
  /** Halts the node and sets props at once. */
  snap(el: SVGGraphicsElement, p: Partial<Props>): void;
  props(el: SVGGraphicsElement): Props;
  /**
   * Ends the node's run (its promise resolves) and drops the node, so one made for a single run (a bead, a spot) leaves
   * nothing behind. Its attributes stay as they are; adding it again starts from REST.
   */
  forget(el: SVGGraphicsElement): void;
  /** How many nodes the loop holds (a probe for tests: nodes made per run must be forgotten). */
  size(): number;
  /** Whether the loop holds `el`: added (or run, or snapped) and not forgotten since, nor the loop destroyed. */
  has(el: SVGGraphicsElement): boolean;
  idle(): boolean;
  /** Freezes active runs with no pending frame while `paused`; shifts start times on resume so nothing jumps. */
  setPaused(paused: boolean): void;
  /** Ends every run and drops every node; afterwards `run` resolves at once and `add` and `snap` do nothing. */
  destroy(): void;
}

const keys = ["x", "y", "z", "o", "s", "sx", "sy"] as const;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);

/**
 * The `transform` attribute for props, or null at rest: a translate to iso(x, y, z), then, when scaled, a scale by
 * (sx·s, sy·s) about the pivot.
 */
export function transformAttr(p: Props, pivot: [number, number]): string | null {
  const [tx, ty] = iso(p.x, p.y, p.z);
  const a = num2(p.sx * p.s);
  const b = num2(p.sy * p.s);
  const scaled = a !== "1" || b !== "1";
  const t = `translate(${num2(tx)} ${num2(ty)})`;
  if (!scaled) return t === "translate(0 0)" ? null : t;
  const [px, py] = pivot;
  return `${t} translate(${num2(px)} ${num2(py)}) scale(${a} ${b}) translate(${num2(-px)} ${num2(-py)})`;
}

/** Resting values the scene's render recorded (scene.ts `setOpacity`, `place`), per actor. */
const resting = new WeakMap<Element, Props>();

export function restingOf(el: Element): Props {
  return { ...REST, ...resting.get(el) };
}

export function setResting(el: Element, p: Partial<Props>): void {
  resting.set(el, { ...restingOf(el), ...p });
}

/** A polyline in tiles with its cumulative lengths, sampled by the fraction of its length. */
function polyline(points: Pt3[]) {
  const acc = [0];
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1]!, points[i]!];
    acc.push(acc[i - 1]! + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
  }
  const total = acc.at(-1)!;
  return (u: number): Pt3 => {
    if (total === 0) return points.at(-1)!;
    const d = clamp01(u) * total;
    let i = 1;
    while (i < points.length - 1 && acc[i]! < d) i++;
    const len = acc[i]! - acc[i - 1]!;
    const k = len > 0 ? (d - acc[i - 1]!) / len : 1;
    const [a, b] = [points[i - 1]!, points[i]!];
    return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  };
}

interface Live {
  seg: Segment;
  from: Props;
  to: Props;
  start: number;
  line: ((u: number) => Pt3) | null;
}

interface Node {
  el: SVGGraphicsElement;
  pivot: [number, number];
  props: Props;
  queue: Segment[];
  live: Live | null;
  done: (() => void) | null;
  /** What the node's attributes hold now, so a frame writes only changes. */
  transform: string | null;
  opacity: string;
}

function sample(l: Live, t: number): Props {
  const { seg, from, to } = l;
  const e = (seg.ease ?? EASE.inOut)(t);
  const r = seg.named && seg.restEase ? seg.restEase(t) : e;
  const curve = (k: keyof Props) => (!seg.named || seg.named.includes(k) ? e : r);
  const p = { ...to };
  for (const k of keys) if (k !== "o") p[k] = lerp(from[k], to[k], curve(k));
  if (l.line) [p.x, p.y, p.z] = l.line(e);
  if (seg.arc) p.z += seg.arc * Math.sin(Math.PI * clamp01(e));
  const rising = seg.opaqueBy !== undefined && seg.opaqueBy > 0 && to.o > from.o;
  p.o = clamp01(lerp(from.o, to.o, rising ? Math.min(1, t / seg.opaqueBy!) : curve("o")));
  return p;
}

export function createLoop(
  opts: { now?: () => number; frame?: (cb: FrameRequestCallback) => number; cancel?: (id: number) => void } = {},
): Loop {
  const now = opts.now ?? (() => performance.now());
  const frame =
    opts.frame ??
    (typeof globalThis.requestAnimationFrame === "function"
      ? (cb: FrameRequestCallback) => globalThis.requestAnimationFrame(cb)
      : (cb: FrameRequestCallback) => Number(setTimeout(() => cb(now()), 16)));
  const cancel =
    opts.cancel ??
    (typeof globalThis.cancelAnimationFrame === "function"
      ? (id: number) => globalThis.cancelAnimationFrame(id)
      : (id: number) => clearTimeout(id));

  const nodes = new Map<SVGGraphicsElement, Node>();
  const active = new Set<Node>();
  let pending = 0;

  function node(el: SVGGraphicsElement): Node {
    let n = nodes.get(el);
    if (!n) {
      n = {
        el,
        pivot: [0, 0],
        props: { ...REST },
        queue: [],
        live: null,
        done: null,
        transform: el.getAttribute("transform"),
        opacity: el.getAttribute("opacity") ?? "1",
      };
      nodes.set(el, n);
    }
    return n;
  }

  function write(n: Node): void {
    const t = transformAttr(n.props, n.pivot);
    if (t !== n.transform) {
      if (t === null) n.el.removeAttribute("transform");
      else n.el.setAttribute("transform", t);
      n.transform = t;
    }
    const o = num2(clamp01(n.props.o));
    if (o !== n.opacity) {
      n.el.setAttribute("opacity", o);
      n.opacity = o;
    }
  }

  /** Starts the next queued segment at `start` (the end of the last one, so legs keep exact time), or ends the run. */
  function begin(n: Node, start: number): void {
    const seg = n.queue.shift();
    if (!seg) {
      n.live = null;
      return;
    }
    const from = { ...n.props };
    const to = { ...n.props, ...seg.to };
    const line = seg.path?.length ? polyline([[from.x, from.y, from.z], ...seg.path, [to.x, to.y, to.z]]) : null;
    n.live = { seg, from, to, start, line };
  }

  function end(n: Node): void {
    n.queue = [];
    n.live = null;
    active.delete(n);
    const done = n.done;
    n.done = null;
    done?.();
  }

  /** Brings the node to time `t`: finishes every leg that has ended, samples the running one, writes. */
  function step(n: Node, t: number): void {
    while (n.live) {
      const l = n.live;
      const ms = l.seg.ms;
      const k = ms > 0 ? (t - l.start) / ms : 1;
      if (k < 1) {
        n.props = sample(l, Math.max(0, k));
        break;
      }
      n.props = { ...l.to };
      begin(n, l.start + Math.max(0, ms));
    }
    write(n);
    if (!n.live) end(n);
  }

  /** Destroyed: no node is added, moved or written again, so a late effect cannot restart the frame chain. */
  let dead = false;
  let pausedAt: number | null = null;

  function tick(): void {
    pending = 0;
    const t = now();
    for (const n of [...active]) step(n, t);
    request();
  }

  function request(): void {
    if (!pending && !dead && pausedAt === null && active.size > 0) pending = frame(tick);
  }

  return {
    add(el, pivot) {
      if (dead) return;
      node(el).pivot = pivot;
    },
    run(el, segments) {
      if (dead) return Promise.resolve();
      const n = node(el);
      end(n);
      return new Promise<void>((resolve) => {
        n.done = resolve;
        n.queue = [...segments];
        active.add(n);
        const t = pausedAt ?? now();
        begin(n, t);
        step(n, t);
        request();
      });
    },
    halt(el) {
      const n = nodes.get(el);
      if (n) end(n);
    },
    snap(el, p) {
      if (dead) return;
      const n = node(el);
      end(n);
      n.props = { ...n.props, ...p };
      write(n);
    },
    props(el) {
      return { ...(nodes.get(el)?.props ?? REST) };
    },
    forget(el) {
      const n = nodes.get(el);
      if (!n) return;
      end(n);
      nodes.delete(el);
    },
    size() {
      return nodes.size;
    },
    has(el) {
      return nodes.has(el);
    },
    idle() {
      return active.size === 0;
    },
    setPaused(paused) {
      if (dead) return;
      if (paused) {
        if (pausedAt !== null) return;
        pausedAt = now();
        if (pending) cancel(pending);
        pending = 0;
        return;
      }
      if (pausedAt === null) return;
      const dt = Math.max(0, now() - pausedAt);
      pausedAt = null;
      for (const n of active) if (n.live) n.live.start += dt;
      request();
    },
    destroy() {
      dead = true;
      pausedAt = null;
      for (const n of nodes.values()) end(n);
      nodes.clear();
      if (pending) cancel(pending);
      pending = 0;
    },
  };
}
