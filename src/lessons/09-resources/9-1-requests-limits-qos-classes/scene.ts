import { caption, floor, glyph, link, lit, pod, podStatus, region, resource, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { slotsGlyph } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 9.1 scene: a Pod on its node. The ground it stands on is its request, and the dashed line around it is its limit. Then the scheduler,
 * which looks only at the ground that is taken, what happens at the two limits, and the three QoS classes side by side.
 */
export interface RequestState {
  picture: "two" | "sched" | "full" | "cpu" | "mem" | "qos";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  numbers: { picture: "two" },
  scheduler: { picture: "sched" },
  full: { picture: "full" },
  cpu: { picture: "cpu" },
  memory: { picture: "mem" },
  qos: { picture: "qos" },
  recap: { picture: "two" },
} satisfies Record<string, RequestState>;

type Picture = RequestState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  two: ["node", "name-node", "limit", "name-limit", "request", "name-request", "pod-web", "name-web"],
  sched: ["scheduler", "name-scheduler", "long", "place-1", "pod-1", "place-2", "pod-2", "place-3", "to-place", "name-kept", "name-free"],
  full: ["long", "place-1", "pod-1", "place-2", "pod-2", "place-3", "pod-3", "name-full", "pod-big", "name-big", "stamp-pending"],
  cpu: ["node", "limit", "name-cpu", "request", "pod-web", "name-web", "stamp-slower"],
  mem: ["node", "limit", "name-mem", "request", "no-web", "name-again", "stamp-killed"],
  qos: ["one-request", "pod-one", "name-one", "two-limit", "two-request", "pod-two", "name-two", "pod-three", "name-three"],
};
const LIGHTS: Record<Picture, string> = { two: "request", sched: "scheduler", full: "pod-big", cpu: "limit", mem: "limit", qos: "pod-three" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

/** A square on the floor or on `z`, `size` tiles a side. */
const square = (across: number, down: number, size: number, z = 0): Box => seen(across, down, { w: size, d: size, h: 0 }, z);

const POD = { w: 1.05, d: 1.25, h: 1 };
/** The node with one Pod, big enough to see the ground of the Pod and its limit. */
const NODE = seen(0, 0, { w: 6.4, d: 6.4, h: 0.35 });
const REQUEST = square(0, 0, 2.3, NODE.h);
const LIMIT = square(0, 0, 4.4, NODE.h);
const WEB = seen(0, 0, POD, NODE.h);
/** The node as a long plate with three places, down the x axis. */
const LONG = seen(0, 1.4, { w: 8.4, d: 2.8, h: 0.3 });
const PLACES = [0, 1, 2].map((i): Box => ({ x: LONG.x + 0.35 + i * 2.6, y: LONG.y + 0.3, z: LONG.h, w: 2.4, d: 2.2, h: 0 }));
const ON = PLACES.map((p): Box => ({ x: p.x + 0.7, y: p.y + 0.45, z: p.z, ...POD }));
const SCHEDULER = seen(3.4, -4.4, { w: 1.6, d: 1.6, h: 0.9 });
const BIG = seen(4.4, -3.6, { w: 1.5, d: 1.7, h: 1.4 });
/** Three classes in a row. */
const ROW = [-5.4, 0, 5.4];

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["web", "req", "reqSub", "lim", "limSub", "node", "sched", "schedSub", "kept", "keptSub", "free", "big", "full", "fullSub", "pending", "slower", "cpu", "mem", "killed", "again", "gua", "guaSub", "bur", "burSub", "best", "bestSub"] as const;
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
  const gone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "ghost", at: b, size: b }));
  /** What a Pod asks for: the ground it stands on. */
  const request = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, fill: true }));
  /** The most it may use: a dashed line around that ground. */
  const limit = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, line: "dashed" }));
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  // One Pod on its node.
  actors.set("node", resource(root, { kind: "node", at: NODE, size: NODE, icon: { id: "node", at: { x: 5.4, y: 5.4 }, size: 0.8 } }));
  text("name-node", "node", [], below(NODE), [20, 34]);
  limit("limit", LIMIT);
  request("request", REQUEST);
  make("web", WEB);
  gone("no-web", WEB);
  text("name-web", "web", [], above(WEB), [-10, -70]);
  text("name-again", "web", ["again"], above(WEB), [-10, -70]);
  const right = (b: Box): Pt3 => [b.x + b.w, b.y + 0.2, b.z];
  const left = (b: Box): Pt3 => [b.x + 0.2, b.y + b.d, b.z];
  text("name-request", "req", ["reqSub"], left(REQUEST), [-60, 90]);
  text("name-limit", "lim", ["limSub"], right(LIMIT), [10, -90]);
  text("name-cpu", "cpu", [], right(LIMIT), [10, -90]);
  text("name-mem", "mem", [], right(LIMIT), [10, -90]);
  seal("stamp-slower", "slower", point(-3.6, 3.2, NODE.h));
  seal("stamp-killed", "killed", point(-3.6, 3.2, NODE.h));

  // Three places on the node.
  actors.set("long", resource(root, { kind: "node", at: LONG, size: LONG }));
  PLACES.forEach((b, i) => request(`place-${i + 1}`, b));
  ON.forEach((b, i) => make(`${i + 1}`, b));
  const brain = resource(root, { kind: "control-plane", at: SCHEDULER, size: SCHEDULER });
  glyph(brain, slotsGlyph(1.1), { x: SCHEDULER.x + 0.25, y: SCHEDULER.y + 0.25, z: SCHEDULER.h });
  actors.set("scheduler", brain);
  text("name-scheduler", "sched", ["schedSub"], above(SCHEDULER), [-20, -40]);
  call("to-place", point(3.6, -2.4), [PLACES[2]!.x + 1.1, PLACES[2]!.y + 0.6, LONG.h]);
  text("name-kept", "kept", ["keptSub"], left(PLACES[0]!), [-20, 80]);
  text("name-free", "free", [], [PLACES[2]!.x + 1.2, PLACES[2]!.y + PLACES[2]!.d, LONG.h], [-10, 80]);
  text("name-full", "full", ["fullSub"], left(PLACES[0]!), [-20, 80]);
  make("big", BIG);
  text("name-big", "big", [], above(BIG), [-14, -40]);
  seal("stamp-pending", "pending", point(0.2, -3.6));

  // Three classes.
  request("one-request", square(ROW[0]!, 0, 2.2));
  make("one", seen(ROW[0]!, 0, POD));
  text("name-one", "gua", ["guaSub"], above(seen(ROW[0]!, 0, POD)), [-6, -80]);
  limit("two-limit", square(ROW[1]!, 0, 3));
  request("two-request", square(ROW[1]!, 0, 1.9));
  make("two", seen(ROW[1]!, 0, POD));
  text("name-two", "bur", ["burSub"], [seen(ROW[1]!, 0, POD).x + 1, seen(ROW[1]!, 0, POD).y + 1.1, 0], [-10, 90]);
  make("three", seen(ROW[2]!, 0, POD));
  text("name-three", "best", ["bestSub"], above(seen(ROW[2]!, 0, POD)), [-4, -80]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: RequestState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: RequestState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<RequestState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<RequestState>({ view }) };
