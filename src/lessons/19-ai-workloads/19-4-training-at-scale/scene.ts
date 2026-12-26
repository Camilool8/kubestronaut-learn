import { caption, chip, chipSize, floor, glyph, link, lit, pod, podStatus, region, resource, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import type { IconId } from "../../../engine/shapes";
import { loopGlyph, note, slotsGlyph } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 19.4 scene: one training is three Pods. A JobSet makes them one object, Kueue lets a whole training in or keeps it
 * outside, and the scheduler finds the nodes. At the end, a short form for the person who trains.
 */
export interface TrainState {
  picture: "roles" | "jobset" | "scarce" | "queue" | "admit" | "place" | "trainer";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  roles: { picture: "roles" },
  jobset: { picture: "jobset" },
  scarce: { picture: "scarce" },
  queue: { picture: "queue" },
  admit: { picture: "admit" },
  place: { picture: "place" },
  trainer: { picture: "trainer" },
  recap: { picture: "admit" },
} satisfies Record<string, TrainState>;

type Picture = TrainState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  roles: ["pod-r1", "pod-r2", "pod-r3", "t-1", "t-2", "t-3", "name-lead", "name-work"],
  jobset: ["set", "job-l", "job-w", "o-1", "o-2", "o-3", "o-4", "o-5", "pod-j1", "pod-j2", "pod-j3", "name-set", "name-jl", "name-jw"],
  scarce: ["team-a", "team-b", "pod-a1", "pod-a2", "pod-a3", "pod-b1", "pod-b2", "pod-b3", "room", "name-ta", "name-tb", "name-room"],
  queue: ["run", "lq", "cq", "quota", "q-1", "q-2", "name-run", "name-lq", "name-cq"],
  admit: ["quota-2", "team-1", "pod-e1", "pod-e2", "pod-e3", "wait-1", "wait-2", "wait-3", "team-2", "name-one", "name-two"],
  place: ["kueue", "sched", "starts", "finds", "node-1", "node-2", "pod-p1", "pod-p2", "pod-p3", "name-kueue", "name-sched"],
  trainer: ["who", "sheet", "rt", "set-2", "w-0", "w-1", "w-2", "name-user", "name-rt", "name-set2"],
};
const LIGHTS: Record<Picture, string> = { roles: "pod-r1", jobset: "set", scarce: "room", queue: "cq", admit: "team-1", place: "sched", trainer: "sheet" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.6);
const at = (across: number, down: number, z = 0): Box => seen(across, down, { w: PAPER.w, d: PAPER.d, h: 0.1 }, z);
const WHO = chipSize("identity");
const POD = { w: 1.1, d: 1.25, h: 1.05 };
const MINI = { w: 0.9, d: 1, h: 0.85 };
const TRIO = [seen(0, -2, POD), seen(-3.6, 1.8, POD), seen(3.6, 1.8, POD)] as const;
const AMBER = { w: 1.4, d: 1.4, h: 0.55 };
const SET = seen(0, -3.8, AMBER);
const JOBS = [seen(-3.6, -0.6, AMBER), seen(3.6, -0.6, AMBER)] as const;
const LOWER = [seen(-3.6, 3.4, MINI), seen(2.2, 3.4, MINI), seen(5, 3.4, MINI)] as const;
const GROUP = { w: 3.8, d: 1.5, h: 0 };
const inRow = (b: Box, i: number): Box => ({ x: b.x + 0.3 + i * 1.15, y: b.y + 0.25, z: 0, ...MINI });
const TEAMS = [seen(-3.6, -1.8, GROUP), seen(3.6, -1.8, GROUP)] as const;
const ROOM = seen(0, 2.4, GROUP);
const LQ = seen(-2, 0, { w: 1.2, d: 1.2, h: 0.5 });
const CQ = seen(3.6, 0, { w: 2, d: 2, h: 0.9 });
const HALL = seen(3.6, 0, { w: 4.6, d: 4.6, h: 0 });
const IN = seen(3.6, 0, GROUP);
const OUT = seen(-3.8, 0, GROUP);
const SIDES = [seen(-3.6, -3, { w: 1.6, d: 1.6, h: 0.7 }), seen(3.6, -3, { w: 1.6, d: 1.6, h: 0.9 })] as const;
const NODES = [-3.4, 3.4].map((x) => seen(x, 2.8, { w: 3.4, d: 1.5, h: 0.22 }));
const onNode = (n: 0 | 1, i: number): Box => ({ x: NODES[n]!.x + 0.35 + i * 1.4, y: NODES[n]!.y + 0.25, z: 0.22, ...MINI });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["lead", "work", "set", "jl", "jw", "ta", "tb", "room", "roomSub", "run", "runSub", "lq", "lqSub", "cq", "cqSub", "one", "oneSub", "two", "twoSub", "kueue", "kueueSub", "sched", "schedSub", "user", "userSub", "rt", "rtSub"] as const;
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
  const gone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "ghost", at: b, size: b }));
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  const block = (id: string, b: Box, icon: IconId, kind: "controller" | "network" | "config" = "controller") => actors.set(id, resource(root, { kind, at: b, size: b, icon }));
  const plate = (id: string, b: Box) => actors.set(id, resource(root, { kind: "node", at: b, size: b }));
  /** A whole cluster, or a namespace in it. */
  const place = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, line: "dashed", fill: true }));
  const owns = (id: string, from: Pt3, to: Pt3) => actors.set(id, link(root, from, to, { style: "owner", cls: "link" }));
  const loop = (id: string, b: Box) => {
    const g = resource(root, { kind: "controller", at: b, size: b });
    glyph(g, loopGlyph(b.w * 0.62), { x: b.x + b.w * 0.19, y: b.y + b.d * 0.19, z: b.h });
    actors.set(id, g);
  };
  const brain = (id: string, b: Box) => {
    const g = resource(root, { kind: "control-plane", at: b, size: b });
    glyph(g, slotsGlyph(b.w * 0.62), { x: b.x + b.w * 0.19, y: b.y + b.d * 0.19, z: b.h });
    actors.set(id, g);
  };
  // Three Pods that need each other.
  TRIO.forEach((b, i) => make(`r${i + 1}`, b));
  const wire = (id: string, from: Pt3, to: Pt3) => actors.set(id, link(root, from, to, { style: "selector", cls: "link" }));
  wire("t-1", point(-1.2, -1), point(-2.6, 0.6));
  wire("t-2", point(1.2, -1), point(2.6, 0.6));
  wire("t-3", point(-2.2, 1.9), point(2.2, 1.9));
  text("name-lead", "lead", [], above(TRIO[0]), [10, -50]);
  text("name-work", "work", [], below(TRIO[1]), [10, 50]);

  // A JobSet makes two Jobs, and they make the Pods.
  loop("set", SET);
  block("job-l", JOBS[0], "job");
  block("job-w", JOBS[1], "job");
  LOWER.forEach((b, i) => make(`j${i + 1}`, b));
  owns("o-1", point(-1.2, -3), point(-2.6, -1.6));
  owns("o-2", point(1.2, -3), point(2.6, -1.6));
  owns("o-3", point(-3.6, 0.7), point(-3.6, 1.8));
  owns("o-4", point(3.2, 0.7), point(2.5, 1.8));
  owns("o-5", point(4, 0.7), point(4.7, 1.8));
  text("name-set", "set", [], above(SET), [10, -30]);
  text("name-jl", "jl", [], above(JOBS[0]), [-20, -40]);
  text("name-jw", "jw", [], above(JOBS[1]), [20, -40]);

  // Two teams, and room for one.
  const box3 = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b }));
  TEAMS.forEach((b, n) => {
    box3(`team-${"ab"[n]}`, b);
    [0, 1, 2].forEach((i) => make(`${"ab"[n]}${i + 1}`, inRow(b, i)));
  });
  place("room", ROOM);
  text("name-ta", "ta", [], above(inRow(TEAMS[0], 0)), [-10, -40]);
  text("name-tb", "tb", [], above(inRow(TEAMS[1], 0)), [10, -40]);
  text("name-room", "room", ["roomSub"], below(ROOM), [-10, 30]);

  // The way in: a door in your namespace, and the gate that counts.
  const rule = (id: string, b: Box) => actors.set(id, resource(root, { kind: "config", at: b, size: b }));
  paper("run", at(-5.9, 0));
  rule("lq", LQ);
  place("quota", HALL);
  rule("cq", CQ);
  call("q-1", point(-4.3, 0), point(-3.3, 0));
  call("q-2", point(-0.7, 0), point(1.5, 0));
  text("name-run", "run", ["runSub"], above(at(-5.9, 0)), [10, -60]);
  text("name-lq", "lq", ["lqSub"], below(LQ), [-20, 60]);
  text("name-cq", "cq", ["cqSub"], above(CQ), [10, -60]);

  // One training is in, and the other one waits without a Pod.
  place("quota-2", HALL);
  box3("team-1", IN);
  box3("team-2", OUT);
  [0, 1, 2].forEach((i) => {
    make(`e${i + 1}`, inRow(IN, i));
    gone(`wait-${i + 1}`, inRow(OUT, i));
  });
  text("name-one", "one", ["oneSub"], above(inRow(IN, 0)), [30, -80]);
  text("name-two", "two", ["twoSub"], below(OUT), [-20, 60]);

  // Kueue says when, and the scheduler says where.
  loop("kueue", SIDES[0]);
  brain("sched", SIDES[1]);
  call("starts", point(-2, -3), point(2, -3));
  NODES.forEach((b, i) => plate(`node-${i + 1}`, b));
  call("finds", point(3.2, -1.3), point(2.5, 1.2));
  make("p1", onNode(0, 0));
  make("p2", onNode(0, 1));
  make("p3", onNode(1, 1));
  text("name-kueue", "kueue", ["kueueSub"], above(SIDES[0]), [-10, -36]);
  text("name-sched", "sched", ["schedSub"], above(SIDES[1]), [10, -36]);

  // A short form, and a runtime that somebody else wrote.
  actors.set("who", chip(root, { look: "identity", at: seen(-5.8, 0, WHO) }));
  paper("sheet", at(-2.4, 0));
  paper("rt", at(1.8, 0));
  loop("set-2", seen(5.6, 0, AMBER));
  call("w-0", point(-4.8, 0), point(-3.8, 0));
  call("w-1", point(-1, 0), point(0.3, 0));
  call("w-2", point(3.2, 0), point(4.3, 0));
  text("name-user", "user", ["userSub"], above(at(-2.4, 0)), [-10, -60]);
  text("name-rt", "rt", ["rtSub"], below(at(1.8, 0)), [-20, 60]);
  text("name-set2", "set", [], above(seen(5.6, 0, AMBER)), [0, -60]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: TrainState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: TrainState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<TrainState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<TrainState>({ view }) };
