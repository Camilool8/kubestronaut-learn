import { chip, door, floor, link, lit, pod, podStatus, region, resource, solid } from "../../../engine/builders";
import { stickerText } from "../../../engine/shapes";
import { place, setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { storyboard, type Beat, type Row } from "../../../engine/storyboard";
import { disc } from "../../../engine/outlines";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 2.1 scene: the whole cluster. Three worker nodes stand on the floor, each with a Pod, a kubelet and a
 * kube-proxy. The control plane plate arrives with its four components, the links that all end at the API server
 * follow, then the optional cloud controller manager, two add-on Pods, and a tag that names three ways of running the
 * same parts.
 */
export interface ClusterState {
  /** Control plane pieces on screen, in order: 1 the plate, 2 API server, 3 etcd, 4 scheduler, 5 controller manager. */
  cp: 0 | 1 | 2 | 3 | 4 | 5;
  /** Links to the API server on screen, in order: the three kubelets, the scheduler, the controller manager. */
  links: 0 | 1 | 2 | 3 | 4 | 5;
  /** Cloud pieces on screen, in order: 1 the cloud controller manager and the cloud API, 2 the dashed link. */
  cloud: 0 | 1 | 2;
  /** The API server is lit: the step is about it. */
  hub: boolean;
  /** Add-on pieces on screen, in order: 1 DNS, 2 the network plugin. */
  addons: 0 | 1 | 2;
  /** The tag on the control plane plate. */
  way: "none" | "static" | "process" | "managed";
}

const start: ClusterState = { cp: 0, links: 0, hub: false, cloud: 0, addons: 0, way: "none" };
const controlPlane: ClusterState = { ...start, cp: 5 };
const hub: ClusterState = { ...controlPlane, links: 5, hub: true };
const cloud: ClusterState = { ...hub, hub: false, cloud: 2 };
const addons: ClusterState = { ...cloud, addons: 2 };
const runs: ClusterState = { ...addons, way: "managed" };

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  nodes: start,
  "control-plane": controlPlane,
  hub,
  cloud,
  addons,
  "how-it-runs": runs,
  recap: { ...runs },
} satisfies Record<string, ClusterState>;

/** The facts strip: control plane components on screen (the cloud controller manager is optional, not counted), and the node's parts. */
export const facts = (s: ClusterState) => [
  { id: "cp", value: Math.max(0, s.cp - 1) },
  { id: "nodeparts", value: 3 },
];

/* ---------------------------------------------------------------- layout (grid tiles) */

const NODE_W = 3.4;
const NODE_D = 3.0;
const NODE_H = 0.3;
/** The nodes stand along a line that runs across the screen, so the scene is wide and low. */
const NODE_X = [0, 4, 8] as const;
const NODE_Y = [8, 4, 0] as const;
const PLATE_H = 0.3;
const TOP = NODE_H;

const node = (i: number) => ({ x: NODE_X[i]!, y: NODE_Y[i]!, z: 0, w: NODE_W, d: NODE_D, h: NODE_H });
const POD = { w: 0.74, d: 0.9, h: 0.7 };
/** A Pod and an add-on Pod stand in the back row of a node, the kubelet and kube-proxy in the front row. */
const podAt = (i: number) => ({ x: NODE_X[i]! + 0.4, y: NODE_Y[i]! + 0.85, z: TOP });
const addonAt = (i: number) => ({ x: NODE_X[i]! + 1.5, y: NODE_Y[i]! + 0.85, z: TOP });
const kubeletAt = (i: number) => ({ x: NODE_X[i]! + 0.3, y: NODE_Y[i]! + 1.95, z: TOP, w: 1.6, d: 0.85, h: 0.35 });
const proxyAt = (i: number) => ({ x: NODE_X[i]! + 2.1, y: NODE_Y[i]! + 1.95, z: TOP, w: 1.0, d: 0.85, h: 0.35 });

