import { caption, chip, chipSize, floor, link, lit, region, solid, stamp } from "../../../engine/builders";
import { leftOf, rightOf, seen, type Box, type Offset } from "../../../engine/layout";
import { helm } from "../../../engine/outlines";
import { DIM_OPACITY } from "../../../engine/motion";
import { place, setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 0.6 scene: the Kubernetes project is one badge with a ship's wheel. It starts behind Google's line, comes out to
 * the middle, where companies gather round it, and at 1.0 a place is made ready for it on the right.
 */
export interface ProjectState {
  picture: "inside" | "public" | "name" | "joined" | "v1";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  inside: { picture: "inside" },
  public: { picture: "public" },
  name: { picture: "name" },
  joined: { picture: "joined" },
  v1: { picture: "v1" },
  recap: { picture: "v1" },
} satisfies Record<string, ProjectState>;

/** The fact: the whole months since the first commit. */
export const facts = (s: ProjectState) => [
  { id: "months", value: s.picture === "joined" ? 1 : s.picture === "v1" ? 13 : 0 },
];

/* ---------------------------------------------------------------- layout (grid tiles) */

const WHEEL = helm(2.6);
const PROJECT = seen(0, 0.4, { w: WHEEL.w, d: WHEEL.d, h: 0.4 });
const WALL = { w: 3.5, d: 3.5, h: 0 };
const GOOGLE = seen(-5.6, 0.4, WALL);
const HOME = seen(5.6, 0.4, WALL);
/** Behind Google's line, from the middle. */
const INSIDE = { x: -2.8, y: 2.8, z: 0 };
const WHO = chipSize("identity");
const who = (across: number, down: number): Box => seen(across, down, WHO);
/** Everyone who is not at Google. */
const PEOPLE = [who(3.6, -1.4), who(5.6, 0.6), who(3.6, 2.6)];
const COMPANIES = [
  ["google", who(-5, -2.2)],
  ["microsoft", who(5, -2.2)],
  ["redhat", who(-5, 3)],
  ["ibm", who(5, 3)],
  ["docker", who(0, 5)],
] as const;
/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const { x, y } = seen(across, down, { w: 0, d: 0, h: 0 });
  return [x, y, 0];
};
const JOINS: Record<(typeof COMPANIES)[number][0], [Pt3, Pt3]> = {
  google: [point(-4, -1.7), point(-2.3, -0.8)],
  microsoft: [point(4, -1.7), point(2.3, -0.8)],
  redhat: [point(-4, 2.6), point(-2.3, 1.8)],
  ibm: [point(4, 2.6), point(2.3, 1.8)],
  docker: [point(0, 4.2), point(0, 3.1)],
};

const LABEL_KEYS = ["google", "idea", "everyone", "kubernetes", "k8s", "microsoft", "redhat", "ibm", "docker", "version", "foundation"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  const edge = (b: Box, dx: number): Pt3 => [b.x + b.w * dx, b.y + b.d, 0];
  actors.set("inside-google", region(root, { at: GOOGLE, size: GOOGLE, fill: true, sticker: { title: label("google"), offset: [-30, 50], anchor: edge(GOOGLE, 0.3) } }));
  actors.set("foundation", region(root, { at: HOME, size: HOME, fill: true, line: "dashed", sticker: { title: label("foundation"), offset: [30, 60], anchor: edge(HOME, 0.9) } }));

  for (const [k, b] of COMPANIES) {
    const left = b.x + b.w / 2 < PROJECT.x + PROJECT.w / 2 - 1;
    const offset: Offset = k === "docker" ? [50, 30] : [left ? -30 : 30, k === "google" || k === "microsoft" ? -50 : 50];
    actors.set(`join-${k}`, link(root, ...JOINS[k], { style: "call", cls: "link" }));
    actors.set(`who-${k}`, chip(root, { look: "identity", at: b, sticker: { title: label(k), offset, anchor: left ? leftOf(b) : rightOf(b) } }));
  }
  PEOPLE.forEach((b, i) => actors.set(`people-${i}`, chip(root, { look: "identity", at: b })));
  const last = PEOPLE[1]!;
  actors.set("name-people", caption(root, { title: label("everyone"), anchor: rightOf(last), offset: [24, 70] }));

  actors.set("project", solid(root, { kind: "chip", cls: "project", at: PROJECT, h: PROJECT.h, shape: WHEEL, marks: WHEEL.marks }));
  const behind = { ...PROJECT, x: PROJECT.x + INSIDE.x, y: PROJECT.y + INSIDE.y };
  const top = (b: Box): Pt3 => [b.x + b.w * 0.72, b.y + b.d * 0.1, b.h];
  actors.set("name-idea", caption(root, { title: label("idea"), anchor: top(behind), offset: [40, -60] }));
  actors.set("name-project", caption(root, { title: label("kubernetes"), anchor: top(PROJECT), offset: [40, -70] }));
  actors.set("name-short", caption(root, { title: label("kubernetes"), sub: [label("k8s")], anchor: top(PROJECT), offset: [40, -70] }));
  actors.set("version", stamp(root, { at: [PROJECT.x + PROJECT.w * 0.95, PROJECT.y + PROJECT.d * 0.95, PROJECT.h], text: label("version") }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const CROWD = PEOPLE.map((_, i) => `people-${i}`);
const HOLDS: Record<ProjectState["picture"], readonly string[]> = {
  inside: ["inside-google", "project", "name-idea", "name-people"],
  public: ["inside-google", "project", "name-project", "name-people", ...CROWD],
  name: ["project", "name-short"],
  joined: ["project", ...COMPANIES.flatMap(([k]) => [`who-${k}`, `join-${k}`])],
  v1: ["project", "name-project", "version", "inside-google", "foundation"],
};
/** While the project is inside Google, everyone else can only wait. */
const BACK: Partial<Record<ProjectState["picture"], readonly string[]>> = { inside: CROWD };
const LIGHTS: Record<ProjectState["picture"], readonly string[]> = { inside: ["inside-google"], public: ["project"], name: ["project"], joined: ["project"], v1: ["foundation"] };
const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: ProjectState): Record<string, ActorView> {
  const p = s.picture;
  const o = (id: string) => (HOLDS[p].includes(id) ? 1 : BACK[p]?.includes(id) ? DIM_OPACITY : 0);
  return Object.fromEntries(ACTORS.map((id) => [id, { o: o(id), lit: LIGHTS[p].includes(id), ...(id === "project" ? { at: p === "inside" ? INSIDE : { x: 0, y: 0, z: 0 } } : {}) }]));
}

function render(actors: Map<string, SVGGElement>, s: ProjectState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    if (a.at) place(el, a.at);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<ProjectState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<ProjectState>({ view }) };
