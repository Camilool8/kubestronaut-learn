import { caption, card, floor, layer, link, lit, pod, podStatus, region, resource, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { svgEl } from "../../../engine/shapes";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 9.6 scene: node-1 from the inside. It has two halves, each with four CPUs and its own memory. First all Pods share the CPUs, then the Pod
 * trader gets two of its own, with memory far away and then near. Last, a Pod that finds no half with room.
 */
export interface CoreState {
  picture: "shared" | "own" | "halves" | "near" | "refused";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  shared: { picture: "shared" },
  own: { picture: "own" },
  halves: { picture: "halves" },
  near: { picture: "near" },
  refused: { picture: "refused" },
  recap: { picture: "near" },
} satisfies Record<string, CoreState>;

type Picture = CoreState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  shared: ["node", "name-node", "cores-own", "cores-left", "cores-right", "pod-trader", "name-any", "runs", "name-cpus"],
  own: ["node", "name-node", "fence", "cores-own", "cores-left", "cores-right", "pod-trader", "name-trader", "runs-own", "name-own"],
  halves: ["node", "half-0", "half-1", "name-0", "name-1", "fence", "cores-own", "cores-left", "cores-right", "memory-0", "memory-1", "far", "name-far"],
  near: ["node", "half-0", "half-1", "name-0", "name-1", "fence", "cores-own", "cores-left", "cores-right", "memory-0", "memory-1", "close", "name-near"],
  refused: ["node", "half-0", "half-1", "free-0", "free-1", "cores-own", "cores-left", "cores-right", "pod-second", "name-second", "name-free-0", "name-free-1", "stamp-no"],
};
const LIGHTS: Record<Picture, string> = { shared: "pod-trader", own: "fence", halves: "far", near: "fence", refused: "pod-second" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const POD = { w: 1.05, d: 1.25, h: 1 };
/** The node, a long plate down the x axis, with a half on each side. */
const NODE = seen(0, 1.2, { w: 8.8, d: 4, h: 0.3 });
const HALVES = [0, 1].map((i): Box => ({ x: NODE.x + 0.25 + i * 4.2, y: NODE.y + 0.25, z: NODE.h, w: 4.1, d: 3.5, h: 0 }));
/** The four CPUs of a half, in two columns, and its memory beside them. */
const cores = (h: Box): Pt3[] => [0, 1].flatMap((c) => [0, 1].map((r): Pt3 => [h.x + 0.3 + c * 1.3, h.y + 0.3 + r * 1.3, NODE.h]));
const LEFT = cores(HALVES[0]!);
const RIGHT = cores(HALVES[1]!);
const MEMORY = HALVES.map((h): Box => ({ x: h.x + 2.95, y: h.y + 0.3, z: NODE.h, w: 0.9, d: 2.3, h: 0.25 }));
/** Around the front row of the left half: the two CPUs of the Pod trader. */
const FENCE: Box = { x: LEFT[1]![0] - 0.17, y: LEFT[1]![1] - 0.17, z: NODE.h, w: 2.64, d: 1.34, h: 0 };
const TRADER = seen(3, -4.2, POD);
const around = ([x, y, z]: Pt3): Box => ({ x: x - 0.17, y: y - 0.17, z, w: 1.34, d: 1.34, h: 0 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["trader", "anywhere", "needs", "cpus", "cpusSub", "rest", "own", "ownSub", "numa0", "numa1", "far", "farSub", "near", "nearSub", "second", "one", "refused", "node"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });
  const call = (id: string, from: Pt3, to: Pt3) => actors.set(id, link(root, from, to, { style: "call", cls: "link" }));
  const text = (id: string, title: LabelKey, sub: LabelKey[], anchor: Pt3, offset: Offset) => actors.set(id, caption(root, { title: label(title), ...(sub.length ? { sub: sub.map(label) } : {}), anchor, offset }));
  const above = (b: Box): Pt3 => [b.x + 0.1, b.y + 0.1, b.z + b.h];
  const make = (id: string, b: Box) => actors.set(`pod-${id}`, pod(root, { kind: "pod", at: b, size: b, id }));
  /** What a Pod asks for: the ground it stands on. */
  const request = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, fill: true }));
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  actors.set("node", resource(root, { kind: "node", at: NODE, size: NODE }));
  text("name-node", "node", [], [NODE.x + NODE.w, NODE.y + NODE.d, 0], [20, 40]);
  HALVES.forEach((b, i) => actors.set(`half-${i}`, region(root, { at: b, size: b, thin: true })));
  text("name-0", "numa0", [], [HALVES[0]!.x + 0.1, HALVES[0]!.y + 3.3, NODE.h], [-10, 80]);
  text("name-1", "numa1", [], [HALVES[1]!.x + 1.6, HALVES[1]!.y + 3.5, NODE.h], [-20, 80]);
  request("fence", FENCE);
  request("free-0", around(LEFT[0]!));
  request("free-1", around(RIGHT[0]!));
  const chips = (id: string, at: Pt3[]) => {
    const g = svgEl(root, "g", { class: "cores" });
    at.forEach(([x, y, z]) => card(g, { sign: "cpu", at: { x, y, z } }));
    actors.set(id, g);
  };
  chips("cores-left", [LEFT[0]!, LEFT[2]!]);
  chips("cores-own", [LEFT[1]!, LEFT[3]!]);
  chips("cores-right", RIGHT);
  MEMORY.forEach((b, i) => actors.set(`memory-${i}`, layer(root, { at: b, size: b })));
  // From the two CPUs, along the front of the node, to a memory.
  const front = NODE.y + NODE.d - 0.5;
  const reach = (id: string, b: Box) => {
    const x = b.x + b.w / 2;
    const from = FENCE.x + 1.3;
    actors.set(id, link(root, [from, FENCE.y + FENCE.d + 0.05, NODE.h], [x, b.y + b.d + 0.1, NODE.h], { style: "call", via: [[from, front, NODE.h], [x, front, NODE.h]], cls: "link" }));
  };
  reach("far", MEMORY[1]!);
  reach("close", MEMORY[0]!);
  text("name-far", "far", ["farSub"], [MEMORY[1]!.x + 0.8, MEMORY[1]!.y + 0.1, NODE.h + 0.25], [20, -110]);
  text("name-near", "near", ["nearSub"], [MEMORY[0]!.x + 0.8, MEMORY[0]!.y + 0.1, NODE.h + 0.25], [20, -110]);

  // The Pod, and the CPUs it runs on.
  make("trader", TRADER);
  text("name-any", "trader", ["anywhere"], above(TRADER), [-20, -40]);
  text("name-trader", "trader", ["needs"], above(TRADER), [-20, -40]);
  call("runs", point(1.9, -3.4), [LEFT[2]![0] + 1.1, LEFT[2]![1] + 0.2, NODE.h]);
  call("runs-own", point(1.9, -3.2), [LEFT[3]![0] + 1.25, LEFT[3]![1] + 0.3, NODE.h]);
  text("name-cpus", "cpus", ["cpusSub"], [LEFT[1]![0] + 0.1, LEFT[1]![1] + 0.9, NODE.h + 0.1], [-20, 100]);
  text("name-own", "own", ["ownSub"], [FENCE.x + 0.1, FENCE.y + FENCE.d, NODE.h], [-20, 100]);
  make("second", TRADER);
  text("name-second", "second", ["needs"], above(TRADER), [-20, -40]);
  text("name-free-0", "one", [], [LEFT[0]![0] - 0.1, LEFT[0]![1] + 0.1, NODE.h], [-40, -80]);
  text("name-free-1", "one", [], [RIGHT[0]![0] + 1.1, RIGHT[0]![1], NODE.h], [60, -90]);
  seal("stamp-no", "refused", point(-4.2, 4.8));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: CoreState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: CoreState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<CoreState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<CoreState>({ view }) };
