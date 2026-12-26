import { app, caption, chip, chipSize, floor, laptop, layer, link, lit, region, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 17.3 scene: the three levels of lesson 0.7, as stairs, and one made-up project that climbs them.
 * Then who lets it climb, what it means to leave, and what a level does not say.
 */
export interface MaturityState {
  picture: "why" | "sandbox" | "incubating" | "graduated" | "vote" | "archived" | "choose";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  why: { picture: "why" },
  sandbox: { picture: "sandbox" },
  incubating: { picture: "incubating" },
  graduated: { picture: "graduated" },
  vote: { picture: "vote" },
  archived: { picture: "archived" },
  choose: { picture: "choose" },
  recap: { picture: "graduated" },
} satisfies Record<string, MaturityState>;

type Picture = MaturityState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  why: ["you", "wants", "tool", "stamp-trust", "name-you", "name-tool"],
  sandbox: ["l-1", "l-2", "l-3", "tool-1", "name-sand", "name-inc", "name-grad"],
  incubating: ["l-1", "l-2", "l-3", "tool-2", "name-sand", "name-inc", "name-grad"],
  graduated: ["l-1", "l-2", "l-3", "tool-3", "name-sand", "name-inc", "name-grad"],
  vote: ["tool-v", "shows", "proof", "asks", "toc", "name-sheet", "name-toc"],
  archived: ["home", "no-tool", "tool-out", "stamp-stop", "name-cncf", "name-out"],
  choose: ["tool-c", "q-1", "q-2", "q-3", "name-toolc", "name-q1", "name-q2", "name-q3"],
};
const LIGHTS: Record<Picture, string> = { why: "tool", sandbox: "l-1", incubating: "l-2", graduated: "l-3", vote: "toc", archived: "tool-out", choose: "tool-c" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const WHO = chipSize("identity");
/** Where three people stand in a circle, from its middle. */
const CREW = [[-0.6, 0.2], [0.35, -0.65], [0.5, 0.55]] as const;
const TOOL = { w: 1.4, d: 1.4, h: 0.9 };
const LAPTOP = seen(-4, 0, { w: 2, d: 2, h: 0.2 });
const TOOL_AT = seen(4, 0, { w: 1.8, d: 1.8, h: 1.1 });
const SIDE = 5.2;
const LEVELS = [seen(-SIDE, 0.4, { w: 2.6, d: 2.6, h: 0.3 }), seen(0, 0.4, { w: 2.6, d: 2.6, h: 1 }), seen(SIDE, 0.4, { w: 2.6, d: 2.6, h: 1.7 })];
const PAPER = note(1.8);
const PROOF = seen(-0.6, 0, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const TOC_AT = seen(4.8, 0, { w: 3.2, d: 3.2, h: 0 });
const HOME = seen(-3.2, 0, { w: 3.6, d: 3.6, h: 0 });
const STONE = { w: 1.5, d: 1.5, h: 0.4 };
const ASK = [seen(-1, 0, STONE), seen(2.2, 0, STONE), seen(5.4, 0, STONE)];

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["you", "youSub", "tool", "toolSub", "trust", "sand", "inc", "grad", "sheet", "sheetSub", "toc", "tocSub", "cncf", "out", "outSub", "stop", "q1", "q2", "q3"] as const;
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
  const gone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "ghost", at: b, size: b }));
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  const stone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "chip", at: b, size: b }));
  const tool = (id: string, b: Box) => actors.set(id, app(root, { at: b, size: b }));
  const screen = (id: string, b: Box) => actors.set(id, laptop(root, { at: b, size: b }));
  /** A group: a circle with people in it. */
  const group = (id: string, b: Box, people: readonly (readonly [number, number])[] = CREW) => {
    const g = region(root, { at: b, size: b, shape: "round" });
    for (const [x, y] of people) chip(g, { look: "identity", at: { x: b.x + b.w / 2 + x - WHO.w / 2, y: b.y + b.d / 2 + y - WHO.d / 2, z: 0 } });
    actors.set(id, g);
  };
  screen("you", LAPTOP);
  tool("tool", TOOL_AT);
  call("wants", point(-1.9, 0), point(2.1, 0));
  seal("stamp-trust", "trust", point(0.2, 1.9));
  text("name-you", "you", ["youSub"], below(LAPTOP), [-10, 50]);
  text("name-tool", "tool", ["toolSub"], above(TOOL_AT), [0, -60]);

  // The stairs, and the project on each of them.
  LEVELS.forEach((b, i) => actors.set(`l-${i + 1}`, layer(root, { at: b, size: b })));
  LEVELS.forEach((b, i) => tool(`tool-${i + 1}`, seen([-SIDE, 0, SIDE][i]!, 0.4, TOOL, b.h)));
  text("name-sand", "sand", [], below(LEVELS[0]!), [-20, 50]);
  text("name-inc", "inc", [], below(LEVELS[1]!), [0, 60]);
  text("name-grad", "grad", [], [LEVELS[2]!.x + LEVELS[2]!.w - 0.1, LEVELS[2]!.y + 0.1, LEVELS[2]!.h], [-30, -150]);

  // How it climbs.
  tool("tool-v", seen(-5.4, 0, TOOL));
  paper("proof", PROOF);
  group("toc", TOC_AT);
  call("shows", point(-3.9, 0), point(-2.2, 0));
  call("asks", point(1.1, 0), point(2.6, 0));
  text("name-sheet", "sheet", ["sheetSub"], above(PROOF), [-10, -70]);
  text("name-toc", "toc", ["tocSub"], point(4.8, 1.9), [0, 50]);

  // How it leaves.
  actors.set("home", region(root, { at: HOME, size: HOME, fill: true }));
  gone("no-tool", seen(-3.2, 0, TOOL));
  tool("tool-out", seen(4.2, 0, TOOL));
  seal("stamp-stop", "stop", point(1, 2.4));
  text("name-cncf", "cncf", [], [HOME.x + 0.1, HOME.y + 0.1, 0], [-10, -50]);
  text("name-out", "out", ["outSub"], above(seen(4.2, 0, TOOL)), [10, -60]);

  // What a level does not say.
  tool("tool-c", seen(-5, 0, TOOL));
  ASK.forEach((b, i) => stone(`q-${i + 1}`, b));
  text("name-toolc", "tool", ["toolSub"], above(seen(-5, 0, TOOL)), [-10, -60]);
  text("name-q1", "q1", [], below(ASK[0]!), [-20, 60]);
  text("name-q2", "q2", [], above(ASK[1]!), [0, -70]);
  text("name-q3", "q3", [], below(ASK[2]!), [0, 60]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: MaturityState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: MaturityState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<MaturityState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<MaturityState>({ view }) };
