import { caption, door, floor, link, lit, pod, POD_SIZE, podStatus, resource, solid, type PodStatus } from "../../../engine/builders";
import { leftOf, rightOf, seen, type Box, type Offset } from "../../../engine/layout";
import { DIM_OPACITY, TERMINATING_OPACITY } from "../../../engine/motion";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 2.6 scene: the API server and two nodes. The Lease of node 1 stands on the API server, as the Pod did in lesson 2.4,
 * and its age tells the story: the heartbeats stop, the node is marked, and its Pod is replaced on the other node.
 */
export interface NodeState {
  picture: "joins" | "beats" | "ready" | "silent" | "marked" | "replaced";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  joins: { picture: "joins" },
  heartbeat: { picture: "beats" },
  status: { picture: "ready" },
  silence: { picture: "silent" },
  "not-ready": { picture: "marked" },
  replaced: { picture: "replaced" },
  recap: { picture: "replaced" },
} satisfies Record<string, NodeState>;

type Picture = NodeState["picture"];
const lost = (p: Picture) => p === "marked" || p === "replaced";
/** The fact: the nodes that the cluster takes to be ready. */
export const facts = (s: NodeState) => [{ id: "ready", value: lost(s.picture) ? 1 : 2 }];

/* ---------------------------------------------------------------- layout (grid tiles) */

const API = seen(-5.4, 0, { w: 2.1, d: 1.9, h: 1.5 });
const PLATE = { w: 3.8, d: 3.8, h: 0.3 };
const NODES = [seen(3.6, -4.2, PLATE), seen(3.6, 4.2, PLATE)] as const;
const kubeletOn = (n: Box): Box => ({ x: n.x + 0.25, y: n.y + 2.1, z: n.h, w: 1.3, d: 1.3, h: 0.75 });
/** Two places for Pods on each node, behind its icon. */
const podOn = (n: Box, i: 0 | 1): Box => ({ x: n.x + (i ? 2.45 : 1.05), y: n.y + 0.35, z: n.h, ...POD_SIZE });
const SHEET = note(1.1);
const LEASE = { x: API.x + (API.w - SHEET.w) / 2, y: API.y + (API.d - SHEET.d) / 2, z: API.h };

/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const { x, y } = seen(across, down, { w: 0, d: 0, h: 0 });
  return [x, y, 0];
};

const LABEL_KEYS = ["api", "node1", "node2", "kubelet", "ready", "notReady", "lease", "fresh", "late", "old", "gone", "newPod"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  const api = resource(root, { kind: "control-plane", at: API, size: API, icon: "api", sticker: { title: label("api"), offset: [-20, 84], anchor: [API.x + API.w * 0.7, API.y + API.d, 0.2] } });
  door(api, { at: API, d: API.d, x: API.w * 0.33, w: API.w * 0.36, h: API.h * 0.66 });
  actors.set("api", api);
  actors.set("lease", solid(root, { kind: "chip", cls: "chip", at: LEASE, h: 0.1, shape: SHEET, marks: SHEET.marks }));
  for (const k of ["fresh", "late", "old", "gone"] as const) {
    actors.set(`age-${k}`, caption(root, { title: label("lease"), sub: [label(k)], anchor: [LEASE.x + 0.2, LEASE.y + 0.2, LEASE.z + 0.1], offset: [-10, -70] }));
  }
  actors.set("beat-0", link(root, point(-0.4, -3), point(-3.4, -0.9), { style: "call", cls: "link" }));
  actors.set("beat-1", link(root, point(-0.4, 3.4), point(-3.4, 1.1), { style: "call", cls: "link" }));

  NODES.forEach((n, i) => {
    actors.set(`node-${i}`, resource(root, { kind: "node", at: n, size: n, icon: { id: "node", at: { x: 2.7, y: 2.7 }, size: 0.8 } }));
    const anchor: Pt3 = i ? [n.x + n.w, n.y + n.d * 0.6, n.h] : [n.x + n.w, n.y + 0.15, n.h];
    const offset: Offset = i ? [40, 44] : [30, -60];
    const name = label(i ? "node2" : "node1");
    actors.set(`name-${i}`, caption(root, { title: name, anchor, offset }));
    actors.set(`ready-${i}`, caption(root, { title: name, sub: [label("ready")], anchor, offset }));
    if (!i) actors.set("marked", caption(root, { title: name, sub: [label("notReady")], anchor, offset }));
    const k = kubeletOn(n);
    actors.set(`pod-${i}`, pod(root, { kind: "pod", at: podOn(n, 0), id: String(i) }));
    if (i) actors.set("pod-new", pod(root, { kind: "pod", at: podOn(n, 1), id: "new", sticker: { title: label("newPod"), offset: [46, -14], anchor: rightOf(podOn(n, 1)) } }));
    actors.set(`kubelet-${i}`, resource(root, { kind: "node", at: k, size: k, icon: "kubelet" }));
    if (!i) actors.set("name-kubelet", caption(root, { title: label("kubelet"), anchor: leftOf(k), offset: [-20, -70] }));
  });
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const BASE = ["api", "node-0", "node-1", "kubelet-0", "kubelet-1", "pod-0", "pod-1", "beat-1"];
const HOLDS: Record<Picture, readonly string[]> = {
  joins: [...BASE, "beat-0", "name-0", "name-1", "name-kubelet"],
  beats: [...BASE, "beat-0", "lease", "age-fresh", "name-0", "name-1", "name-kubelet"],
  ready: [...BASE, "beat-0", "lease", "age-fresh", "ready-0", "ready-1"],
  silent: [...BASE, "lease", "age-late", "ready-0", "ready-1", "name-kubelet"],
  marked: [...BASE, "lease", "age-old", "marked", "ready-1"],
  replaced: [...BASE, "lease", "age-gone", "marked", "ready-1", "pod-new"],
};
const LIGHTS: Record<Picture, readonly string[]> = { joins: ["kubelet-0"], beats: ["lease"], ready: ["node-0", "node-1"], silent: ["lease"], marked: ["node-0"], replaced: ["pod-new"] };
const ACTORS = [...new Set(Object.values(HOLDS).flat())];
const quiet = (p: Picture) => p === "silent" || lost(p);
const STATUS = (p: Picture, id: string): PodStatus => (!HOLDS[p].includes(id) ? "absent" : id === "pod-0" && p === "replaced" ? "terminating" : "ready");

function view(s: NodeState): Record<string, ActorView> {
  const p = s.picture;
  const o = (id: string) => {
    if (!HOLDS[p].includes(id)) return 0;
    if (id === "kubelet-0" && quiet(p)) return DIM_OPACITY;
    return id === "pod-0" && p === "replaced" ? TERMINATING_OPACITY : 1;
  };
  return Object.fromEntries(ACTORS.map((id) => [id, { o: o(id), lit: LIGHTS[p].includes(id) }]));
}

function render(actors: Map<string, SVGGElement>, s: NodeState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, STATUS(s.picture, id));
  }
}

export const scene: SceneScript<NodeState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<NodeState>({ view }) };
