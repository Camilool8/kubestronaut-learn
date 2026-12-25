import { caption, door, floor, glyph, link, lit, pod, podStatus, POD_SIZE, resource, solid } from "../../../engine/builders";
import { leftOf, seen, type Box, type Offset } from "../../../engine/layout";
import { DIM_OPACITY } from "../../../engine/motion";
import { disc, splitGlyph } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 2.7 scene: one control plane machine and two nodes; then three machines behind a load balancer, each with an API
 * server, and etcd either beside it or on three machines of its own.
 */
export interface PlaneState {
  picture: "one" | "three" | "stacked" | "external" | "build" | "whole";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  one: { picture: "one" },
  three: { picture: "three" },
  stacked: { picture: "stacked" },
  external: { picture: "external" },
  build: { picture: "build" },
  recap: { picture: "whole" },
} satisfies Record<string, PlaneState>;

type Picture = PlaneState["picture"];
const MACHINES: Record<Picture, number> = { one: 1, three: 3, stacked: 3, external: 6, build: 3, whole: 3 };
/** The fact: the machines that hold the control plane and etcd (the nodes are not counted). */
export const facts = (s: PlaneState) => [{ id: "machines", value: MACHINES[s.picture] }];

/* ---------------------------------------------------------------- layout (grid tiles) */

const H = 0.3;
const PLATE = { w: 3, d: 3, h: H };
const SPREAD = [-6.3, 0, 6.3] as const;
const PLANES = SPREAD.map((r) => seen(r, -1, PLATE)) as [Box, Box, Box];
const STORES = SPREAD.map((r) => seen(r, -7, { w: 2.2, d: 2.2, h: H })) as [Box, Box, Box];
const apiOn = (n: Box): Box => ({ x: n.x + 0.25, y: n.y + 1.35, z: H, w: 1.4, d: 1.3, h: 1 });
const etcdOn = (n: Box): Box => ({ x: n.x + 1.65, y: n.y + 0.2, z: H, w: 1.15, d: 1.15, h: 0.75 });
/** The node that asks, in place of all of them. */
const ASKS = seen(-6.3, 6.4, { w: 2.2, d: 2.2, h: H });
const BALANCER = seen(0, 6.4, { w: 1.7, d: 1.7, h: 0.6 });

const ONE = seen(-4, -0.8, PLATE);
const NODES = [seen(3.4, -3.4, { w: 2.6, d: 2.6, h: H }), seen(3.4, 3, { w: 2.6, d: 2.6, h: H })] as const;

/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const { x, y } = seen(across, down, { w: 0, d: 0, h: 0 });
  return [x, y, 0];
};

