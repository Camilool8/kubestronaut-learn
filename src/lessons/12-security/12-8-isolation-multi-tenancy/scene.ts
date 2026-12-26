import { caption, door, floor, layer, link, lit, pod, podStatus, region, resource, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 12.8 scene: two teams with one Pod each, on one node with one API server. Step by step they share less:
 * a namespace each, no way over the network, a sandbox, a node each, and at the end a cluster each.
 */
export interface ShareState {
  picture: "shared" | "namespaces" | "network" | "sandbox" | "nodes" | "clusters";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  shared: { picture: "shared" },
  namespaces: { picture: "namespaces" },
  network: { picture: "network" },
  sandbox: { picture: "sandbox" },
  nodes: { picture: "nodes" },
  clusters: { picture: "clusters" },
  recap: { picture: "clusters" },
} satisfies Record<string, ShareState>;

type Picture = ShareState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  shared: ["api", "node", "pod-a", "pod-b", "name-a", "name-b", "name-api", "name-node"],
  namespaces: ["api", "node", "ground-a", "ground-b", "pod-a", "pod-b", "name-ns-a", "name-ns-b", "name-api-rules"],
  network: ["api", "node", "ground-a", "ground-b", "pod-a", "pod-b", "tries", "stamp-blocked", "name-ns-a", "name-ns-b"],
  sandbox: ["api", "node", "ground-a", "kernel", "pod-a", "pod-up", "name-a", "name-sand", "name-node"],
  nodes: ["api", "node-1", "node-2", "pod-a", "pod-b", "name-node-1", "name-node-2", "name-api"],
  clusters: ["api-1", "api-2", "node-1", "node-2", "pod-a", "pod-b", "name-c1", "name-c2"],
};
const LIGHTS: Record<Picture, string> = { shared: "node", namespaces: "ground-a", network: "tries", sandbox: "kernel", nodes: "node-2", clusters: "api-2" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

/** A square on the floor or on `z`, `size` tiles a side. */
const square = (across: number, down: number, size: number, z = 0): Box => seen(across, down, { w: size, d: size, h: 0 }, z);
const LOW = 0.3;
/** One node for both teams, or one for each. */
const NODE = seen(0, 1.8, { w: 6.4, d: 6.4, h: LOW });
const NODES = [seen(-3.2, 1.6, { w: 3, d: 3, h: LOW }), seen(3.2, 1.6, { w: 3, d: 3, h: LOW })] as const;
const POD = { w: 1.1, d: 1.25, h: 1.1 };
const A = seen(-3.2, 0.9, POD, LOW);
const B = seen(3.2, 0.9, POD, LOW);
const GROUND_A = square(-3.2, 1.6, 2.5, LOW);
const GROUND_B = square(3.2, 1.6, 2.5, LOW);
/** A small kernel, only for the Pod of team-b. */
const KERNEL = seen(3.2, 1.6, { w: 2.3, d: 2.3, h: 0.3 }, LOW);
const UP = seen(3.2, 0.9, POD, LOW + KERNEL.h);
const API = seen(0, -4, { w: 1.8, d: 1.8, h: 1 });
const APIS = [seen(-3.2, -4, { w: 1.5, d: 1.5, h: 0.9 }), seen(3.2, -4, { w: 1.5, d: 1.5, h: 0.9 })] as const;

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["a", "b", "api", "both", "node", "kernel", "nsa", "nsb", "ns", "rules", "blocked", "sand", "sandSub", "na", "nb", "onlyA", "onlyB", "ca", "cb", "more"] as const;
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
  /** What a Pod asks for: the ground it stands on. */
  const request = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, fill: true }));
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  const server = (id: string, b: Box) => {
    const g = resource(root, { kind: "control-plane", at: b, size: b, icon: "api" });
    door(g, { at: b, d: b.d, x: 0.35, w: b.w * 0.3, h: b.h * 0.6 });
    actors.set(id, g);
  };
  server("api", API);
  server("api-1", APIS[0]);
  server("api-2", APIS[1]);
  text("name-api", "api", ["both"], above(API), [40, -40]);
  text("name-api-rules", "api", ["rules"], above(API), [40, -40]);
  text("name-c1", "ca", ["onlyA"], below(NODES[0]), [-60, 40]);
  text("name-c2", "cb", ["more"], below(NODES[1]), [30, 40]);

  actors.set("node", resource(root, { kind: "node", at: NODE, size: NODE }));
  text("name-node", "node", ["kernel"], below(NODE), [-60, 30]);
  NODES.forEach((b, i) => actors.set(`node-${i + 1}`, resource(root, { kind: "node", at: b, size: b })));
  text("name-node-1", "na", ["onlyA"], below(NODES[0]), [-60, 40]);
  text("name-node-2", "nb", ["onlyB"], below(NODES[1]), [30, 40]);

  // The two teams.
  request("ground-a", GROUND_A);
  request("ground-b", GROUND_B);
  text("name-ns-a", "nsa", ["ns"], [GROUND_A.x + 0.1, GROUND_A.y + GROUND_A.d - 0.1, LOW], [-20, 70]);
  text("name-ns-b", "nsb", ["ns"], [GROUND_B.x + GROUND_B.w - 0.1, GROUND_B.y + 0.1, LOW], [10, 70]);
  make("a", A);
  make("b", B);
  text("name-a", "a", [], above(A), [-20, -60]);
  text("name-b", "b", [], [B.x + B.w, B.y + 0.2, LOW + 0.4], [30, 90]);
  call("tries", point(-2, 1.1, LOW), point(1.9, 1.1, LOW));
  seal("stamp-blocked", "blocked", point(0, 2.6, LOW));

  // A kernel of its own, under one Pod.
  actors.set("kernel", layer(root, { at: KERNEL, size: KERNEL }));
  make("up", UP);
  text("name-sand", "sand", ["sandSub"], above(UP), [20, -60]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: ShareState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: ShareState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<ShareState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<ShareState>({ view }) };
