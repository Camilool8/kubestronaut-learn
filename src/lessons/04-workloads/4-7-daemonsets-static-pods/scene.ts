import { caption, chip, chipSize, door, floor, link, lit, pod, POD_OPACITY, POD_SIZE, podStatus, resource, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 4.7 scene: the DaemonSet `node-agent` and a row of nodes, one Pod on each. A node joins, and then the control
 * plane node shows its taint. Then one node from close up: a manifest, the kubelet that reads it and the static Pod,
 * with the API server and its copy of that Pod beside it.
 */
export interface DaemonState {
  picture: "each" | "joins" | "taint" | "tolerates" | "static" | "mirror";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  each: { picture: "each" },
  joins: { picture: "joins" },
  taint: { picture: "taint" },
  tolerates: { picture: "tolerates" },
  static: { picture: "static" },
  mirror: { picture: "mirror" },
  recap: { picture: "tolerates" },
} satisfies Record<string, DaemonState>;

type Picture = DaemonState["picture"];

const row = (id: string, only: readonly number[]) => only.map((i) => `${id}-${i}`);
/** What each picture holds. Node 0 is the control plane node, nodes 1 to 3 are the workers. */
const HOLDS: Record<Picture, readonly string[]> = {
  each: ["ds", ...row("node", [1, 2]), ...row("owns", [1, 2]), ...row("pod", [1, 2]), ...row("name", [1, 2])],
  joins: ["ds", ...row("node", [1, 2, 3]), ...row("owns", [1, 2, 3]), ...row("pod", [1, 2, 3]), ...row("name", [1, 2, 3])],
  taint: ["ds", ...row("node", [0, 1, 2, 3]), ...row("owns", [1, 2, 3]), ...row("pod", [1, 2, 3]), "tag"],
  tolerates: ["ds", ...row("node", [0, 1, 2, 3]), ...row("owns", [0, 1, 2, 3]), ...row("pod", [0, 1, 2, 3]), "tag"],
  static: ["home", "sheet", "name-sheet", "kubelet", "reads", "starts", "pod-static"],
  mirror: ["home", "sheet", "kubelet", "reads", "starts", "pod-static", "api", "copies", "pod-mirror"],
};
const LIGHTS: Record<Picture, string> = { each: "ds", joins: "pod-3", taint: "tag", tolerates: "pod-0", static: "sheet", mirror: "pod-mirror" };

const has = (p: Picture, id: RegExp) => HOLDS[p].filter((k) => id.test(k)).length;
/** The facts: the nodes in the picture, and the Pods of the DaemonSet on them. */
export const facts = (s: DaemonState) => [
  { id: "nodes", value: has(s.picture, /^(node-\d|home)$/) },
  { id: "agents", value: has(s.picture, /^pod-\d$/) },
];

/** Lines 14 to 16 of the manifest, the toleration: not there until the step that adds it. */
export const codeLines = (s: DaemonState): Record<number, string> =>
  s.picture === "tolerates" ? {} : { 14: "      # tolerations:", 15: "      # - key: node-role.kubernetes.io/control-plane", 16: "      #   effect: NoSchedule" };

/* ---------------------------------------------------------------- layout (grid tiles) */

const PLATE = { w: 2.1, d: 2.1, h: 0.3 };
const SPOTS = [-6.9, -2.3, 2.3, 6.9] as const;
const NODES = SPOTS.map((x) => seen(x, 1.6, PLATE));
const podOn = (n: Box): Box => ({ x: n.x + 0.3, y: n.y + 0.25, z: n.h, ...POD_SIZE });
const DS = seen(0, -6, { w: 1.9, d: 1.9, h: 0.6 });
const TAG = chipSize("tag");

const HOME = seen(3, 1, { w: 5.2, d: 5.2, h: 0.3 });
const SHEET = note(1.3);
const PAPER: Pt3 = [HOME.x + 0.45, HOME.y + 3.1, HOME.h];
const KUBELET: Box = { x: HOME.x + 0.45, y: HOME.y + 0.45, z: HOME.h, w: 1.5, d: 1.5, h: 0.8 };
const STATIC: Box = { x: HOME.x + 3.4, y: HOME.y + 0.5, z: HOME.h, w: 1.2, d: 1.4, h: 1.1 };
const API = seen(-6.2, -0.6, { w: 2.3, d: 2.1, h: 1.4 });
const MIRROR: Box = { x: API.x + 0.62, y: API.y + 0.5, z: API.h, ...POD_SIZE };

/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, 0];
};

