import { caption, floor, glyph, laptop, link, lit, pod, POD_SIZE, podStatus, resource, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note, splitGlyph } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 6.2 scene: Pod a of 6.1 calls three web Pods whose addresses change. A Service stands between them, with the list of
 * addresses (the EndpointSlice) beside it. Then the same Service opened to a laptop outside, by node port and load balancer.
 */
export interface ServiceState {
  picture: "moving" | "service" | "list" | "follows" | "nodeport" | "balancer";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  moving: { picture: "moving" },
  service: { picture: "service" },
  list: { picture: "list" },
  follows: { picture: "follows" },
  nodeport: { picture: "nodeport" },
  balancer: { picture: "balancer" },
  recap: { picture: "list" },
} satisfies Record<string, ServiceState>;

type Picture = ServiceState["picture"];

const INSIDE = ["client", "name-client"];
const SENDS = ["sends-0", "sends-1", "sends-2"];
const OUTSIDE = ["outside", "name-outside", "node-1", "node-2", "name-node-1", "name-node-2", "far-svc", "name-far-svc", "in-1", "in-2"];
const HOLDS: Record<Picture, readonly string[]> = {
  moving: [...INSIDE, "gone", "name-gone", "misses", "pod-1", "pod-2", "pod-new", "name-new"],
  service: [...INSIDE, "calls", "svc", "name-svc", ...SENDS, "pod-0", "pod-1", "pod-2", "name-pods"],
  list: [...INSIDE, "calls", "svc", "name-svc", ...SENDS, "pod-0", "pod-1", "pod-2", "sheet", "list-old", "name-pods"],
  follows: [...INSIDE, "calls", "svc", "name-svc", ...SENDS, "pod-0", "pod-1", "pod-2", "sheet", "list-new", "name-first"],
  nodeport: [...OUTSIDE, "enters"],
  balancer: [...OUTSIDE.filter((id) => id !== "name-node-2"), "to-lb", "lb", "name-lb", "lb-1", "lb-2"],
};
const LIGHTS: Record<Picture, string> = { moving: "pod-new", service: "svc", list: "sheet", follows: "sheet", nodeport: "node-1", balancer: "lb" };

/** The fact: the addresses in the list of the Service. */
const LISTED: Record<Picture, number> = { moving: 0, service: 0, list: 3, follows: 3, nodeport: 0, balancer: 0 };
export const facts = (s: ServiceState) => [{ id: "listed", value: LISTED[s.picture] }];

/** The type of the Service, line 6 of its manifest. */
const TYPES: Partial<Record<Picture, string>> = { nodeport: "NodePort", balancer: "LoadBalancer" };
export const codeLines = (s: ServiceState): Record<number, string> => (TYPES[s.picture] ? { 6: `  type: ${TYPES[s.picture]}` } : {});

/* ---------------------------------------------------------------- layout (grid tiles) */

const CLIENT = seen(-6.6, 0, POD_SIZE);
const SVC = seen(-1.2, 0, { w: 1.9, d: 1.6, h: 0.55 });
const ROWS = [-4.6, 0, 4.6] as const;
const WEB = ROWS.map((down) => seen(5.4, down, POD_SIZE));
const PAPER = note(1.5);
const SHEET = seen(-1.2, 4.9, { w: PAPER.w, d: PAPER.d, h: 0.1 });

const LAPTOP = seen(-7.4, 0, { w: 2, d: 1.6, h: 0.16 });
const PLATE = { w: 2, d: 2, h: 0.3 };
const PLATES = [seen(1.6, -3.4, PLATE), seen(1.6, 3.4, PLATE)];
const FAR_SVC = seen(6.9, 0, { w: 1.7, d: 1.45, h: 0.55 });
const LB = seen(-2.2, 0, { w: 1.4, d: 1.4, h: 0.6 });

/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, 0];
};

