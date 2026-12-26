import { app, caption, floor, glyph, link, lit, pod, podStatus, region, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { cloud, shieldGlyph } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 11.5 scene: the row of nodes of chapter 10. Two nodes are full, and two Pods wait behind them. The node autoscaler gets a third node from the cloud,
 * and gives it back when it is not needed, unless a Pod on it must stay.
 */
export interface NodesState {
  picture: "full" | "signal" | "add" | "kinds" | "remove" | "blocked" | "after";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  full: { picture: "full" },
  signal: { picture: "signal" },
  add: { picture: "add" },
  kinds: { picture: "kinds" },
  remove: { picture: "remove" },
  blocked: { picture: "blocked" },
  recap: { picture: "after" },
} satisfies Record<string, NodesState>;

type Picture = NodesState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  full: ["node-1", "node-2", "pod-1", "pod-2", "pod-3", "pod-4", "pod-5", "pod-6", "name-n1", "name-n2", "name-wait", "stamp-pending"],
  signal: ["node-1", "node-2", "pod-1", "pod-2", "pod-3", "pod-4", "pod-5", "pod-6", "scaler", "looks", "name-scaler", "name-wait-short", "name-n1", "name-n2"],
  add: ["node-1", "node-2", "pod-1", "pod-2", "pod-3", "pod-4", "node-3", "cloud", "brings", "pod-7", "pod-8", "name-cloud", "name-n3-new"],
  kinds: ["group", "same-1", "same-2", "same-3", "small", "middle", "large", "name-ca", "name-kar"],
  remove: ["node-1", "node-2", "node-3", "pod-1", "pod-2", "pod-3", "pod-moved", "no-pod", "moves", "name-n2-got", "name-n3-going"],
  blocked: ["node-1", "node-2", "node-3", "pod-1", "pod-2", "pod-3", "pod-7", "budget", "guards", "name-budget", "name-n3-one", "stamp-stay"],
  after: ["node-1", "node-2", "pod-1", "pod-2", "pod-3", "pod-4", "node-3", "pod-7", "pod-8", "scaler", "name-scaler", "name-n3-runs"],
};
const LIGHTS: Record<Picture, string> = { full: "pod-5", signal: "scaler", add: "node-3", kinds: "middle", remove: "node-3", blocked: "budget", after: "node-3" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const POD = { w: 0.85, d: 1, h: 0.85 };
/** The row of nodes from lesson 10.1, with room for two Pods each. */
const NODES = [-5, 0, 5].map((x) => seen(x, 1.6, { w: 2.5, d: 2.5, h: 0.22 }));
const place = (n: number, i: 0 | 1): Box => ({ x: NODES[n]!.x + 0.2 + i * 1.2, y: NODES[n]!.y + 0.75, z: NODES[n]!.h, ...POD });
const WAIT = [-1, 1].map((x) => seen(x, -4.2, POD));
const SCALER = seen(-5.2, -4, { w: 1.6, d: 1.6, h: 0.6 });
const CLOUD = seen(5, -5.4, { w: 2.4, d: 2.4, h: 0.3 });
const BUDGET = seen(5, -4.8, { w: 1.5, d: 1.5, h: 0.5 });
/** Two ways to choose a machine: from a group with one size, or any size. */
const GROUP = seen(-4, 0, { w: 2, d: 5.3, h: 0 });
const SAME = [0, 1, 2].map((i): Box => ({ x: GROUP.x + 0.35, y: GROUP.y + 0.35 + i * 1.65, z: 0, w: 1.3, d: 1.3, h: 0.25 }));
const SIZES = { small: seen(1.8, 1.8, { w: 0.8, d: 0.9, h: 0.25 }), middle: seen(3.6, 0.2, { w: 1.3, d: 1.3, h: 0.25 }), large: seen(6, -2.1, { w: 2, d: 2, h: 0.25 }) };

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["n1", "n2", "n3", "full", "wait", "waitSub", "pending", "na", "cloud", "new", "ca", "caSub", "kar", "karSub", "low", "moved", "going", "stay", "pdb", "one", "runs"] as const;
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
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  NODES.forEach((b, i) => actors.set(`node-${i + 1}`, resource(root, { kind: "node", at: b, size: b })));
  const under = (id: string, n: number, title: LabelKey, sub: LabelKey) => text(id, title, [sub], below(NODES[n]!), [n ? 24 : -24, 44]);
  under("name-n1", 0, "n1", "full");
  under("name-n2", 1, "n2", "full");
  text("name-n2-got", "n2", ["moved"], below(NODES[1]!), [-50, 44]);
  under("name-n3-new", 2, "n3", "new");
  under("name-n3-going", 2, "n3", "going");
  under("name-n3-one", 2, "n3", "one");
  under("name-n3-runs", 2, "n3", "runs");
  gone("no-pod", place(2, 0));
  ([[0, 0], [0, 1], [1, 0], [1, 1]] as const).forEach(([n, i], k) => make(String(k + 1), place(n, i)));
  make("moved", place(1, 1));
  make("7", place(2, 0));
  make("8", place(2, 1));

  // Two Pods find no place, and the node autoscaler sees them.
  WAIT.forEach((b, i) => make(String(i + 5), b));
  text("name-wait", "wait", ["waitSub"], above(WAIT[0]!), [-10, -50]);
  text("name-wait-short", "wait", [], above(WAIT[1]!), [20, -50]);
  seal("stamp-pending", "pending", point(4.4, -4.2));
  actors.set("scaler", app(root, { at: SCALER, size: SCALER }));
  text("name-scaler", "na", [], above(SCALER), [-10, -50]);
  call("looks", point(-3.5, -4), point(-2, -4));

  // A machine comes from the cloud, and an almost empty one goes back.
  const sky = cloud(CLOUD.w);
  actors.set("cloud", solid(root, { kind: "node", cls: "provider", at: CLOUD, h: CLOUD.h, shape: sky }));
  text("name-cloud", "cloud", [], [CLOUD.x + 0.5, CLOUD.y + 0.7, CLOUD.h], [-30, -44]);
  call("brings", point(5, -3.7), point(5, -1.9));
  call("moves", point(3.7, 1, 1.4), point(2, 1, 1.4));
  const rule = resource(root, { kind: "config", at: BUDGET, size: BUDGET });
  glyph(rule, shieldGlyph(BUDGET.w * 0.76), { x: BUDGET.x + BUDGET.w * 0.12, y: BUDGET.y + BUDGET.d * 0.12, z: BUDGET.h });
  actors.set("budget", rule);
  text("name-budget", "pdb", [], above(BUDGET), [-20, -50]);
  call("guards", point(5, -3.3), point(4.7, -1.8));
  seal("stamp-stay", "stay", point(0, -4.4));

  // Cluster Autoscaler and Karpenter.
  actors.set("group", region(root, { at: GROUP, size: GROUP }));
  SAME.forEach((b, i) => actors.set(`same-${i + 1}`, resource(root, { kind: "node", at: b, size: b })));
  for (const [id, b] of Object.entries(SIZES)) actors.set(id, resource(root, { kind: "node", at: b, size: b }));
  text("name-ca", "ca", ["caSub"], [GROUP.x + 0.1, GROUP.y + GROUP.d - 0.1, 0], [-10, 60]);
  text("name-kar", "kar", ["karSub"], below(SIZES.middle), [30, 60]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: NodesState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: NodesState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<NodesState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<NodesState>({ view }) };
