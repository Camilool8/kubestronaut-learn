import { caption, chip, chipSize, floor, link, lit, pod, podStatus, region, resource, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { helm, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 17.5 scene: one big number as a bar, and then the questions behind it: who answered, what the question was,
 * what it was last year, and what else there is to look at.
 */
export interface NumbersState {
  picture: "head" | "who" | "what" | "small" | "time" | "bad" | "other";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  head: { picture: "head" },
  who: { picture: "who" },
  what: { picture: "what" },
  small: { picture: "small" },
  time: { picture: "time" },
  bad: { picture: "bad" },
  other: { picture: "other" },
  recap: { picture: "time" },
} satisfies Record<string, NumbersState>;

type Picture = NumbersState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  head: ["head", "name-head"],
  who: ["all", "few", "name-all", "name-ask"],
  what: ["w-1", "w-2", "w-3", "name-yes", "name-test", "name-no"],
  small: ["node", "pod-1", "rest", "name-one", "name-rest"],
  time: ["t-1", "t-2", "t-3", "name-y23", "name-y24", "name-y25"],
  bad: ["b-1", "b-2", "b-3", "name-team", "name-learn", "name-sec"],
  other: ["survey", "wheel", "about", "name-say", "name-do"],
};
const LIGHTS: Record<Picture, string> = { head: "head", who: "few", what: "w-1", small: "node", time: "t-3", bad: "b-1", other: "wheel" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const WHO = chipSize("identity");
/** Where three people stand in a circle, from its middle. */
const CREW = [[-0.6, 0.2], [0.35, -0.65], [0.5, 0.55]] as const;
const HEAD = seen(0, 0, { w: 2.4, d: 2.4, h: 2.4 });
const ALL = seen(0, 0, { w: 6.4, d: 6.4, h: 0 });
const FEW = seen(-1.4, 0.4, { w: 3, d: 3, h: 0 });
const POD = { w: 1, d: 1.15, h: 0.95 };
const NODE = seen(-5, 0, { w: 1.9, d: 1.9, h: 0.3 });
const MACHINE = { w: 1.1, d: 1.1, h: 0.8 };
/** The other servers of the same company. */
const REST = [-1.7, 0, 1.7].flatMap((down) => [-0.4, 1.7, 3.8, 5.9].map((across) => seen(across, down, MACHINE)));
const PAPER = note(2);
const SURVEY = seen(-3.8, 0, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const WHEEL = helm(2.8);
const WHEEL_AT = seen(3.8, 0, { w: WHEEL.w, d: WHEEL.d, h: 0.4 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["head", "headSub", "all", "ask", "askSub", "yes", "yesSub", "test", "testSub", "no", "noSub", "one", "oneSub", "rest", "y23", "y23Sub", "y24", "y24Sub", "y25", "y25Sub", "team", "teamSub", "learn", "learnSub", "sec", "secSub", "say", "do"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });
  const text = (id: string, title: LabelKey, sub: LabelKey[], anchor: Pt3, offset: Offset) => actors.set(id, caption(root, { title: label(title), ...(sub.length ? { sub: sub.map(label) } : {}), anchor, offset }));
  const above = (b: Box): Pt3 => [b.x + 0.1, b.y + 0.1, b.z + b.h];
  const below = (b: Box): Pt3 => [b.x + b.w - 0.1, b.y + b.d - 0.1, b.z];
  const make = (id: string, b: Box) => actors.set(`pod-${id}`, pod(root, { kind: "pod", at: b, size: b, id }));
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  const stone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "chip", at: b, size: b }));
  /** A group: a circle with people in it. */
  const group = (id: string, b: Box, people: readonly (readonly [number, number])[] = CREW) => {
    const g = region(root, { at: b, size: b, shape: "round" });
    for (const [x, y] of people) chip(g, { look: "identity", at: { x: b.x + b.w / 2 + x - WHO.w / 2, y: b.y + b.d / 2 + y - WHO.d / 2, z: 0 } });
    actors.set(id, g);
  };
  stone("head", HEAD);
  text("name-head", "head", ["headSub"], above(HEAD), [10, -50]);

  // Who answered.
  actors.set("all", region(root, { at: ALL, size: ALL, shape: "round", fill: true }));
  group("few", FEW);
  text("name-all", "all", [], point(2, -3), [20, -40]);
  text("name-ask", "ask", ["askSub"], point(-1.4, 2), [-40, 90]);

  // Three answers, three years, three problems.
  /** A chart: bars side by side. The newest one is an actor of its own, so that it can light. */
  const bars = (id: string, first: number, step: number, heights: readonly number[], size = 1.5) => {
    heights.forEach((h, i) => stone(`${id}-${i + 1}`, seen(first + i * step, 0, { w: size, d: size, h })));
  };
  bars("w", -4, 4, [2, 0.3, 0.15], 1.7);
  bars("t", -4, 4, [1.6, 1.95, 2], 1.7);
  bars("b", -4, 4, [1.6, 1.2, 1.2], 1.7);
  const name = (key: LabelKey, sub: LabelKey, across: number, h: number, offset: Offset) => text(`name-${key}`, key, [sub], point(across, -1.2, h), offset);
  name("yes", "yesSub", -4, 2, [-10, -40]);
  text("name-test", "test", ["testSub"], point(0, 1.3), [0, 60]);
  name("no", "noSub", 4, 0.15, [10, -80]);
  name("y23", "y23Sub", -4, 1.6, [-10, -50]);
  name("y24", "y24Sub", 0, 1.95, [0, -40]);
  name("y25", "y25Sub", 4, 2, [10, -40]);
  name("team", "teamSub", -4, 1.6, [-10, -40]);
  name("learn", "learnSub", 0, 1.2, [0, -50]);
  name("sec", "secSub", 4, 1.2, [10, -50]);

  // One small cluster beside many other servers.
  actors.set("node", resource(root, { kind: "node", at: NODE, size: NODE }));
  make("1", seen(-5, 0, POD, 0.3));
  const rest = resource(root, { kind: "node", at: REST[0]!, size: REST[0]! });
  REST.slice(1).forEach((b) => resource(rest, { kind: "node", at: b, size: b }));
  actors.set("rest", rest);
  text("name-one", "one", ["oneSub"], below(NODE), [-10, 60]);
  text("name-rest", "rest", [], above(REST[2]!), [10, -50]);

  // Words, and the work itself.
  paper("survey", SURVEY);
  actors.set("wheel", solid(root, { kind: "chip", cls: "project", at: WHEEL_AT, h: WHEEL_AT.h, shape: WHEEL, marks: WHEEL.marks }));
  actors.set("about", link(root, point(-1.7, 0), point(1.6, 0), { style: "selector", cls: "link" }));
  text("name-say", "say", [], above(SURVEY), [-10, -60]);
  text("name-do", "do", [], point(3.8, 1.4), [0, 60]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: NumbersState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: NumbersState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<NumbersState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<NumbersState>({ view }) };
