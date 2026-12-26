import { caption, floor, link, lit, pod, podStatus, region, resource, solid, app } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import type { IconId } from "../../../engine/shapes";
import { disc, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 19.6 scene: three model servers. First a Service that does not look at them, then what a router could look at, then
 * a pool in place of the Service, and a picker that the gateway asks.
 */
export interface RouteState {
  picture: "turns" | "uneven" | "look" | "pool" | "picker" | "model";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  turns: { picture: "turns" },
  uneven: { picture: "uneven" },
  look: { picture: "look" },
  pool: { picture: "pool" },
  picker: { picture: "picker" },
  model: { picture: "model" },
  recap: { picture: "picker" },
} satisfies Record<string, RouteState>;

type Picture = RouteState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  turns: ["q-short", "q-long", "svc", "in-1", "in-2", "s-1", "s-2", "s-3", "pod-1", "pod-2", "pod-3", "name-svc", "name-short", "name-long"],
  uneven: ["svc", "s-1", "s-2", "s-3", "pod-1", "pod-2", "pod-3", "line", "name-stuck", "name-idle"],
  look: ["pod-4", "pod-5", "pod-6", "line-2", "cache", "name-wait", "name-know"],
  pool: ["pod-door", "route", "joins", "pool", "to-pool", "pod-1", "pod-2", "pod-3", "name-route", "name-pool"],
  picker: ["pod-door-2", "picker", "asks", "k-1", "k-2", "k-3", "pod-1", "pod-2", "pod-3", "sends", "name-door", "name-pick"],
  model: ["q-3", "pod-door-3", "in-3", "pool-1", "pool-2", "to-1", "pod-7", "pod-8", "pod-9", "name-q", "name-p1", "name-p2"],
};
const LIGHTS: Record<Picture, string> = { turns: "svc", uneven: "line", look: "", pool: "pool", picker: "picker", model: "pool-1" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.5);
const at = (across: number, down: number, z = 0): Box => seen(across, down, { w: PAPER.w, d: PAPER.d, h: 0.1 }, z);
const SLIP = note(0.9);
const slipAt = (across: number, down: number): Box => seen(across, down, { w: SLIP.w, d: SLIP.d, h: 0.1 });
const POD = { w: 1.1, d: 1.25, h: 1.05 };
const SVC = seen(-1.6, 0, { w: 1.5, d: 1.5, h: 0.6 });
const ROW = ([[1.7, -1.7], [3.6, 0], [5.5, 1.7]] as const).map(([x, y]) => seen(x, y, POD));
const WIDE = [-4.4, 0, 4.4].map((x) => seen(x, 0, POD));
const POOL = seen(3.6, 0.1, { w: 6.2, d: 1.9, h: 0 });
const DOOR = { w: 1.2, d: 1.4, h: 1.15 };
const PICKER = seen(-1.7, -2.8, { w: 1.4, d: 1.4, h: 0.9 });
const POOLS = [seen(3.6, -2.2, { w: 3.4, d: 2, h: 0 }), seen(3.6, 2.4, { w: 3.4, d: 2, h: 0 })] as const;

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["svc", "svcSub", "short", "long", "stuck", "stuckSub", "idle", "wait", "know", "knowSub", "route", "routeSub", "pool", "poolSub", "door", "doorSub", "pick", "pickSub", "q", "qSub", "p1", "p2"] as const;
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
  const make = (id: string, b: Box, kind: "pod" | "pod-alt" = "pod") => actors.set(`pod-${id}`, pod(root, { kind, at: b, size: b, id }));
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  const block = (id: string, b: Box, icon: IconId, kind: "controller" | "network" | "config" = "controller") => actors.set(id, resource(root, { kind, at: b, size: b, icon }));
  const tool = (id: string, b: Box) => actors.set(id, app(root, { at: b, size: b }));
  /** A database or a store: a brown cylinder with bands. */
  const store = (id: string, b: Box) => actors.set(id, solid(root, { kind: "app", cls: "store", at: b, h: b.h, shape: { ring: disc(b.w), w: b.w, d: b.d }, bands: [b.h * 0.34, b.h * 0.68] }));
  /** A whole cluster, or a namespace in it. */
  const place = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, line: "dashed", fill: true }));
  // A Service that does not look.
  paper("q-long", at(-5.4, 1.6));
  actors.set("q-short", solid(root, { kind: "chip", cls: "chip", at: slipAt(-5.4, -1.4), h: 0.1, shape: SLIP, marks: SLIP.marks }));
  block("svc", SVC, "svc", "network");
  call("in-1", point(-4.4, -1.2), point(-3.1, -0.5));
  call("in-2", point(-4, 1.2), point(-3.1, 0.6));
  place("pool", POOL);
  ROW.forEach((b, i) => make(String(i + 1), b));
  call("s-1", point(-0.2, -0.6), point(0.7, -1.2));
  call("s-2", point(0, 0.1), point(2.4, 0.3));
  call("s-3", point(-0.2, 0.7), point(4.2, 2.1));
  text("name-svc", "svc", ["svcSub"], below(SVC), [10, 70]);
  text("name-short", "short", [], above(slipAt(-5.4, -1.4)), [-10, -50]);
  text("name-long", "long", [], below(at(-5.4, 1.6)), [-10, 40]);

  // One long line, and one Pod without work.
  const lined = (id: string, places: readonly (readonly [number, number])[]) => {
    const one = (parent: SVGGElement, [x, y]: readonly [number, number]) => solid(parent, { kind: "chip", cls: "chip", at: slipAt(x, y), h: 0.1, shape: SLIP, marks: SLIP.marks });
    const first = one(root, places[0]!);
    places.slice(1).forEach((p) => one(first, p));
    actors.set(id, first);
  };
  lined("line", [[-2.2, -3.2], [-0.9, -3.2], [0.4, -3.2]]);
  text("name-stuck", "stuck", ["stuckSub"], point(-0.9, -3.5, 0.1), [-30, -40]);
  text("name-idle", "idle", [], below(ROW[2]!), [-10, 34]);

  // What there is to see: the line, and what a Pod has read already.
  WIDE.forEach((b, i) => make(String(i + 4), b));
  lined("line-2", [[-5.4, 2.6], [-4.4, 2.6], [-3.4, 2.6]]);
  store("cache", seen(4.4, 3, { w: 1, d: 1, h: 0.7 }));
  text("name-wait", "wait", [], point(-4.4, 3, 0.1), [-10, 60]);
  text("name-know", "know", ["knowSub"], above(WIDE[2]!), [-10, -60]);

  // A pool in place of the Service.
  make("door", seen(-4.6, 0, DOOR), "pod-alt");
  paper("route", at(-1.2, 3));
  call("joins", point(-2.4, 2.2), point(-3.8, 1));
  call("to-pool", point(-3.2, 0), point(1.5, 0));
  text("name-route", "route", ["routeSub"], below(at(-1.2, 3)), [-40, 40]);
  text("name-pool", "pool", ["poolSub"], above(ROW[0]!), [-10, -40]);

  // The gateway asks, the picker answers, the gateway sends.
  make("door-2", seen(-4.9, 1.5, DOOR), "pod-alt");
  tool("picker", PICKER);
  call("asks", point(-3.7, -0.6), point(-2.8, -1.6));
  const look = (id: string, to: Pt3) => actors.set(id, link(root, point(-0.5, -2), to, { style: "selector", cls: "link" }));
  look("k-1", point(0.7, -1.7));
  look("k-2", point(2.5, 0.1));
  look("k-3", point(4.4, 2));
  call("sends", point(-3.4, 2), point(4.3, 2.9));
  text("name-door", "door", ["doorSub"], below(seen(-4.9, 1.5, DOOR)), [-10, 50]);
  text("name-pick", "pick", ["pickSub"], above(PICKER), [-10, -40]);

  // The name of the model is in the question.
  paper("q-3", at(-6, 0));
  make("door-3", seen(-2, 0, DOOR), "pod-alt");
  call("in-3", point(-4.7, 0), point(-3.3, 0));
  place("pool-1", POOLS[0]);
  place("pool-2", POOLS[1]);
  make("7", seen(2.8, -2.4, POD));
  make("8", seen(4.6, -2.4, POD));
  make("9", seen(3.6, 2.2, POD));
  call("to-1", point(-0.8, -0.5), point(1.2, -1.7));
  text("name-q", "q", ["qSub"], below(at(-6, 0)), [0, 60]);
  text("name-p1", "p1", [], above(seen(4.6, -2.4, POD)), [0, -40]);
  text("name-p2", "p2", [], below(POOLS[1]), [-10, 30]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: RouteState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: RouteState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<RouteState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<RouteState>({ view }) };
