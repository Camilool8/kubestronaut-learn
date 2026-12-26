import { app, caption, floor, glyph, link, lit, pod, podStatus, region, resource, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import type { IconId } from "../../../engine/shapes";
import { loopGlyph, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 20.6 scene: a Pod that fails, and four jobs around it. Then one project for each job, and what stands around code
 * that nobody has read.
 */
export interface JobsState {
  picture: "jobs" | "find" | "why" | "build" | "code" | "sandbox" | "wall";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  jobs: { picture: "jobs" },
  find: { picture: "find" },
  why: { picture: "why" },
  build: { picture: "build" },
  code: { picture: "code" },
  sandbox: { picture: "sandbox" },
  wall: { picture: "wall" },
  recap: { picture: "jobs" },
} satisfies Record<string, JobsState>;

type Picture = JobsState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  jobs: ["node", "pod-bad", "a-1", "a-2", "a-3", "a-4", "name-find", "name-why", "name-build", "name-safe"],
  find: ["gpt", "pod-bad-2", "result", "f-1", "f-2", "name-gpt", "name-res"],
  why: ["s-1", "s-2", "s-3", "holmes", "w-1", "w-2", "w-3", "name-met", "name-logs", "name-ev", "name-holmes"],
  build: ["obj", "kagent", "pod-its", "sa", "b-1", "b-2", "is", "name-obj", "name-kag", "name-its", "name-sa"],
  code: ["slab", "pod-a", "pod-b", "script", "runs", "name-code", "name-kern"],
  sandbox: ["box-1", "ctl", "pod-one", "c-1", "c-2", "name-box", "name-ctl", "name-one"],
  wall: ["ctl-2", "ring", "pod-in", "keeps", "name-life", "name-rt"],
};
const LIGHTS: Record<Picture, string> = { jobs: "pod-bad", find: "gpt", why: "holmes", build: "obj", code: "script", sandbox: "box-1", wall: "ring" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.5);
const at = (across: number, down: number, z = 0): Box => seen(across, down, { w: PAPER.w, d: PAPER.d, h: 0.1 }, z);
const APP = { w: 1.5, d: 1.5, h: 0.9 };
const RULE = { w: 1.4, d: 1.4, h: 0.55 };
const POD = { w: 1.1, d: 1.25, h: 1.05 };
const LOW = 0.3;
const CORNERS = [[-5, -2.1], [5, -2.1], [-5, 2.5], [5, 2.5]] as const;
const NODE = seen(0, 0.4, { w: 3.4, d: 3.4, h: LOW });
const SLAB = seen(2, 0.4, { w: 5.2, d: 5.2, h: LOW });
const ROW = [-4.6, 0, 4.6] as const;
const UP = -2.6;
const RING = seen(3.4, 0, { w: 3, d: 3, h: 0 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["find", "why", "build", "safe", "gpt", "gptSub", "res", "resSub", "met", "logs", "ev", "holmes", "holmesSub", "obj", "objSub", "kag", "its", "sa", "code", "codeSub", "kern", "kernSub", "box", "boxSub", "ctl", "one", "oneSub", "life", "lifeSub", "rt", "rtSub"] as const;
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
  const tool = (id: string, b: Box) => actors.set(id, app(root, { at: b, size: b }));
  const plate = (id: string, b: Box) => actors.set(id, resource(root, { kind: "node", at: b, size: b }));
  const owns = (id: string, from: Pt3, to: Pt3) => actors.set(id, link(root, from, to, { style: "owner", cls: "link" }));
  const loop = (id: string, b: Box) => {
    const g = resource(root, { kind: "controller", at: b, size: b });
    glyph(g, loopGlyph(b.w * 0.62), { x: b.x + b.w * 0.19, y: b.y + b.d * 0.19, z: b.h });
    actors.set(id, g);
  };
  /** An agent: a program with a loop in it. */
  const agent = (id: string, b: Box) => {
    const g = resource(root, { kind: "app", at: b, size: b });
    glyph(g, loopGlyph(b.w * 0.62), { x: b.x + b.w * 0.19, y: b.y + b.d * 0.19, z: b.h });
    actors.set(id, g);
  };
  // A Pod that fails, and four jobs.
  plate("node", NODE);
  make("bad", seen(0, 0.4, POD, LOW));
  agent("a-1", seen(-5, -2.1, APP));
  agent("a-2", seen(5, -2.1, APP));
  agent("a-3", seen(-5, 2.5, APP));
  gone("a-4", seen(5, 2.5, APP));
  (["find", "why"] as const).forEach((k, i) => text(`name-${k}`, k, [], above(seen(CORNERS[i]![0], -2.1, APP)), [-10, -40]));
  (["build", "safe"] as const).forEach((k, i) => text(`name-${k}`, k, [], below(seen(CORNERS[i + 2]![0], 2.5, APP)), [-10, 30]));

  // Rules find it.
  tool("gpt", seen(-4.8, 0, APP));
  make("bad-2", seen(0, 0, POD));
  paper("result", at(4.8, 0));
  call("f-1", point(-3.3, 0), point(-1.3, 0));
  call("f-2", point(1.4, 0), point(3.4, 0));
  text("name-gpt", "gpt", ["gptSub"], above(seen(-4.8, 0, APP)), [-10, -60]);
  text("name-res", "res", ["resSub"], below(at(4.8, 0)), [-20, 60]);

  // One step after the other.
  ROW.forEach((x, i) => {
    paper(`s-${i + 1}`, at(x, UP));
    call(`w-${i + 1}`, x ? point(x * 0.35, 1.4) : point(0, 0.5), point(x * 0.75, UP + 1.2));
  });
  agent("holmes", seen(0, 2.9, APP));
  (["met", "logs", "ev"] as const).forEach((k, i) => text(`name-${k}`, k, [], above(at(ROW[i]!, UP)), [-10, -40]));
  text("name-holmes", "holmes", ["holmesSub"], below(seen(0, 2.9, APP)), [-20, 40]);

  // An agent as an object.
  paper("obj", at(-5.6, 0));
  loop("kagent", seen(-1.6, 0, { w: 1.5, d: 1.5, h: 0.6 }));
  make("its", seen(2.2, 0, POD));
  block("sa", seen(5.8, 0, RULE), "sa", "config");
  call("b-1", point(-3.2, 0), point(-4.2, 0));
  owns("b-2", point(-0.1, 0), point(1.1, 0));
  actors.set("is", link(root, point(3.4, 0), point(4.5, 0), { style: "selector", cls: "link" }));
  text("name-obj", "obj", ["objSub"], below(at(-5.6, 0)), [0, 60]);
  text("name-kag", "kag", [], above(seen(-1.6, 0, { w: 1.5, d: 1.5, h: 0.6 })), [-10, -60]);
  text("name-its", "its", [], above(seen(2.2, 0, POD)), [10, -50]);
  text("name-sa", "sa", [], below(seen(5.8, 0, RULE)), [-20, 60]);

  // Code on a kernel that all share.
  plate("slab", SLAB);
  make("a", seen(0.4, 0.2, POD, LOW));
  make("b", seen(3.6, 0.2, POD, LOW));
  paper("script", at(-5.4, 0.2));
  call("runs", point(-3.9, 0.2), point(-0.8, 0.2));
  text("name-code", "code", ["codeSub"], above(at(-5.4, 0.2)), [10, -70]);
  text("name-kern", "kern", ["kernSub"], below(SLAB), [-20, 30]);

  // One object, one Pod.
  paper("box-1", at(-4.8, 0));
  loop("ctl", seen(0, 0, { w: 1.5, d: 1.5, h: 0.6 }));
  make("one", seen(4.8, 0, POD));
  call("c-1", point(-1.5, 0), point(-3.4, 0));
  owns("c-2", point(1.5, 0), point(3.6, 0));
  text("name-box", "box", ["boxSub"], above(at(-4.8, 0)), [-10, -60]);
  text("name-ctl", "ctl", [], below(seen(0, 0, { w: 1.5, d: 1.5, h: 0.6 })), [-20, 60]);
  text("name-one", "one", ["oneSub"], above(seen(4.8, 0, POD)), [10, -60]);

  // Its life, and its wall.
  loop("ctl-2", seen(-3.8, 0, { w: 1.5, d: 1.5, h: 0.6 }));
  actors.set("ring", region(root, { at: RING, size: RING }));
  make("in", seen(3.4, 0, POD));
  owns("keeps", point(-2.3, 0), point(0.4, 0));
  text("name-life", "life", ["lifeSub"], above(seen(-3.8, 0, { w: 1.5, d: 1.5, h: 0.6 })), [-10, -60]);
  text("name-rt", "rt", ["rtSub"], below(RING), [-20, 40]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: JobsState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: JobsState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, id === "pod-bad" || id === "pod-bad-2" ? "starting" : "ready");
  }
}

export const scene: SceneScript<JobsState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<JobsState>({ view }) };
