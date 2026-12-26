import { app, caption, container, floor, laptop, link, lit, pod, podStatus, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { disc, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 15.1 scene: a node with an open Pod. What its container prints goes into a file on the node, and kubectl reads that file.
 * Then a restart, a sidecar, a deleted Pod, and an agent that sends the logs to a store.
 */
export interface LogState {
  picture: "out" | "read" | "before" | "sidecar" | "gone" | "collect";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  out: { picture: "out" },
  read: { picture: "read" },
  before: { picture: "before" },
  sidecar: { picture: "sidecar" },
  gone: { picture: "gone" },
  collect: { picture: "collect" },
  recap: { picture: "collect" },
} satisfies Record<string, LogState>;

type Picture = LogState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  out: ["node", "pod-web", "app", "prints", "file", "name-app", "name-file"],
  read: ["node", "pod-web", "app", "prints", "file", "laptop", "reads", "name-you"],
  before: ["node", "pod-web", "app", "prints-2", "file", "file-2", "name-one", "name-two"],
  sidecar: ["node", "pod-web", "app", "side", "own", "prints", "file", "name-side", "name-own"],
  gone: ["node", "no-pod", "laptop", "stamp-nope", "name-no"],
  collect: ["node", "pod-web", "app", "prints", "file", "agent", "takes", "store", "sends", "name-agent", "name-store"],
};
const LIGHTS: Record<Picture, string> = { out: "file", read: "laptop", before: "file", sidecar: "side", gone: "no-pod", collect: "agent" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PLATE = 0.3;
const SLAB = 0.25;
const TOP = PLATE + SLAB;
const PAPER = note(1.2);
const SMALL = note(0.8);
const NODE = seen(-2.6, 0, { w: 5, d: 5, h: PLATE });
const POD = seen(-4.3, -0.4, { w: 2.7, d: 2.7, h: SLAB }, PLATE);
const BOX = { w: 0.95, d: 0.95, h: 0.75 };
const APP = seen(-5.2, 0.1, BOX, TOP);
const SIDE = seen(-3.4, 0.1, BOX, TOP);
const OWN = seen(-4.3, 1.3, { w: SMALL.w, d: SMALL.d, h: 0.08 }, TOP);
const FILE = seen(0.3, -0.5, { w: PAPER.w, d: PAPER.d, h: 0.1 }, PLATE);
const NEXT = seen(-1.1, 1.6, { w: PAPER.w, d: PAPER.d, h: 0.1 }, PLATE);
const AGENT = seen(-1.7, 2.4, { w: 1.1, d: 1.1, h: 0.6 }, PLATE);
const LAPTOP = seen(5.2, 0, { w: 2, d: 2, h: 0.2 });
const STORE = seen(5.4, 0.6, { w: 1.9, d: 1.9, h: 1.1 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["app", "appSub", "file", "fileSub", "you", "youSub", "one", "oneSub", "two", "twoSub", "side", "sideSub", "own", "ownSub", "nope", "no", "noSub", "agent", "agentSub", "store", "storeSub"] as const;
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
  const gone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "ghost", at: b, size: b }));
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  const box = (id: string, b: Box) => actors.set(id, container(root, { at: b, size: b, cls: "container" }));
  // The node, the open Pod, and the file.
  actors.set("node", resource(root, { kind: "node", at: NODE, size: NODE }));
  actors.set("pod-web", pod(root, { kind: "pod", at: POD, size: POD, icon: { at: { x: 0.2, y: 0.2 }, size: 0.75 } }));
  gone("no-pod", POD);
  box("app", APP);
  box("side", SIDE);
  actors.set("own", solid(root, { kind: "chip", cls: "chip", at: OWN, h: OWN.h, shape: SMALL, marks: SMALL.marks }));
  paper("file", FILE);
  paper("file-2", NEXT);
  call("prints", point(-1.8, -0.5, PLATE), point(-0.7, -0.5, PLATE));
  call("prints-2", point(-2.7, 0.9, PLATE), point(-2, 1.4, PLATE));
  text("name-app", "app", ["appSub"], above(APP), [-10, -60]);
  text("name-file", "file", ["fileSub"], above(FILE), [20, -60]);
  text("name-one", "one", ["oneSub"], above(FILE), [20, -60]);
  text("name-two", "two", ["twoSub"], below(NEXT), [30, 60]);
  text("name-side", "side", ["sideSub"], above(SIDE), [10, -70]);
  text("name-own", "own", ["ownSub"], below(OWN), [-20, 80]);
  text("name-no", "no", ["noSub"], [POD.x + 0.1, POD.y + 0.1, TOP], [-10, -60]);

  // Who reads the file.
  actors.set("laptop", laptop(root, { at: LAPTOP, size: LAPTOP }));
  call("reads", point(1.6, -0.3), point(3.4, -0.3));
  text("name-you", "you", ["youSub"], [LAPTOP.x + LAPTOP.w - 0.1, LAPTOP.y + LAPTOP.d - 0.1, 0], [-10, 50]);
  seal("stamp-nope", "nope", point(3.2, 2.4));
  actors.set("agent", app(root, { at: AGENT, size: AGENT }));
  call("takes", point(-0.2, 0.6, PLATE), point(-0.9, 1.5, PLATE));
  actors.set("store", solid(root, { kind: "app", cls: "store", at: STORE, h: STORE.h, shape: { ring: disc(STORE.w), w: STORE.w, d: STORE.d }, bands: [STORE.h * 0.34, STORE.h * 0.68] }));
  call("sends", point(-0.4, 2.2), point(3.6, 1.2));
  text("name-agent", "agent", ["agentSub"], below(AGENT), [-10, 60]);
  text("name-store", "store", ["storeSub"], [STORE.x + 0.4, STORE.y + 0.4, STORE.h], [10, -50]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: LogState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: LogState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<LogState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<LogState>({ view }) };
