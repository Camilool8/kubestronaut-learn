import { app, caption, floor, image, link, lit, pod, podStatus, resource, type PodStatus } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 14.8 scene: the way of a Pod, from left to right: a node, its image, a container that runs, and traffic from a Service.
 * In each step one Pod is stopped at another station of this way.
 */
export interface RoadState {
  picture: "road" | "pending" | "image" | "crash" | "ready" | "service" | "order";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  road: { picture: "road" },
  pending: { picture: "pending" },
  image: { picture: "image" },
  crash: { picture: "crash" },
  ready: { picture: "ready" },
  service: { picture: "service" },
  order: { picture: "order" },
  recap: { picture: "road" },
} satisfies Record<string, RoadState>;

type Picture = RoadState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  road: ["s-node", "s-image", "s-run", "s-svc", "to-1", "to-2", "to-3", "pod-good", "name-node", "name-image", "name-run", "name-good"],
  pending: ["no-node", "s-image", "s-run", "s-svc", "pod-big", "name-big"],
  image: ["s-node", "no-image", "s-run", "s-svc", "to-1", "pod-typo", "name-typo"],
  crash: ["s-node", "s-image", "no-run", "s-svc", "to-1", "to-2", "pod-crash", "name-crash"],
  ready: ["s-node", "s-image", "s-run", "s-svc", "to-1", "to-2", "pod-slow", "name-slow"],
  service: ["s-node", "s-image", "s-run", "s-svc", "to-1", "to-2", "pod-lost", "name-none"],
  order: ["s-node", "s-image", "s-run", "s-svc", "to-1", "to-2", "to-3", "name-1", "name-2", "name-3"],
};
const LIGHTS: Record<Picture, string> = { road: "pod-good", pending: "pod-big", image: "pod-typo", crash: "pod-crash", ready: "pod-slow", service: "s-svc", order: "s-run" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

/** The state of each Pod that is stopped. */
const STATUS: Record<string, PodStatus> = { "pod-big": "pending", "pod-typo": "starting", "pod-crash": "failed", "pod-slow": "starting" };
const X = [-6.6, -2.2, 2.2, 6.6] as const;
const NODE = seen(X[0], -2.2, { w: 2.2, d: 2.2, h: 0.3 });
const IMAGE = seen(X[1], -2.2, { w: 1.6, d: 1.6, h: 0.7 });
/** An image is a stack, and three times as high as one block. */
const STACK = { ...IMAGE, h: 2.1 };
const RUN = seen(X[2], -2.2, { w: 1.6, d: 1.6, h: 0.7 });
const SVC = seen(X[3], -2.2, { w: 1.6, d: 1.6, h: 0.6 });
/** The Pod stands in front of the station where it is stopped. */
const stop = (i: number): Box => seen(X[i]!, 4, { w: 1.2, d: 1.4, h: 1.15 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["node", "image", "run", "traffic", "svc", "pend", "pendSub", "typo", "typoSub", "crash", "crashSub", "slow", "slowSub", "none", "noneSub", "one", "two", "three", "good", "goodSub"] as const;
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
  // The four stations.
  actors.set("s-node", resource(root, { kind: "node", at: NODE, size: NODE, icon: "node" }));
  actors.set("s-image", image(root, { at: IMAGE, size: IMAGE }));
  actors.set("s-run", app(root, { at: RUN, size: RUN }));
  actors.set("s-svc", resource(root, { kind: "network", at: SVC, size: SVC, icon: "svc" }));
  gone("no-node", NODE);
  gone("no-image", STACK);
  gone("no-run", RUN);
  for (const i of [0, 1, 2]) call(`to-${i + 1}`, point(X[i]! + 1.6, -2), point(X[i + 1]! - 1.4, -2));
  text("name-node", "node", [], above(NODE), [-10, -40]);
  text("name-image", "image", [], above(STACK), [-10, -40]);
  text("name-run", "run", [], above(RUN), [10, -40]);
  text("name-1", "one", [], above(NODE), [-10, -40]);
  text("name-2", "two", [], above(STACK), [10, -40]);
  text("name-3", "three", [], above(RUN), [20, -40]);
  text("name-none", "none", ["noneSub"], above(SVC), [10, -50]);

  // One Pod per step.
  const at = (id: string, i: number, k: LabelKey, sub: LabelKey) => {
    make(id, stop(i));
    text(`name-${id}`, k, [sub], below(stop(i)), [20, 40]);
  };
  at("good", 3, "good", "goodSub");
  at("big", 0, "pend", "pendSub");
  at("typo", 1, "typo", "typoSub");
  at("crash", 2, "crash", "crashSub");
  at("slow", 3, "slow", "slowSub");
  make("lost", stop(3));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: RoadState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: RoadState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, STATUS[id] ?? "ready");
  }
}

export const scene: SceneScript<RoadState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<RoadState>({ view }) };
