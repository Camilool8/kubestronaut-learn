import { caption, floor, link, lit, pod, podStatus, region, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 18.6 scene: a line of services that wait for each other. Then a lane with sheets comes between them, like the
 * queue of lesson 11.2: one writes, and others read when they can.
 */
export interface EventState {
  picture: "chain" | "event" | "later" | "more" | "twice" | "envelope" | "knative";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  chain: { picture: "chain" },
  event: { picture: "event" },
  later: { picture: "later" },
  more: { picture: "more" },
  twice: { picture: "twice" },
  envelope: { picture: "envelope" },
  knative: { picture: "knative" },
  recap: { picture: "more" },
} satisfies Record<string, EventState>;

type Picture = EventState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  chain: ["pod-1", "pod-2", "pod-3", "w-1", "w-2", "name-shop", "name-ord", "name-slow"],
  event: ["pod-4", "puts", "lane", "one", "gets", "pod-5", "name-writes", "name-bro", "name-reads"],
  later: ["pod-4", "puts", "lane", "three", "no-mail", "name-writes", "name-three", "name-off"],
  more: ["pod-4", "puts", "lane", "one", "gets-1", "gets-2", "pod-6", "pod-7", "name-writes", "name-bro", "name-mail", "name-fraud"],
  twice: ["lane", "two-same", "gets", "pod-5", "stamp-seen", "name-same", "name-mail2"],
  envelope: ["sheet", "name-env", "name-body"],
  knative: ["pod-4", "puts", "lane", "one", "gets-1", "gets-2", "card", "pod-6", "pod-7", "name-trig", "name-ready"],
};
const LIGHTS: Record<Picture, string> = { chain: "pod-3", event: "lane", later: "lane", more: "pod-7", twice: "lane", envelope: "sheet", knative: "card" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(0.95);
const POD = { w: 1.3, d: 1.5, h: 1.2 };
const ROW = [-5, 0, 5].map((x) => seen(x, 0, POD));
/** The broker is a lane, and the events lie in it. */
const LANE = seen(-0.6, 0, { w: 4.6, d: 1.7, h: 0 });
const event = (i: number): Box => ({ x: LANE.x + 0.35 + i * 1.35, y: LANE.y + 0.35, z: 0, w: PAPER.w, d: PAPER.d, h: 0.1 });
const WRITER = seen(-5.2, -1.6, POD);
const READER = seen(5, 1.6, POD);
const TWO = [seen(5.4, -1.8, POD), seen(5, 2.6, POD)] as const;
const BIG = note(3);
const SHEET = seen(0, 0, { w: BIG.w, d: BIG.d, h: 0.12 });
const CARD = note(1.3);
const FILTER = seen(1, 3.9, { w: CARD.w, d: CARD.d, h: 0.1 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["shop", "shopSub", "ord", "ordSub", "mail", "slow", "writes", "bro", "broSub", "reads", "off", "three", "threeSub", "fraud", "fraudSub", "same", "sameSub", "seen", "env", "envSub", "body", "bodySub", "trig", "trigSub", "ready"] as const;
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
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  // Each one waits for the next.
  ROW.forEach((b, i) => make(String(i + 1), b));
  call("w-1", point(-3.5, 0.2), point(-1.6, 0.2));
  call("w-2", point(1.5, 0.2), point(3.4, 0.2));
  text("name-shop", "shop", ["shopSub"], above(ROW[0]!), [-10, -50]);
  text("name-ord", "ord", ["ordSub"], above(ROW[1]!), [0, -50]);
  text("name-slow", "mail", ["slow"], above(ROW[2]!), [10, -50]);

  // One writes an event, and others read it.
  actors.set("lane", region(root, { at: LANE, size: LANE, fill: true }));
  const events = (id: string, places: readonly number[]) => {
    const sheet = (parent: SVGGElement, i: number) => solid(parent, { kind: "chip", cls: "chip", at: event(i), h: 0.1, shape: PAPER, marks: PAPER.marks });
    const first = sheet(root, places[0]!);
    places.slice(1).forEach((i) => sheet(first, i));
    actors.set(id, first);
  };
  events("one", [1]);
  events("three", [0, 1, 2]);
  events("two-same", [1, 2]);
  make("4", WRITER);
  make("5", READER);
  gone("no-mail", READER);
  call("puts", point(-3.8, -1.3), point(-2.5, -0.9));
  call("gets", point(1.6, 0.8), point(3.4, 1.4));
  text("name-writes", "ord", ["writes"], above(WRITER), [-10, -40]);
  text("name-bro", "bro", ["broSub"], point(-1.4, 0.1), [-30, 120]);
  text("name-reads", "mail", ["reads"], below(READER), [-10, 40]);
  text("name-mail2", "mail", [], above(READER), [10, -60]);
  text("name-off", "mail", ["off"], below(READER), [-10, 40]);
  text("name-three", "three", ["threeSub"], point(-0.6, -0.6), [10, -100]);
  text("name-same", "same", ["sameSub"], point(-0.6, -0.4), [-10, -90]);
  seal("stamp-seen", "seen", point(1.6, 3));

  // Two readers.
  make("6", TWO[0]);
  make("7", TWO[1]);
  call("gets-1", point(1.7, -0.1), point(3.9, -1.3));
  call("gets-2", point(1.6, 1), point(3.5, 2.2));
  text("name-mail", "mail", [], above(TWO[0]), [10, -40]);
  text("name-fraud", "fraud", ["fraudSub"], below(TWO[1]), [-20, 30]);

  // The envelope, and the card that filters.
  actors.set("sheet", solid(root, { kind: "chip", cls: "chip", at: SHEET, h: SHEET.h, shape: BIG, marks: BIG.marks }));
  text("name-env", "env", ["envSub"], above(SHEET), [-20, -60]);
  text("name-body", "body", ["bodySub"], below(SHEET), [20, 60]);
  actors.set("card", solid(root, { kind: "chip", cls: "chip", at: FILTER, h: FILTER.h, shape: CARD, marks: CARD.marks }));
  text("name-trig", "trig", ["trigSub"], below(FILTER), [-20, 40]);
  text("name-ready", "mail", ["ready"], above(TWO[0]), [0, -40]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: EventState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: EventState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<EventState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<EventState>({ view }) };