const LABEL_KEYS = ["client", "gone", "goneIp", "fresh", "freshIp", "svc", "svcIp", "pods", "slice", "ip0", "ip1", "ip2", "outside", "node1", "node2", "port", "lb", "lbIp"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });
  const call = (id: string, from: Pt3, to: Pt3, cls = "link") => actors.set(id, link(root, from, to, { style: "call", cls }));
  const text = (id: string, title: LabelKey, sub: string[], anchor: Pt3, offset: Offset) => actors.set(id, caption(root, { title: label(title), ...(sub.length ? { sub } : {}), anchor, offset }));
  const above = (b: Box): Pt3 => [b.x + 0.1, b.y + 0.1, b.z + b.h];

  // Inside the cluster: Pod a, the Service with its list, and the web Pods.
  const first = WEB[0]!;
  call("misses", point(-5.2, -0.5), point(3.9, -4.2));
  call("calls", point(-5.2, 0), point(-3.4, 0));
  ROWS.forEach((down, i) => call(`sends-${i}`, point(1, down * 0.22), point(3.9, down * 0.86)));
  actors.set("client", pod(root, { kind: "pod", at: CLIENT, id: "client" }));
  text("name-client", "client", [], above(CLIENT), [-6, -56]);
  actors.set("gone", resource(root, { kind: "ghost", at: first, size: first }));
  text("name-gone", "gone", [label("goneIp")], above(first), [-10, -56]);
  WEB.forEach((b, i) => actors.set(`pod-${i}`, pod(root, { kind: "pod", at: b, id: `web-${i}` })));
  const NEW = seen(8.2, -2.3, POD_SIZE);
  actors.set("pod-new", pod(root, { kind: "pod", at: NEW, id: "web-new" }));
  text("name-new", "fresh", [label("freshIp")], [NEW.x + NEW.w, NEW.y + 0.1, 0.2], [0, 110]);
  text("name-first", "fresh", [label("freshIp")], above(first), [-10, -56]);
  text("name-pods", "pods", [], above(first), [-10, -56]);
  actors.set("svc", resource(root, { kind: "network", at: SVC, size: SVC, icon: "svc" }));
  text("name-svc", "svc", [label("svcIp")], above(SVC), [-10, -90]);
  actors.set("sheet", solid(root, { kind: "chip", cls: "chip", at: SHEET, h: SHEET.h, shape: PAPER, marks: PAPER.marks }));
  const list = (id: string, ips: LabelKey[]) => text(id, "slice", ips.map(label), [SHEET.x + 0.15, SHEET.y + SHEET.d - 0.15, SHEET.h], [-90, 40]);
  list("list-old", ["ip0", "ip1", "ip2"]);
  list("list-new", ["freshIp", "ip1", "ip2"]);

  // From outside: your laptop, the two nodes with the same port, and the Service behind them.
  call("enters", point(-5.2, -0.5), point(-0.6, -2.9));
  call("to-lb", point(-5.2, 0), point(-3.8, 0));
  call("lb-1", point(-0.9, -0.8), point(0, -2.1));
  call("lb-2", point(-0.9, 0.8), point(0, 2.1));
  call("in-1", point(3.5, -2.6), point(5.4, -0.9));
  call("in-2", point(3.5, 2.6), point(5.4, 0.9));
  actors.set("outside", laptop(root, { at: LAPTOP, size: LAPTOP }));
  text("name-outside", "outside", [], [LAPTOP.x + 0.4, LAPTOP.y + 0.1, 0.9], [0, -56]);
  PLATES.forEach((b, i) => {
    actors.set(`node-${i + 1}`, resource(root, { kind: "node", at: b, size: b, icon: { id: "node", at: { x: 0.5, y: 0.5 }, size: 1 } }));
    const anchor: Pt3 = i ? [b.x + b.w - 0.1, b.y + b.d - 0.1, 0] : [b.x + 0.1, b.y + 0.1, b.h];
    text(`name-node-${i + 1}`, i ? "node2" : "node1", [label("port")], anchor, [0, i ? 50 : -56]);
  });
  const lb = resource(root, { kind: "network", at: LB, size: LB });
  glyph(lb, splitGlyph(1), { x: LB.x + 0.2, y: LB.y + 0.2, z: LB.h });
  actors.set("lb", lb);
  text("name-lb", "lb", [label("lbIp")], [LB.x + LB.w - 0.1, LB.y + LB.d - 0.1, 0], [-24, 84]);
  actors.set("far-svc", resource(root, { kind: "network", at: FAR_SVC, size: FAR_SVC, icon: "svc" }));
  text("name-far-svc", "svc", [], above(FAR_SVC), [0, -70]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: ServiceState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: ServiceState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-") || id === "client") podStatus(el, "ready");
  }
}

export const scene: SceneScript<ServiceState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<ServiceState>({ view }) };
