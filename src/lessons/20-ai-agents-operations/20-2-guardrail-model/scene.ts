import { app, caption, chip, chipSize, door, floor, glyph, link, lit, pod, podStatus, region, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import type { IconId } from "../../../engine/shapes";
import { loopGlyph, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 20.2 scene: an agent with your key. Then its own ServiceAccount, a role in one namespace, three questions to the API
 * server, a token with an end, fewer tools, a person who says yes, and the audit log.
 */
export interface LimitState {
  picture: "much" | "own" | "read" | "test" | "token" | "fewer" | "ask" | "log";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  much: { picture: "much" },
  own: { picture: "own" },
  read: { picture: "read" },
  test: { picture: "test" },
  token: { picture: "token" },
  fewer: { picture: "fewer" },
  ask: { picture: "ask" },
  log: { picture: "log" },
  recap: { picture: "read" },
} satisfies Record<string, LimitState>;

type Picture = LimitState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  much: ["agent", "key-1", "api", "k-1", "k-2", "name-agent", "name-key", "name-api"],
  own: ["agent", "sa", "is", "who", "key-2", "name-agent", "name-sa", "name-you"],
  read: ["sa-2", "rb", "role", "ns", "pod-1", "pod-2", "b-1", "b-2", "b-3", "name-sa-2", "name-view", "name-rb", "name-ns"],
  test: ["sa-3", "api-2", "asks", "t-1", "t-2", "t-3", "a-1", "a-2", "a-3", "name-dele", "name-list", "name-sec"],
  token: ["sa-4", "key-3", "api", "gets", "shows", "stamp-hour", "name-sa-4", "name-token", "name-api"],
  fewer: ["srv", "s-1", "no-2", "api", "offers", "goes", "name-srv", "name-list-2", "name-del-2", "name-wall"],
  ask: ["agent-2", "change", "person", "api-3", "c-1", "c-2", "c-3", "name-agent-2", "name-change", "name-person", "name-api-3"],
  log: ["agent-3", "api-4", "book", "l-1", "l-2", "name-agent-3", "name-api-4", "name-log"],
};
const LIGHTS: Record<Picture, string> = { much: "key-1", own: "sa", read: "role", test: "api-2", token: "key-3", fewer: "api", ask: "person", log: "book" };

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
const LEFT = seen(-4.8, 0, APP);
const RIGHT = seen(4.8, 0, API);
const SPACE = seen(4.2, 0, { w: 3.8, d: 3.8, h: 0 });
const ROW = [-4.6, 0, 4.6] as const;
const BOOK = note(2.2);

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["agent", "key", "keySub", "api", "sa", "saSub", "you", "youSub", "view", "rb", "ns", "dele", "deleSub", "list", "listSub", "sec", "secSub", "token", "tokenSub", "hour", "srv", "srvSub", "list2", "del2", "del2Sub", "apiSub", "change", "person", "personSub", "log", "logSub"] as const;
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
  /** An agent: a program with a loop in it. */
  const agent = (id: string, b: Box) => {
    const g = resource(root, { kind: "app", at: b, size: b });
    glyph(g, loopGlyph(b.w * 0.62), { x: b.x + b.w * 0.19, y: b.y + b.d * 0.19, z: b.h });
    actors.set(id, g);
  };
  const person = (id: string, b: Box) => actors.set(id, chip(root, { look: "identity", at: b }));
  const key = (id: string, b: Box) => actors.set(id, chip(root, { look: "token", at: b }));
  const knows = (id: string, from: Pt3, to: Pt3) => actors.set(id, link(root, from, to, { style: "selector", cls: "link" }));
  // An agent with your key.
  agent("agent", LEFT);
  key("key-1", seen(0, 0, KEY));
  server("api", RIGHT);
  call("k-1", point(-3.3, 0), point(-1, 0));
  call("k-2", point(1, 0), point(3.2, 0));
  text("name-agent", "agent", [], above(LEFT), [-10, -60]);
  text("name-key", "key", ["keySub"], below(seen(0, 0, KEY)), [-20, 70]);
  text("name-api", "api", [], above(RIGHT), [10, -50]);

  // A name of its own.
  block("sa", seen(0, 0, RULE), "sa", "config");
  knows("is", point(-3.3, 0), point(-1.4, 0));
  person("who", seen(4.4, -0.8, WHO));
  key("key-2", seen(4.4, 1, KEY));
  text("name-sa", "sa", ["saSub"], below(seen(0, 0, RULE)), [-20, 60]);
  text("name-you", "you", ["youSub"], above(seen(4.4, -0.8, WHO)), [10, -60]);

  // A role, in one namespace.
  block("sa-2", seen(-5.4, 0, RULE), "sa", "config");
  block("rb", seen(-1.6, 0, RULE), "rb", "config");
  block("role", seen(-1.6, -3.8, RULE), "c-role", "config");
  place("ns", SPACE);
  make("1", seen(3.2, 0, POD));
  make("2", seen(5.2, 0, POD));
  call("b-1", point(-4, 0), point(-3, 0));
  knows("b-2", point(-1.6, -2.4), point(-1.6, -1.6));
  call("b-3", point(-0.2, 0), point(1.4, 0));
  text("name-sa-2", "sa", [], below(seen(-5.4, 0, RULE)), [-20, 60]);
  text("name-view", "view", [], above(seen(-1.6, -3.8, RULE)), [-10, -30]);
  text("name-rb", "rb", [], below(seen(-1.6, 0, RULE)), [20, 60]);
  text("name-ns", "ns", [], above(seen(5.2, 0, POD)), [-10, -60]);

  // Three questions.
  block("sa-3", seen(-4.6, -2.8, RULE), "sa", "config");
  server("api-2", seen(0, -2.8, API));
  call("asks", point(-3.2, -2.8), point(-1.6, -2.8));
  ROW.forEach((x, i) => {
    paper(`t-${i + 1}`, at(x, 2.4));
    call(`a-${i + 1}`, point(x * 0.3, -1.2), point(x * 0.75, 1.2));
  });
  text("name-dele", "dele", ["deleSub"], below(at(-4.6, 2.4)), [-10, 40]);
  text("name-list", "list", ["listSub"], below(at(0, 2.4)), [-20, 40]);
  text("name-sec", "sec", ["secSub"], below(at(4.6, 2.4)), [-20, 40]);

  // A key that ends.
  block("sa-4", seen(-4.8, 0, RULE), "sa", "config");
  key("key-3", seen(0, 0, KEY));
  call("gets", point(-3.4, 0), point(-1, 0));
  call("shows", point(1, 0), point(3.2, 0));
  seal("stamp-hour", "hour", point(0, 2));
  text("name-sa-4", "sa", ["saSub"], below(seen(-4.8, 0, RULE)), [-30, 100]);
  text("name-token", "token", ["tokenSub"], above(seen(0, 0, KEY)), [-10, -70]);

  // Fewer tools, and the wall behind them.
  tool("srv", LEFT);
  paper("s-1", at(-0.4, -2));
  gone("no-2", at(-0.4, 2));
  call("offers", point(-3.4, -0.6), point(-1.8, -1.4));
  call("goes", point(1, -1.4), point(3.2, -0.4));
  text("name-srv", "srv", ["srvSub"], below(LEFT), [0, 50]);
  text("name-list-2", "list2", [], above(at(-0.4, -2)), [-10, -40]);
  text("name-del-2", "del2", ["del2Sub"], below(at(-0.4, 2)), [10, 30]);
  text("name-wall", "api", ["apiSub"], above(RIGHT), [10, -50]);

  // A person says yes.
  agent("agent-2", seen(-5.6, 0, APP));
  paper("change", at(-2, 0));
  person("person", seen(1.4, 0, WHO));
  server("api-3", seen(5.4, 0, API));
  call("c-1", point(-4.2, 0), point(-3.3, 0));
  call("c-2", point(-0.6, 0), point(0.4, 0));
  call("c-3", point(2.5, 0), point(3.8, 0));
  text("name-agent-2", "agent", [], above(seen(-5.6, 0, APP)), [-10, -60]);
  text("name-change", "change", [], below(at(-2, 0)), [-20, 60]);
  text("name-person", "person", ["personSub"], below(seen(1.4, 0, WHO)), [10, 70]);
  text("name-api-3", "api", [], above(seen(5.4, 0, API)), [10, -50]);

  // The log.
  agent("agent-3", seen(-5.4, 0, APP));
  server("api-4", seen(-0.6, 0, API));
  actors.set("book", solid(root, { kind: "chip", cls: "chip", at: seen(4.6, 0, { w: BOOK.w, d: BOOK.d, h: 0.12 }), h: 0.12, shape: BOOK, marks: BOOK.marks }));
  call("l-1", point(-3.9, 0), point(-2.2, 0));
  call("l-2", point(1, 0), point(2.6, 0));
  text("name-agent-3", "agent", [], above(seen(-5.4, 0, APP)), [-10, -60]);
  text("name-api-4", "api", [], above(seen(-0.6, 0, API)), [0, -60]);
  text("name-log", "log", ["logSub"], below(seen(4.6, 0, { w: BOOK.w, d: BOOK.d, h: 0.12 })), [-20, 50]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: LimitState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: LimitState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<LimitState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<LimitState>({ view }) };
