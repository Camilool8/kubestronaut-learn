import { caption, floor, link, lit, pod, podStatus, region, resource, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 10.4 scene: two zones, each a plot on the floor with a node on it, as in 6.4. The Pods of web are all in one zone, then the rule counts them and
 * keeps the gap small, waits when it cannot, or only prefers it. At the end nobody moves the Pods back.
 */
export interface SpreadState {
  picture: "zones" | "skew" | "next" | "hard" | "soft" | "later" | "even";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  zones: { picture: "zones" },
  skew: { picture: "skew" },
  next: { picture: "next" },
  hard: { picture: "hard" },
  soft: { picture: "soft" },
  later: { picture: "later" },
  recap: { picture: "even" },
} satisfies Record<string, SpreadState>;

type Picture = SpreadState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  zones: ["zone-a", "zone-b", "node-a", "node-b", "pod-a1", "pod-a2", "pod-a3", "pod-a4", "name-a-4", "name-b-0", "stamp-down"],
  skew: ["zone-a", "zone-b", "node-a", "node-b", "pod-a1", "pod-a2", "pod-b1", "name-a-2", "name-b-1", "stamp-gap1"],
  next: ["zone-a", "zone-b", "node-a", "node-b", "pod-a1", "pod-a2", "pod-b1", "pod-new", "name-next", "to-b", "name-a-2", "name-b-1"],
  hard: ["zone-a", "zone-b", "node-a", "node-b", "pod-a1", "pod-a2", "pod-a3", "pod-b1", "pod-b2", "pod-new", "name-sixth", "stamp-pending", "name-a-3", "name-b-2-full"],
  soft: ["zone-a", "zone-b", "node-a", "node-b", "pod-a1", "pod-a2", "pod-a3", "pod-a4", "pod-b1", "pod-b2", "name-a-4", "name-b-2-full", "stamp-gap2"],
  later: ["zone-a", "zone-b", "node-a", "node-b", "pod-b1", "pod-b2", "name-a-0", "name-b-2", "stamp-gap2"],
  even: ["zone-a", "zone-b", "node-a", "node-b", "pod-a1", "pod-a2", "pod-b1", "pod-b2", "name-a-2", "name-b-2"],
};
const LIGHTS: Record<Picture, string> = { zones: "zone-a", skew: "zone-a", next: "pod-new", hard: "pod-new", soft: "pod-a4", later: "zone-a", even: "zone-b" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const POD = { w: 0.95, d: 1.1, h: 0.95 };
const ZONES = [-3.8, 3.8].map((x) => seen(x, 1, { w: 3.7, d: 3.5, h: 0 }));
const NODES = [-3.8, 3.8].map((x) => seen(x, 1, { w: 2.9, d: 2.7, h: 0.22 }));
/** Place `i` (0 to 3) on the node of a zone: back, left, right, front. */
const place = (zone: 0 | 1, i: number): Box => {
  const n = NODES[zone]!;
  return { x: n.x + 0.35 + (i % 2) * 1.25, y: n.y + 0.2 + Math.floor(i / 2) * 1.25, z: n.h, ...POD };
};
const NEW = seen(0, -4.6, POD);

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["za", "zb", "p4", "p3", "p2", "p1", "p0", "down", "gap1", "gap2", "next", "must", "sixth", "full", "pending", "any", "nobody"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });
  const call = (id: string, from: Pt3, to: Pt3) => actors.set(id, link(root, from, to, { style: "call", cls: "link" }));
  const text = (id: string, title: LabelKey, sub: LabelKey[], anchor: Pt3, offset: Offset) => actors.set(id, caption(root, { title: label(title), ...(sub.length ? { sub: sub.map(label) } : {}), anchor, offset }));
  const above = (b: Box): Pt3 => [b.x + 0.1, b.y + 0.1, b.z + b.h];
  const make = (id: string, b: Box) => actors.set(`pod-${id}`, pod(root, { kind: "pod", at: b, size: b, id }));
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  ZONES.forEach((b, i) => actors.set(`zone-${"ab"[i]}`, region(root, { at: b, size: b })));
  NODES.forEach((b, i) => actors.set(`node-${"ab"[i]}`, resource(root, { kind: "node", at: b, size: b })));
  const under = (id: string, zone: 0 | 1, sub: LabelKey[]) => text(id, zone ? "zb" : "za", sub, [ZONES[zone]!.x + ZONES[zone]!.w - 0.1, ZONES[zone]!.y + ZONES[zone]!.d - 0.1, 0], [zone ? 30 : -30, 44]);
  under("name-a-4", 0, ["p4"]);
  under("name-a-3", 0, ["p3"]);
  under("name-a-2", 0, ["p2"]);
  under("name-a-0", 0, ["p0"]);
  under("name-b-0", 1, ["p0"]);
  under("name-b-1", 1, ["p1"]);
  under("name-b-2", 1, ["p2"]);
  under("name-b-2-full", 1, ["full"]);
  [0, 1, 2, 3].forEach((i) => make(`a${i + 1}`, place(0, i)));
  [1, 0].forEach((place1, i) => make(`b${i + 1}`, place(1, place1)));

  // The Pod that comes next, and the gap between the two counts.
  make("new", NEW);
  text("name-next", "next", ["must"], above(NEW), [-20, -100]);
  text("name-sixth", "sixth", [], above(NEW), [-20, -50]);
  call("to-b", point(1, -3.7), point(3.2, -1.3, 0.5));
  seal("stamp-pending", "pending", point(3.4, -4.8));
  seal("stamp-down", "down", point(-3.8, -4.2));
  seal("stamp-gap1", "gap1", point(0, -3.4));
  seal("stamp-gap2", "gap2", point(0, -3.4));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: SpreadState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: SpreadState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<SpreadState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<SpreadState>({ view }) };
