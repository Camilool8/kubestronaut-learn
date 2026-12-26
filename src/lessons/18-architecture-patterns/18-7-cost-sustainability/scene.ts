import { caption, floor, lit, pod, podStatus, region, resource, timeline, timelineTo } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 18.7 scene: nodes, and the ground that Pods ask for on them, as in chapter 9. First where the money goes,
 * then what makes it less, and at the end the same question for energy.
 */
export interface CostState {
  picture: "bill" | "full" | "gap" | "who" | "save" | "spot" | "energy";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  bill: { picture: "bill" },
  full: { picture: "full" },
  gap: { picture: "gap" },
  who: { picture: "who" },
  save: { picture: "save" },
  spot: { picture: "spot" },
  energy: { picture: "energy" },
  recap: { picture: "save" },
} satisfies Record<string, CostState>;

type Picture = CostState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  bill: ["node-1", "node-2", "node-3", "pod-1", "pod-2", "name-nodes"],
  full: ["wide", "ask-1", "ask-2", "ask-3", "ask-4", "name-cap"],
  gap: ["wide", "ask-1", "ask-2", "ask-3", "ask-4", "pod-a", "pod-b", "pod-c", "pod-d", "name-asks", "name-uses"],
  who: ["t-1", "t-2", "t-3", "name-ta", "name-tb", "name-idle"],
  save: ["wide-l", "s-1", "s-2", "s-3", "s-4", "pod-e", "pod-f", "pod-g", "pod-h", "no-node", "name-small", "name-less"],
  spot: ["left", "right", "r-1", "r-2", "pod-w", "pod-j", "name-web", "name-batch", "name-safe", "name-spot"],
  energy: ["day", "no-job", "pod-job", "name-eve", "name-noon", "name-job"],
};
const LIGHTS: Record<Picture, string> = { bill: "node-3", full: "wide", gap: "ask-1", who: "t-3", save: "no-node", spot: "right", energy: "pod-job" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const LOW = 0.3;
const NODE = { w: 2.6, d: 2.6, h: LOW };
const ACROSS = [-4.8, 0, 4.8] as const;
const NODES = ACROSS.map((x) => seen(x, 0, NODE));
const POD = { w: 1.1, d: 1.25, h: 1.05 };
const MINI = { w: 0.75, d: 0.85, h: 0.75 };
/** Two by two on a node, seen from above. */
const four = (b: Box, size: number, gap: number): Box[] => [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => ({ x: b.x + gap + i! * (size + gap), y: b.y + gap + j! * (size + gap), z: LOW, w: size, d: size, h: 0 }));
const WIDE = seen(0, 0, { w: 5.2, d: 5.2, h: LOW });
const ASKED = four(WIDE, 2.3, 0.2);
const LEFT = seen(-3, 0, { w: 3.6, d: 3.6, h: LOW });
const LESS = four(LEFT, 1.4, 0.26);
const PAIR = [seen(-3.6, 0, { w: 3, d: 3, h: LOW }), seen(3.6, 0, { w: 3, d: 3, h: LOW })] as const;
const inside = (b: Box): Box => ({ x: b.x + (b.w - MINI.w) / 2, y: b.y + (b.d - MINI.d) / 2, z: LOW, ...MINI });
const BAR = seen(0, 0.8, { w: 8, d: 0.34, h: 0.1 });
const [NOON, EVENING] = [2, 6];
const over = (x: number): Box => ({ x: BAR.x + x - 1.2, y: BAR.y - 1.9, z: 0, ...POD });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["nodes", "nodesSub", "cap", "capSub", "asks", "uses", "ta", "tb", "idle", "small", "smallSub", "less", "lessSub", "spot", "spotSub", "batch", "batchSub", "safe", "web", "eve", "eveSub", "noon", "noonSub", "job", "jobSub"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });
  const text = (id: string, title: LabelKey, sub: LabelKey[], anchor: Pt3, offset: Offset) => actors.set(id, caption(root, { title: label(title), ...(sub.length ? { sub: sub.map(label) } : {}), anchor, offset }));
  const above = (b: Box): Pt3 => [b.x + 0.1, b.y + 0.1, b.z + b.h];
  const below = (b: Box): Pt3 => [b.x + b.w - 0.1, b.y + b.d - 0.1, b.z];
  const make = (id: string, b: Box, kind: "pod" | "pod-alt" = "pod") => actors.set(`pod-${id}`, pod(root, { kind, at: b, size: b, id }));
  const gone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "ghost", at: b, size: b }));
  /** What a Pod asks for: the ground it stands on. */
  const request = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, fill: true }));
  const stone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "chip", at: b, size: b }));
  const plate = (id: string, b: Box) => actors.set(id, resource(root, { kind: "node", at: b, size: b }));
  // The nodes that you pay for.
  NODES.forEach((b, i) => plate(`node-${i + 1}`, b));
  make("1", seen(-4.8, 0, POD, LOW));
  make("2", seen(0, 0, POD, LOW));
  text("name-nodes", "nodes", ["nodesSub"], below(NODES[1]!), [-20, 60]);

  // What the Pods ask for, and what they use.
  plate("wide", WIDE);
  ASKED.forEach((b, i) => request(`ask-${i + 1}`, b));
  ASKED.forEach((b, i) => make(["a", "b", "c", "d"][i]!, inside(b)));
  text("name-cap", "cap", ["capSub"], below(WIDE), [-20, 40]);
  text("name-asks", "asks", [], [ASKED[3]!.x + ASKED[3]!.w - 0.2, ASKED[3]!.y + ASKED[3]!.d - 0.2, LOW], [20, 60]);
  text("name-uses", "uses", [], above(inside(ASKED[0]!)), [-20, -60]);

  // Who asked for how much.
  const share = (id: string, across: number, h: number) => stone(id, seen(across, 0, { w: 1.7, d: 1.7, h }));
  share("t-1", -4, 2);
  share("t-2", 0, 1.1);
  share("t-3", 4, 0.9);
  text("name-ta", "ta", [], point(-4, -1.2, 2), [-10, -40]);
  text("name-tb", "tb", [], point(0, -1.2, 1.1), [0, -60]);
  text("name-idle", "idle", [], point(4, -1.2, 0.9), [10, -60]);

  // Smaller requests, and then one node less.
  plate("wide-l", LEFT);
  LESS.forEach((b, i) => request(`s-${i + 1}`, b));
  LESS.forEach((b, i) => make(["e", "f", "g", "h"][i]!, inside(b)));
  gone("no-node", seen(4.2, 0, { w: 3.2, d: 3.2, h: LOW }));
  text("name-small", "small", ["smallSub"], below(LEFT), [-20, 40]);
  text("name-less", "less", ["lessSub"], above(seen(4.2, 0, { w: 3.2, d: 3.2, h: LOW })), [10, -50]);

  // A cheap machine that can go at any time.
  plate("left", PAIR[0]);
  plate("right", PAIR[1]);
  request("r-1", seen(-3.6, 0, { w: 2, d: 2, h: 0 }, LOW));
  request("r-2", seen(3.6, 0, { w: 2, d: 2, h: 0 }, LOW));
  make("w", seen(-3.6, 0, POD, LOW));
  make("j", seen(3.6, 0, POD, LOW));
  text("name-web", "web", [], above(seen(-3.6, 0, POD, LOW)), [-10, -50]);
  text("name-batch", "batch", ["batchSub"], above(seen(3.6, 0, POD, LOW)), [10, -50]);
  text("name-safe", "safe", [], below(PAIR[0]), [-20, 40]);
  text("name-spot", "spot", ["spotSub"], below(PAIR[1]), [-10, 40]);

  // The hours of a day, and a job that can wait.
  const day = timeline(root, { at: BAR, length: BAR.w, stops: [{ x: NOON! }, { x: EVENING! }] });
  timelineTo(day, 2);
  actors.set("day", day);
  gone("no-job", over(EVENING!));
  make("job", over(NOON!));
  text("name-noon", "noon", ["noonSub"], [BAR.x + NOON!, BAR.y + 0.62, 0], [-50, 60]);
  text("name-eve", "eve", ["eveSub"], [BAR.x + EVENING!, BAR.y + 0.62, 0], [-30, 60]);
  text("name-job", "job", ["jobSub"], above(over(NOON!)), [10, -50]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: CostState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: CostState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<CostState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<CostState>({ view }) };
