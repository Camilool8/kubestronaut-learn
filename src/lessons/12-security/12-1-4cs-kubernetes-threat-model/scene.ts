import { caption, chip, container, door, floor, laptop, link, lit, pod, podStatus, registry, resource, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 12.1 scene: the four layers of the 4Cs as four plates on top of each other, and then the five places where an attacker can stand:
 * outside, in a Pod, with a stolen key, on a node, and in an image.
 */
export interface AttackState {
  picture: "layers" | "outside" | "pod" | "key" | "node" | "image";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  layers: { picture: "layers" },
  outside: { picture: "outside" },
  pod: { picture: "pod" },
  key: { picture: "key" },
  node: { picture: "node" },
  image: { picture: "image" },
  recap: { picture: "layers" },
} satisfies Record<string, AttackState>;

type Picture = AttackState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  layers: ["cloud", "cluster", "ctr", "code", "name-cloud", "name-cluster", "name-ctr", "name-code"],
  outside: ["api", "node", "pod-shop", "pod-db", "laptop", "to-api", "to-shop", "name-att", "name-api-who", "name-shop-open"],
  pod: ["api", "node", "pod-shop", "pod-db", "from-shop", "to-db", "name-shop-in", "name-api-token", "name-db"],
  key: ["api", "node", "pod-shop", "pod-db", "laptop", "key", "to-api", "name-att-only", "name-key", "name-api-ana"],
  node: ["api", "node", "pod-shop", "pod-db", "name-node-in", "name-shop-reach", "name-db-reach"],
  image: ["api", "node", "pod-shop", "pod-db", "registry", "pulls", "name-reg", "name-shop-starts"],
};
const LIGHTS: Record<Picture, string> = { layers: "code", outside: "laptop", pod: "pod-shop", key: "key", node: "node", image: "registry" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.3);
/** The four layers, each on the one below it. */
const CLOUD = seen(0, 1.6, { w: 6.4, d: 6.4, h: 0.4 });
const on = (b: Box, w: number, h: number): Box => ({ x: b.x + (b.w - w) / 2, y: b.y + (b.d - w) / 2, z: b.z + b.h, w, d: w, h });
const CLUSTER = on(CLOUD, 4.7, 0.4);
const CONTAINER = on(CLUSTER, 2.6, 0.9);
const CODE: Box = { x: CONTAINER.x + (2.6 - PAPER.w) / 2, y: CONTAINER.y + (2.6 - PAPER.d) / 2, z: CONTAINER.z + CONTAINER.h, w: PAPER.w, d: PAPER.d, h: 0.1 };
/** A small cluster: the API server behind, and a node with two Pods in front. */
const API = seen(-0.6, -4, { w: 1.9, d: 1.9, h: 1 });
const NODE = seen(3, 2.2, { w: 4.2, d: 4.2, h: 0.25 });
const POD = { w: 0.95, d: 1.1, h: 0.95 };
const SHOP: Box = { x: NODE.x + 0.4, y: NODE.y + 2.2, z: NODE.h, ...POD };
const DB: Box = { x: NODE.x + 2.7, y: NODE.y + 0.8, z: NODE.h, ...POD };
const LAPTOP = seen(-5.6, 0.4, { w: 1.9, d: 1.5, h: 0.14 });
const REGISTRY = seen(-5.4, 0.4, { w: 1.9, d: 1.9, h: 1 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["cloud", "cluster", "ctr", "code", "att", "outside", "api", "who", "shop", "open", "inside", "token", "db", "key", "isAna", "node", "onNode", "reach", "reg", "bad", "starts"] as const;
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
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  const box = (id: string, b: Box) => actors.set(id, container(root, { at: b, size: b, cls: "container" }));
  actors.set("cloud", resource(root, { kind: "node", at: CLOUD, size: CLOUD }));
  actors.set("cluster", resource(root, { kind: "control-plane", at: CLUSTER, size: CLUSTER }));
  box("ctr", CONTAINER);
  paper("code", CODE);
  text("name-cloud", "cloud", [], [CLOUD.x + 0.1, CLOUD.y + CLOUD.d - 0.1, 0.2], [-20, 50]);
  text("name-cluster", "cluster", [], [CLUSTER.x + CLUSTER.w - 0.1, CLUSTER.y + 0.1, CLUSTER.z + 0.2], [30, 60]);
  text("name-ctr", "ctr", [], [CONTAINER.x + 0.1, CONTAINER.y + CONTAINER.d - 0.1, CONTAINER.z + 0.6], [-70, -50]);
  text("name-code", "code", [], above(CODE), [40, -50]);

  // The cluster that somebody attacks.
  const api = resource(root, { kind: "control-plane", at: API, size: API, icon: "api" });
  door(api, { at: API, d: API.d, x: 0.4, w: 0.6, h: API.h * 0.6 });
  actors.set("api", api);
  text("name-api-who", "api", ["who"], above(API), [40, -40]);
  text("name-api-token", "api", ["token"], above(API), [40, -40]);
  text("name-api-ana", "api", ["isAna"], above(API), [40, -40]);
  actors.set("node", resource(root, { kind: "node", at: NODE, size: NODE }));
  make("db", DB);
  make("shop", SHOP);
  const front: Pt3 = [SHOP.x + 0.3, SHOP.y + SHOP.d, SHOP.z];
  const right: Pt3 = [DB.x + DB.w, DB.y + 0.2, DB.z + 0.5];
  text("name-shop-open", "shop", ["open"], front, [-50, 70]);
  text("name-shop-in", "shop", ["inside"], front, [-50, 70]);
  text("name-shop-reach", "shop", ["reach"], front, [-50, 70]);
  text("name-shop-starts", "shop", ["starts"], front, [-50, 70]);
  text("name-db", "db", [], right, [30, -50]);
  text("name-db-reach", "db", ["reach"], right, [20, -50]);
  text("name-node-in", "node", ["onNode"], below(NODE), [40, 40]);

  // Outside, or with a stolen key.
  actors.set("laptop", laptop(root, { at: LAPTOP, size: LAPTOP }));
  const foot: Pt3 = [LAPTOP.x + 0.6, LAPTOP.y + LAPTOP.d, 0];
  text("name-att", "att", ["outside"], foot, [-10, 50]);
  text("name-att-only", "att", [], foot, [-10, 50]);
  call("to-api", point(-4, -0.6), point(-2.2, -2.7));
  call("to-shop", point(-4, 0.8), point(-0.4, 1.8));
  const at = point(-3.9, -3.8);
  actors.set("key", chip(root, { look: "token", at: { x: at[0], y: at[1], z: 0 } }));
  text("name-key", "key", [], [at[0] + 0.1, at[1] + 0.1, 0.1], [-40, -40]);

  // From the Pod to the API server and to its neighbour.
  call("from-shop", point(1, -0.2, 0.5), point(0, -2.1));
  call("to-db", point(2.5, 1.7, 0.8), point(3.7, 1.7, 0.8));

  // The bad code comes in an image that you start yourself.
  actors.set("registry", registry(root, { at: REGISTRY, size: REGISTRY }));
  text("name-reg", "reg", ["bad"], above(REGISTRY), [-20, -50]);
  call("pulls", point(-3.6, 0.8), point(-0.4, 1.8));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: AttackState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: AttackState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<AttackState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<AttackState>({ view }) };
