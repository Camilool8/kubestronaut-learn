import { caption, floor, link, lit, pod, podStatus, region, resource, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 10.3 scene: the three nodes of 10.1, and a line around node-2: its taint. The Pod web is kept out, the Pod batch may go in, and with a label
 * it goes only there. Then a taint that also sends away the Pods that run, and one that the cluster sets.
 */
export interface FenceState {
  picture: "taint" | "refused" | "toleration" | "both" | "execute" | "sick";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  taint: { picture: "taint" },
  refused: { picture: "refused" },
  toleration: { picture: "toleration" },
  both: { picture: "both" },
  execute: { picture: "execute" },
  sick: { picture: "sick" },
  recap: { picture: "both" },
} satisfies Record<string, FenceState>;

type Picture = FenceState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  taint: ["fence", "name-fence", "node-1", "node-2", "node-3", "name-1", "name-2", "name-3"],
  refused: ["fence", "node-1", "node-2", "node-3", "pod-web", "name-web", "no-2", "to-1", "stamp-no", "name-1", "name-2-taint", "name-3"],
  toleration: ["fence", "node-1", "node-2", "node-3", "pod-batch", "name-batch", "in-2", "to-3", "name-1", "name-2-may", "name-3-also"],
  both: ["fence", "node-1", "node-2", "node-3", "pod-batch-in", "name-batch-in", "pod-web-1", "name-web-1", "name-1", "name-2-both", "name-3"],
  execute: ["fence", "node-1", "node-2", "node-3", "no-web", "name-old", "out", "pod-web-1", "stamp-effect", "name-1", "name-2-taint", "name-3"],
  sick: ["fence", "node-1", "node-2", "node-3", "pod-in-2", "name-in-2", "pod-web-1", "name-1", "name-2-lost", "name-3"],
};
const LIGHTS: Record<Picture, string> = { taint: "fence", refused: "fence", toleration: "pod-batch", both: "pod-batch-in", execute: "fence", sick: "fence" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

/** A square on the floor or on `z`, `size` tiles a side. */
const square = (across: number, down: number, size: number, z = 0): Box => seen(across, down, { w: size, d: size, h: 0 }, z);

const POD = { w: 1.05, d: 1.25, h: 1 };
/** Three nodes in a row, and what comes to them stands behind. */
const NODES = [-5.3, 0, 5.3].map((x) => seen(x, 0.9, { w: 2.4, d: 2.4, h: 0.22 }));
/** A place on node `n` (0 to 2), a little off its middle by `across` and `down`. */
const place = (n: number, across = 0, down = 0): Box => seen([-5.3, 0, 5.3][n]! + across, 0.9 + down, POD, 0.22);
const BACK = seen(0, -4.6, POD);

/** The taint: a line on the floor around node-2. */
const FENCE = square(0, 0.9, 3.15);
const INSIDE = place(1);

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["n1", "n2", "n3", "taint", "taintSub", "web", "noTol", "batch", "tol", "may", "also", "label", "old", "oldSub", "effect", "lost", "wait", "refused", "wants"] as const;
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
  actors.set("fence", region(root, { at: FENCE, size: FENCE }));
  NODES.forEach((b, i) => actors.set(`node-${i + 1}`, resource(root, { kind: "node", at: b, size: b, icon: { id: "node", at: { x: 0.1, y: 1.7 }, size: 0.6 } })));
  const under = (id: string, n: number, title: LabelKey, sub: LabelKey[] = []) => text(id, title, sub, below(NODES[n]!), [[-30, 0, 30][n]!, 60]);

  under("name-1", 0, "n1");
  under("name-2", 1, "n2");
  under("name-2-taint", 1, "n2", ["taint"]);
  under("name-2-may", 1, "n2", ["may"]);
  under("name-2-both", 1, "n2", ["label"]);
  under("name-2-lost", 1, "n2", ["lost"]);
  under("name-3", 2, "n3");
  under("name-3-also", 2, "n3", ["also"]);
  text("name-fence", "taint", ["taintSub"], [FENCE.x + 0.1, FENCE.y + 0.1, 0], [-20, -90]);

  // A Pod with no toleration, and one that has it.
  make("web", BACK);
  text("name-web", "web", ["noTol"], above(BACK), [-20, -50]);
  call("no-2", point(0, -3.4), point(0, -2.4));
  call("to-1", point(-0.9, -3.6), point(-4.6, -0.5, 0.22));
  seal("stamp-no", "refused", point(3.2, -3.3));
  make("batch", BACK);
  text("name-batch", "batch", ["tol"], above(BACK), [-20, -50]);
  call("in-2", point(0, -3.4), point(0, -0.5, 0.22));
  call("to-3", point(0.9, -3.6), point(4.6, -0.5, 0.22));

  // On their nodes, and one that must leave.
  make("web-1", place(0));
  text("name-web-1", "web", [], above(place(0)), [-10, -90]);
  make("batch-in", INSIDE);
  text("name-batch-in", "batch", ["wants"], above(INSIDE), [10, -100]);
  gone("no-web", INSIDE);
  text("name-old", "old", ["oldSub"], above(INSIDE), [-20, -110]);
  call("out", point(1.2, -0.9, 0.9), point(3, -3.1));
  seal("stamp-effect", "effect", point(3.6, -5));
  make("in-2", INSIDE);
  text("name-in-2", "web", ["wait"], above(INSIDE), [10, -100]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: FenceState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: FenceState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<FenceState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<FenceState>({ view }) };
