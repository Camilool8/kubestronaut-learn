import { app, caption, floor, link, lit, pod, POD_SIZE, podStatus, resource, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 6.1 scene: two nodes from above, with two Pods on one and a third on the other, each with its address. A
 * request goes next door, then to the other node; then the network plugin that makes it work, and what happens without it.
 */
export interface NetworkState {
  picture: "addresses" | "near" | "far" | "plugin" | "without" | "changed";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  addresses: { picture: "addresses" },
  near: { picture: "near" },
  far: { picture: "far" },
  plugin: { picture: "plugin" },
  without: { picture: "without" },
  changes: { picture: "changed" },
  recap: { picture: "far" },
} satisfies Record<string, NetworkState>;

type Picture = NetworkState["picture"];

const NODES = ["node-1", "node-2"];
const NAMES = ["name-1", "name-2"];
const PODS = ["pod-a", "pod-b", "pod-c"];
const IPS = ["ip-a", "ip-b", "ip-c"];
const PLUGINS = ["plugin-1", "plugin-2"];
const HOLDS: Record<Picture, readonly string[]> = {
  addresses: [...NODES, ...NAMES, ...PODS, ...IPS],
  near: [...NODES, ...PODS, "ip-a", "ip-b", "to-b"],
  far: [...NODES, ...NAMES, ...PODS, "ip-a", "ip-c", "to-c"],
  plugin: [...NODES, ...PODS, ...PLUGINS, "name-plugin-1", "name-plugin-2"],
  without: [...NODES, ...NAMES, "stamp-1", "stamp-2"],
  changed: [...NODES, "pod-a", "pod-c", "ip-a", "gone-b", "ip-gone", "to-gone", "pod-new", "ip-new"],
};
const LIGHTS: Record<Picture, string> = { addresses: "", near: "pod-b", far: "pod-c", plugin: "plugin-1", without: "", changed: "pod-new" };

/** The fact: the running Pods, each with an address of its own. */
export const facts = (s: NetworkState) => [{ id: "addresses", value: s.picture === "without" ? 0 : 3 }];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PLATE = { w: 4, d: 4, h: 0.3 };
const NODE_1 = seen(-4.2, 0.6, PLATE);
const NODE_2 = seen(4.2, 0.6, PLATE);
const TOP = PLATE.h;
const on = (across: number, down: number): Box => ({ ...seen(across, down, POD_SIZE, TOP) });
const A = on(-2.6, 0.6);
const B = on(-6.2, 0.6);
const C = on(2.7, 0.6);
/** The Pod that takes b's place, with another address. */
const NEW = on(-4.4, -1.9);
const PLUG = { w: 1.05, d: 1.05, h: 0.6 };
const PLUGS = [seen(-4.4, -1.6, PLUG, TOP), seen(4.4, -1.6, PLUG, TOP)];

/** A point on a node as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, TOP];
};

const LABEL_KEYS = ["node1", "node2", "podA", "podB", "podC", "podNew", "podGone", "ipA", "ipB", "ipC", "ipNew", "plugin", "wires", "waits"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  [NODE_1, NODE_2].forEach((n, i) => {
    const key = i ? "2" : "1";
    actors.set(`node-${key}`, resource(root, { kind: "node", at: n, size: n, icon: { id: "node", at: { x: 3.05, y: 3.05 }, size: 0.7 } }));
    actors.set(`name-${key}`, caption(root, { title: label(i ? "node2" : "node1"), anchor: [n.x + n.w - 0.1, n.y + n.d - 0.1, 0], offset: [i ? 24 : 40, 46] }));
  });
  /** A Pod's name and address, above it or below it. */
  const ip = (id: string, b: Box, name: LabelKey, address: LabelKey, below: boolean, dx: number) => {
    const anchor: Pt3 = below ? [b.x + 0.05, b.y + b.d - 0.05, b.z + 0.1] : [b.x + 0.1, b.y + 0.1, b.z + b.h];
    actors.set(id, caption(root, { title: label(name), sub: [label(address)], anchor, offset: [dx, below ? 84 : -64] as Offset }));
  };

  // The network plugin on each node, a program that plugs in.
  PLUGS.forEach((b, i) => {
    actors.set(`plugin-${i + 1}`, app(root, { at: b, size: b }));
    actors.set(`name-plugin-${i + 1}`, caption(root, { title: label("plugin"), sub: [label("wires")], anchor: [b.x + 0.1, b.y + 0.1, b.z + b.h], offset: [i ? 20 : -20, -60] }));
  });

  // The Pods, and the ways a request goes.
  const pods = [["a", A], ["b", B], ["c", C], ["new", NEW]] as const;
  actors.set("to-b", link(root, point(-3.7, 0.6), point(-5, 0.6), { style: "call", cls: "link" }));
  actors.set("to-c", link(root, point(-1.4, 0.6), point(1.4, 0.6), { style: "call", cls: "link" }));
  actors.set("to-gone", link(root, point(-3.7, 0.6), point(-5, 0.6), { style: "call", cls: "link" }));
  actors.set("gone-b", resource(root, { kind: "ghost", at: B, size: B }));
  for (const [id, b] of pods) actors.set(`pod-${id}`, pod(root, { kind: "pod", at: b, id }));
  ip("ip-a", A, "podA", "ipA", false, 30);
  ip("ip-b", B, "podB", "ipB", true, -10);
  ip("ip-c", C, "podC", "ipC", false, 30);
  ip("ip-gone", B, "podGone", "ipB", true, -10);
  ip("ip-new", NEW, "podNew", "ipNew", false, -70);
  [NODE_1, NODE_2].forEach((_, i) => actors.set(`stamp-${i + 1}`, stamp(root, { at: [...point(i ? 4.2 : -4.2, 0.4).slice(0, 2), 0.5] as Pt3, text: label("waits") })));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: NetworkState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: NetworkState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<NetworkState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<NetworkState>({ view }) };
