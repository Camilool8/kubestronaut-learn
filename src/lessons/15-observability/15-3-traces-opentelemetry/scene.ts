import { app, caption, floor, link, lit, pod, podStatus, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { disc, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 15.3 scene: one request goes through three Pods. Below them, each piece of its work is a white bar, as long as the time it took.
 * Then the header that connects them, the collector of OpenTelemetry, and the three signals next to each other.
 */
export interface TraceState {
  picture: "slow" | "span" | "trace" | "header" | "otel" | "three";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  slow: { picture: "slow" },
  span: { picture: "span" },
  trace: { picture: "trace" },
  header: { picture: "header" },
  otel: { picture: "otel" },
  together: { picture: "three" },
  recap: { picture: "trace" },
} satisfies Record<string, TraceState>;

type Picture = TraceState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  slow: ["pod-1", "pod-2", "pod-3", "to-1", "to-2", "stamp-slow", "name-shop", "name-orders", "name-pay"],
  span: ["pod-1", "pod-2", "pod-3", "to-1", "to-2", "bar-1", "name-s1"],
  trace: ["pod-1", "pod-2", "pod-3", "to-1", "to-2", "bar-1", "bar-2", "bar-3", "name-s1", "name-s2", "name-s3"],
  header: ["pod-1", "pod-2", "pod-3", "to-1", "to-2", "head-1", "head-2", "name-head"],
  otel: ["pod-1", "pod-2", "pod-3", "in-1", "in-2", "in-3", "col", "out", "store", "name-sdk", "name-col", "name-store"],
  three: ["chart-slow", "small", "sheet", "name-metric", "name-trace", "name-log"],
};
const LIGHTS: Record<Picture, string> = { slow: "pod-1", span: "bar-1", trace: "bar-3", header: "head-1", otel: "col", three: "small" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const STEP = 1.3;
const PAPER = note(1.5);
const HEAD = note(1);
const POD = { w: 1.15, d: 1.3, h: 1.1 };
const X = [-5.2, 0, 5.2] as const;
const UP = -2.6;
const PODS = X.map((x) => seen(x, UP, POD));
/** A piece of work: a bar along x, as long as its time. */
const START = seen(-1.6, 1.2, { w: 1, d: 1, h: 0 });
const bar = (row: number, from: number, long: number): Box => ({ x: START.x + from, y: START.y + row * 0.85, z: 0, w: long, d: 0.5, h: 0.3 });
const BARS = [bar(0, 0, 4.5), bar(1, 0.7, 3.25), bar(2, 1, 2.8)];
const COLLECTOR = seen(0, 2.8, { w: 1.6, d: 1.6, h: 0.8 });
const STORE = seen(5.2, 3, { w: 1.7, d: 1.7, h: 1 });
const SHEET = seen(5.4, 0, { w: PAPER.w, d: PAPER.d, h: 0.1 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["shop", "orders", "pay", "slow", "s1", "t1", "s2", "t2", "s3", "t3", "head", "headSub", "sdk", "sdkSub", "col", "colSub", "store", "storeSub", "metric", "metricSub", "trace", "traceSub", "log", "logSub"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });
  const call = (id: string, from: Pt3, to: Pt3) => actors.set(id, link(root, from, to, { style: "call", cls: "link" }));
  const text = (id: string, title: LabelKey, sub: LabelKey[], anchor: Pt3, offset: Offset) => actors.set(id, caption(root, { title: label(title), ...(sub.length ? { sub: sub.map(label) } : {}), anchor, offset }));
  const above = (b: Box): Pt3 => [b.x + 0.1, b.y + 0.1, b.z + b.h];
  const below = (b: Box): Pt3 => [b.x + b.w - 0.1, b.y + b.d - 0.1, b.z];
  const make = (id: string, b: Box) => actors.set(`pod-${id}`, pod(root, { kind: "pod", at: b, size: b, id }));
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  PODS.forEach((b, i) => make(String(i + 1), b));
  call("to-1", point(X[0] + 1.5, UP), point(X[1] - 1.5, UP));
  call("to-2", point(X[1] + 1.5, UP), point(X[2] - 1.5, UP));
  text("name-shop", "shop", [], above(PODS[0]!), [-10, -40]);
  text("name-orders", "orders", [], above(PODS[1]!), [10, -40]);
  text("name-pay", "pay", [], above(PODS[2]!), [10, -40]);
  seal("stamp-slow", "slow", point(0, 1));

  // The bars: how long each piece of work took.
  const long = (el: SVGGElement, b: Box) => resource(el, { kind: "chip", at: b, size: b });
  BARS.forEach((b, i) => actors.set(`bar-${i + 1}`, long(root, b)));
  const start = (b: Box): Pt3 => [b.x + 0.1, b.y + b.d, 0.2];
  const end = (b: Box): Pt3 => [b.x + b.w, b.y + 0.2, 0.2];
  text("name-s1", "s1", ["t1"], end(BARS[0]!), [40, -30]);
  text("name-s2", "s2", ["t2"], start(BARS[1]!), [-50, 10]);
  text("name-s3", "s3", ["t3"], start(BARS[2]!), [-30, 60]);

  // The header that goes with each call.
  [-2.6, 2.6].forEach((x, i) => {
    const b = seen(x, UP + 1.9, { w: HEAD.w, d: HEAD.d, h: 0.1 });
    actors.set(`head-${i + 1}`, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: HEAD, marks: HEAD.marks }));
  });
  text("name-head", "head", ["headSub"], point(-2.6, UP + 2.6), [10, 50]);

  // OpenTelemetry: from the apps to one collector, and on to a store.
  actors.set("col", app(root, { at: COLLECTOR, size: COLLECTOR }));
  call("in-1", point(X[0] + 0.8, UP + 1.6), point(-1.7, 2));
  call("in-2", point(0, UP + 1.6), point(0, 1.1));
  call("in-3", point(X[2] - 0.8, UP + 1.6), point(1.7, 2));
  actors.set("store", solid(root, { kind: "app", cls: "store", at: STORE, h: STORE.h, shape: { ring: disc(STORE.w), w: STORE.w, d: STORE.d }, bands: [STORE.h * 0.34, STORE.h * 0.68] }));
  call("out", point(1.7, 3), point(3.5, 3));
  text("name-sdk", "sdk", ["sdkSub"], above(PODS[0]!), [-10, -40]);
  text("name-col", "col", ["colSub"], below(COLLECTOR), [-30, 40]);
  text("name-store", "store", ["storeSub"], below(STORE), [10, 40]);

  // The three signals.
  /** A chart: one white bar for each number, the newest on the right. */
  const chart = (id: string, across: number, down: number, heights: readonly number[]) => {
    const bar = (el: SVGGElement, h: number, i: number) => {
      const b = seen(across + i * STEP, down, { w: 0.7, d: 0.7, h });
      return resource(el, { kind: "chip", at: b, size: b });
    };
    const newest = bar(root, heights.at(-1)!, heights.length - 1);
    heights.slice(0, -1).forEach((h, i) => bar(newest, h, i));
    actors.set(id, newest);
  };
  chart("chart-slow", -7, 0, [0.5, 0.6, 1.5]);
  const near = seen(-0.6, -0.4, { w: 1, d: 1, h: 0 });
  const piece = (row: number, from: number, w: number): Box => ({ x: near.x + from - 0.6, y: near.y + row * 0.7, z: 0, w, d: 0.42, h: 0.25 });
  const small = long(root, piece(2, 0.8, 1.3));
  long(small, piece(0, 0, 2.4));
  long(small, piece(1, 0.5, 1.7));
  actors.set("small", small);
  paper("sheet", SHEET);
  text("name-metric", "metric", ["metricSub"], point(-5.7, 0.8), [-10, 60]);
  text("name-trace", "trace", ["traceSub"], [near.x + 0.4, near.y, 0.2], [0, -60]);
  text("name-log", "log", ["logSub"], below(SHEET), [0, 60]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: TraceState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: TraceState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<TraceState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<TraceState>({ view }) };
