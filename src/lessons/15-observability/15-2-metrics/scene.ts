import { app, caption, floor, link, lit, pod, podStatus, resource } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import type { IconId } from "../../../engine/shapes";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 15.2 scene: Pods on the left, a program that asks them for numbers in the middle, and a chart of white bars on the right.
 * First metrics-server with one bar, then Prometheus with a history, then numbers about objects, and too many series.
 */
export interface MetricState {
  picture: "now" | "empty" | "scrape" | "rate" | "state" | "many";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  now: { picture: "now" },
  history: { picture: "empty" },
  scrape: { picture: "scrape" },
  rate: { picture: "rate" },
  state: { picture: "state" },
  labels: { picture: "many" },
  recap: { picture: "scrape" },
} satisfies Record<string, MetricState>;

type Picture = MetricState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  now: ["pod-1", "pod-2", "pod-3", "ask-1", "ask-2", "ask-3", "ms", "gives-now", "chart-now", "name-ms", "name-now"],
  empty: ["pod-1", "pod-2", "pod-3", "ask-1", "ask-2", "ask-3", "ms", "gives", "chart-now", "no-1", "no-2", "no-3", "name-none"],
  scrape: ["pod-1", "pod-2", "pod-3", "ask-1", "ask-2", "ask-3", "prom", "gives", "chart-past", "name-web", "name-prom", "name-hist"],
  rate: ["pod-1", "pod-2", "pod-3", "ask-1", "ask-2", "ask-3", "prom", "gives", "chart-count", "name-count"],
  state: ["web", "ksm", "watches", "asks", "prom", "gives", "chart-flat", "name-dep", "name-ksm", "name-ready"],
  many: ["pod-1", "pod-2", "pod-3", "ask-1", "ask-2", "ask-3", "prom", "gives", "grid", "name-one"],
};
const LIGHTS: Record<Picture, string> = { now: "ms", empty: "chart-now", scrape: "prom", rate: "chart-count", state: "ksm", many: "prom" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const STEP = 1.3;
const POD = { w: 1, d: 1.15, h: 0.9 };
const PODS = [seen(-6.2, -3.2, POD), seen(-6.2, 0, POD), seen(-6.2, 3.2, POD)];
const ASKER = seen(-1.4, 0, { w: 1.6, d: 1.6, h: 0.8 });
const WEB = seen(-5.8, -3, { w: 1.4, d: 1.4, h: 0.6 });
const KSM = seen(-5.8, 2.4, { w: 1.4, d: 1.4, h: 0.7 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["ms", "msSub", "now", "none", "noneSub", "web", "webSub", "prom", "promSub", "hist", "count", "countSub", "dep", "ksm", "ksmSub", "ready", "one", "oneSub"] as const;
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
  const gone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "ghost", at: b, size: b }));
  const block = (id: string, b: Box, icon: IconId, kind: "controller" | "network" | "config" = "controller") => actors.set(id, resource(root, { kind, at: b, size: b, icon }));
  PODS.forEach((b, i) => make(String(i + 1), b));
  [-2.3, 0, 2.3].forEach((y, i) => call(`ask-${i + 1}`, point(-3, y * 0.3), point(-4.9, y)));
  actors.set("ms", app(root, { at: ASKER, size: ASKER }));
  actors.set("prom", app(root, { at: ASKER, size: ASKER }));
  call("gives", point(0.3, 0), point(1.5, 0));
  call("gives-now", point(0.3, 0), point(5.4, 0));
  text("name-ms", "ms", ["msSub"], above(ASKER), [10, -60]);
  text("name-prom", "prom", ["promSub"], above(ASKER), [10, -60]);
  text("name-web", "web", ["webSub"], below(PODS[2]!), [-50, 40]);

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
  chart("chart-now", 2.6 + 3 * STEP, 0, [1.1]);
  for (const i of [0, 1, 2]) gone(`no-${i + 1}`, seen(2.6 + i * STEP, 0, { w: 0.7, d: 0.7, h: 0.8 }));
  chart("chart-past", 2.6, 0, [0.6, 0.5, 0.8, 1.1]);
  chart("chart-count", 2.6, 0, [0.3, 0.7, 1.1, 1.9]);
  chart("chart-flat", 2.6, 0, [0.9, 0.9, 0.5, 0.9]);
  const last: Pt3 = point(2.6 + 3 * STEP, 0.6);
  text("name-now", "now", [], last, [-10, 50]);
  text("name-none", "none", ["noneSub"], point(2.6, 0.6), [10, 50]);
  text("name-hist", "hist", [], last, [-10, 50]);
  text("name-count", "count", ["countSub"], last, [-60, 50]);
  text("name-ready", "ready", [], last, [-60, 50]);

  // Numbers about an object.
  block("web", WEB, "deploy");
  actors.set("ksm", app(root, { at: KSM, size: KSM }));
  call("watches", point(-5.8, 0.5), point(-5.8, -1.3));
  call("asks", point(-3, 0.6), point(-4.4, 1.7));
  text("name-dep", "dep", [], above(WEB), [-10, -40]);
  text("name-ksm", "ksm", ["ksmSub"], below(KSM), [10, 40]);

  // Too many series: a field of small tiles.
  const tile = (el: SVGGElement, i: number) => {
    const b = seen(4.6 + ((i % 5) - Math.floor(i / 5)) * 0.62, ((i % 5) + Math.floor(i / 5) - 4) * 0.62, { w: 0.5, d: 0.5, h: 0.2 });
    return resource(el, { kind: "chip", at: b, size: b });
  };
  const grid = tile(root, 0);
  for (let i = 1; i < 25; i++) tile(grid, i);
  actors.set("grid", grid);
  text("name-one", "one", ["oneSub"], point(4.6, 2.9), [-40, 50]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: MetricState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: MetricState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<MetricState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<MetricState>({ view }) };
