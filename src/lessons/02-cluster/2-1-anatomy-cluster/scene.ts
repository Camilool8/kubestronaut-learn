import { door, flow, floor, glyph, link, lit, pod, POD_SIZE, podStatus, resource, rim, solid } from "../../../engine/builders";
import { iso } from "../../../engine/iso";
import { CENTRE, leftOf, rightOf, seen, type Box, type Offset } from "../../../engine/layout";
import { cloud, disc, loopGlyph, slotsGlyph } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneEffects, type SceneScript } from "../../../engine/scene";
import { drawSticker } from "../../../engine/shapes";
import { pictures } from "../../../engine/storyboard";
import type { Phase } from "../../../engine/timeline";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 2.1 scene: a cluster, one picture per step. Each picture is drawn about the same centre and holds only what
 * its step is about: the nodes, one node from close up, the control plane, who calls whom, the cloud part, the add-ons,
 * and three ways to run a control plane.
 */
export interface ClusterState {
  picture: "nodes" | "node" | "control-plane" | "hub" | "cloud" | "addons" | "ways" | "recap";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  nodes: { picture: "nodes" },
  "one-node": { picture: "node" },
  "control-plane": { picture: "control-plane" },
  hub: { picture: "hub" },
  cloud: { picture: "cloud" },
  addons: { picture: "addons" },
  "how-it-runs": { picture: "ways" },
  recap: { picture: "recap" },
} satisfies Record<string, ClusterState>;

/** The facts strip: the control plane's components once the lesson has shown them, and a node's parts. */
export const facts = (s: ClusterState) => [
  { id: "cp", value: s.picture === "nodes" || s.picture === "node" ? 0 : 4 },
  { id: "nodeparts", value: 3 },
];

/* ---------------------------------------------------------------- layout (grid tiles) */

const C = CENTRE;
/** A sticker's leader starts at a top corner, never on the icon. */
const sideOf = (b: Box, offset: Offset): Pt3 => (offset[0] < 0 ? leftOf(b) : rightOf(b));

const PLATE = 0.3;
/** The row of three that the nodes, and later the three ways, stand on. */
const ROW = [-5.9, 0, 5.9] as const;
const NODES = ROW.map((r) => seen(r, 0, { w: 2.8, d: 2.8, h: PLATE })) as [Box, Box, Box];
/** A Pod's place on a node, `across` tiles to the right of its centre. */
const podOn = (b: Box, across: number) => ({ x: b.x + b.w / 2 + across / 2 - POD_SIZE.w / 2, y: b.y + b.d / 2 - across / 2 - POD_SIZE.d / 2, z: PLATE });

/** One node from close up: the runtime is the tray its Pod stands on. */
const BIG = seen(0, 0, { w: 6.6, d: 6.6, h: PLATE });
const RUNTIME = seen(0, -2.4, { w: 2.6, d: 2.6, h: 0.35 }, PLATE);
const GUEST = { w: 1.2, d: 1.44, h: 1.17 };
const KUBELET = seen(-3.2, 1.8, { w: 1.6, d: 1.6, h: 0.9 }, PLATE);
const PROXY = seen(3.2, 1.8, { w: 1.6, d: 1.6, h: 0.6 }, PLATE);

const CP = seen(0, 0, { w: 6.8, d: 6.8, h: PLATE });
const API = seen(0, -3.2, { w: 1.9, d: 1.7, h: 1.4 }, PLATE);
const ETCD = seen(3.4, 0, { w: 1.6, d: 1.6, h: 1 }, PLATE);
const SCHED = seen(-3.4, 0, { w: 1.6, d: 1.6, h: 0.6 }, PLATE);
const CM = seen(0, 3.4, { w: 1.6, d: 1.6, h: 0.6 }, PLATE);

