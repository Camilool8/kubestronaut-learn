import { caption, card, floor, glyph, link, lit, pod, podStatus, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note, slotsGlyph } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 9.7 scene: two nodes, each with a graphics card (a chip card), one small and one big. First a Pod can only ask for a number. Then the nodes
 * describe their cards in sheets, a claim says what is needed, the scheduler finds the card that fits, and a second Pod shares it.
 */
export interface DeviceState {
  picture: "count" | "slices" | "claim" | "fits" | "share";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  count: { picture: "count" },
  slices: { picture: "slices" },
  claim: { picture: "claim" },
  fits: { picture: "fits" },
  share: { picture: "share" },
  recap: { picture: "fits" },
} satisfies Record<string, DeviceState>;

type Picture = DeviceState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  count: ["node-1", "node-2", "name-node-1", "name-node-2", "gpu-1", "gpu-2", "name-gpu-1", "name-gpu-2", "pod-wants", "name-wants", "to-1", "to-2", "stamp-which"],
  slices: ["node-1", "node-2", "name-gpu-low-1", "name-gpu-low-2", "gpu-1", "gpu-2", "up-1", "up-2", "slice-1", "slice-2", "name-slices", "api", "name-api"],
  claim: ["node-1", "node-2", "name-gpu-low-1", "name-gpu-low-2", "gpu-1", "gpu-2", "claim", "name-claim", "class", "name-class", "to-class", "to-2"],
  fits: ["node-1", "node-2", "gpu-1", "gpu-2", "name-gpu-low-1", "name-gpu-low-2", "scheduler", "name-scheduler", "to-2", "pod-train", "name-train"],
  share: ["node-1", "node-2", "gpu-1", "gpu-2", "name-gpu-low-1", "name-gpu-low-2", "claim-mid", "name-claim-mid", "to-2", "pod-train", "name-train", "pod-test", "name-test"],
};
const LIGHTS: Record<Picture, string> = { count: "pod-wants", slices: "slice-2", claim: "claim", fits: "gpu-2", share: "claim-mid" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const POD = { w: 1.05, d: 1.25, h: 1 };
const PAPER = note(1.5);
const sheet = (across: number, down: number): Box => seen(across, down, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const NODES = [seen(-4, 2.6, { w: 4, d: 4, h: 0.35 }), seen(4, 2.6, { w: 4, d: 4, h: 0.35 })];
const GPU = [seen(-4, 2.6, { w: 1, d: 1, h: 0.1 }, 0.35), seen(3.8, 3.6, { w: 1, d: 1, h: 0.1 }, 0.35)];
/** What asks or decides stands behind the nodes. */
const TOP = seen(0, -4, { w: 1.7, d: 1.7, h: 0.9 });
const WANTS = seen(0, -3.4, POD);
const SLICES = [sheet(-3.8, -1.6), sheet(3.8, -1.6)];
const CLAIM = sheet(0, -3);
const CLASS = sheet(-4.6, -3);
const TRAIN = seen(5.5, 2.7, POD, 0.35);
const TEST = seen(4.1, 0.9, POD, 0.35);

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["train", "one", "node1", "node2", "small", "smallSub", "big", "bigSub", "which", "api", "slice", "sliceSub", "claim", "claimSub", "cls", "clsSub", "sched", "runs", "other", "same"] as const;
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
  NODES.forEach((b, i) => actors.set(`node-${i + 1}`, resource(root, { kind: "node", at: b, size: b, icon: { id: "node", at: { x: 0.15, y: 3.2 }, size: 0.6 } })));
  text("name-node-1", "node1", [], below(NODES[0]!), [-20, 34]);
  text("name-node-2", "node2", [], below(NODES[1]!), [20, 34]);

  // A Pod that asks for a number, and the two graphics cards.
  call("to-1", point(-0.9, -2.4), point(-3.2, 1.5, 0.35));
  call("to-2", point(0.9, -2.4), point(3.4, 2.5, 0.35));
  GPU.forEach((b, i) => actors.set(`gpu-${i + 1}`, card(root, { sign: "cpu", at: b })));
  const over = (b: Box): Pt3 => [b.x + 0.1, b.y + 0.9, 0.45];
  const right = (b: Box): Pt3 => [b.x + 0.9, b.y + 0.1, 0.45];
  text("name-gpu-1", "small", ["smallSub"], over(GPU[0]!), [-60, -120]);
  text("name-gpu-2", "big", ["bigSub"], right(GPU[1]!), [40, -140]);
  text("name-gpu-low-1", "small", ["smallSub"], [GPU[0]!.x + 0.9, GPU[0]!.y + 0.9, 0.45], [-10, 120]);
  text("name-gpu-low-2", "big", ["bigSub"], [GPU[1]!.x + 0.9, GPU[1]!.y + 0.9, 0.45], [10, 90]);
  make("wants", WANTS);
  text("name-wants", "train", ["one"], above(WANTS), [-20, -50]);
  seal("stamp-which", "which", point(0, 5.4));

  // The sheets that describe the cards, on their way to the API server.
  actors.set("api", resource(root, { kind: "control-plane", at: TOP, size: TOP, icon: "api" }));
  text("name-api", "api", [], above(TOP), [-20, -40]);
  call("up-1", point(-2.6, -2.2), point(-1.3, -3.2));
  call("up-2", point(2.6, -2.2), point(1.3, -3.2));
  SLICES.forEach((b, i) => paper(`slice-${i + 1}`, b));
  text("name-slices", "slice", ["sliceSub"], [SLICES[1]!.x + 0.2, SLICES[1]!.y + 0.2, 0.1], [30, -60]);

  // The claim, its class, and the scheduler that finds a card.
  call("to-class", point(-1.3, -3), point(-3.2, -3));
  paper("claim", CLAIM);
  text("name-claim", "claim", ["claimSub"], [CLAIM.x + 0.2, CLAIM.y + 0.2, 0.1], [40, -60]);
  paper("class", CLASS);
  text("name-class", "cls", ["clsSub"], [CLASS.x + 0.2, CLASS.y + 0.2, 0.1], [-10, -60]);
  const brain = resource(root, { kind: "control-plane", at: TOP, size: TOP });
  glyph(brain, slotsGlyph(1.1), { x: TOP.x + 0.3, y: TOP.y + 0.3, z: TOP.h });
  actors.set("scheduler", brain);
  text("name-scheduler", "sched", [], above(TOP), [-20, -40]);
  text("name-train", "runs", [], above(TRAIN), [30, -110]);
  make("test", TEST);
  make("train", TRAIN);
  text("name-test", "other", [], above(TEST), [-10, -110]);
  paper("claim-mid", CLAIM);
  text("name-claim-mid", "claim", ["same"], [CLAIM.x + 0.2, CLAIM.y + 0.2, 0.1], [-30, -60]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: DeviceState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: DeviceState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<DeviceState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<DeviceState>({ view }) };