const PLATE = { x: 7.6, y: 8.3, z: 0, w: 6.4, d: 5, h: PLATE_H };
const on = (dx: number, dy: number) => ({ x: PLATE.x + dx, y: PLATE.y + dy, z: PLATE_H });
const API = { ...on(2.4, 0.5), w: 1.5, d: 1.3, h: 1.1 };
const ETCD = { ...on(4.4, 0.6), size: 1.1, h: 0.8 };
const SCHED = { ...on(0.4, 2.8), w: 1.1, d: 1.1, h: 0.5 };
const CM = { ...on(2.0, 2.8), w: 1.2, d: 1.1, h: 0.5 };
const CCM = { ...on(3.9, 2.8), w: 1.2, d: 1.1, h: 0.4 };
const TAG = on(3.7, 4.2);
/** The cloud API: a dotted ring outside the plate, to its right. */
const CLOUD = { x: 14.9, y: 6.1, z: 0, w: 2.8, d: 2.2 };

/** Where each link ends: on the API server's footprint, so its block stands over the end. */
const nodeFront = (i: number, dx: number): Pt3 => [NODE_X[i]! + dx, NODE_Y[i]! + 2.8, TOP];

const LABEL_KEYS = ["node", "nodeBand", "kubeProxy", "controlPlane", "tagStatic", "tagProcess", "tagManaged", "api", "etcd", "scheduler", "controllerManager", "ccm", "cloud", "dns", "cni"] as const;
let text: Record<string, string> = {};
const label = (k: (typeof LABEL_KEYS)[number]) => text[k] ?? "";

/* ---------------------------------------------------------------- build, view, render */

