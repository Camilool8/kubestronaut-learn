import { caption, card, floor, glyph, link, lit, pod, podStatus, region, resource, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import type { IconId } from "../../../engine/shapes";
import { loopGlyph, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 19.5 scene: a model server is a Pod with a graphics card. Then one object that makes the rest, one model on three
 * nodes, copies that are groups, and the two questions of scaling: on what, and how far down.
 */
export interface ServeState {
  picture: "server" | "kserve" | "big" | "group" | "together" | "signal" | "zero";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  server: { picture: "server" },
  kserve: { picture: "kserve" },
  big: { picture: "big" },
  group: { picture: "group" },
  together: { picture: "together" },
  signal: { picture: "signal" },
  zero: { picture: "zero" },
  recap: { picture: "group" },
} satisfies Record<string, ServeState>;

type Picture = ServeState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  server: ["q-1", "svc", "node", "gpu-1", "pod-1", "a-1", "a-2", "name-ask", "name-svc", "name-srv"],
  kserve: ["isvc", "dep", "svc-2", "auto", "m-1", "m-2", "m-3", "name-isvc", "name-dep", "name-svc2", "name-auto"],
  big: ["n-1", "n-2", "n-3", "g-1", "g-2", "g-3", "pod-a", "pod-b", "pod-c", "l-1", "l-2", "name-three"],
  group: ["lws", "o-1", "o-2", "team-1", "team-2", "pod-d", "pod-e", "pod-f", "pod-g", "pod-h", "pod-i", "name-lws", "name-lead", "name-grp"],
  together: ["team-1", "team-2", "no-1", "no-2", "no-3", "pod-g", "pod-h", "pod-i", "name-again", "name-keep"],
  signal: ["bar-cpu", "bar-line", "auto-2", "looks", "name-cpu", "name-line", "name-auto2"],
  zero: ["q-2", "svc-3", "z-1", "z-2", "node-2", "gpu-2", "no-pod", "name-first", "name-none"],
};
const LIGHTS: Record<Picture, string> = { server: "pod-1", kserve: "isvc", big: "", group: "lws", together: "team-1", signal: "bar-line", zero: "no-pod" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.6);
const at = (across: number, down: number, z = 0): Box => seen(across, down, { w: PAPER.w, d: PAPER.d, h: 0.1 }, z);
const LOW = 0.3;
const POD = { w: 1.1, d: 1.25, h: 1.05 };
const MINI = { w: 0.9, d: 1, h: 0.85 };
const GPU = { w: 1, d: 1, h: 0.1 };
const SVC = { w: 1.5, d: 1.5, h: 0.6 };
const NODE = seen(4, 0.4, { w: 3.8, d: 3.8, h: LOW });
const MAKES = [-3.7, 0, 3.7].map((down) => seen(3.6, down, SVC));
const NODES = [-4.8, 0, 4.8].map((x) => seen(x, 0.4, { w: 2.7, d: 2.7, h: LOW }));
const TEAM = { w: 2.6, d: 2.6, h: 0 };
const TEAMS = [seen(-3.4, 1.6, TEAM), seen(3.4, 1.6, TEAM)] as const;
/** The leader in front, two workers behind it. */
const member = (b: Box, i: number): Box => ({ x: b.x + [0.25, 1.4, 1.4][i]!, y: b.y + [1.35, 0.2, 1.35][i]!, z: 0, ...MINI });
const SET = seen(0, -3.4, { w: 1.5, d: 1.5, h: 0.55 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["ask", "askSub", "srv", "srvSub", "svc", "isvc", "isvcSub", "dep", "auto", "three", "threeSub", "lws", "lwsSub", "lead", "grp", "grpSub", "again", "againSub", "keep", "keepSub", "cpu", "cpuSub", "line", "lineSub", "none", "noneSub", "first", "firstSub"] as const;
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
  const stone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "chip", at: b, size: b }));
  const plate = (id: string, b: Box) => actors.set(id, resource(root, { kind: "node", at: b, size: b }));
  /** A graphics card: a chip card, as in lesson 9.7. */
  const gpu = (id: string, b: Box) => actors.set(id, card(root, { sign: "cpu", at: b }));
  const owns = (id: string, from: Pt3, to: Pt3) => actors.set(id, link(root, from, to, { style: "owner", cls: "link" }));
  const loop = (id: string, b: Box) => {
    const g = resource(root, { kind: "controller", at: b, size: b });
    glyph(g, loopGlyph(b.w * 0.62), { x: b.x + b.w * 0.19, y: b.y + b.d * 0.19, z: b.h });
    actors.set(id, g);
  };
  // Questions, a Service, and the server on its node.
  paper("q-1", at(-5.6, 0.4));
  block("svc", seen(-1.4, 0.4, SVC), "svc", "network");
  plate("node", NODE);
  gpu("gpu-1", seen(4, 1.5, GPU, LOW));
  make("1", seen(4, -0.3, POD, LOW));
  call("a-1", point(-4.2, 0.4), point(-3, 0.4));
  call("a-2", point(0.1, 0.4), point(1.9, 0.4));
  text("name-ask", "ask", ["askSub"], below(at(-5.6, 0.4)), [-10, 50]);
  text("name-svc", "svc", [], above(seen(-1.4, 0.4, SVC)), [0, -70]);
  text("name-srv", "srv", ["srvSub"], above(seen(4, -0.3, POD, LOW)), [10, -50]);

  // One sheet that makes the rest.
  paper("isvc", at(-4.2, 0));
  block("dep", MAKES[0]!, "deploy");
  block("svc-2", MAKES[1]!, "svc", "network");
  block("auto", MAKES[2]!, "hpa");
  owns("m-1", point(-2.6, -0.6), point(1.9, -3.4));
  owns("m-2", point(-2.6, 0), point(1.9, 0));
  owns("m-3", point(-2.6, 0.6), point(1.9, 3.4));
  text("name-isvc", "isvc", ["isvcSub"], above(at(-4.2, 0)), [-10, -70]);
  text("name-dep", "dep", [], above(MAKES[0]!), [-10, -36]);
  text("name-svc2", "svc", [], [MAKES[1]!.x + SVC.w, MAKES[1]!.y + 0.2, 0.5], [40, -20]);
  text("name-auto", "auto", [], below(MAKES[2]!), [-10, 30]);

  // One model on three nodes.
  NODES.forEach((b, i) => {
    plate(`n-${i + 1}`, b);
    gpu(`g-${i + 1}`, seen([-4.8, 0, 4.8][i]!, 1.3, GPU, LOW));
    make("abc"[i]!, seen([-4.8, 0, 4.8][i]!, -0.2, POD, LOW));
  });
  const wire = (id: string, from: Pt3, to: Pt3) => actors.set(id, link(root, from, to, { style: "selector", cls: "link" }));
  wire("l-1", point(-3.6, -0.4, LOW), point(-1.2, -0.4, LOW));
  wire("l-2", point(1.2, -0.4, LOW), point(3.6, -0.4, LOW));
  text("name-three", "three", ["threeSub"], below(NODES[1]!), [-20, 60]);

  // Copies that are groups of Pods.
  loop("lws", SET);
  owns("o-1", point(-1.2, -2.6), point(-2.8, -1));
  owns("o-2", point(1.2, -2.6), point(2.8, -1));
  TEAMS.forEach((b, n) => {
    actors.set(`team-${n + 1}`, region(root, { at: b, size: b }));
    [1, 0, 2].forEach((i) => make("defghi"[n * 3 + i]!, member(b, i)));
  });
  [1, 0, 2].forEach((i) => gone(`no-${i + 1}`, member(TEAMS[0], i)));
  text("name-lws", "lws", ["lwsSub"], above(SET), [10, -36]);
  text("name-lead", "lead", [], above(member(TEAMS[0], 0)), [-40, -90]);
  text("name-grp", "grp", ["grpSub"], below(TEAMS[1]), [-20, 40]);
  text("name-again", "again", ["againSub"], below(TEAMS[0]), [-20, 40]);
  text("name-keep", "keep", ["keepSub"], below(TEAMS[1]), [-20, 40]);

  // What to look at, and an autoscaler that looks at the right one.
  stone("bar-cpu", seen(4.8, 0.6, { w: 1.6, d: 1.6, h: 0.25 }));
  stone("bar-line", seen(0.8, 0.6, { w: 1.6, d: 1.6, h: 1.9 }));
  block("auto-2", seen(-4.6, 0.6, SVC), "hpa");
  call("looks", point(-3, 0.6), point(-0.9, 0.6));
  text("name-cpu", "cpu", ["cpuSub"], above(seen(4.8, 0.6, { w: 1.6, d: 1.6, h: 0.25 })), [10, -90]);
  text("name-line", "line", ["lineSub"], above(seen(0.8, 0.6, { w: 1.6, d: 1.6, h: 1.9 })), [-10, -40]);
  text("name-auto2", "auto", [], below(seen(-4.6, 0.6, SVC)), [-10, 50]);

  // Nothing runs, and a question comes.
  paper("q-2", at(-5.6, 0.4));
  block("svc-3", seen(-1.4, 0.4, SVC), "svc", "network");
  call("z-1", point(-4.2, 0.4), point(-3, 0.4));
  plate("node-2", NODE);
  call("z-2", point(0.1, 0.4), point(1.9, 0.4));
  gpu("gpu-2", seen(4, 1.5, GPU, LOW));
  gone("no-pod", seen(4, -0.3, POD, LOW));
  text("name-first", "first", ["firstSub"], below(at(-5.6, 0.4)), [-10, 50]);
  text("name-none", "none", ["noneSub"], above(seen(4, -0.3, POD, LOW)), [10, -50]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: ServeState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: ServeState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<ServeState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<ServeState>({ view }) };
