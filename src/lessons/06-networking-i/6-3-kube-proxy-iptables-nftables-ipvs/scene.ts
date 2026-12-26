import { app, caption, door, floor, link, lit, pod, POD_SIZE, podStatus, resource, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 6.3 scene: one node from close up, with Pod a on it, and a web Pod on another node. A call to the Service's address
 * meets the rules that kube-proxy wrote on Pod a's own node, and leaves for the web Pod.
 */
export interface ProxyState {
  picture: "nobody" | "writes" | "changes" | "long" | "quick" | "plugin";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  nobody: { picture: "nobody" },
  writes: { picture: "writes" },
  changes: { picture: "changes" },
  iptables: { picture: "long" },
  nftables: { picture: "quick" },
  plugin: { picture: "plugin" },
  recap: { picture: "changes" },
} satisfies Record<string, ProxyState>;

type Picture = ProxyState["picture"];

const HERE = ["node", "pod-a"];
const THERE = ["far-node", "pod-web", "name-web"];
const HOLDS: Record<Picture, readonly string[]> = {
  nobody: [...HERE, "name-a", "calls-nobody", "nobody"],
  writes: [...HERE, "proxy", "name-proxy", "api", "reads", "writes", "sheet-0", "name-rules"],
  changes: [...HERE, "name-a-calls", "asks", "sheet-0", "name-rules", "leaves", ...THERE],
  long: [...HERE, "name-a", "asks", "sheet-0", "sheet-1", "sheet-2", "name-long", "leaves", ...THERE],
  quick: [...HERE, "name-a", "asks", "sheet-0", "name-quick", "leaves", ...THERE],
  plugin: [...HERE, "name-a-below", "plugin", "straight", ...THERE],
};
const LIGHTS: Record<Picture, string> = { nobody: "pod-a", writes: "proxy", changes: "sheet-0", long: "sheet-2", quick: "sheet-0", plugin: "plugin" };

/** The fact: the kube-proxy on this node, there or not. */
const PROXIES: Record<Picture, number> = { nobody: 0, writes: 1, changes: 1, long: 1, quick: 1, plugin: 0 };
export const facts = (s: ProxyState) => [{ id: "proxies", value: PROXIES[s.picture] }];

/* ---------------------------------------------------------------- layout (grid tiles) */

const HOME = seen(-3.4, 0.8, { w: 4.9, d: 4.9, h: 0.3 });
const TOP = HOME.h;
const A = seen(-6.4, 0.8, POD_SIZE, TOP);
const PROXY = seen(-3.2, -2.3, { w: 1.4, d: 1.4, h: 0.75 }, TOP);
const PAPER = note(1.9);
const GAP = 0.28;
const sheetAt = (i: number): Box => seen(-2.2, 1.9, { w: PAPER.w, d: PAPER.d, h: 0.1 }, TOP + i * GAP);
const API = seen(5.8, -2.6, { w: 2, d: 1.9, h: 1.2 });
const FAR = seen(5.8, 2, { w: 2.1, d: 2.1, h: 0.3 });
const WEB: Box = { x: FAR.x + 0.6, y: FAR.y + 0.5, z: FAR.h, ...POD_SIZE };
const NOBODY = seen(5.6, 0.8, POD_SIZE);

/** A point as it looks: `across` and `down` from the centre, on the floor or on the node. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["podA", "calls", "nobody", "address", "proxy", "api", "list", "rules", "ruleFrom", "ruleTo", "oneByOne", "atOnce", "web", "webIp", "plugin"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });
  const call = (id: string, from: Pt3, to: Pt3, cls = "link") => actors.set(id, link(root, from, to, { style: "call", cls }));
  const text = (id: string, title: LabelKey, sub: LabelKey[], anchor: Pt3, offset: Offset) => actors.set(id, caption(root, { title: label(title), ...(sub.length ? { sub: sub.map(label) } : {}), anchor, offset }));
  const above = (b: Box): Pt3 => [b.x + 0.1, b.y + 0.1, b.z + b.h];

  actors.set("node", resource(root, { kind: "node", at: HOME, size: HOME, icon: { id: "node", at: { x: 3.8, y: 3.8 }, size: 0.8 } }));
  actors.set("far-node", resource(root, { kind: "node", at: FAR, size: FAR, icon: { id: "node", at: { x: 1.4, y: 1.4 }, size: 0.55 } }));

  // What Pod a sends, and where it goes.
  call("calls-nobody", point(-5, 0.8, TOP), point(4.1, 0.8));
  call("asks", point(-5.1, 1, TOP), point(-4.1, 1.5, TOP));
  call("leaves", point(-0.2, 1.7, TOP), point(4.4, 1.7, FAR.h));
  call("straight", point(-5, 0.9, TOP), point(4.4, 1.7, FAR.h));
  actors.set("nobody", resource(root, { kind: "ghost", at: NOBODY, size: NOBODY, sticker: { title: label("address"), sub: [label("nobody")], anchor: above(NOBODY), offset: [0, -60] } }));

  // kube-proxy reads the lists from the API server and writes the rules on its node.
  call("reads", point(3.7, -2.5), point(-1.4, -2.4, TOP));
  call("writes", point(-3, -0.6, TOP), point(-2.6, 0.5, TOP));
  actors.set("proxy", resource(root, { kind: "node", at: PROXY, size: PROXY, icon: "k-proxy" }));
  text("name-proxy", "proxy", [], above(PROXY), [-20, -54]);
  const api = resource(root, { kind: "control-plane", at: API, size: API, icon: { id: "api", at: { x: 1, y: 0.95 }, size: 1 }, sticker: { title: label("api"), sub: [label("list")], anchor: above(API), offset: [0, -56] } });
  door(api, { at: API, d: API.d, x: API.w * 0.33, w: API.w * 0.32, h: API.h * 0.66 });
  actors.set("api", api);
  actors.set("plugin", app(root, { at: PROXY, size: PROXY, sticker: { title: label("plugin"), anchor: above(PROXY), offset: [-20, -54] } }));

  for (const i of [0, 1, 2]) {
    const b = sheetAt(i);
    actors.set(`sheet-${i}`, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  }
  const b = sheetAt(0);
  const corner: Pt3 = [b.x + 0.2, b.y + b.d - 0.15, b.z + b.h];
  text("name-rules", "rules", ["ruleFrom", "ruleTo"], corner, [-40, 90]);
  text("name-long", "rules", ["oneByOne"], corner, [-40, 90]);
  text("name-quick", "rules", ["atOnce"], corner, [-40, 90]);

  actors.set("pod-a", pod(root, { kind: "pod", at: A, id: "a" }));
  text("name-a", "podA", [], above(A), [-6, -70]);
  text("name-a-calls", "podA", ["calls"], above(A), [-6, -76]);
  // With the network plugin behind it, the name of Pod a stands below.
  text("name-a-below", "podA", ["calls"], [A.x + 0.05, A.y + A.d - 0.05, A.z + 0.1], [-10, 100]);
  actors.set("pod-web", pod(root, { kind: "pod", at: WEB, id: "web" }));
  text("name-web", "web", ["webIp"], above(WEB), [0, -76]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: ProxyState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: ProxyState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<ProxyState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<ProxyState>({ view }) };
