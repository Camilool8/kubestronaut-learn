import { caption, floor, link, lit, pod, POD_SIZE, podStatus, region, resource } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 6.4 scene: Pod a and three web Pods, on nodes in two zones. The arrows are the Pods that the Service may pick: all,
 * those in the same zone, the one on the same node, or nobody when the node has none and the rule is strict.
 */
export interface LocalityState {
  picture: "any" | "zone" | "node" | "strict";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  any: { picture: "any" },
  zone: { picture: "zone" },
  node: { picture: "node" },
  strict: { picture: "strict" },
  recap: { picture: "zone" },
} satisfies Record<string, LocalityState>;

type Picture = LocalityState["picture"];

const ALWAYS = ["zone-a", "zone-b", "node-1", "pod-client", "pod-2", "pod-3", "name-client", "name-zone-a", "name-zone-b"];
const HOLDS: Record<Picture, readonly string[]> = {
  any: [...ALWAYS, "pod-1", "to-1", "to-2", "to-3", "name-web"],
  zone: [...ALWAYS, "pod-1", "to-1", "to-2", "name-web"],
  node: [...ALWAYS, "pod-1", "to-1", "name-web"],
  strict: [...ALWAYS, "gone", "to-gone", "name-gone"],
};
const LIGHTS: Record<Picture, string> = { any: "", zone: "zone-a", node: "node-1", strict: "" };

/** The fact: how many web Pods may answer Pod a. */
const MAY: Record<Picture, number> = { any: 3, zone: 2, node: 1, strict: 0 };
export const facts = (s: LocalityState) => [{ id: "may", value: MAY[s.picture] }];

/** The last line of the manifest: a comment first, then the rule of the step. */
const RULE: Partial<Record<Picture, string>> = {
  zone: "  trafficDistribution: PreferSameZone",
  node: "  trafficDistribution: PreferSameNode",
  strict: "  internalTrafficPolicy: Local",
};
export const codeLines = (s: LocalityState): Record<number, string> => (RULE[s.picture] ? { 10: RULE[s.picture]! } : {});

/* ---------------------------------------------------------------- layout (grid tiles) */

const ZONE_A = seen(-3.4, 0.8, { w: 6.5, d: 6.5, h: 0 });
const ZONE_B = seen(6.7, 0.8, { w: 2.9, d: 2.9, h: 0 });
const NODES = [seen(-5.8, 0.8, { w: 3.2, d: 3.2, h: 0.3 }), seen(-0.3, 2.4, { w: 1.6, d: 1.6, h: 0.3 }), seen(6.7, 0.8, { w: 1.7, d: 1.7, h: 0.3 })] as const;
const TOP = 0.3;
const CLIENT = seen(-4.2, 0.4, POD_SIZE, TOP);
const WEB = [seen(-7.5, 0.4, POD_SIZE, TOP), seen(-0.3, 2.2, POD_SIZE, TOP), seen(6.7, 0.6, POD_SIZE, TOP)] as const;

/** A point as it looks: `across` and `down` from the centre, on the floor or on a node. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["client", "web", "gone", "zoneA", "zoneB"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });
  const call = (id: string, from: Pt3, to: Pt3, cls = "link") => actors.set(id, link(root, from, to, { style: "call", cls }));
  const text = (id: string, title: LabelKey, sub: LabelKey[], anchor: Pt3, offset: Offset) => actors.set(id, caption(root, { title: label(title), ...(sub.length ? { sub: sub.map(label) } : {}), anchor, offset }));
  const above = (b: Box): Pt3 => [b.x + 0.1, b.y + 0.1, b.z + b.h];

  // The zones on the floor, the nodes on them, and the Pods on the nodes.
  actors.set("zone-a", region(root, { at: { ...ZONE_A, z: 0 }, size: ZONE_A, fill: true }));
  actors.set("zone-b", region(root, { at: { ...ZONE_B, z: 0 }, size: ZONE_B, fill: true }));
  text("name-zone-a", "zoneA", [], [ZONE_A.x + ZONE_A.w - 0.1, ZONE_A.y + ZONE_A.d - 0.1, 0], [40, 34]);
  text("name-zone-b", "zoneB", [], [ZONE_B.x + ZONE_B.w - 0.1, ZONE_B.y + ZONE_B.d - 0.1, 0], [0, 50]);
  // The other nodes belong to the picture of their zone; the node of Pod a is an actor of its own.
  const plate = (on: SVGGElement, n: Box) => resource(on, { kind: "node", at: n, size: n, icon: { id: "node", at: { x: n.w - 0.65, y: n.w - 0.65 }, size: 0.5 } });
  plate(actors.get("zone-a")!, NODES[1]);
  plate(actors.get("zone-b")!, NODES[2]);
  actors.set("node-1", plate(root, NODES[0]));

  call("to-1", point(-5.2, 0.4, TOP), point(-6.4, 0.4, TOP));
  call("to-gone", point(-5.2, 0.4, TOP), point(-6.4, 0.4, TOP));
  call("to-2", point(-3.1, 0.9, TOP), point(-1.4, 1.8, TOP));
  call("to-3", point(-3.1, -0.4, TOP), point(5.4, -0.4, TOP));
  actors.set("pod-client", pod(root, { kind: "pod", at: CLIENT, id: "client" }));
  text("name-client", "client", [], above(CLIENT), [-10, -70]);
  WEB.forEach((b, i) => actors.set(`pod-${i + 1}`, pod(root, { kind: "pod", at: b, id: `web-${i + 1}` })));
  const [near, , far] = WEB;
  actors.set("gone", resource(root, { kind: "ghost", at: near, size: near }));
  text("name-gone", "gone", [], [near.x + 0.05, near.y + near.d - 0.05, near.z + 0.1], [-10, 90]);
  text("name-web", "web", [], above(far), [0, -70]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: LocalityState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: LocalityState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<LocalityState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<LocalityState>({ view }) };
