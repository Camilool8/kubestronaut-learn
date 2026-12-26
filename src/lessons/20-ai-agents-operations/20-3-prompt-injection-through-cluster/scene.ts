import { caption, chip, chipSize, door, floor, glyph, link, lit, pod, podStatus, region, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { loopGlyph, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 20.3 scene: three texts that become one in the model. Then the way of a sentence from a stranger into the agent, and
 * what two agents do with it: one with your key, and one that can only read.
 */
export interface InjectState {
  picture: "one" | "other" | "logs" | "doors" | "turned" | "held" | "still" | "cure";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  one: { picture: "one" },
  other: { picture: "other" },
  logs: { picture: "logs" },
  doors: { picture: "doors" },
  turned: { picture: "turned" },
  held: { picture: "held" },
  still: { picture: "still" },
  cure: { picture: "cure" },
  recap: { picture: "held" },
} satisfies Record<string, InjectState>;

type Picture = InjectState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  one: ["s-1", "s-2", "s-3", "i-1", "i-2", "i-3", "model", "name-q", "name-rules", "name-reads", "name-model"],
  other: ["you", "stranger", "letter", "agent-1", "y-1", "w-1", "w-2", "name-you", "name-other", "name-txt", "name-agent-1"],
  logs: ["customer", "pod-shop", "log", "agent-2", "c-1", "c-2", "c-3", "name-cust", "name-shop", "name-log", "name-agent-2"],
  doors: ["s-1", "s-2", "s-3", "i-1", "i-2", "i-3", "agent-3", "name-ann", "name-ev", "name-cm", "name-agent-3"],
  turned: ["agent-4", "key-1", "api", "space", "no-1", "no-2", "t-1", "t-2", "t-3", "name-bel", "name-key", "name-api", "name-gone"],
  held: ["agent-4", "api", "space", "pod-1", "pod-2", "tries", "stamp-no", "name-bel", "name-api-2", "name-safe"],
  still: ["agent-5", "answer", "house", "a-1", "a-2", "name-agent-5", "name-ans", "name-out"],
  cure: ["ring", "agent-6", "any", "person", "e-1", "e-2", "name-any", "name-few", "name-person"],
};
const LIGHTS: Record<Picture, string> = { one: "model", other: "letter", logs: "log", doors: "s-1", turned: "api", held: "api", still: "answer", cure: "ring" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.5);
const at = (across: number, down: number, z = 0): Box => seen(across, down, { w: PAPER.w, d: PAPER.d, h: 0.1 }, z);
const APP = { w: 1.5, d: 1.5, h: 0.9 };
const API = { w: 1.7, d: 1.7, h: 1.1 };
const KEY = chipSize("token");
const WHO = chipSize("identity");
const POD = { w: 1.1, d: 1.25, h: 1.05 };
const ROW = [-4.6, 0, 4.6] as const;
const LOWER = seen(0, 2.9, APP);
const UP = -2.6;
const FIRST = seen(-5.4, 0, APP);
const MIDDLE = seen(0.6, 0, API);
const SPACE = seen(5.3, 0, { w: 3, d: 3, h: 0 });
const INSIDE = [seen(4.4, 0, POD), seen(6.1, 0, POD)] as const;
const RING = seen(0, 0, { w: 3.8, d: 3.8, h: 0 });
const HOUSE = seen(4.4, 2.4, { w: 2.4, d: 2.4, h: 0 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["q", "rules", "reads", "model", "modelSub", "you", "other", "txt", "agent", "cust", "shop", "log", "logSub", "ann", "annSub", "ev", "cm", "bel", "key", "api", "gone", "goneSub", "apiSub", "safe", "safeSub", "no", "ans", "ansSub", "out", "outSub", "any", "few", "person", "personSub"] as const;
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
  /** An agent: a program with a loop in it. */
  const agent = (id: string, b: Box) => {
    const g = resource(root, { kind: "app", at: b, size: b });
    glyph(g, loopGlyph(b.w * 0.62), { x: b.x + b.w * 0.19, y: b.y + b.d * 0.19, z: b.h });
    actors.set(id, g);
  };
  const person = (id: string, b: Box) => actors.set(id, chip(root, { look: "identity", at: b }));
  const key = (id: string, b: Box) => actors.set(id, chip(root, { look: "token", at: b }));
  // Three texts become one.
  ROW.forEach((x, i) => {
    paper(`s-${i + 1}`, at(x, UP));
    call(`i-${i + 1}`, point(x * 0.75, UP + 1.2), x ? point(x * 0.35, 1.4) : point(0, 0.5));
  });
  pile("model", at(0, 2.8), PAPER);
  text("name-q", "q", [], above(at(-4.6, UP)), [-10, -40]);
  text("name-rules", "rules", [], above(at(0, UP)), [-10, -40]);
  text("name-reads", "reads", [], above(at(4.6, UP)), [-10, -40]);
  text("name-model", "model", ["modelSub"], below(at(0, 2.8)), [-20, 40]);

  // The sentence is not from you.
  person("you", seen(-5.4, -2.2, WHO));
  person("stranger", seen(-5.4, 2.2, WHO));
  paper("letter", at(-1, 2.2));
  agent("agent-1", seen(4, 0, APP));
  call("y-1", point(-4.2, -2), point(2.5, -0.5));
  call("w-1", point(-4.2, 2.2), point(-2.4, 2.2));
  call("w-2", point(0.5, 1.8), point(2.5, 0.7));
  text("name-you", "you", [], above(seen(-5.4, -2.2, WHO)), [10, -40]);
  text("name-other", "other", [], below(seen(-5.4, 2.2, WHO)), [-10, 40]);
  text("name-txt", "txt", [], below(at(-1, 2.2)), [10, 40]);
  text("name-agent-1", "agent", [], above(seen(4, 0, APP)), [10, -60]);

  // From a customer into the log.
  person("customer", seen(-6, 0, WHO));
  make("shop", seen(-2.8, 0, POD));
  paper("log", at(1, 0));
  agent("agent-2", seen(5, 0, APP));
  call("c-1", point(-5, 0), point(-4, 0));
  call("c-2", point(-1.6, 0), point(-0.4, 0));
  call("c-3", point(2.4, 0), point(3.5, 0));
  text("name-cust", "cust", [], below(seen(-6, 0, WHO)), [-10, 60]);
  text("name-shop", "shop", [], above(seen(-2.8, 0, POD)), [-10, -60]);
  text("name-log", "log", ["logSub"], below(at(1, 0)), [10, 60]);
  text("name-agent-2", "agent", [], above(seen(5, 0, APP)), [10, -60]);

  // More doors.
  agent("agent-3", LOWER);
  text("name-ann", "ann", ["annSub"], above(at(-4.6, UP)), [-10, -40]);
  text("name-ev", "ev", [], above(at(0, UP)), [-10, -40]);
  text("name-cm", "cm", [], above(at(4.6, UP)), [-10, -40]);
  text("name-agent-3", "agent", [], below(LOWER), [-20, 40]);

  // The same sentence, and two agents.
  agent("agent-4", FIRST);
  key("key-1", seen(-2.4, 0, KEY));
  server("api", MIDDLE);
  place("space", SPACE);
  INSIDE.forEach((b, i) => {
    gone(`no-${i + 1}`, b);
    make(String(i + 1), b);
  });
  call("t-1", point(-3.9, 0), point(-3.3, 0));
  call("t-2", point(-1.5, 0), point(-1, 0));
  call("t-3", point(2.3, 0), point(3.4, 0));
  call("tries", point(-3.9, 0), point(-1, 0));
  seal("stamp-no", "no", point(-2.4, 1.6));
  text("name-bel", "agent", ["bel"], above(FIRST), [-10, -60]);
  text("name-key", "key", [], below(seen(-2.4, 0, KEY)), [-20, 60]);
  text("name-api", "api", [], above(MIDDLE), [0, -60]);
  text("name-gone", "gone", ["goneSub"], below(SPACE), [-20, 40]);
  text("name-api-2", "api", ["apiSub"], above(MIDDLE), [0, -60]);
  text("name-safe", "safe", ["safeSub"], below(SPACE), [-20, 40]);

  // Reading can hurt too.
  agent("agent-5", seen(-4, 0, APP));
  paper("answer", at(2.6, -2.4));
  actors.set("house", region(root, { at: HOUSE, size: HOUSE, fill: true }));
  call("a-1", point(-2.5, -0.6), point(1, -1.9));
  call("a-2", point(-2.5, 0.6), point(3, 2.1));
  text("name-agent-5", "agent", [], above(seen(-4, 0, APP)), [-10, -60]);
  text("name-ans", "ans", ["ansSub"], above(at(2.6, -2.4)), [10, -36]);
  text("name-out", "out", ["outSub"], below(HOUSE), [-20, 40]);

  // A ring of rights, and a person.
  place("ring", RING);
  agent("agent-6", seen(0, 0, APP));
  paper("any", at(-5.6, 0));
  person("person", seen(5.6, 0, WHO));
  call("e-1", point(-4.2, 0), point(-1.6, 0));
  call("e-2", point(1.6, 0), point(4.6, 0));
  text("name-any", "any", [], above(at(-5.6, 0)), [10, -60]);
  text("name-few", "few", [], below(RING), [-20, 40]);
  text("name-person", "person", ["personSub"], above(seen(5.6, 0, WHO)), [10, -70]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: InjectState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: InjectState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<InjectState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<InjectState>({ view }) };