const LABEL_KEYS = ["ds", "cp", "node", "taint", "file", "fileSub", "kubelet", "staticPod", "api", "mirror"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey, n = 0) => (labels[k] ?? "").replace("{n}", String(n));
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  // The DaemonSet behind the row, and a Pod of it on each node.
  SPOTS.forEach((x, i) => actors.set(`owns-${i}`, link(root, point(x * 0.26, -4.6), point(x * 0.86, -0.9), { style: "owner", cls: "link" })));
  actors.set("ds", resource(root, { kind: "controller", at: DS, size: DS, icon: "ds", sticker: { title: label("ds"), anchor: [DS.x + 0.15, DS.y + 0.15, DS.h], offset: [20, -50] } }));
  NODES.forEach((n, i) => {
    const offset: Offset = [(i - 1.5) * 8, 52];
    const name = { title: i ? label("node", i) : label("cp"), anchor: [n.x + n.w - 0.1, n.y + n.d - 0.1, 0] as Pt3, offset };
    actors.set(`node-${i}`, resource(root, { kind: "node", at: n, size: n, icon: { id: "node", at: { x: 1.4, y: 1.4 }, size: 0.55 }, ...(i ? {} : { sticker: name }) }));
    // The names of the workers are captions of their own: beside the control plane node, only its name is needed.
    if (i) actors.set(`name-${i}`, caption(root, name));
    actors.set(`pod-${i}`, pod(root, { kind: "pod", at: podOn(n), id: String(i) }));
  });
  const cp = NODES[0]!;
  actors.set("tag", chip(root, { look: "tag", at: { x: cp.x - TAG.w * 0.2, y: cp.y + 1.35, z: cp.h }, sticker: { title: label("taint"), anchor: [cp.x + 0.05, cp.y + 1.75, cp.h + TAG.h], offset: [-10, -96] } }));

  // One node from close up, and the API server beside it.
  actors.set("copies", link(root, point(-0.6, -0.4), point(-3.9, -0.6), { style: "call", cls: "link" }));
  const api = resource(root, { kind: "control-plane", at: API, size: API, sticker: { title: label("api"), anchor: [API.x + API.w * 0.8, API.y + API.d, 0.2], offset: [-20, 76] } });
  door(api, { at: API, d: API.d, x: API.w * 0.33, w: API.w * 0.36, h: API.h * 0.62 });
  actors.set("api", api);
  actors.set("pod-mirror", pod(root, { kind: "pod", at: MIRROR, id: "mirror", sticker: { title: label("mirror"), anchor: [MIRROR.x + 0.1, MIRROR.y + 0.1, MIRROR.z + MIRROR.h], offset: [-10, -52] } }));
  actors.set("home", resource(root, { kind: "node", at: HOME, size: HOME, icon: { id: "node", at: { x: 4, y: 4 }, size: 0.85 } }));
  const on = HOME.h;
  actors.set("reads", link(root, [PAPER[0] + 0.7, PAPER[1] - 0.05, on], [KUBELET.x + 0.75, KUBELET.y + KUBELET.d + 0.12, on], { style: "call", cls: "link" }));
  actors.set("starts", link(root, [KUBELET.x + KUBELET.w + 0.1, KUBELET.y + 0.75, on], [STATIC.x - 0.12, KUBELET.y + 0.75, on], { style: "call", cls: "link" }));
  actors.set("kubelet", resource(root, { kind: "node", at: KUBELET, size: KUBELET, icon: "kubelet", sticker: { title: label("kubelet"), anchor: [KUBELET.x + 0.15, KUBELET.y + 0.15, KUBELET.z + KUBELET.h], offset: [0, -56] } }));
  actors.set("pod-static", pod(root, { kind: "pod", at: STATIC, size: STATIC, id: "static", sticker: { title: label("staticPod"), anchor: [STATIC.x + STATIC.w - 0.1, STATIC.y + 0.15, STATIC.z + STATIC.h], offset: [30, -60] } }));
  actors.set("sheet", solid(root, { kind: "chip", cls: "chip", at: { x: PAPER[0], y: PAPER[1], z: PAPER[2] }, h: 0.1, shape: SHEET, marks: SHEET.marks }));
  // Its name is a caption of its own: with the API server in the picture, the sheet is known and the room is needed.
  actors.set("name-sheet", caption(root, { title: label("file"), sub: [label("fileSub")], anchor: [PAPER[0] + 0.15, PAPER[1] + SHEET.d - 0.15, PAPER[2] + 0.1], offset: [-10, 80] }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: DaemonState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: DaemonState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, a.o === POD_OPACITY.absent ? "absent" : "ready");
  }
}

export const scene: SceneScript<DaemonState> = { labelKeys: LABEL_KEYS, labelParams: { node: ["n"] }, build, render, view, ...pictures<DaemonState>({ view }) };
