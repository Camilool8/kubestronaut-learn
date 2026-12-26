import { caption, card, floor, link, lit, pod, podStatus, POD_SIZE, region, resource, server, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 7.6 scene: a call from the Pod api that leaves the cluster. Whose address it has, where it may go, one fixed address for all,
 * a short name for the outside, a Service in another cluster, and a second network.
 */
export interface EgressState {
  picture: "leaving" | "limit" | "fixed" | "name" | "clusters" | "network";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  leaving: { picture: "leaving" },
  limit: { picture: "limit" },
  fixed: { picture: "fixed" },
  name: { picture: "name" },
  clusters: { picture: "clusters" },
  network: { picture: "network" },
  recap: { picture: "fixed" },
} satisfies Record<string, EgressState>;

type Picture = EgressState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  leaving: ["node-1", "pod-api", "name-node", "name-api", "out", "pay", "name-pay"],
  limit: ["pod-alone", "name-alone", "ring", "out-one", "other-stops", "pay", "name-pay-plain", "other", "name-other", "sheet", "name-sheet", "stamp-no"],
  fixed: ["node-1", "pod-api", "node-2", "pod-2", "name-api", "to-gw", "to-gw-2", "gateway", "name-gateway", "gw-out", "pay", "name-pay-fixed"],
  name: ["node-1", "pod-api", "name-api", "asks", "svc-pay", "name-svc", "out", "pay", "name-pay-plain"],
  clusters: ["cluster-1", "cluster-2", "name-c1", "name-c2", "pod-c1", "name-c-api", "svc-here", "svc-there", "name-here", "name-there", "to-here", "across"],
  network: ["node-1", "pod-api", "name-api", "to-first", "to-second", "first", "second", "name-first", "name-second"],
};
const LIGHTS: Record<Picture, string> = { leaving: "node-1", limit: "ring", fixed: "gateway", name: "svc-pay", clusters: "svc-here", network: "second" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PLATE = { w: 2.6, d: 2.6, h: 0.3 };
const NODE = seen(-5, 0, PLATE);
const NODE_2 = seen(-5, 6.4, PLATE);
const API = seen(-5, 0, POD_SIZE, PLATE.h);
const POD_2 = seen(-5, 6.4, POD_SIZE, PLATE.h);
/** On the floor, with the line of a policy around it. */
const ALONE = seen(-4.6, 0, POD_SIZE);
const RING = seen(-4.6, 0.2, { w: 3.2, d: 3.2, h: 0 });
const FAR = { w: 1.8, d: 1.8, h: 0.8 };
const PAY = seen(5.2, 0, FAR);
const OTHER = seen(5.2, 6.2, FAR);
const GATEWAY = seen(0.2, 0, { w: 1.9, d: 1.9, h: 0.4 });
const FLAT = { w: 1.6, d: 1.4, h: 0.5 };
const NAME = seen(0.2, 5, FLAT);
const PAPER = note(1.6);
const SHEET = seen(-4.6, 6.2, { w: PAPER.w, d: PAPER.d, h: 0.1 });
/** Two clusters, each a line on the floor. */
const CLUSTERS = [seen(-3.6, 0, { w: 4.2, d: 4.2, h: 0 }), seen(4.6, 0, { w: 2.9, d: 2.9, h: 0 })];
const C_API = seen(-5.4, 0, POD_SIZE);
const HERE = seen(-1.8, 0, FLAT);
const THERE = seen(4.6, 0, FLAT);
const NETS = [seen(3.4, -2.8, { w: 1, d: 1, h: 0.1 }), seen(3.4, 2.8, { w: 1, d: 1, h: 0.1 })];

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["api", "podIp", "pay", "sees", "seesFixed", "node", "nodeIp", "other", "noAnswer", "policy", "policySub", "gateway", "gatewayIp", "name", "nameSub", "db", "dbImport", "dbHere", "cluster1", "cluster2", "first", "firstSub", "second", "secondSub"] as const;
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
  actors.set("node-1", resource(root, { kind: "node", at: NODE, size: NODE, icon: { id: "node", at: { x: 2, y: 2 }, size: 0.6 } }));
  actors.set("node-2", resource(root, { kind: "node", at: NODE_2, size: NODE_2, icon: { id: "node", at: { x: 2, y: 2 }, size: 0.6 } }));
  text("name-node", "node", ["nodeIp"], below(NODE), [-10, 56]);
  actors.set("ring", region(root, { at: RING, size: RING }));

  // The ways out.
  call("out", point(-3.7, 0, PLATE.h), point(3.2, 0, PLATE.h));
  call("out-one", point(-3.4, 0), point(3.2, 0));
  call("other-stops", point(-3.5, 0.7), point(-2.3, 1.4));
  call("to-gw", point(-3.7, 0, PLATE.h), point(-1.8, 0, PLATE.h));
  call("to-gw-2", point(-3.7, 6, PLATE.h), point(-1.1, 1.9));
  call("gw-out", point(2.2, 0, PLATE.h), point(3.4, 0, PLATE.h));
  call("asks", point(-3.8, 1, PLATE.h), point(-1.4, 4));
  call("to-first", point(-3.7, -0.6, PLATE.h), point(2.1, -2.6));
  call("to-second", point(-3.7, 0.6, PLATE.h), point(2.1, 2.6));

  const make = (id: string, b: Box) => actors.set(`pod-${id}`, pod(root, { kind: "pod", at: b, size: b, id }));
  make("api", API);
  make("2", POD_2);
  make("alone", ALONE);
  text("name-api", "api", ["podIp"], above(API), [4, -90]);
  text("name-alone", "api", [], above(ALONE), [-10, -80]);

  actors.set("pay", server(root, { at: PAY, size: PAY }));
  text("name-pay", "pay", ["sees"], above(PAY), [0, -60]);
  text("name-pay-plain", "pay", [], above(PAY), [0, -60]);
  text("name-pay-fixed", "pay", ["seesFixed"], above(PAY), [0, -60]);
  actors.set("other", server(root, { at: OTHER, size: OTHER }));
  text("name-other", "other", [], below(OTHER), [0, 50]);
  actors.set("sheet", solid(root, { kind: "chip", cls: "chip", at: SHEET, h: SHEET.h, shape: PAPER, marks: PAPER.marks }));
  text("name-sheet", "policy", ["policySub"], [SHEET.x + SHEET.w - 0.3, SHEET.y + SHEET.d - 0.3, SHEET.h], [10, 50]);
  actors.set("stamp-no", stamp(root, { at: point(0.4, 3.4, 0.2), text: label("noAnswer") }));

  // One node for all the calls that go out.
  actors.set("gateway", resource(root, { kind: "node", at: GATEWAY, size: GATEWAY, icon: { id: "node", at: { x: 0.95, y: 0.95 }, size: 0.8 } }));
  text("name-gateway", "gateway", ["gatewayIp"], below(GATEWAY), [14, 70]);

  // A name for the outside.
  actors.set("svc-pay", resource(root, { kind: "network", at: NAME, size: NAME, icon: "svc" }));
  text("name-svc", "name", ["nameSub"], below(NAME), [10, 50]);

  // Two clusters.
  CLUSTERS.forEach((b, i) => {
    actors.set(`cluster-${i + 1}`, region(root, { at: b, size: b, fill: true }));
    text(`name-c${i + 1}`, i ? "cluster2" : "cluster1", [], below(b), [i ? 10 : -10, 40]);
  });
  call("to-here", point(-4.4, 0), point(-3.3, 0));
  call("across", point(-0.3, 0), point(3.1, 0));
  make("c1", C_API);
  text("name-c-api", "api", [], above(C_API), [-10, -56]);
  actors.set("svc-here", resource(root, { kind: "network", at: HERE, size: HERE, icon: "svc" }));
  text("name-here", "dbImport", ["dbHere"], above(HERE), [10, -80]);
  actors.set("svc-there", resource(root, { kind: "network", at: THERE, size: THERE, icon: "svc" }));
  text("name-there", "db", [], above(THERE), [10, -70]);

  // Two networks.
  NETS.forEach((b, i) => actors.set(i ? "second" : "first", card(root, { sign: "network", at: b })));
  text("name-first", "first", ["firstSub"], above(NETS[0]!), [20, -50]);
  text("name-second", "second", ["secondSub"], below(NETS[1]!), [20, 50]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: EgressState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: EgressState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<EgressState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<EgressState>({ view }) };
