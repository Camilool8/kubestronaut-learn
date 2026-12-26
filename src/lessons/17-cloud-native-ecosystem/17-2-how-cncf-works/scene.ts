import { caption, chip, chipSize, floor, link, lit, pod, podStatus, region, resource, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { helm, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 17.2 scene: who does what around a project. The project lies in the place of the CNCF; around it come the people:
 * those who pay, those who approve, those who advise, those who use it and those who write it.
 */
export interface FoundationState {
  picture: "gift" | "money" | "seats" | "tags" | "users" | "code";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  gift: { picture: "gift" },
  money: { picture: "money" },
  seats: { picture: "seats" },
  tags: { picture: "tags" },
  users: { picture: "users" },
  code: { picture: "code" },
  recap: { picture: "code" },
} satisfies Record<string, FoundationState>;

type Picture = FoundationState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  gift: ["home", "wheel", "tag", "name-proj", "name-cncf", "name-name"],
  money: ["members", "pays", "board", "decides", "budget", "name-mem", "name-board", "name-plan"],
  seats: ["by-board", "by-users", "by-code", "by-toc", "name-b6", "name-e2", "name-m1", "name-t2"],
  tags: ["toc", "tags", "advise", "name-toc", "name-tags"],
  users: ["node", "pod-1", "pod-2", "says", "toc-r", "name-eu", "name-tocr"],
  code: ["home-r", "wheel-r", "crew", "writes", "name-main", "name-desk"],
};
const LIGHTS: Record<Picture, string> = { gift: "tag", money: "board", seats: "", tags: "", users: "node", code: "crew" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const WHO = chipSize("identity");
/** Where three people stand in a circle, from its middle. */
const CREW = [[-0.6, 0.2], [0.35, -0.65], [0.5, 0.55]] as const;
const WHEEL = helm(2.6);
const HOME = seen(0, 0, { w: 4.6, d: 4.6, h: 0 });
const WHEEL_AT = seen(-1.7, 0, { w: WHEEL.w, d: WHEEL.d, h: 0.4 });
const TAG = chipSize("tag");
const TAG_AT = seen(2.1, 0, TAG);
const CIRCLE = { w: 3, d: 3, h: 0 };
const MEMBERS = seen(-5, 0, CIRCLE);
const BOARD = seen(0.2, 0, CIRCLE);
const PAPER = note(1.7);
const BUDGET = seen(5.2, 0, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const seat = (across: number, down: number): Box => seen(across, down, WHO);
/** The eleven people of the TOC, by who chooses them. */
const SIX = [seat(-6, -0.8), seat(-4.7, -0.8), seat(-3.4, -0.8), seat(-6, 1), seat(-4.7, 1), seat(-3.4, 1)];
const TWO = [seat(-0.7, -0.8), seat(-0.7, 1)];
const ONE = [seat(2, 0.1)];
const OTHERS = [seat(4.8, -0.8), seat(4.8, 1)];
const TOC_AT = seen(-3.8, 0, { w: 3.4, d: 3.4, h: 0 });
const SMALL = { w: 1.6, d: 1.6, h: 0 };
const TAGS = [seen(2.6, -2, SMALL), seen(5.2, -2, SMALL), seen(1.6, 0.3, SMALL), seen(4, 0.3, SMALL), seen(6.4, 0.3, SMALL)];
const POD = { w: 1, d: 1.15, h: 0.95 };
const NODE = seen(-4, 0, { w: 2.8, d: 2.8, h: 0.3 });
const TOC_R = seen(4, 0, CIRCLE);
const HOME_R = seen(3.6, 0, { w: 3.6, d: 3.6, h: 0 });
const WHEEL_R = seen(3.6, 0, { w: WHEEL.w, d: WHEEL.d, h: 0.4 });
const TEAM = seen(-4, 0, CIRCLE);

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["proj", "cncf", "name", "nameSub", "mem", "memSub", "board", "plan", "b6", "b6Sub", "e2", "e2Sub", "m1", "m1Sub", "t2", "t2Sub", "toc", "tags", "tagsSub", "eu", "euSub", "main", "mainSub", "desk", "deskSub"] as const;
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
  const make = (id: string, b: Box) => actors.set(`pod-${id}`, pod(root, { kind: "pod", at: b, size: b, id }));
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  /** A group: a circle with people in it. */
  const group = (id: string, b: Box, people: readonly (readonly [number, number])[] = CREW) => {
    const g = region(root, { at: b, size: b, shape: "round" });
    for (const [x, y] of people) chip(g, { look: "identity", at: { x: b.x + b.w / 2 + x - WHO.w / 2, y: b.y + b.d / 2 + y - WHO.d / 2, z: 0 } });
    actors.set(id, g);
  };
  /** People side by side, as one object. */
  const people = (id: string, all: readonly Box[]) => {
    const first = chip(root, { look: "identity", at: all[0]! });
    all.slice(1).forEach((at) => chip(first, { look: "identity", at }));
    actors.set(id, first);
  };
  const wheel = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "project", at: b, h: b.h, shape: WHEEL, marks: WHEEL.marks }));
  const home = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, fill: true }));
  home("home", HOME);
  wheel("wheel", WHEEL_AT);
  actors.set("tag", chip(root, { look: "tag", at: TAG_AT }));
  text("name-proj", "proj", [], point(-1.7, -1.1, 0.4), [-20, -80]);
  text("name-cncf", "cncf", [], below(HOME), [-20, 40]);
  text("name-name", "name", ["nameSub"], point(2.2, -0.3, 0.1), [30, -110]);

  // The money.
  group("members", MEMBERS);
  group("board", BOARD);
  paper("budget", BUDGET);
  call("pays", point(-3, 0), point(-1.9, 0));
  call("decides", point(2.3, 0), point(3.5, 0));
  text("name-mem", "mem", ["memSub"], point(-5, -1.7), [-10, -60]);
  text("name-board", "board", [], point(0.2, 1.9), [0, 60]);
  text("name-plan", "plan", [], above(BUDGET), [10, -70]);

  // Who chooses the TOC.
  people("by-board", SIX);
  people("by-users", TWO);
  people("by-code", ONE);
  people("by-toc", OTHERS);
  text("name-b6", "b6", ["b6Sub"], point(-4.7, -1.4, 0.1), [-10, -60]);
  text("name-e2", "e2", ["e2Sub"], point(-0.7, 1.7), [-20, 50]);
  text("name-m1", "m1", ["m1Sub"], point(2, -0.5, 0.1), [0, -80]);
  text("name-t2", "t2", ["t2Sub"], point(4.8, 1.7), [10, 50]);

  // The groups that advise it, and the companies that use the projects.
  group("toc", TOC_AT);
  const tags = region(root, { at: TAGS[0]!, size: TAGS[0]!, shape: "round" });
  TAGS.slice(1).forEach((b) => region(tags, { at: b, size: b, shape: "round" }));
  TAGS.forEach((b) => chip(tags, { look: "identity", at: { x: b.x + (b.w - WHO.w) / 2, y: b.y + (b.d - WHO.d) / 2, z: 0 } }));
  actors.set("tags", tags);
  call("advise", point(0.3, 0), point(-1.4, 0));
  text("name-toc", "toc", [], point(-3.8, -1.9), [-10, -60]);
  text("name-tags", "tags", ["tagsSub"], point(4, 1.4), [0, 60]);
  actors.set("node", resource(root, { kind: "node", at: NODE, size: NODE }));
  make("1", seen(-4.7, 0, POD, 0.3));
  make("2", seen(-3.3, 0, POD, 0.3));
  group("toc-r", TOC_R);
  call("says", point(-1.3, 0), point(1.9, 0));
  text("name-eu", "eu", ["euSub"], below(NODE), [-10, 40]);
  text("name-tocr", "toc", [], point(4, -1.7), [10, -60]);

  // The people who write the code.
  group("crew", TEAM);
  home("home-r", HOME_R);
  wheel("wheel-r", WHEEL_R);
  call("writes", point(-1.9, 0), point(1.4, 0));
  text("name-main", "main", ["mainSub"], point(-4, -1.7), [-10, -60]);
  text("name-desk", "desk", ["deskSub"], below(HOME_R), [-20, 40]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: FoundationState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: FoundationState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<FoundationState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<FoundationState>({ view }) };
