import { caption, card, floor, link, lit, pod, podStatus, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 19.2 scene: a node with two graphics cards that says nothing about them, a plugin that counts them, and Pods that
 * ask for one. At the end, two ways to share a card, and the question that a number cannot answer.
 */
export interface CountState {
  picture: "blind" | "plugin" | "ask" | "alone" | "share" | "which";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  blind: { picture: "blind" },
  plugin: { picture: "plugin" },
  ask: { picture: "ask" },
  alone: { picture: "alone" },
  share: { picture: "share" },
  which: { picture: "which" },
  recap: { picture: "ask" },
} satisfies Record<string, CountState>;

type Picture = CountState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  blind: ["node", "gpu-1", "gpu-2", "sheet", "tells", "name-node", "name-says"],
  plugin: ["node", "gpu-1", "gpu-2", "pod-plug", "sheet", "tells", "name-plug", "name-now"],
  ask: ["node", "gpu-1", "gpu-2", "pod-plug", "pod-infer", "goes", "name-infer", "name-plug"],
  alone: ["node", "gpu-1", "gpu-2", "pod-one", "pod-two", "pod-three", "name-own", "name-third"],
  share: ["left", "right", "gpu-3", "parts", "pod-3", "pod-4", "pod-5", "pod-6", "name-time", "name-mig"],
  which: ["left", "right", "gpu-3", "gpu-4", "pod-w", "to-1", "to-2", "stamp-which", "name-infer-w", "name-small", "name-big"],
};
const LIGHTS: Record<Picture, string> = { blind: "sheet", plugin: "pod-plug", ask: "pod-infer", alone: "pod-three", share: "parts", which: "pod-w" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.8);
const at = (across: number, down: number, z = 0): Box => seen(across, down, { w: PAPER.w, d: PAPER.d, h: 0.1 }, z);
const LOW = 0.3;
const POD = { w: 1.1, d: 1.25, h: 1.05 };
const GPU = { w: 1, d: 1, h: 0.1 };
const NODE = seen(-2.6, 0.8, { w: 5, d: 5, h: LOW });
const CARDS = [seen(-4, 1.4, GPU, LOW), seen(-1.2, 1.4, GPU, LOW)];
const PLUG = seen(-2.6, -0.9, POD, LOW);
const PAIR = [seen(-3.8, 1.6, { w: 3.8, d: 3.8, h: LOW }), seen(3.8, 1.6, { w: 3.8, d: 3.8, h: LOW })] as const;
const OUTSIDE = seen(4.6, 0.8, POD);
const WANTS = seen(0, -2.7, POD);

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["node", "nodeSub", "says", "saysSub", "plug", "now", "nowSub", "infer", "inferSub", "own", "third", "thirdSub", "time", "timeSub", "mig", "migSub", "small", "big", "which"] as const;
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
  const make = (id: string, b: Box, kind: "pod" | "pod-alt" = "pod") => actors.set(`pod-${id}`, pod(root, { kind, at: b, size: b, id }));
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  const plate = (id: string, b: Box) => actors.set(id, resource(root, { kind: "node", at: b, size: b }));
  /** A graphics card: a chip card, as in lesson 9.7. */
  const gpu = (id: string, b: Box) => actors.set(id, card(root, { sign: "cpu", at: b }));
  // A node, its cards, and what it tells the cluster.
  plate("node", NODE);
  CARDS.forEach((b, i) => gpu(`gpu-${i + 1}`, b));
  make("plug", PLUG);
  paper("sheet", at(4.4, -0.6));
  call("tells", point(0.6, -0.6), point(2.6, -0.6));
  text("name-node", "node", ["nodeSub"], below(NODE), [-20, 30]);
  text("name-says", "says", ["saysSub"], above(at(4.4, -0.6)), [-10, -60]);
  text("name-now", "now", ["nowSub"], below(at(4.4, -0.6)), [-30, 70]);
  text("name-plug", "plug", [], above(PLUG), [-10, -50]);

  // A Pod that asks for one.
  make("infer", OUTSIDE);
  call("goes", point(3.2, 0.8), point(1.2, 0.8));
  text("name-infer", "infer", ["inferSub"], below(OUTSIDE), [-40, 60]);

  // Two Pods have the two cards, and a third one waits.
  make("one", seen(-4, -0.5, POD, LOW));
  make("two", seen(-1.2, -0.5, POD, LOW));
  make("three", OUTSIDE);
  text("name-own", "own", [], above(seen(-4, -0.5, POD, LOW)), [10, -60]);
  text("name-third", "third", ["thirdSub"], below(OUTSIDE), [-20, 60]);

  // Two ways to share, and two cards that differ.
  plate("left", PAIR[0]);
  plate("right", PAIR[1]);
  gpu("gpu-3", seen(-3.8, 2.7, GPU, LOW));
  gpu("gpu-4", seen(3.8, 2.7, GPU, LOW));
  const PART = { w: 0.44, d: 1, h: 0.1 };
  const half = (parent: SVGGElement, x: number) => resource(parent, { kind: "chip", at: { ...seen(3.8, 2.7, GPU, LOW), x: seen(3.8, 2.7, GPU).x + x }, size: PART });
  const parts = half(root, 0);
  half(parts, 0.56);
  actors.set("parts", parts);
  [-4.9, -2.7, 2.7, 4.9].forEach((x, i) => make(String(i + 3), seen(x, 0.7, POD, LOW)));
  text("name-time", "time", ["timeSub"], below(PAIR[0]), [-20, 30]);
  text("name-mig", "mig", ["migSub"], below(PAIR[1]), [-10, 30]);
  make("w", WANTS);
  call("to-1", point(-1, -2.2), point(-3, 0));
  call("to-2", point(1, -2.2), point(3, 0));
  seal("stamp-which", "which", point(0, 1.6));
  text("name-infer-w", "infer", ["inferSub"], above(WANTS), [10, -36]);
  text("name-small", "small", [], below(PAIR[0]), [-20, 30]);
  text("name-big", "big", [], below(PAIR[1]), [-10, 30]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: CountState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: CountState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, id === "pod-infer" || id === "pod-three" || id === "pod-w" ? "starting" : "ready");
  }
}

export const scene: SceneScript<CountState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<CountState>({ view }) };
