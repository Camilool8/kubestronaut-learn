import { caption, floor, link, lit, pod, podStatus, region, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 10.6 scene: two nodes with three free places each, and two Jobs that need four Pods at once. One Pod at a time, both get three and wait.
 * As groups, one gets all four, and the other holds no place.
 */
export interface GangState {
  picture: "need" | "stuck" | "gang" | "objects" | "together" | "today";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  need: { picture: "need" },
  stuck: { picture: "stuck" },
  gang: { picture: "gang" },
  objects: { picture: "objects" },
  together: { picture: "together" },
  today: { picture: "today" },
  recap: { picture: "together" },
} satisfies Record<string, GangState>;

type Picture = GangState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  need: ["node-1", "node-2", "pod-ra1", "pod-ra2", "pod-ra3", "pod-ra4", "name-a-needs", "name-n1", "name-n2"],
  stuck: ["node-1", "node-2", "pod-na1", "pod-na2", "pod-na3", "pod-nb1", "pod-nb2", "pod-nb3", "pod-ra4", "pod-rb4", "name-a-3", "name-b-3", "stamp-wait"],
  gang: ["node-1", "node-2", "group-a", "group-b", "pod-ra1", "pod-ra2", "pod-ra3", "pod-ra4", "pod-rb1", "pod-rb2", "pod-rb3", "pod-rb4", "name-a-g", "name-b-g"],
  objects: ["workload", "podgroup", "makes", "group-a", "pod-ra1", "pod-ra2", "pod-ra3", "pod-ra4", "owns", "name-wl", "name-pg", "name-a-obj"],
  together: ["node-1", "node-2", "pod-na1", "pod-na2", "pod-na3", "pod-nb3", "group-b", "pod-rb1", "pod-rb2", "pod-rb3", "pod-rb4", "name-a-runs", "name-b-waits"],
  today: ["workload", "podgroup", "makes", "group-a", "pod-ra1", "pod-ra2", "pod-ra3", "pod-ra4", "owns", "name-wl", "name-pg", "name-a-obj", "stamp-off"],
};
const LIGHTS: Record<Picture, string> = { need: "pod-ra4", stuck: "pod-ra4", gang: "group-a", objects: "podgroup", together: "group-b", today: "workload" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

/** A square on the floor or on `z`, `size` tiles a side. */
const square = (across: number, down: number, size: number, z = 0): Box => seen(across, down, { w: size, d: size, h: 0 }, z);
const POD = { w: 0.85, d: 0.9, h: 0.8 };
const PAPER = note(1.7);
/** Two nodes, each with three places in a row. */
const NODES = [-3.5, 3.5].map((x) => seen(x, 2.5, { w: 3.6, d: 1.35, h: 0.22 }));
const place = (n: 0 | 1, i: number): Box => ({ x: NODES[n]!.x + 0.27 + i * 1.1, y: NODES[n]!.y + 0.22, z: NODES[n]!.h, ...POD });
/** The two Jobs wait behind the nodes, two by two. */
const GROUPS = [square(-3.6, -2.5, 2.4), square(3.6, -2.5, 2.4)];
const member = (g: 0 | 1, i: number): Box => ({ x: GROUPS[g]!.x + 0.22 + (i % 2) * 1.1, y: GROUPS[g]!.y + 0.2 + Math.floor(i / 2) * 1.1, z: 0, ...POD });
const PLAN = seen(4, -3.2, { w: PAPER.w, d: PAPER.d, h: 0.12 });
const GROUP = seen(4, 2, { w: PAPER.w, d: PAPER.d, h: 0.12 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["n1", "n2", "free", "ja", "jb", "needs", "has3", "wait", "group", "wl", "wlSub", "pg", "pgSub", "runs", "waits", "off", "g4"] as const;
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
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  NODES.forEach((b, i) => actors.set(`node-${i + 1}`, resource(root, { kind: "node", at: b, size: b })));
  text("name-n1", "n1", ["free"], below(NODES[0]!), [-30, 50]);
  text("name-n2", "n2", ["free"], below(NODES[1]!), [30, 50]);
  GROUPS.forEach((b, i) => actors.set(`group-${"ab"[i]}`, region(root, { at: b, size: b })));
  [0, 1, 2, 3].forEach((i) => {
    make(`ra${i + 1}`, member(0, i));
    make(`rb${i + 1}`, member(1, i));
  });
  [0, 1, 2].forEach((i) => {
    make(`na${i + 1}`, place(0, i));
    make(`nb${i + 1}`, place(1, i));
  });
  const top = (g: 0 | 1) => above(member(g, 0));
  text("name-a-needs", "ja", ["needs"], top(0), [-20, -40]);
  text("name-a-g", "ja", ["group"], top(0), [-20, -40]);
  text("name-b-g", "jb", ["group"], top(1), [20, -40]);
  text("name-a-obj", "ja", ["g4"], top(0), [-20, -40]);
  text("name-b-waits", "jb", ["waits"], top(1), [20, -40]);
  text("name-a-3", "ja", ["has3"], below(NODES[0]!), [-30, 50]);
  text("name-b-3", "jb", ["has3"], below(NODES[1]!), [30, 50]);
  text("name-a-runs", "ja", ["runs"], below(NODES[0]!), [-30, 50]);
  seal("stamp-wait", "wait", point(0, -1.8));

  // The two objects, and what they are for.
  paper("workload", PLAN);
  paper("podgroup", GROUP);
  text("name-wl", "wl", ["wlSub"], above(PLAN), [20, -60]);
  text("name-pg", "pg", ["pgSub"], [GROUP.x + GROUP.w, GROUP.y + GROUP.d, 0.1], [20, 50]);
  call("makes", point(4, -1.8), point(4, 0.6));
  call("owns", point(2.4, 1.4), point(-1, -1.4));
  seal("stamp-off", "off", point(-2.6, 2.4));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: GangState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: GangState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<GangState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<GangState>({ view }) };
