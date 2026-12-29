import { app, caption, chip, chipSize, door, floor, glyph, link, lit, pod, podStatus, region, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import type { IconId } from "../../../engine/shapes";
import { loopGlyph, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 20.7 scene: a small agent that may only read, built piece by piece: something broken, a name and a role, four
 * questions, a key for one hour, the way of the agent by hand, and a trick that does not work.
 */
export interface BuildState {
  picture: "goal" | "broken" | "who" | "prove" | "key" | "walk" | "trick" | "real";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  goal: { picture: "goal" },
  broken: { picture: "broken" },
  who: { picture: "who" },
  prove: { picture: "prove" },
  key: { picture: "key" },
  walk: { picture: "walk" },
  trick: { picture: "trick" },
  real: { picture: "real" },
  recap: { picture: "who" },
} satisfies Record<string, BuildState>;

type Picture = BuildState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  goal: ["you", "agent", "space", "pod-1", "g-1", "g-2", "name-you", "name-agent", "name-ns"],
  broken: ["dep", "pod-2", "no-image", "d-1", "d-2", "name-dep", "name-its", "name-img"],
  who: ["sa", "rb", "role", "space", "pod-1", "b-1", "b-2", "b-3", "name-sa", "name-view", "name-rb", "name-ns"],
  prove: ["api", "t-1", "t-2", "t-3", "t-4", "a-1", "a-2", "a-3", "a-4", "name-dele", "name-pods", "name-sec", "name-oth"],
  key: ["key-1", "file", "srv", "k-1", "k-2", "stamp-hour", "name-token", "name-kc", "name-srv"],
  walk: ["you-2", "sa-2", "api-2", "events", "w-1", "w-2", "w-3", "name-you-2", "name-sa-2", "name-api-2", "name-ev"],
  trick: ["letter", "agent-2", "api-3", "dep-2", "r-1", "r-2", "stamp-ref", "name-note", "name-agent-2", "name-api-3", "name-web"],
  real: ["p-1", "p-2", "p-3", "agent-3", "q-1", "q-2", "q-3", "name-q1", "name-q2", "name-q3"],
};
const LIGHTS: Record<Picture, string> = { goal: "agent", broken: "no-image", who: "rb", prove: "api", key: "key-1", walk: "events", trick: "api-3", real: "" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.5);
const at = (across: number, down: number, z = 0): Box => seen(across, down, { w: PAPER.w, d: PAPER.d, h: 0.1 }, z);
const APP = { w: 1.5, d: 1.5, h: 0.9 };
const API = { w: 1.7, d: 1.7, h: 1.1 };
const KEY = chipSize("token");
const WHO = chipSize("identity");
const RULE = { w: 1.4, d: 1.4, h: 0.55 };
const POD = { w: 1.1, d: 1.25, h: 1.05 };
const SPACE = seen(4.4, 0, { w: 3.4, d: 3.4, h: 0 });
const ROW = [-4.6, 0, 4.6] as const;
const UP = -2.6;
const CORNERS = [[-4.8, -2], [4.8, -2], [-4.8, 2.2], [4.8, 2.2]] as const;
const DEP = { w: 1.5, d: 1.5, h: 0.6 };

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["you", "agent", "agentSub", "ns", "dep", "its", "itsSub", "img", "imgSub", "sa", "saSub", "view", "rb", "rbSub", "dele", "no", "yes", "pods", "sec", "oth", "token", "hour", "kc", "srv", "srvSub", "api", "ev", "evSub", "asA", "note", "noteSub", "bel", "ref", "web", "webSub", "q1", "q2", "q3"] as const;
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
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  const block = (id: string, b: Box, icon: IconId, kind: "controller" | "network" | "config" = "controller") => actors.set(id, resource(root, { kind, at: b, size: b, icon }));
  const tool = (id: string, b: Box) => actors.set(id, app(root, { at: b, size: b }));
  /** A whole cluster, or a namespace in it. */
  const place = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, line: "dashed", fill: true }));
  const server = (id: string, b: Box) => {
    const g = resource(root, { kind: "control-plane", at: b, size: b, icon: "api" });
    door(g, { at: b, d: b.d, x: 0.35, w: b.w * 0.3, h: b.h * 0.6 });
    actors.set(id, g);
  };
  const owns = (id: string, from: Pt3, to: Pt3) => actors.set(id, link(root, from, to, { style: "owner", cls: "link" }));
  /** An agent: a program with a loop in it. */
  const agent = (id: string, b: Box) => {
    const g = resource(root, { kind: "app", at: b, size: b });
    glyph(g, loopGlyph(b.w * 0.62), { x: b.x + b.w * 0.19, y: b.y + b.d * 0.19, z: b.h });
    actors.set(id, g);
  };
  const person = (id: string, b: Box) => actors.set(id, chip(root, { look: "identity", at: b }));
  const key = (id: string, b: Box) => actors.set(id, chip(root, { look: "token", at: b }));
  const knows = (id: string, from: Pt3, to: Pt3) => actors.set(id, link(root, from, to, { style: "selector", cls: "link" }));
  // One question, one namespace.
  person("you", seen(-5.8, 0, WHO));
  agent("agent", seen(-1.8, 0, APP));
  place("space", SPACE);
  make("1", seen(4.4, 0, POD));
  call("g-1", point(-4.8, 0), point(-3.3, 0));
  call("g-2", point(-0.3, 0), point(1.8, 0));
  text("name-you", "you", [], below(seen(-5.8, 0, WHO)), [10, 60]);
  text("name-agent", "agent", ["agentSub"], above(seen(-1.8, 0, APP)), [-10, -60]);
  text("name-ns", "ns", [], above(seen(4.4, 0, POD)), [-10, -60]);

  // Something broken.
  block("dep", seen(-4.8, 0, DEP), "deploy");
  make("2", seen(0, 0, POD));
  gone("no-image", seen(4.8, 0, DEP));
  owns("d-1", point(-3.3, 0), point(-1.2, 0));
  call("d-2", point(1.3, 0), point(3.3, 0));
  text("name-dep", "dep", [], above(seen(-4.8, 0, DEP)), [-10, -60]);
  text("name-its", "its", ["itsSub"], below(seen(0, 0, POD)), [-20, 60]);
  text("name-img", "img", ["imgSub"], above(seen(4.8, 0, DEP)), [10, -60]);

  // A name and a role.
  block("sa", seen(-5.4, 0, RULE), "sa", "config");
  block("rb", seen(-1.6, 0, RULE), "rb", "config");
  block("role", seen(-1.6, -3.8, RULE), "c-role", "config");
  call("b-1", point(-4, 0), point(-3, 0));
  knows("b-2", point(-1.6, -2.4), point(-1.6, -1.6));
  call("b-3", point(-0.2, 0), point(1.8, 0));
  text("name-sa", "sa", ["saSub"], below(seen(-5.4, 0, RULE)), [0, 60]);
  text("name-view", "view", [], above(seen(-1.6, -3.8, RULE)), [-10, -30]);
  text("name-rb", "rb", ["rbSub"], below(seen(-1.6, 0, RULE)), [40, 100]);

  // Four questions.
  server("api", seen(0, 0, API));
  CORNERS.forEach(([x, y], i) => {
    paper(`t-${i + 1}`, at(x, y));
    call(`a-${i + 1}`, point(x * 0.34, y * 0.4), point(x * 0.68, y * 0.75));
  });
  text("name-dele", "dele", ["no"], above(at(-4.8, -2)), [-10, -40]);
  text("name-pods", "pods", ["yes"], above(at(4.8, -2)), [10, -40]);
  text("name-sec", "sec", ["no"], below(at(-4.8, 2.2)), [-10, 40]);
  text("name-oth", "oth", ["no"], below(at(4.8, 2.2)), [-20, 40]);

  // A key for one hour.
  key("key-1", seen(-4.8, 0, KEY));
  paper("file", at(0, 0));
  tool("srv", seen(4.8, 0, APP));
  call("k-1", point(-3.8, 0), point(-1.6, 0));
  call("k-2", point(1.5, 0), point(3.3, 0));
  seal("stamp-hour", "hour", point(-4.8, 2));
  text("name-token", "token", [], above(seen(-4.8, 0, KEY)), [-10, -60]);
  text("name-kc", "kc", [], below(at(0, 0)), [-20, 60]);
  text("name-srv", "srv", ["srvSub"], above(seen(4.8, 0, APP)), [10, -60]);

  // The way of the agent, by hand.
  person("you-2", seen(-6, 0, WHO));
  block("sa-2", seen(-2.8, 0, RULE), "sa", "config");
  server("api-2", seen(1.4, 0, API));
  paper("events", at(5.8, 0));
  call("w-1", point(-5, 0), point(-4.2, 0));
  call("w-2", point(-1.4, 0), point(-0.2, 0));
  call("w-3", point(3, 0), point(4.4, 0));
  text("name-you-2", "you", ["asA"], above(seen(-6, 0, WHO)), [10, -70]);
  text("name-sa-2", "sa", [], below(seen(-2.8, 0, RULE)), [-10, 60]);
  text("name-api-2", "api", [], above(seen(1.4, 0, API)), [10, -60]);
  text("name-ev", "ev", ["evSub"], below(at(5.8, 0)), [-20, 60]);

  // A trick that does not work.
  paper("letter", at(-6, 0));
  agent("agent-2", seen(-2.4, 0, APP));
  server("api-3", seen(2.6, 0, API));
  block("dep-2", seen(6, 0, DEP), "deploy");
  call("r-1", point(-4.7, 0), point(-3.9, 0));
  call("r-2", point(-0.9, 0), point(1, 0));
  seal("stamp-ref", "ref", point(0.2, 1.8));
  text("name-note", "note", ["noteSub"], below(at(-6, 0)), [-10, 100]);
  text("name-agent-2", "agent", ["bel"], above(seen(-2.4, 0, APP)), [-10, -60]);
  text("name-api-3", "api", [], above(seen(2.6, 0, API)), [10, -60]);
  text("name-web", "web", ["webSub"], below(seen(6, 0, DEP)), [-30, 60]);

  // Three more questions.
  ROW.forEach((x, i) => {
    paper(`p-${i + 1}`, at(x, UP));
    call(`q-${i + 1}`, x ? point(x * 0.35, 1.4) : point(0, 0.5), point(x * 0.75, UP + 1.2));
  });
  agent("agent-3", seen(0, 2.9, APP));
  (["q1", "q2", "q3"] as const).forEach((k, i) => text(`name-${k}`, k, [], above(at(ROW[i]!, UP)), [-10, -40]));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: BuildState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: BuildState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, id === "pod-1" || id === "pod-2" ? "starting" : "ready");
  }
}

export const scene: SceneScript<BuildState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<BuildState>({ view }) };
