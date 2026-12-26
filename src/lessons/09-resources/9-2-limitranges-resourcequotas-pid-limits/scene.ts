import { caption, card, floor, link, lit, pod, podStatus, region, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { svgEl } from "../../../engine/shapes";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 9.2 scene: a Namespace with two sheets at its door. The LimitRange looks at each Pod that comes in, gives it numbers or refuses it, and
 * the ResourceQuota looks at the sum. Last, a node whose kubelet limits the processes of each Pod. Grounds and dashed lines are as in 9.1.
 */
export interface GuardState {
  picture: "shared" | "defaults" | "max" | "quota" | "over" | "pids";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  shared: { picture: "shared" },
  defaults: { picture: "defaults" },
  max: { picture: "max" },
  quota: { picture: "quota" },
  over: { picture: "over" },
  pids: { picture: "pids" },
  recap: { picture: "shared" },
} satisfies Record<string, GuardState>;

type Picture = GuardState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  shared: ["ns", "name-ns", "lr", "name-lr", "rq", "name-rq", "lr-in", "rq-in"],
  defaults: ["pod-plain", "name-plain", "plain-lr", "lr-mid", "name-lr-mid", "mid-ns", "ns", "name-ns", "in-limit", "in-request", "pod-in", "name-in"],
  max: ["pod-greedy", "name-greedy", "plain-lr", "lr-mid", "name-max", "ns", "name-ns", "stamp-no"],
  quota: ["rq-mid", "name-hard", "mid-ns", "ns", "name-sum", "asked", "pod-q1", "pod-q2", "pod-q3", "pod-q4"],
  over: ["pod-plain", "name-fourth", "plain-lr", "rq-mid", "name-hard", "ns", "asked", "pod-q1", "pod-q2", "pod-q3", "pod-q4", "stamp-no"],
  pids: ["node", "name-node", "kubelet", "name-kubelet", "pod-web", "name-web", "procs", "name-procs", "counts"],
};
const LIGHTS: Record<Picture, string> = { shared: "ns", defaults: "lr-mid", max: "lr-mid", quota: "rq-mid", over: "rq-mid", pids: "kubelet" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

/** A square on the floor or on `z`, `size` tiles a side. */
const square = (across: number, down: number, size: number, z = 0): Box => seen(across, down, { w: size, d: size, h: 0 }, z);

const POD = { w: 1.05, d: 1.25, h: 1 };
const PAPER = note(1.6);
const sheet = (across: number, down: number): Box => seen(across, down, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const NS = square(3.4, 0, 5);
/** Both sheets before the door, and one of them alone in the way of a Pod. */
const PAIR = [sheet(-4.6, -2.8), sheet(-4.6, 1.4)];
const MID = sheet(-2.8, 0);
const COMES = seen(-6.8, 0, POD);
const IN = seen(3.4, 0, POD);
/** Four Pods that fill the Namespace. */
const FOUR = [[1.3, 0], [3.4, -2.1], [3.4, 2.1], [5.5, 0]] as const;
const NODE = seen(0, 0, { w: 6.4, d: 6.4, h: 0.35 });
const KUBELET = seen(-3, 0, { w: 1.5, d: 1.5, h: 0.8 }, NODE.h);
const WEB = seen(1, -1.4, POD, NODE.h);
const PROCS = seen(3.2, 0.8, { w: 1, d: 1, h: 0.1 }, NODE.h);

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["ns", "lr", "lrSub", "rq", "rqSub", "plain", "plainSub", "gets", "greedy", "greedySub", "max", "forbidden", "sum", "hard", "fourth", "node", "kubelet", "pids", "pidsSub", "web"] as const;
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
  /** What a Pod asks for: the ground it stands on. */
  const request = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, fill: true }));
  /** The most it may use: a dashed line around that ground. */
  const limit = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, line: "dashed" }));
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  // The Namespace and its two sheets.
  actors.set("ns", region(root, { at: NS, size: NS, fill: true, icon: "ns" }));
  text("name-ns", "ns", [], [NS.x + NS.w - 0.1, NS.y + NS.d - 0.1, 0], [-10, 50]);
  const corner = (b: Box): Pt3 => [b.x + b.w - 0.3, b.y + b.d - 0.3, b.h];
  const back = (b: Box): Pt3 => [b.x + 0.2, b.y + 0.2, b.h];
  paper("lr", PAIR[0]!);
  text("name-lr", "lr", ["lrSub"], back(PAIR[0]!), [-10, -50]);
  paper("rq", PAIR[1]!);
  text("name-rq", "rq", ["rqSub"], corner(PAIR[1]!), [-10, 120]);
  call("lr-in", point(-2.8, -2.1), point(-0.4, -0.9));
  call("rq-in", point(-2.8, 1.1), point(-0.4, 0.5));

  // One Pod comes, past one sheet.
  call("plain-lr", point(-5.6, 0), point(-4.4, 0));
  call("mid-ns", point(-1.2, 0), point(-0.4, 0));
  make("plain", COMES);
  text("name-plain", "plain", ["plainSub"], above(COMES), [-6, -80]);
  text("name-fourth", "fourth", [], above(COMES), [-6, -80]);
  make("greedy", COMES);
  text("name-greedy", "greedy", ["greedySub"], above(COMES), [-6, -80]);
  paper("lr-mid", MID);
  text("name-lr-mid", "lr", [], corner(MID), [-10, 70]);
  text("name-max", "lr", ["max"], corner(MID), [-10, 70]);
  paper("rq-mid", MID);
  text("name-hard", "rq", ["hard"], corner(MID), [-10, 70]);
  seal("stamp-no", "forbidden", point(-1.6, -3.4));
  limit("in-limit", square(3.4, 0, 3.4));
  request("in-request", square(3.4, 0, 1.9));
  make("in", IN);
  text("name-in", "plain", ["gets"], above(IN), [0, -90]);
  const asked = svgEl(root, "g", { class: "asked" });
  FOUR.map(([x, y]) => square(x, y, 1.8)).forEach((b) => region(asked, { at: b, size: b, fill: true }));
  actors.set("asked", asked);
  [1, 0, 3, 2].forEach((i) => make(`q${i + 1}`, seen(FOUR[i]![0], FOUR[i]![1], POD)));
  text("name-sum", "ns", ["sum"], [NS.x + NS.w - 0.1, NS.y + NS.d - 0.1, 0], [-10, 50]);

  // The processes of a Pod on its node.
  actors.set("node", resource(root, { kind: "node", at: NODE, size: NODE, icon: { id: "node", at: { x: 5.4, y: 5.4 }, size: 0.8 } }));
  text("name-node", "node", [], below(NODE), [20, 34]);
  call("counts", point(-1.6, 0, NODE.h), point(1.7, 0.7, NODE.h));
  actors.set("kubelet", resource(root, { kind: "node", at: KUBELET, size: KUBELET, icon: "kubelet" }));
  text("name-kubelet", "kubelet", [], above(KUBELET), [-10, -80]);
  make("web", WEB);
  text("name-web", "web", [], above(WEB), [-10, -60]);
  actors.set("procs", card(root, { sign: "processes", at: PROCS }));
  text("name-procs", "pids", ["pidsSub"], [PROCS.x + 0.9, PROCS.y + 0.2, PROCS.z + 0.1], [20, -80]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: GuardState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: GuardState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<GuardState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<GuardState>({ view }) };