/** The hub: the API server in the middle, everything that calls it around it. */
const HUB = seen(0, 0, { w: 2.1, d: 1.9, h: 1.5 });
const HUB_NODES = [seen(-5.2, -4.6, { w: 1.9, d: 1.9, h: PLATE }), seen(-7, 0, { w: 1.9, d: 1.9, h: PLATE }), seen(-5.2, 4.6, { w: 1.9, d: 1.9, h: PLATE })] as const;
const HUB_SCHED = seen(5.6, -3.4, { w: 1.6, d: 1.6, h: 0.6 });
const HUB_CM = seen(5.6, 3.4, { w: 1.6, d: 1.6, h: 0.6 });
const CALLERS: readonly [string, Box][] = [...HUB_NODES.map((b, i): [string, Box] => [`hub-node-${i}`, b]), ["hub-sched", HUB_SCHED], ["hub-cm", HUB_CM]];
/** A call runs along the floor from the caller's edge to the API server's. */
function callOf(b: Box): [Pt3, Pt3] {
  const [dx, dy] = [b.x + b.w / 2 - C, b.y + b.d / 2 - C];
  const n = Math.hypot(dx, dy);
  const [ux, uy] = [dx / n, dy / n];
  /** How far a centred box reaches along that direction. */
  const edge = (w: number, d: number) => Math.min(w / 2 / Math.max(Math.abs(ux), 1e-6), d / 2 / Math.max(Math.abs(uy), 1e-6));
  /** Whether the API server's block hides this point of the floor (a block hides what lies up to its height behind it). */
  const hidden = (r: number) =>
    Array.from({ length: 9 }, (_, i) => (HUB.h * i) / 8).some((s) => Math.abs(ux * r + s) < HUB.w / 2 + 0.15 && Math.abs(uy * r + s) < HUB.d / 2 + 0.15);
  const a = n - edge(b.w, b.d) - 0.15;
  let z = edge(HUB.w, HUB.d) + 0.2;
  while (hidden(z) && z < a - 1) z += 0.1;
  return [[C + ux * a, C + uy * a, 0], [C + ux * z, C + uy * z, 0]];
}

const CLOUD_CP = seen(-3.6, 0, { w: 4.8, d: 4.8, h: PLATE });
const CCM = seen(-2.6, 0, { w: 1.9, d: 1.9, h: 0.7 }, PLATE);
const PROVIDER = seen(5.4, 0, { w: 4, d: 4, h: 0.35 });

const WAY_MANAGED = seen(ROW[2], 0, { w: 3.4, d: 3.4, h: 0.35 });

