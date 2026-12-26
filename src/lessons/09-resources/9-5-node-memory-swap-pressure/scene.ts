import { caption, floor, layer, link, lit, pod, podStatus, region, resource, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 9.5 scene: the long node of 9.1 with three Pods. The limits need more than the node has, the memory fills up, and the kubelet removes a
 * Pod. Then who goes first, what the kernel does when the kubelet is too late, and swap on the disk.
 */
export interface MemoryState {
  picture: "promised" | "pressure" | "evict" | "order" | "kernel" | "swap";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  promised: { picture: "promised" },
  pressure: { picture: "pressure" },
  evict: { picture: "evict" },
  order: { picture: "order" },
  kernel: { picture: "kernel" },
  swap: { picture: "swap" },
  recap: { picture: "evict" },
} satisfies Record<string, MemoryState>;

type Picture = MemoryState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  promised: ["long", "name-node-top", "ask-1", "ask-2", "ask-3", "most-1", "most-2", "most-3", "pod-1", "pod-2", "pod-3", "name-reqs", "name-limits"],
  pressure: ["long", "use-1", "use-2", "use-3", "pod-1", "pod-2", "pod-3", "kubelet", "name-watches", "looks", "name-full", "stamp-pressure"],
  evict: ["long", "use-1", "use-2", "pod-1", "pod-2", "no-3", "kubelet", "name-acts", "takes", "name-old", "stamp-evicted"],
  order: ["pod-a", "name-a", "need-b", "pod-b", "name-b", "need-c", "pod-c", "name-c"],
  kernel: ["long", "use-1", "use-2", "pod-1", "pod-2", "no-3", "kernel", "name-kernel", "takes", "name-full", "stamp-killed"],
  swap: ["long", "use-1", "use-2", "use-3", "pod-1", "pod-2", "pod-3", "to-swap", "swap", "name-swap", "name-may"],
};
const LIGHTS: Record<Picture, string> = { promised: "long", pressure: "kubelet", evict: "kubelet", order: "pod-a", kernel: "kernel", swap: "swap" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

/** A square on the floor or on `z`, `size` tiles a side. */
const square = (across: number, down: number, size: number, z = 0): Box => seen(across, down, { w: size, d: size, h: 0 }, z);
const POD = { w: 1.05, d: 1.25, h: 1 };
/** The node with three places, as in 9.1. */
const LONG = seen(0, 1.8, { w: 8.4, d: 2.8, h: 0.3 });
const PLACES = [0, 1, 2].map((i): Box => ({ x: LONG.x + 0.35 + i * 2.6, y: LONG.y + 0.3, z: LONG.h, w: 2.4, d: 2.2, h: 0 }));
const ON = PLACES.map((p): Box => ({ x: p.x + 0.7, y: p.y + 0.45, z: p.z, ...POD }));

/** The most each Pod may use: longer than its place, so the lines go over the edge of the node. */
const MOST = PLACES.map((p): Box => ({ ...p, d: 4 }));
const ASK = ON.map((b): Box => ({ x: b.x - 0.3, y: b.y - 0.25, z: b.z, w: 1.65, d: 1.75, h: 0 }));
const KUBELET = seen(3.6, -5, { w: 1.6, d: 1.6, h: 0.9 });
const KERNEL = seen(3.6, -5, { w: 2, d: 2, h: 0.45 });
const SWAP = seen(-5, 5, { w: 1.7, d: 1.7, h: 0.6 });
/** Three Pods in a row, in the order in which they go. */
const ROW = [-5, 0, 5];

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["node", "all", "allSub", "reqs", "reqsSub", "kubelet", "watches", "acts", "nodeFull", "nodeFullSub", "pressure", "evicted", "oldPod", "oldPodSub", "one", "oneSub", "two", "twoSub", "three", "threeSub", "kernel", "kernelSub", "killed", "swap", "swapSub", "mayUse", "mayUseSub"] as const;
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
  /** What a Pod asks for: the ground it stands on. */
  const request = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, fill: true }));
  /** The most it may use: a dashed line around that ground. */
  const limit = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, line: "dashed" }));
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  const end: Pt3 = [LONG.x + LONG.w - 0.2, LONG.y + LONG.d, 0];
  // The node, its Pods, and what they ask for, may use and use now.
  actors.set("long", resource(root, { kind: "node", at: LONG, size: LONG }));
  text("name-node-top", "node", [], [LONG.x + LONG.w, LONG.y + 0.3, LONG.h], [20, -90]);
  text("name-full", "nodeFull", ["nodeFullSub"], end, [-10, 70]);
  PLACES.forEach((b, i) => request(`use-${i + 1}`, b));
  MOST.forEach((b, i) => limit(`most-${i + 1}`, b));
  ASK.forEach((b, i) => request(`ask-${i + 1}`, b));
  ON.forEach((b, i) => make(`${i + 1}`, b));
  gone("no-3", ON[2]!);
  text("name-reqs", "reqs", ["reqsSub"], [ASK[0]!.x + 0.1, ASK[0]!.y + 1.6, LONG.h], [-70, -120]);
  text("name-limits", "all", ["allSub"], [MOST[2]!.x + 2.3, MOST[2]!.y + 3.9, LONG.h], [30, 60]);
  text("name-old", "oldPod", ["oldPodSub"], [ON[2]!.x + 0.1, ON[2]!.y + 1.2, LONG.h], [-10, 90]);

  // Who acts: the kubelet, or the kernel when the kubelet is too late.
  actors.set("kubelet", resource(root, { kind: "node", at: KUBELET, size: KUBELET, icon: "kubelet" }));
  text("name-watches", "kubelet", ["watches"], above(KUBELET), [-20, -40]);
  text("name-acts", "kubelet", ["acts"], above(KUBELET), [-20, -40]);
  actors.set("kernel", layer(root, { at: KERNEL, size: KERNEL }));
  text("name-kernel", "kernel", ["kernelSub"], above(KERNEL), [-20, -50]);
  call("looks", point(2.9, -3), point(1.5, 0.2, LONG.h));
  call("takes", point(3.4, -2.8), point(3.2, 0.8, LONG.h + 0.8));
  seal("stamp-pressure", "pressure", point(-4, -5.8));
  seal("stamp-evicted", "evicted", point(5.6, 4.2));
  seal("stamp-killed", "killed", point(5.6, 4.2));

  // Three Pods, and the request of the two that made one.
  request("need-b", square(ROW[1]!, 1.8, 1.6));
  request("need-c", square(ROW[2]!, 0, 2.8));
  (["a", "b", "c"] as const).forEach((id, i) => make(id, seen(ROW[i]!, i === 1 ? 1.8 : 0, POD)));
  const over = (i: number) => above(seen(ROW[i]!, 0, POD));
  text("name-a", "one", ["oneSub"], over(0), [-4, -80]);
  text("name-b", "two", ["twoSub"], [seen(0, 1.8, POD).x + 1, seen(0, 1.8, POD).y + 1.1, 0], [-10, 90]);
  text("name-c", "three", ["threeSub"], over(2), [-4, -80]);

  // Swap: a part of the disk, used as slow memory.
  call("to-swap", point(-3.4, 1.6, LONG.h), point(-4.4, 3.5));
  actors.set("swap", resource(root, { kind: "storage", at: SWAP, size: SWAP, icon: "vol" }));
  text("name-swap", "swap", ["swapSub"], below(SWAP), [30, 20]);
  text("name-may", "mayUse", ["mayUseSub"], above(ON[1]!), [30, -80]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: MemoryState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: MemoryState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<MemoryState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<MemoryState>({ view }) };
