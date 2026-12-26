import { app, caption, chip, chipSize, door, floor, glyph, laptop, link, lit, pod, podStatus, region, resource, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { loopGlyph, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 20.5 scene: three kinds of tools, by where the loop is. Then one of each, the way over Git, and three questions for
 * the page of any tool.
 */
export interface ToolState {
  picture: "kinds" | "command" | "server" | "gitops" | "console" | "look";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  kinds: { picture: "kinds" },
  command: { picture: "command" },
  server: { picture: "server" },
  gitops: { picture: "gitops" },
  console: { picture: "console" },
  look: { picture: "look" },
  recap: { picture: "kinds" },
} satisfies Record<string, ToolState>;

type Picture = ToolState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  kinds: ["agent", "srv", "screen", "name-cmd", "name-srv", "name-win"],
  command: ["you", "agent-1", "model", "api", "c-1", "c-2", "c-3", "name-you", "name-kai", "name-model", "name-api"],
  server: ["agent-2", "srv-1", "api-2", "set-1", "set-2", "s-1", "s-2", "name-app", "name-kms", "name-api-2", "name-sets"],
  gitops: ["agent-3", "git", "who", "flux", "place", "pod-1", "g-1", "g-2", "g-3", "looks", "name-agent", "name-git", "name-gitops", "name-look"],
  console: ["screen-2", "light", "model-2", "l-1", "l-2", "name-os", "name-ls", "name-model-2"],
  look: ["p-1", "p-2", "p-3", "agent-4", "k-1", "k-2", "k-3", "name-q1", "name-q2", "name-q3"],
};
const LIGHTS: Record<Picture, string> = { kinds: "", command: "agent-1", server: "srv-1", gitops: "git", console: "light", look: "" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.5);
const at = (across: number, down: number, z = 0): Box => seen(across, down, { w: PAPER.w, d: PAPER.d, h: 0.1 }, z);
const APP = { w: 1.5, d: 1.5, h: 0.9 };
const API = { w: 1.7, d: 1.7, h: 1.1 };
const WHO = chipSize("identity");
const POD = { w: 1.1, d: 1.25, h: 1.05 };
const LAPTOP = { w: 2, d: 1.5, h: 0.14 };
const ROW = [-4.6, 0, 4.6] as const;
const UP = -2.6;
const SMALL = note(1.1);

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["cmd", "cmdSub", "srv", "srvSub", "win", "winSub", "you", "kai", "kaiSub", "model", "modelSub", "api", "app", "kms", "sets", "setsSub", "agent", "agentSub", "git", "gitops", "look", "clu", "os", "osSub", "ls", "conn", "q1", "q2", "q3"] as const;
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
  const tool = (id: string, b: Box) => actors.set(id, app(root, { at: b, size: b }));
  const screen = (id: string, b: Box) => actors.set(id, laptop(root, { at: b, size: b }));
  /** A whole cluster, or a namespace in it. */
  const place = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, line: "dashed", fill: true }));
  const server = (id: string, b: Box) => {
    const g = resource(root, { kind: "control-plane", at: b, size: b, icon: "api" });
    door(g, { at: b, d: b.d, x: 0.35, w: b.w * 0.3, h: b.h * 0.6 });
    actors.set(id, g);
  };
  /** The files of a model: three sheets in a pile. */
  const pile = (id: string, b: Box, sheet: ReturnType<typeof note>) => {
    const first = solid(root, { kind: "chip", cls: "chip", at: b, h: 0.12, shape: sheet, marks: [] });
    [1, 2].forEach((i) => solid(first, { kind: "chip", cls: "chip", at: { x: b.x, y: b.y, z: b.z + i * 0.22 }, h: 0.12, shape: sheet, marks: i === 2 ? sheet.marks : [] }));
    actors.set(id, first);
  };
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
  const person = (id: string, b: Box) => actors.set(id, chip(root, { look: "identity", at: b }));
  // Three kinds.
  agent("agent", seen(-4.8, 0, APP));
  tool("srv", seen(0, 0, APP));
  screen("screen", seen(4.8, 0.6, LAPTOP));
  text("name-cmd", "cmd", ["cmdSub"], above(seen(-4.8, 0, APP)), [-10, -60]);
  text("name-srv", "srv", ["srvSub"], below(seen(0, 0, APP)), [-20, 60]);
  text("name-win", "win", ["winSub"], above(seen(4.8, -1.6, LAPTOP)), [10, -60]);

  // A command with the loop in it.
  person("you", seen(-5.8, 0.4, WHO));
  agent("agent-1", seen(-1.4, 0.4, APP));
  pile("model", at(3, -2.6), PAPER);
  server("api", seen(4.8, 1.6, API));
  call("c-1", point(-4.7, 0.4), point(-2.9, 0.4));
  call("c-2", point(0, -0.4), point(1.6, -1.6));
  call("c-3", point(0.2, 0.8), point(3.2, 1.4));
  text("name-you", "you", [], below(seen(-5.8, 0.4, WHO)), [10, 60]);
  text("name-kai", "kai", ["kaiSub"], above(seen(-1.4, 0.4, APP)), [-10, -80]);
  text("name-model", "model", ["modelSub"], above(at(3, -2.6, 0.5)), [10, -40]);
  text("name-api", "api", [], below(seen(4.8, 1.6, API)), [-20, 40]);

  // A server that needs an app.
  agent("agent-2", seen(-5, -0.6, APP));
  tool("srv-1", seen(0, -0.6, APP));
  server("api-2", seen(5, -0.6, API));
  const slip = (id: string, x: number) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: seen(x, 2.4, { w: SMALL.w, d: SMALL.d, h: 0.1 }), h: 0.1, shape: SMALL, marks: SMALL.marks }));
  slip("set-1", -1);
  slip("set-2", 1);
  call("s-1", point(-3.5, -0.6), point(-1.5, -0.6));
  call("s-2", point(1.5, -0.6), point(3.4, -0.6));
  text("name-app", "app", [], above(seen(-5, -0.6, APP)), [-10, -60]);
  text("name-kms", "kms", [], above(seen(0, -0.6, APP)), [-10, -60]);
  text("name-api-2", "api", [], above(seen(5, -0.6, API)), [10, -50]);
  text("name-sets", "sets", ["setsSub"], below(seen(1, 2.4, { w: SMALL.w, d: SMALL.d, h: 0.1 })), [-20, 40]);

  // The way over Git.
  agent("agent-3", seen(-6, 0, APP));
  paper("git", at(-2.4, 0));
  person("who", seen(-2.4, 3.2, WHO));
  loop("flux", seen(1.6, 0, { w: 1.5, d: 1.5, h: 0.6 }));
  place("place", seen(5.6, 0, { w: 2.6, d: 2.6, h: 0 }));
  make("1", seen(5.6, 0, POD));
  call("g-1", point(-4.6, 0), point(-3.7, 0));
  call("g-2", point(0.1, 0), point(-1, 0));
  call("g-3", point(3, 0), point(4.2, 0));
  call("looks", point(-2.4, 2.4), point(-2.4, 1.3));
  text("name-agent", "agent", ["agentSub"], above(seen(-6, 0, APP)), [-10, -60]);
  text("name-git", "git", [], above(at(-2.4, 0)), [10, -70]);
  text("name-gitops", "gitops", [], above(seen(1.6, 0, { w: 1.5, d: 1.5, h: 0.6 })), [10, -70]);
  text("name-look", "you", ["look"], below(seen(-2.4, 3.2, WHO)), [10, 30]);

  // In the console.
  screen("screen-2", seen(-4.6, 0.6, LAPTOP));
  tool("light", seen(0.2, 0, APP));
  pile("model-2", at(5, 0), PAPER);
  call("l-1", point(-2.9, 0), point(-1.3, 0));
  call("l-2", point(1.7, 0), point(3.6, 0));
  text("name-os", "os", ["osSub"], below(seen(-4.6, 0.6, LAPTOP)), [-10, 50]);
  text("name-ls", "ls", [], above(seen(0.2, 0, APP)), [10, -60]);
  text("name-model-2", "model", ["conn"], below(at(5, 0)), [-20, 60]);

  // Three questions.
  ROW.forEach((x, i) => {
    paper(`p-${i + 1}`, at(x, UP));
    call(`k-${i + 1}`, x ? point(x * 0.35, 1.4) : point(0, 0.5), point(x * 0.75, UP + 1.2));
  });
  agent("agent-4", seen(0, 2.9, APP));
  (["q1", "q2", "q3"] as const).forEach((k, i) => text(`name-${k}`, k, [], above(at(ROW[i]!, UP)), [-10, -40]));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: ToolState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: ToolState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<ToolState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<ToolState>({ view }) };