const NODES = [0, 1, 2] as const;
const PODS = ["pod-1", "pod-2", "pod-3"] as const;
const TAG_KEY = { static: "tagStatic", process: "tagProcess", managed: "tagManaged" } as const;

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  text = labels;
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  // Plates first, then the links that lie on them, then everything that stands on a plate.
  for (const i of NODES) {
    const n = resource(root, {
      kind: "node", cls: "node", at: node(i), size: node(i),
      icon: { id: "node", at: { x: 2.65, y: 0.25 }, size: 0.6 },
      ...(i === 0 ? { sticker: { title: label("node"), offset: [-70, -34] as [number, number], anchor: [NODE_X[0], NODE_Y[0], TOP] as Pt3 } } : {}),
    });
    actors.set(`node-${i + 1}`, n);
  }
  actors.set("cp", resource(root, {
    kind: "control-plane", cls: "control-plane", at: PLATE, size: PLATE,
    icon: { id: "control-plane", at: { x: 0.25, y: 0.25 }, size: 0.7 },
    sticker: { title: label("controlPlane"), offset: [-112, 28], anchor: [PLATE.x, PLATE.y + PLATE.d, PLATE_H] },
  }));

  const links: [string, Pt3, Pt3][] = [
    ["l-kubelet-1", nodeFront(0, 1.1), [API.x + 0.05, API.y + 0.8, PLATE_H]],
    ["l-kubelet-2", nodeFront(1, 1.1), [API.x + 0.5, API.y + 0.05, PLATE_H]],
    ["l-kubelet-3", nodeFront(2, 1.1), [API.x + 1.1, API.y + 0.05, PLATE_H]],
    ["l-sched", [SCHED.x + 0.55, SCHED.y, PLATE_H], [API.x + 0.4, API.y + API.d, PLATE_H]],
    ["l-cm", [CM.x + 0.6, CM.y, PLATE_H], [API.x + 1.0, API.y + API.d, PLATE_H]],
  ];
  for (const [id, from, to] of links) actors.set(id, link(root, from, to, { style: "owner", cls: `link link--${id}` }));
  // An add-on Pod's link runs forward between the node's kubelet and kube-proxy, then to the API server.
  const addonLink = (id: string, i: number, to: Pt3) => {
    const lane = NODE_X[i]! + 2.0;
    const from: Pt3 = [NODE_X[i]! + 1.87, NODE_Y[i]! + 1.75, TOP];
    actors.set(id, link(root, from, to, { style: "owner", cls: `link link--${id}`, via: [[lane, NODE_Y[i]! + 1.85, TOP], [lane, NODE_Y[i]! + NODE_D, TOP]] }));
  };
  addonLink("l-dns", 0, [API.x + 0.05, API.y + 1.1, PLATE_H]);
  addonLink("l-cni", 1, [API.x + 0.8, API.y + 0.05, PLATE_H]);
  actors.set("l-cloud", link(root, [CCM.x + CCM.w, CCM.y + CCM.d / 2, PLATE_H], [CLOUD.x + 0.2, CLOUD.y + CLOUD.d / 2, 0], { style: "selector", cls: "link link--cloud" }));
  actors.set("cloud", region(root, {
    at: CLOUD, size: CLOUD, shape: "round", line: "dotted",
    sticker: { title: label("cloud"), offset: [20, 22], anchor: [CLOUD.x + CLOUD.w / 2, CLOUD.y + CLOUD.d, 0] },
  }));

  // Node parts and Pods.
  for (const i of NODES) {
    const g = actors.get(`node-${i + 1}`)!;
    const k = kubeletAt(i);
    resource(g, {
      kind: "node", cls: "kubelet", at: k, size: k, icon: "kubelet",
      ...(i === 0 ? { sticker: { title: label("nodeBand"), offset: [-135, 10] as [number, number], anchor: [k.x, k.y + k.d, k.z + k.h] as Pt3 } } : {}),
    });
    const p = proxyAt(i);
    resource(g, {
      kind: "node", cls: "kube-proxy", at: p, size: p, icon: "k-proxy",
      ...(i === 0 ? { sticker: { title: label("kubeProxy"), offset: [-20, 95] as [number, number], anchor: [p.x + p.w, p.y + p.d, p.z + p.h] as Pt3 } } : {}),
    });
    actors.set(PODS[i]!, pod(root, { kind: "pod", at: podAt(i), size: POD, id: String(i + 1) }));
  }
  const addon = (id: string, i: number, key: "dns" | "cni") =>
    actors.set(id, pod(root, { kind: "pod-alt", cls: `pod addon addon--${id}`, at: addonAt(i), size: POD, id, sticker: { title: label(key), offset: [34, -50] } }));
  addon("dns", 0, "dns");
  addon("cni", 1, "cni");

  const block = (id: string, key: "api" | "scheduler" | "controllerManager", b: typeof API, icon: "api" | "sched" | "c-m", offset: [number, number]) =>
    actors.set(id, resource(root, { kind: "control-plane", cls: id, at: b, size: b, icon, sticker: { title: label(key), offset } }));
  block("api", "api", API, "api", [10, -62]);
  door(actors.get("api")!, { at: API, d: API.d, x: 0.55, w: 0.6, h: 0.8 });
  actors.set("etcd", solid(root, {
    kind: "control-plane", cls: "etcd", at: ETCD, h: ETCD.h, shape: { ring: disc(ETCD.size), w: ETCD.size, d: ETCD.size },
    bands: [0.28, 0.56], round: true, icon: "etcd", iconFrac: 0.6, sticker: { title: label("etcd"), offset: [30, -56] },
  }));
  block("sched", "scheduler", SCHED, "sched", [-96, 46]);
  block("cm", "controllerManager", CM, "c-m", [-20, 70]);
  actors.set("ccm", resource(root, {
    kind: "ghost", cls: "ccm", at: CCM, size: CCM, icon: "c-c-m",
    sticker: { title: label("ccm"), offset: [60, 14], anchor: [CCM.x + CCM.w, CCM.y + CCM.d / 2, CCM.z + CCM.h] },
  }));

  // The tag: one chip whose word changes with the way the control plane runs.
  actors.set("tag", chip(root, { look: "tag", at: TAG, sticker: { title: label("tagStatic"), alts: [label("tagProcess"), label("tagManaged")], offset: [34, 40] } }));
  return actors;
}

