import { caption, floor, glyph, link, lit, pod, podStatus, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note, slotsGlyph } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 10.5 scene: one full node with four Pods of batch, and the Pod checkout behind it. A PriorityClass gives checkout a number, it goes first in the
 * line, and one batch Pod makes room. Then the three ways in which a Pod is removed.
 */
export interface RankState {
  picture: "full" | "number" | "line" | "room" | "runs" | "ways";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  full: { picture: "full" },
  number: { picture: "number" },
  line: { picture: "line" },
  room: { picture: "room" },
  runs: { picture: "runs" },
  ways: { picture: "ways" },
  recap: { picture: "runs" },
} satisfies Record<string, RankState>;

type Picture = RankState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  full: ["node", "pod-b1", "pod-b2", "pod-b3", "pod-b4", "pod-co", "name-co-waits", "stamp-pending", "name-node-full"],
  number: ["node", "pod-b1", "pod-b2", "pod-b3", "pod-b4", "pod-co", "name-co-num", "class", "gives", "name-class", "name-batch"],
  line: ["node", "pod-b1", "pod-b2", "pod-b3", "pod-b4", "pod-co", "name-co-first", "pod-other", "name-other", "name-node-full"],
  room: ["node", "pod-b1", "pod-b2", "pod-b3", "no-b4", "name-out", "pod-co", "name-co", "stamp-preempted", "name-node"],
  runs: ["node", "pod-b1", "pod-b2", "pod-b3", "pod-co-in", "name-co-in", "name-batch"],
  ways: ["node", "pod-b1", "pod-b2", "pod-b3", "no-b4", "scheduler", "kubelet", "api", "from-1", "from-2", "from-3", "name-sched", "name-kubelet", "name-api"],
};
const LIGHTS: Record<Picture, string> = { full: "pod-co", number: "class", line: "pod-co", room: "no-b4", runs: "pod-co-in", ways: "no-b4" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const POD = { w: 0.95, d: 1.1, h: 0.95 };
const PAPER = note(1.3);
const NODE = seen(0, 2, { w: 3.1, d: 3, h: 0.22 });
/** Place `i` (0 to 3) on the node: back, right, left, front. The Pod at the back is the one that leaves. */
const place = (i: number): Box => ({ x: NODE.x + 0.4 + (i % 2) * 1.35, y: NODE.y + 0.3 + Math.floor(i / 2) * 1.35, z: NODE.h, ...POD });
const [OUT, B1, B2, B3] = [place(0), place(1), place(2), place(3)];
const WAIT = seen(0, -4.4, POD);
const NEXT = seen(3.4, -4.4, POD);
const CLASS = seen(-4.6, -4.2, { w: PAPER.w, d: PAPER.d, h: 0.12 });
const WAYS = [-5, 0, 5].map((x) => seen(x, -5.2, { w: 1.3, d: 1.3, h: 0.7 }));

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["node", "full", "co", "waits", "num", "batch", "batch1", "zero", "pc", "pcSub", "first", "other", "second", "pending", "out", "preempted", "runs", "pdb", "never", "neverSub", "sched", "kubelet", "api"] as const;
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
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  actors.set("node", resource(root, { kind: "node", at: NODE, size: NODE }));
  text("name-node", "node", [], below(NODE), [30, 50]);
  text("name-node-full", "node", ["full"], below(NODE), [30, 50]);
  text("name-batch", "batch", ["zero"], [B2.x + 0.1, B2.y + B2.d, B2.z + 0.3], [-60, 60]);
  gone("no-b4", OUT);
  make("b4", OUT);
  make("co-in", OUT);
  make("b1", B1);
  make("b2", B2);
  make("b3", B3);
  text("name-out", "batch1", ["out"], [OUT.x + OUT.w, OUT.y + 0.1, OUT.z + OUT.h], [60, -40]);
  text("name-co-in", "co", ["runs"], above(OUT), [40, -80]);
  seal("stamp-preempted", "preempted", point(4.6, 1));

  // The Pod that waits, its number, and who is behind it.
  make("co", WAIT);
  text("name-co", "co", [], above(WAIT), [-20, -50]);
  text("name-co-waits", "co", ["waits"], above(WAIT), [-20, -50]);
  text("name-co-num", "co", ["num"], above(WAIT), [30, -50]);
  text("name-co-first", "co", ["first"], above(WAIT), [-20, -50]);
  seal("stamp-pending", "pending", point(3.6, -4.6));
  paper("class", CLASS);
  text("name-class", "pc", ["pcSub"], above(CLASS), [-10, -60]);
  call("gives", point(-3.2, -4.3), point(-1.3, -4.4));
  make("other", NEXT);
  text("name-other", "other", ["second"], above(NEXT), [30, -50]);

  // Three ways to remove a Pod.
  const brain = resource(root, { kind: "control-plane", at: WAYS[0]!, size: WAYS[0]! });
  glyph(brain, slotsGlyph(1), { x: WAYS[0]!.x + 0.15, y: WAYS[0]!.y + 0.15, z: WAYS[0]!.h });
  actors.set("scheduler", brain);
  actors.set("kubelet", resource(root, { kind: "node", at: WAYS[1]!, size: WAYS[1]!, icon: { id: "kubelet", at: { x: 0.15, y: 0.15 }, size: 1 } }));
  actors.set("api", resource(root, { kind: "control-plane", at: WAYS[2]!, size: WAYS[2]!, icon: { id: "api", at: { x: 0.15, y: 0.15 }, size: 1 } }));
  text("name-sched", "sched", [], above(WAYS[0]!), [-20, -50]);
  text("name-kubelet", "kubelet", [], above(WAYS[1]!), [-20, -50]);
  text("name-api", "api", [], above(WAYS[2]!), [20, -50]);
  call("from-1", point(-3.8, -4), point(-1.1, -1.5, 0.6));
  call("from-2", point(0, -3.5), point(0, -1.8, 0.6));
  call("from-3", point(3.8, -4), point(1.1, -1.5, 0.6));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: RankState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: RankState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<RankState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<RankState>({ view }) };
