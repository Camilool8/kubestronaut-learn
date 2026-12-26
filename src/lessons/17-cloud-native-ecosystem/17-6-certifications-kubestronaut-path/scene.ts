import { caption, floor, laptop, link, lit, region, resource, solid, timeline, timelineTo } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 17.6 scene: a sheet is an exam with questions to choose from, a laptop is an exam with real tasks.
 * First two sheets, then three laptops, and at the end all five in one place.
 */
export interface ExamsState {
  picture: "choose" | "work" | "order" | "clock" | "learn" | "star";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  choose: { picture: "choose" },
  work: { picture: "work" },
  order: { picture: "order" },
  clock: { picture: "clock" },
  learn: { picture: "learn" },
  star: { picture: "star" },
  recap: { picture: "star" },
} satisfies Record<string, ExamsState>;

type Picture = ExamsState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  choose: ["ex-1", "ex-2", "name-kcna", "name-kcsa"],
  work: ["lab-1", "lab-2", "lab-3", "name-ckad", "name-cka", "name-cks"],
  order: ["lab-4", "before", "lab-5", "name-first", "name-then"],
  clock: ["lab-6", "time", "docs", "name-term", "name-clock", "name-docs"],
  learn: ["list", "feeds", "stones", "name-list", "name-site"],
  star: ["place", "in-1", "in-2", "in-3", "in-4", "in-5", "no-net", "name-star", "name-net"],
};
const LIGHTS: Record<Picture, string> = { choose: "ex-1", work: "lab-2", order: "lab-4", clock: "lab-6", learn: "list", star: "place" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(2.2);
const sheet = (across: number, down = 0): Box => seen(across, down, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const LAB = { w: 2.1, d: 2.1, h: 0.2 };
const SMALL = note(1.2);
const small = (across: number, down: number): Box => seen(across, down, { w: SMALL.w, d: SMALL.d, h: 0.1 });
const MINI = { w: 1.3, d: 1.3, h: 0.2 };
const BAR = seen(1.9, 0.9, { w: 4.4, d: 0.34, h: 0.1 });
const PLACE = seen(-1.5, 0, { w: 5.8, d: 5.8, h: 0 });
const NET = seen(6, 0.2, MINI);
const STONE = { w: 1, d: 1, h: 0.25 };
const ROAD = [0, 1, 2, 3, 4].map((i) => seen(0.6 + i * 1.3, 0, STONE));

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["kcna", "kcnaSub", "kcsa", "kcsaSub", "ckad", "ckadSub", "cka", "ckaSub", "cks", "cksSub", "first", "firstSub", "then", "thenSub", "term", "clock", "clockSub", "docs", "docsSub", "list", "listSub", "site", "star", "starSub", "net", "netSub"] as const;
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
  const screen = (id: string, b: Box) => actors.set(id, laptop(root, { at: b, size: b }));
  paper("ex-1", sheet(-3));
  paper("ex-2", sheet(3));
  text("name-kcna", "kcna", ["kcnaSub"], above(sheet(-3)), [-10, -60]);
  text("name-kcsa", "kcsa", ["kcsaSub"], above(sheet(3)), [10, -60]);

  // Three exams at a terminal, and the one that comes first.
  const LABS = [-4.8, 0, 4.8].map((across) => seen(across, 0, LAB));
  LABS.forEach((b, i) => screen(`lab-${i + 1}`, b));
  text("name-ckad", "ckad", ["ckadSub"], below(LABS[0]!), [-10, 50]);
  text("name-cka", "cka", ["ckaSub"], above(LABS[1]!), [-60, -100]);
  text("name-cks", "cks", ["cksSub"], below(LABS[2]!), [0, 50]);
  screen("lab-4", seen(-3.6, 0, LAB));
  screen("lab-5", seen(3.6, 0, LAB));
  call("before", point(-1.3, 0.2), point(1.4, 0.2));
  text("name-first", "first", ["firstSub"], below(seen(-3.6, 0, LAB)), [-10, 50]);
  text("name-then", "then", ["thenSub"], below(seen(3.6, 0, LAB)), [0, 50]);

  // Two hours, a terminal and the documents.
  screen("lab-6", seen(-4.4, 0, LAB));
  const time = timeline(root, { at: BAR, length: BAR.w, stops: [{ x: 0.4 }, { x: 4 }] });
  timelineTo(time, 2);
  actors.set("time", time);
  actors.set("docs", solid(root, { kind: "chip", cls: "chip", at: small(5.2, -1.6), h: 0.1, shape: SMALL, marks: SMALL.marks }));
  text("name-term", "term", [], below(seen(-4.4, 0, LAB)), [-10, 50]);
  text("name-clock", "clock", ["clockSub"], [BAR.x + 4, BAR.y + 0.62, 0], [30, 50]);
  text("name-docs", "docs", ["docsSub"], above(small(5.2, -1.6)), [0, -50]);

  // What you learn from.
  paper("list", sheet(-4.2));
  const road = resource(root, { kind: "chip", at: ROAD[0]!, size: ROAD[0]! });
  ROAD.slice(1).forEach((b) => resource(road, { kind: "chip", at: b, size: b }));
  actors.set("stones", road);
  call("feeds", point(-2.2, 0), point(-0.4, 0));
  text("name-list", "list", ["listSub"], above(sheet(-4.2)), [-10, -60]);
  text("name-site", "site", [], below(ROAD[2]!), [0, 60]);

  // All five in one place, and the one that comes.
  actors.set("place", region(root, { at: PLACE, size: PLACE, fill: true }));
  const inside = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: 0.1, shape: SMALL, marks: SMALL.marks }));
  inside("in-1", small(-2.8, 2));
  inside("in-2", small(-0.2, 2));
  screen("in-3", seen(-3.9, -0.6, MINI));
  screen("in-4", seen(-1.5, -0.6, MINI));
  screen("in-5", seen(0.9, -0.6, MINI));
  gone("no-net", NET);
  text("name-star", "star", ["starSub"], [PLACE.x + 0.1, PLACE.y + 0.1, 0], [-20, -40]);
  text("name-net", "net", ["netSub"], below(NET), [0, 60]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: ExamsState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: ExamsState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<ExamsState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<ExamsState>({ view }) };
