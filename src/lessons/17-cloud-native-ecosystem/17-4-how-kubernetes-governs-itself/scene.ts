import { caption, chip, chipSize, floor, laptop, link, lit, region, resource, solid, timeline, timelineTo } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 17.4 scene: the groups of lesson 3.9 as circles with people. First what they own and who stands above them,
 * then the way of one idea: to a group, into a plan, and into a release.
 */
export interface GovernState {
  picture: "own" | "cross" | "steer" | "idea" | "freeze" | "late";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  own: { picture: "own" },
  cross: { picture: "cross" },
  steer: { picture: "steer" },
  idea: { picture: "idea" },
  freeze: { picture: "freeze" },
  late: { picture: "late" },
  recap: { picture: "idea" },
} satisfies Record<string, GovernState>;

type Picture = GovernState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  own: ["sig-node", "sig-net", "code-node", "code-net", "owns-1", "owns-2", "name-node", "name-net", "name-kubelet", "name-proxy"],
  cross: ["sig-left", "sig-right", "shared", "name-left", "name-right", "name-wg"],
  steer: ["steering", "name-steer"],
  idea: ["you", "asks", "sig", "writes", "kep", "name-you", "name-sig", "name-kep"],
  freeze: ["weeks", "name-w4", "name-w12", "name-rel"],
  late: ["trains", "no-seat", "seat", "name-now", "name-next"],
};
const LIGHTS: Record<Picture, string> = { own: "sig-node", cross: "shared", steer: "steering", idea: "kep", freeze: "weeks", late: "seat" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const WHO = chipSize("identity");
/** Where three people stand in a circle, from its middle. */
const CREW = [[-0.6, 0.2], [0.35, -0.65], [0.5, 0.55]] as const;
const CIRCLE = { w: 3, d: 3, h: 0 };
const NODE_AT = seen(-3.4, -1.6, CIRCLE);
const NET_AT = seen(3.4, -1.6, CIRCLE);
const FILE = note(0.85);
const PAPER = note(1.9);
const LEFT = seen(-4.6, 0, CIRCLE);
const RIGHT = seen(4.6, 0, CIRCLE);
const SHARED = seen(0, 0, { w: 3.6, d: 3.6, h: 0 });
const STEERING = seen(0, 0, { w: 5.4, d: 5.4, h: 0 });
/** Seven people around the middle. */
const SEVEN = [[0, 0], [-1.6, 0], [1.6, 0], [0, -1.6], [0, 1.6], [-1.3, 1.4], [1.3, -1.4]] as const;
const LAPTOP = seen(-5.2, 0, { w: 1.7, d: 1.7, h: 0.2 });
const SIG_AT = seen(0, 0, CIRCLE);
const KEP = seen(5.2, 0, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const BAR = seen(0, 0.4, { w: 9, d: 0.34, h: 0.1 });
const WEEKS = [2.4, 6.2, 8];
const TRAINS = [2.2, 6.8];
const seat = (x: number): Box => ({ x: BAR.x + x - FILE.w / 2 - 0.4, y: BAR.y - 1.6, z: 0, w: FILE.w, d: FILE.d, h: 0.1 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["node", "net", "kubelet", "proxy", "sched", "wg", "wgSub", "steer", "steerSub", "you", "youSub", "kep", "kepSub", "w4", "w4Sub", "w12", "w12Sub", "rel", "relSub", "now", "nowSub", "next", "nextSub"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });
  const call = (id: string, from: Pt3, to: Pt3) => actors.set(id, link(root, from, to, { style: "call", cls: "link" }));
  const text = (id: string, title: LabelKey, sub: LabelKey[], anchor: Pt3, offset: Offset) => actors.set(id, caption(root, { title: label(title), ...(sub.length ? { sub: sub.map(label) } : {}), anchor, offset }));
  const below = (b: Box): Pt3 => [b.x + b.w - 0.1, b.y + b.d - 0.1, b.z];
  const gone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "ghost", at: b, size: b }));
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  const screen = (id: string, b: Box) => actors.set(id, laptop(root, { at: b, size: b }));
  /** A group: a circle with people in it. */
  const group = (id: string, b: Box, people: readonly (readonly [number, number])[] = CREW) => {
    const g = region(root, { at: b, size: b, shape: "round" });
    for (const [x, y] of people) chip(g, { look: "identity", at: { x: b.x + b.w / 2 + x - WHO.w / 2, y: b.y + b.d / 2 + y - WHO.d / 2, z: 0 } });
    actors.set(id, g);
  };
  group("sig-node", NODE_AT);
  group("sig-net", NET_AT);
  const code = (id: string, across: number) => {
    const b = seen(across, 3.1, { w: 1.7, d: 1.7, h: 0.25 });
    const el = resource(root, { kind: "layer", at: b, size: b });
    const at = seen(across, 3.1, { w: FILE.w, d: FILE.d, h: 0.08 }, 0.25);
    solid(el, { kind: "chip", cls: "chip", at, h: at.h, shape: FILE, marks: FILE.marks });
    actors.set(id, el);
  };
  code("code-node", -3.4);
  code("code-net", 3.4);
  const owns = (id: string, across: number) => actors.set(id, link(root, point(across, 0.1), point(across, 1.6), { style: "owner", cls: "link" }));
  owns("owns-1", -3.4);
  owns("owns-2", 3.4);
  text("name-node", "node", [], point(-3.4, -3.3), [-10, -40]);
  text("name-net", "net", [], point(3.4, -3.3), [10, -40]);
  text("name-kubelet", "kubelet", [], point(-3.4, 4.5), [-10, 40]);
  text("name-proxy", "proxy", [], point(3.4, 4.5), [10, 40]);

  // One topic for two groups, and the group above all.
  group("sig-left", LEFT);
  group("sig-right", RIGHT);
  const shared = region(root, { at: SHARED, size: SHARED, shape: "round", line: "dotted", fill: true });
  for (const x of [-0.7, 0.7]) chip(shared, { look: "identity", at: seen(x, 0, WHO) });
  actors.set("shared", shared);
  text("name-left", "node", [], point(-4.6, -1.7), [-10, -50]);
  text("name-right", "sched", [], point(4.6, -1.7), [10, -50]);
  text("name-wg", "wg", ["wgSub"], point(0, 2), [0, 60]);
  group("steering", STEERING, SEVEN);
  text("name-steer", "steer", ["steerSub"], point(0, -3), [0, -40]);

  // The way of an idea.
  screen("you", LAPTOP);
  group("sig", SIG_AT);
  paper("kep", KEP);
  call("asks", point(-3.5, 0), point(-2, 0));
  call("writes", point(2, 0), point(3.4, 0));
  text("name-you", "you", ["youSub"], below(LAPTOP), [-10, 50]);
  text("name-sig", "node", [], point(0, -1.7), [0, -60]);
  text("name-kep", "kep", ["kepSub"], below(KEP), [0, 60]);

  // The weeks of a release, and the one after it.
  const bar = (id: string, stops: readonly number[]) => {
    const el = timeline(root, { at: BAR, length: BAR.w, stops: stops.map((x) => ({ x })) });
    timelineTo(el, stops.length);
    actors.set(id, el);
  };
  bar("weeks", WEEKS);
  bar("trains", TRAINS);
  const over = (x: number): Pt3 => [BAR.x + x, BAR.y - 0.2, 0.2];
  const under = (x: number): Pt3 => [BAR.x + x, BAR.y + 0.62, 0];
  text("name-w4", "w4", ["w4Sub"], over(WEEKS[0]!), [20, -70]);
  text("name-w12", "w12", ["w12Sub"], under(WEEKS[1]!), [-60, 60]);
  text("name-rel", "rel", ["relSub"], over(WEEKS[2]!), [30, -60]);
  gone("no-seat", seat(TRAINS[0]!));
  actors.set("seat", solid(root, { kind: "chip", cls: "chip", at: seat(TRAINS[1]!), h: 0.1, shape: FILE, marks: FILE.marks }));
  text("name-now", "now", ["nowSub"], under(TRAINS[0]!), [-40, 60]);
  text("name-next", "next", ["nextSub"], under(TRAINS[1]!), [-20, 60]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: GovernState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: GovernState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<GovernState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<GovernState>({ view }) };
