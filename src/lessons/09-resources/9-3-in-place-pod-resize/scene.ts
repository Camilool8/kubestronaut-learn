import { caption, floor, link, lit, pod, podStatus, region, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 9.3 scene: a Pod gets a bigger ground (its request, as in 9.1). Before, that meant a new Pod. Now you change the spec, the kubelet makes
 * the ground bigger under the running Pod, and the status says what it has. Then a restart for memory, and a node with no room.
 */
export interface ResizeState {
  picture: "before" | "ask" | "status" | "memory" | "room";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  before: { picture: "before" },
  ask: { picture: "ask" },
  status: { picture: "status" },
  memory: { picture: "memory" },
  room: { picture: "room" },
  recap: { picture: "ask" },
} satisfies Record<string, ResizeState>;

type Picture = ResizeState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  before: ["small", "no-old", "name-old", "replaces", "new-ground", "pod-new", "name-new"],
  ask: ["sheet", "name-spec", "to-kubelet", "kubelet", "name-kubelet", "to-pod", "ground", "small-line", "pod-api", "name-api"],
  status: ["ground", "pod-api", "name-api-plain", "tells", "sheet-status", "name-status"],
  memory: ["ground", "pod-api", "name-api-again", "tells", "sheet-status", "name-status", "stamp-again"],
  room: ["long", "place-1", "place-2", "place-3", "more", "pod-1", "pod-2", "pod-3", "name-node", "name-wants", "stamp-later"],
};
const LIGHTS: Record<Picture, string> = { before: "pod-new", ask: "ground", status: "sheet-status", memory: "sheet-status", room: "more" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

/** A square on the floor or on `z`, `size` tiles a side. */
const square = (across: number, down: number, size: number, z = 0): Box => seen(across, down, { w: size, d: size, h: 0 }, z);

const POD = { w: 1.05, d: 1.25, h: 1 };
const PAPER = note(1.6);
const sheet = (across: number, down: number): Box => seen(across, down, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const OLD = seen(-4.4, 0, POD);
const NEW = seen(3.6, 0, POD);
/** You ask on the left, the kubelet is in the middle, and the Pod is on the right. */
const SPEC = sheet(-6, 0);
const KUBELET = seen(-0.8, 0, { w: 1.7, d: 1.7, h: 0.9 });
const API = seen(4.8, 0, POD);
const STATUS = sheet(-3.8, 0);
/** The node with three places, as in 9.1. */
const LONG = seen(0, 0.4, { w: 8.4, d: 2.8, h: 0.3 });
const PLACES = [0, 1, 2].map((i): Box => ({ x: LONG.x + 0.35 + i * 2.6, y: LONG.y + 0.3, z: LONG.h, w: 2.4, d: 2.2, h: 0 }));
const ON = PLACES.map((p): Box => ({ x: p.x + 0.7, y: p.y + 0.45, z: p.z, ...POD }));
const MORE: Box = { ...PLACES[0]!, w: 3.9 };

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["old", "oldSub", "new", "newSub", "spec", "asked", "kubelet", "kubeletSub", "api", "apiCpu", "status", "has", "count", "one", "again", "node", "later", "wants", "same", "cls"] as const;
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
  const gone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "ghost", at: b, size: b }));
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  /** What a Pod asks for: the ground it stands on. */
  const request = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, fill: true }));
  /** The most it may use: a dashed line around that ground. */
  const limit = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, line: "dashed" }));
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  const corner = (b: Box): Pt3 => [b.x + b.w - 0.3, b.y + b.d - 0.3, b.h];
  // Before: a new Pod.
  request("small", square(-4.4, 0, 1.9));
  gone("no-old", OLD);
  text("name-old", "old", ["oldSub"], above(OLD), [-6, -80]);
  call("replaces", point(-2, 0), point(0.4, 0));
  request("new-ground", square(3.6, 0, 3.2));
  make("new", NEW);
  text("name-new", "new", ["newSub"], above(NEW), [6, -80]);

  // Now: the same Pod on a bigger ground.
  paper("sheet", SPEC);
  text("name-spec", "spec", ["asked"], corner(SPEC), [-10, 70]);
  call("to-kubelet", point(-4.3, 0), point(-2.8, 0));
  actors.set("kubelet", resource(root, { kind: "node", at: KUBELET, size: KUBELET, icon: "kubelet" }));
  text("name-kubelet", "kubelet", ["kubeletSub"], above(KUBELET), [-6, -80]);
  call("to-pod", point(1.1, 0), point(1.9, 0));
  request("ground", square(4.8, 0, 3.1));
  limit("small-line", square(4.8, 0, 1.9));
  make("api", API);
  text("name-api", "api", ["apiCpu"], above(API), [-6, -80]);
  text("name-api-plain", "api", ["count"], above(API), [-6, -80]);
  text("name-api-again", "api", ["one"], above(API), [-6, -80]);
  call("tells", point(1.6, 0), point(-1.8, 0));
  paper("sheet-status", STATUS);
  text("name-status", "status", ["has"], corner(STATUS), [-10, 70]);
  seal("stamp-again", "again", point(4.8, 3.6));

  // No room to grow.
  actors.set("long", resource(root, { kind: "node", at: LONG, size: LONG }));
  PLACES.forEach((b, i) => request(`place-${i + 1}`, b));
  limit("more", MORE);
  ON.forEach((b, i) => make(`${i + 1}`, b));
  text("name-wants", "api", ["wants"], above(ON[0]!), [-10, -70]);
  text("name-node", "node", [], [LONG.x + LONG.w - 0.2, LONG.y + LONG.d, 0], [-30, 70]);
  seal("stamp-later", "later", point(3.4, -3.6));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: ResizeState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: ResizeState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<ResizeState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<ResizeState>({ view }) };