const LABEL_KEYS = ["cp", "down", "nodes", "api", "etcd", "balancer", "address", "own", "first", "others", "third", "init", "join", "node"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  /** An API server on a machine: the block with the door. */
  const api = (parent: SVGGElement, b: Box) => {
    const g = resource(parent, { kind: "control-plane", at: b, size: b, icon: "api" });
    door(g, { at: b, d: b.d, x: b.w * 0.33, w: b.w * 0.36, h: b.h * 0.66 });
  };
  const etcd = (parent: SVGGElement, b: Box) => solid(parent, { kind: "control-plane", cls: "etcd", at: b, h: b.h, shape: { ring: disc(b.w), w: b.w, d: b.d }, bands: [b.h * 0.34, b.h * 0.68], icon: "etcd", iconFrac: 0.6 });
  const machine = (id: string, b: Box) => {
    const g = resource(root, { kind: "node", at: b, size: b });
    actors.set(id, g);
    return g;
  };

  const only = machine("only", ONE);
  etcd(only, etcdOn(ONE));
  api(only, apiOn(ONE));
  actors.set("name-only", caption(root, { title: label("cp"), sub: [label("down")], anchor: leftOf({ ...ONE, h: H }), offset: [-10, -90] }));
  NODES.forEach((n, i) => {
    const g = machine(`node-${i}`, n);
    podStatus(pod(g, { kind: "pod", at: { x: n.x + 0.3 + (n.w - POD_SIZE.w) / 4, y: n.y + 0.5, z: H }, id: String(i) }), "ready");
  });
  actors.set("name-nodes", caption(root, { title: label("nodes"), anchor: [NODES[1].x + NODES[1].w, NODES[1].y + 1.2, H], offset: [40, 30] }));

  STORES.forEach((n, i) => {
    const g = machine(`store-${i}`, n);
    etcd(g, { x: n.x + 0.45, y: n.y + 0.45, z: H, w: 1.3, d: 1.3, h: 0.8 });
  });
  PLANES.forEach((n, i) => {
    machine(`plane-${i}`, n);
    const inner = etcd(root, etcdOn(n));
    actors.set(`member-${i}`, inner);
    const front = resource(root, { kind: "control-plane", at: apiOn(n), size: apiOn(n), icon: "api" });
    door(front, { at: apiOn(n), d: 1.3, x: 1.4 * 0.33, w: 1.4 * 0.36, h: 0.66 });
    actors.set(`api-${i}`, front);
  });

  const balancer = resource(root, { kind: "network", at: BALANCER, size: BALANCER, sticker: { title: label("balancer"), sub: [label("address")], offset: [50, 30], anchor: [BALANCER.x + BALANCER.w, BALANCER.y + 0.5, 0.4] } });
  glyph(balancer, splitGlyph(1.1), { x: BALANCER.x + 0.3, y: BALANCER.y + 0.3, z: BALANCER.h });
  actors.set("balancer", balancer);
  actors.set("send-0", link(root, point(-1.9, 5), point(-4.4, 2.3), { style: "call", cls: "link" }));
  actors.set("send-1", link(root, point(0, 3.7), point(0, 2.3), { style: "call", cls: "link" }));
  actors.set("send-2", link(root, point(1.9, 5), point(4.4, 2.3), { style: "call", cls: "link" }));
  actors.set("nodes-ask", link(root, point(-3.8, 6.4), point(-2, 6.4), { style: "call", cls: "link" }));
  podStatus(pod(machine("asks", ASKS), { kind: "pod", at: { x: ASKS.x + 0.55, y: ASKS.y + 0.55, z: H }, id: "asks" }), "ready");
  actors.set("name-ask", caption(root, { title: label("node"), anchor: [ASKS.x + ASKS.w * 0.4, ASKS.y + ASKS.d, H], offset: [-10, 44] }));

  const last = PLANES[2];
  actors.set("name-api", caption(root, { title: label("api"), anchor: leftOf(apiOn(PLANES[0])), offset: [-10, -80] }));
  // With etcd on machines behind, the name of the API server goes below, clear of theirs.
  actors.set("name-api-low", caption(root, { title: label("api"), anchor: [apiOn(PLANES[0]).x + 0.9, apiOn(PLANES[0]).y + 1.3, H + 0.2], offset: [-10, 80] }));
  actors.set("name-etcd", caption(root, { title: label("etcd"), anchor: [etcdOn(PLANES[0]).x + 0.2, etcdOn(PLANES[0]).y + 0.2, 1.05], offset: [20, -70] }));
  actors.set("name-down", caption(root, { title: label("third"), sub: [label("down")], anchor: [last.x + last.w, last.y + 1.4, H], offset: [20, 60] }));
  actors.set("name-own", caption(root, { title: label("own"), anchor: [STORES[0].x + 0.4, STORES[0].y + 0.2, H], offset: [-10, -80] }));
  const says: [LabelKey, LabelKey][] = [["first", "init"], ["others", "join"], ["third", "join"]];
  PLANES.forEach((n, i) => {
    const offset: Offset = [-20 + i * 24, 66];
    actors.set(`says-${i}`, caption(root, { title: label(says[i]![0]), sub: [label(says[i]![1])], anchor: [n.x + n.w * 0.5, n.y + n.d, H], offset }));
  });
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const PLANE = ["plane-0", "plane-1", "plane-2", "api-0", "api-1", "api-2"];
const MEMBER = ["member-0", "member-1", "member-2"];
const FRONT = ["balancer", "send-0", "send-1", "send-2"];
const HOLDS: Record<Picture, readonly string[]> = {
  one: ["only", "name-only", "node-0", "node-1", "name-nodes"],
  three: [...PLANE, ...FRONT, "asks", "nodes-ask", "name-ask", "name-api"],
  stacked: [...PLANE, ...MEMBER, "name-api", "name-etcd", "name-down"],
  external: [...PLANE, "store-0", "store-1", "store-2", "name-api-low", "name-own"],
  build: [...PLANE, ...MEMBER, "says-0", "says-1", "says-2"],
  whole: [...PLANE, ...MEMBER, ...FRONT],
};
const LIGHTS: Record<Picture, readonly string[]> = { one: [], three: ["balancer"], stacked: MEMBER.slice(0, 2), external: ["store-0", "store-1", "store-2"], build: ["plane-0"], whole: ["balancer"] };
const DOWN: Partial<Record<Picture, readonly string[]>> = { one: ["only"], stacked: ["plane-2", "api-2", "member-2"] };
const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: PlaneState): Record<string, ActorView> {
  const p = s.picture;
  const o = (id: string) => (!HOLDS[p].includes(id) ? 0 : DOWN[p]?.includes(id) ? DIM_OPACITY : 1);
  return Object.fromEntries(ACTORS.map((id) => [id, { o: o(id), lit: LIGHTS[p].includes(id) }]));
}

function render(actors: Map<string, SVGGElement>, s: PlaneState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<PlaneState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<PlaneState>({ view }) };
