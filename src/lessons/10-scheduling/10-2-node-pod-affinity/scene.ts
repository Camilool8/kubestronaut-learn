import { caption, floor, link, lit, pod, podStatus, resource, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 10.2 scene: the three nodes of 10.1, each with a label. The Pods of cache must have a fast disk, then they must not share a node, and a
 * third one finds no place until the rule is only a wish.
 */
export interface RuleState {
  picture: "labels" | "must" | "once" | "apart" | "pending" | "prefer";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  labels: { picture: "labels" },
  must: { picture: "must" },
  once: { picture: "once" },
  apart: { picture: "apart" },
  pending: { picture: "pending" },
  prefer: { picture: "prefer" },
  recap: { picture: "apart" },
} satisfies Record<string, RuleState>;

type Picture = RuleState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  labels: ["node-1", "node-2", "node-3", "name-1", "name-2", "name-3"],
  must: ["node-1", "node-2", "node-3", "pod-back", "name-must", "to-1", "to-2", "name-1", "name-2", "name-3"],
  once: ["node-1", "node-2", "node-3", "pod-one", "name-one-stays", "name-1-now", "name-2", "name-3"],
  apart: ["node-1", "node-2", "node-3", "pod-one", "name-one", "pod-two", "name-two", "stamp-apart", "name-1", "name-2", "name-3"],
  pending: ["node-1", "node-2", "node-3", "pod-one", "pod-two", "pod-back", "name-third", "stamp-pending", "name-1", "name-2", "name-3"],
  prefer: ["node-1", "node-2", "node-3", "pod-one", "pod-two", "pod-beside", "name-beside", "name-1", "name-2", "name-3"],
};
const LIGHTS: Record<Picture, string> = { labels: "node-1", must: "pod-back", once: "pod-one", apart: "pod-two", pending: "pod-back", prefer: "pod-beside" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const POD = { w: 1.05, d: 1.25, h: 1 };
/** Three nodes in a row, and what comes to them stands behind. */
const NODES = [-5.3, 0, 5.3].map((x) => seen(x, 0.9, { w: 2.4, d: 2.4, h: 0.22 }));
/** A place on node `n` (0 to 2), a little off its middle by `across` and `down`. */
const place = (n: number, across = 0, down = 0): Box => seen([-5.3, 0, 5.3][n]! + across, 0.9 + down, POD, 0.22);
const BACK = seen(0, -4.6, POD);

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["n1", "n2", "n3", "ssd", "hdd", "hddNow", "cache", "must", "first", "second", "third", "stays", "apart", "pending", "likes", "wants"] as const;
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
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  NODES.forEach((b, i) => actors.set(`node-${i + 1}`, resource(root, { kind: "node", at: b, size: b, icon: { id: "node", at: { x: 0.1, y: 1.7 }, size: 0.6 } })));
  const under = (id: string, n: number, title: LabelKey, sub: LabelKey[] = []) => text(id, title, sub, below(NODES[n]!), [[-30, 0, 30][n]!, 60]);

  under("name-1", 0, "n1", ["ssd"]);
  under("name-1-now", 0, "n1", ["hddNow"]);
  under("name-2", 1, "n2", ["ssd"]);
  under("name-3", 2, "n3", ["hdd"]);
  make("back", BACK);
  text("name-must", "cache", ["must"], above(BACK), [-20, -50]);
  text("name-third", "third", [], above(BACK), [-20, -50]);
  call("to-1", point(-0.9, -3.6), point(-4.6, -0.5, 0.22));
  call("to-2", point(0, -3.4), point(0, -0.7, 0.22));

  // Two Pods that must not share a node, and one that does.
  make("one", place(0));
  text("name-one", "first", [], above(place(0)), [-10, -90]);
  text("name-one-stays", "cache", ["stays"], above(place(0)), [-10, -90]);
  make("two", place(1, -0.56, -0.46));
  text("name-two", "second", [], above(place(1, -0.56, -0.46)), [10, -90]);
  seal("stamp-apart", "apart", point(-2.9, -4.6));
  make("beside", place(1, 0.56, 0.46));
  text("name-beside", "third", ["likes"], above(place(1, 0.56, 0.46)), [50, -120]);
  seal("stamp-pending", "pending", point(3.4, -4.6));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: RuleState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: RuleState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<RuleState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<RuleState>({ view }) };