function view(s: ClusterState): Record<string, ActorView> {
  const o = (on: boolean): ActorView => ({ o: on ? 1 : 0 });
  const v: Record<string, ActorView> = {
    cp: o(s.cp >= 1),
    api: { ...o(s.cp >= 2), lit: s.hub },
    etcd: o(s.cp >= 3),
    sched: o(s.cp >= 4),
    cm: o(s.cp >= 5),
    "l-kubelet-1": o(s.links >= 1),
    "l-kubelet-2": o(s.links >= 2),
    "l-kubelet-3": o(s.links >= 3),
    "l-sched": o(s.links >= 4),
    "l-cm": o(s.links >= 5),
    ccm: o(s.cloud >= 1),
    cloud: o(s.cloud >= 1),
    "l-cloud": o(s.cloud >= 2),
    dns: o(s.addons >= 1),
    cni: o(s.addons >= 2),
    "l-dns": o(s.addons >= 1),
    "l-cni": o(s.addons >= 2),
    tag: { ...o(s.way !== "none"), title: label(TAG_KEY[s.way === "none" ? "static" : s.way]) },
  };
  for (const i of NODES) {
    v[`node-${i + 1}`] = o(true);
    v[PODS[i]!] = o(true);
  }
  return v;
}

function render(actors: Map<string, SVGGElement>, s: ClusterState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    if (a.at) place(el, a.at);
    lit(el, !!a.lit);
    const sticker = a.title === undefined ? null : el.querySelector(".sticker");
    if (sticker) stickerText(sticker, { title: a.title });
  }
  for (const id of [...PODS, "dns", "cni"]) {
    const el = actors.get(id);
    if (el) podStatus(el, "ready");
  }
}

/* ---------------------------------------------------------------- moves */

const enters = (actor: string, set?: Partial<ClusterState>): Beat<ClusterState> => ({ actor, action: "enter", ...(set ? { set } : {}) });
const shows = (actor: string, set?: Partial<ClusterState>): Beat<ClusterState> => ({ actor, action: "show", ...(set ? { set } : {}) });
/** The tag's word changes after a hold long enough to read the one before. */
const retag = (to: "process" | "managed"): Row<ClusterState> => [{ actor: "tag", action: "pulse", delay: 1800, set: { way: to } }];

const { plan, reduce } = storyboard<ClusterState>({
  states: STATES,
  view,
  moves: {
    // The plate lands, then each component in turn.
    "nodes>control-plane": [
      enters("cp", { cp: 1 }),
      enters("api", { cp: 2 }),
      enters("etcd", { cp: 3 }),
      enters("sched", { cp: 4 }),
      enters("cm", { cp: 5 }),
    ],
    // The API server lights up, then the links that end at it appear one by one.
    "control-plane>hub": [
      { actor: "api", action: "pulse", set: { hub: true } },
      shows("l-kubelet-1", { links: 1 }),
      shows("l-kubelet-2", { links: 2 }),
      shows("l-kubelet-3", { links: 3 }),
      shows("l-sched", { links: 4 }),
      shows("l-cm", { links: 5 }),
    ],
    "hub>cloud": [[shows("ccm", { cloud: 1, hub: false }), shows("cloud")], shows("l-cloud", { cloud: 2 })],
    "cloud>addons": [
      enters("dns"),
      shows("l-dns", { addons: 1 }),
      enters("cni"),
      shows("l-cni", { addons: 2 }),
    ],
    // The tag names three ways to run the same parts, one after the other.
    "addons>how-it-runs": [
      { actor: "tag", action: "stamp", set: { way: "static" } },
      retag("process"),
      retag("managed"),
    ],
    "how-it-runs>recap": [{ actor: "api", action: "pulse" }],
  },
});

export const scene: SceneScript<ClusterState> = { labelKeys: LABEL_KEYS, build, render, view, plan, reduce };
