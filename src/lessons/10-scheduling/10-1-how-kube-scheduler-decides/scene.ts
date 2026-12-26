import { caption, floor, glyph, link, lit, pod, podStatus, resource, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { slotsGlyph } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 10.1 scene: three nodes in a row and the scheduler behind them. The Pod web has no node, node-1 has no room, the other two get a score,
 * and the Pod goes to the best one. Then a Pod for which no node has room.
 */
export interface PickState {
  picture: "waiting" | "filter" | "score" | "bind" | "nobody";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  waiting: { picture: "waiting" },
  filter: { picture: "filter" },
  score: { picture: "score" },
  bind: { picture: "bind" },
  nobody: { picture: "nobody" },
  recap: { picture: "bind" },
} satisfies Record<string, PickState>;

type Picture = PickState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  waiting: ["node-1", "node-2", "node-3", "pod-web", "name-web", "scheduler", "name-sched-1", "looks", "name-1", "name-2", "name-3"],
  filter: ["node-1", "node-2", "node-3", "pod-full-a", "pod-full-b", "pod-web", "name-web-2", "name-1-no", "name-2-ok", "name-3-ok"],
  score: ["node-1", "node-2", "node-3", "pod-full-a", "pod-full-b", "pod-web", "name-web-2", "to-2", "to-3", "name-1-no", "name-2-score", "name-3-score"],
  bind: ["node-1", "node-2", "node-3", "pod-full-a", "pod-full-b", "scheduler", "name-sched-2", "binds", "pod-on", "name-on", "name-3-best"],
  nobody: ["node-1", "node-2", "node-3", "pod-full-a", "pod-full-b", "pod-two", "pod-three", "pod-big", "name-big", "stamp-pending", "name-1-no", "name-2-no", "name-3-no"],
};
const LIGHTS: Record<Picture, string> = { waiting: "scheduler", filter: "node-1", score: "node-3", bind: "pod-on", nobody: "pod-big" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const POD = { w: 1.05, d: 1.25, h: 1 };
/** Three nodes in a row, and what comes to them stands behind. */
const NODES = [-5.3, 0, 5.3].map((x) => seen(x, 0.9, { w: 2.4, d: 2.4, h: 0.22 }));
/** A place on node `n` (0 to 2), a little off its middle by `across` and `down`. */
const place = (n: number, across = 0, down = 0): Box => seen([-5.3, 0, 5.3][n]! + across, 0.9 + down, POD, 0.22);

const LEFT = seen(-3.4, -4.6, { w: 1.6, d: 1.6, h: 0.9 });
const WEB = seen(1.6, -4.6, POD);
const BIG = seen(0, -4.6, { w: 1.4, d: 1.6, h: 1.3 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["web", "nowhere", "sched", "watches", "n1", "n2", "n3", "noRoom", "ok", "s62", "s87", "best", "writes", "big", "pending"] as const;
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

  under("name-1", 0, "n1");
  under("name-2", 1, "n2");
  under("name-3", 2, "n3");
  under("name-1-no", 0, "n1", ["noRoom"]);
  under("name-2-ok", 1, "n2", ["ok"]);
  under("name-3-ok", 2, "n3", ["ok"]);
  under("name-2-no", 1, "n2", ["noRoom"]);
  under("name-3-no", 2, "n3", ["noRoom"]);
  under("name-2-score", 1, "n2", ["s62"]);
  under("name-3-score", 2, "n3", ["s87"]);
  under("name-3-best", 2, "n3", ["best"]);

  // The Pods that fill node-1, and later the others.
  make("full-a", place(0, -0.56, -0.46));
  make("full-b", place(0, 0.56, 0.46));
  make("two", place(1));
  make("three", place(2));

  // The scheduler, the Pod that waits, and where it goes.
  const brain = resource(root, { kind: "control-plane", at: LEFT, size: LEFT });
  glyph(brain, slotsGlyph(1.1), { x: LEFT.x + 0.25, y: LEFT.y + 0.25, z: LEFT.h });
  actors.set("scheduler", brain);
  text("name-sched-1", "sched", ["watches"], above(LEFT), [-20, -50]);
  text("name-sched-2", "sched", ["writes"], above(LEFT), [-20, -50]);
  call("looks", point(-1.9, -4.6), point(0.3, -4.6));
  make("web", WEB);
  text("name-web", "web", ["nowhere"], above(WEB), [30, -50]);
  text("name-web-2", "web", [], above(WEB), [30, -50]);
  call("to-2", point(1.2, -3.3), point(0.3, -0.9, 0.22));
  call("to-3", point(2.4, -3.6), point(4.3, -0.9, 0.22));
  call("binds", point(-1.9, -4.3), point(3.6, -0.1, 0.9));
  make("on", place(2));
  text("name-on", "web", [], above(place(2)), [20, -90]);
  make("big", BIG);
  text("name-big", "big", [], above(BIG), [-20, -50]);
  seal("stamp-pending", "pending", point(3.6, -4.6));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: PickState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: PickState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<PickState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<PickState>({ view }) };