const LABEL_KEYS = [
  "node", "pod", "kubelet", "runtime", "kubeProxy", "controlPlane", "api", "etcd", "scheduler", "controllerManager", "ccm", "cloud", "dns", "cni",
  "wayStatic", "wayStaticSub", "wayProcess", "wayProcessSub", "wayManaged", "wayManagedSub",
] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  /** The API server, wherever it stands: the block with the door. */
  const api = (id: string, b: Box, offset: Offset, anchor: Pt3 = sideOf(b, offset)) => {
    const g = resource(root, { kind: "control-plane", at: b, size: b, icon: "api", sticker: { title: label("api"), offset, anchor } });
    door(g, { at: b, d: b.d, x: b.w * 0.33, w: b.w * 0.36, h: b.h * 0.66 });
    actors.set(id, g);
  };
  /** The scheduler: four places, one taken. */
  const scheduler = (id: string, b: Box, offset: Offset) => {
    const g = resource(root, { kind: "control-plane", at: b, size: b, sticker: { title: label("scheduler"), offset, anchor: sideOf(b, offset) } });
    glyph(g, slotsGlyph(b.w * 0.6), { x: b.x + b.w * 0.2, y: b.y + b.d * 0.2, z: b.z + b.h });
    actors.set(id, g);
  };
  /** A controller manager: the control loop; the cloud one is optional, so it is dashed. */
  const controllers = (id: string, b: Box, title: LabelKey, offset: Offset, kind: "control-plane" | "ghost" = "control-plane") => {
    const g = resource(root, { kind, at: b, size: b, sticker: { title: label(title), offset, anchor: sideOf(b, offset) } });
    glyph(g, loopGlyph(b.w * 0.74), { x: b.x + b.w * 0.13, y: b.y + b.d * 0.13, z: b.z + b.h });
    actors.set(id, g);
  };

  // Three nodes with their Pods. The add-ons are Pods like the others, in the free place on two of them.
  NODES.forEach((b, i) => {
    const node = i === 0 ? { sticker: { title: label("node"), offset: [-14, 58] as Offset, anchor: [b.x + 0.3, b.y + b.d, PLATE] as Pt3 } } : {};
    actors.set(`node-${i}`, resource(root, { kind: "node", at: b, size: b, icon: { id: "node", at: { x: 1.95, y: 1.95 }, size: 0.7 }, ...node }));
    const guest = i === 2 ? { sticker: { title: label("pod"), offset: [44, -50] as Offset } } : {};
    actors.set(`pod-${i}`, pod(root, { kind: "pod", at: podOn(b, -0.95), id: String(i), ...guest }));
  });
  actors.set("dns", pod(root, { kind: "pod", at: podOn(NODES[0], 0.95), id: "dns", sticker: { title: label("dns"), offset: [30, -52] } }));
  actors.set("cni", pod(root, { kind: "pod", at: podOn(NODES[1], 0.95), id: "cni", sticker: { title: label("cni"), offset: [30, -52] } }));

  // One node from close up.
  actors.set("big-node", resource(root, { kind: "node", at: BIG, size: BIG, icon: { id: "node", at: { x: 0.3, y: 0.3 }, size: 0.9 }, sticker: { title: label("node"), offset: [-40, -46], anchor: [BIG.x, BIG.y + 2.4, PLATE] } }));
  const runtime = resource(root, { kind: "container", at: RUNTIME, size: RUNTIME, sticker: { title: label("runtime"), offset: [60, -6] } });
  rim(runtime, RUNTIME);
  actors.set("runtime", runtime);
  const guestAt = { x: RUNTIME.x + (RUNTIME.w - GUEST.w) / 2, y: RUNTIME.y + (RUNTIME.d - GUEST.d) / 2, z: RUNTIME.z + RUNTIME.h };
  actors.set("guest", pod(root, { kind: "pod", at: guestAt, size: GUEST, id: "guest", sticker: { title: label("pod"), offset: [44, -40], anchor: rightOf({ ...guestAt, ...GUEST }) } }));
  actors.set("kubelet", resource(root, { kind: "node", at: KUBELET, size: KUBELET, icon: "kubelet", sticker: { title: label("kubelet"), offset: [-50, 30], anchor: leftOf(KUBELET) } }));
  actors.set("kube-proxy", resource(root, { kind: "node", at: PROXY, size: PROXY, icon: "k-proxy", sticker: { title: label("kubeProxy"), offset: [50, 30], anchor: rightOf(PROXY) } }));

  // The control plane and its four components.
  actors.set("cp", resource(root, { kind: "control-plane", at: CP, size: CP, icon: { id: "control-plane", at: { x: 0.3, y: 0.3 }, size: 0.9 }, sticker: { title: label("controlPlane"), offset: [-50, -46], anchor: [CP.x, CP.y + 2.4, PLATE] } }));
  api("api", API, [56, -34]);
  actors.set("etcd", solid(root, {
    kind: "control-plane", cls: "etcd", at: ETCD, h: ETCD.h, shape: { ring: disc(ETCD.w), w: ETCD.w, d: ETCD.d }, bands: [0.34, 0.68], round: true, icon: "etcd", iconFrac: 0.6,
    sticker: { title: label("etcd"), offset: [56, -30], anchor: [ETCD.x + ETCD.w * 0.85, ETCD.y + ETCD.d * 0.15, ETCD.z + ETCD.h] },
  }));
  scheduler("sched", SCHED, [-50, 34]);
  controllers("cm", CM, "controllerManager", [60, 36]);

  // The hub: calls first, so blocks stand over their ends.
  for (const [id, b] of CALLERS) actors.set(`call-${id}`, link(root, ...callOf(b), { style: "call", cls: "link link--call" }));
  HUB_NODES.forEach((b, i) => {
    const g = resource(root, { kind: "node", at: b, size: b });
    const k: Box = { x: b.x + 0.35, y: b.y + 0.35, z: PLATE, w: 1.2, d: 1.2, h: 0.55 };
    resource(g, { kind: "node", at: k, size: k, icon: "kubelet", ...(i === 0 ? { sticker: { title: label("kubelet"), offset: [-34, -34] as Offset, anchor: leftOf(k) } } : {}) });
    actors.set(`hub-node-${i}`, g);
  });
  scheduler("hub-sched", HUB_SCHED, [36, -34]);
  api("hub-api", HUB, [-24, -44], [HUB.x, HUB.y, HUB.h]);
  controllers("hub-cm", HUB_CM, "controllerManager", [30, 44]);

  // The optional cloud part: a dashed controller manager that calls a provider.
  actors.set("cloud-cp", resource(root, { kind: "control-plane", at: CLOUD_CP, size: CLOUD_CP, icon: { id: "control-plane", at: { x: 0.3, y: 0.3 }, size: 0.9 }, sticker: { title: label("controlPlane"), offset: [-30, -46], anchor: [CLOUD_CP.x, CLOUD_CP.y + 1.8, PLATE] } }));
  actors.set("provider", solid(root, { kind: "node", cls: "provider", at: PROVIDER, h: PROVIDER.h, shape: cloud(PROVIDER.w), round: true, sticker: { title: label("cloud"), offset: [30, -60], anchor: [PROVIDER.x + 1.9, PROVIDER.y + 1.1, PROVIDER.h] } }));
  actors.set("call-cloud", link(root, [CCM.x + CCM.w - 0.1, CCM.y + 0.1, PLATE], [PROVIDER.x + 0.75, PROVIDER.y + PROVIDER.d - 0.75, PLATE], { style: "call", cls: "link link--cloud" }));
  controllers("ccm", CCM, "ccm", [-60, 64], "ghost");

  // Three ways to run the same control plane, on the nodes' row: four Pods, one process, or out of sight.
  const way = (id: string, title: LabelKey, sub: LabelKey, b: Box, g: SVGGElement) => {
    drawSticker(g, iso(b.x + b.w - 0.4, b.y + b.d - 0.4, b.z + b.h), [-1, 66], label(title), [label(sub)]);
    actors.set(id, g);
  };
  const [first, second] = NODES;
  const statics = resource(root, { kind: "node", at: first, size: first });
  const small = { w: 0.8, d: 0.96, h: 0.78 };
  for (const [dx, dy] of [[0.4, 0.3], [1.6, 0.3], [0.4, 1.54], [1.6, 1.54]] as const) {
    podStatus(pod(statics, { kind: "pod", at: { x: first.x + dx, y: first.y + dy, z: PLATE }, size: small }), "ready");
  }
  way("way-static", "wayStatic", "wayStaticSub", first, statics);
  const process = resource(root, { kind: "node", at: second, size: second });
  const one: Box = { x: second.x + 0.45, y: second.y + 0.45, z: PLATE, w: 1.9, d: 1.9, h: 1 };
  resource(process, { kind: "control-plane", at: one, size: one, icon: "control-plane" });
  way("way-process", "wayProcess", "wayProcessSub", second, process);
  const managed = solid(root, { kind: "node", at: WAY_MANAGED, h: WAY_MANAGED.h, shape: cloud(WAY_MANAGED.w), round: true, icon: "control-plane", iconFrac: 0.4 });
  way("way-managed", "wayManaged", "wayManagedSub", WAY_MANAGED, managed);

  for (const id of ["pod-0", "pod-1", "pod-2", "dns", "cni", "guest"]) podStatus(actors.get(id)!, "ready");
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ROW_ACTORS = ["node-0", "node-1", "node-2", "pod-0", "pod-1", "pod-2"];
const HUB_ACTORS = ["hub-api", ...CALLERS.flatMap(([id]) => [id, `call-${id}`])];
/** What each picture holds. */
const HOLDS: Record<ClusterState["picture"], readonly string[]> = {
  nodes: ROW_ACTORS,
  node: ["big-node", "runtime", "guest", "kubelet", "kube-proxy"],
  "control-plane": ["cp", "api", "etcd", "sched", "cm"],
  hub: HUB_ACTORS,
  cloud: ["cloud-cp", "ccm", "call-cloud", "provider"],
  addons: [...ROW_ACTORS, "dns", "cni"],
  ways: ["way-static", "way-process", "way-managed"],
  recap: HUB_ACTORS,
};
/** What a picture lights: the one thing, or the pair, its step is about. */
const LIGHTS: Partial<Record<ClusterState["picture"], readonly string[]>> = { hub: ["hub-api"], cloud: ["ccm"], addons: ["dns", "cni"] };
const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: ClusterState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture]?.includes(id) ?? false }]));
}

function render(actors: Map<string, SVGGElement>, s: ClusterState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

/* ---------------------------------------------------------------- traffic */

const traffic = new WeakMap<SVGGElement, ReturnType<typeof flow>[]>();
/** On the hub step each caller sends the API server three requests; they stop on their own, or when the step ends. */
function effects(fx: SceneEffects, phase: Phase | null, s: ClusterState): void {
  if (phase && s.picture === "hub") return;
  for (const c of traffic.get(fx.root) ?? []) c.stop();
  traffic.delete(fx.root);
  if (s.picture !== "hub" || fx.reduced()) return;
  const before = fx.root.querySelector('[data-actor="hub-node-0"]');
  traffic.set(fx.root, CALLERS.map(([, b]) => flow(fx.loop, fx.root, { route: callOf(b), every: 1200, speed: 2.6, count: 3, reduced: fx.reduced, before })));
}

export const scene: SceneScript<ClusterState> = { labelKeys: LABEL_KEYS, build, render, view, effects, ...pictures<ClusterState>({ view }) };
