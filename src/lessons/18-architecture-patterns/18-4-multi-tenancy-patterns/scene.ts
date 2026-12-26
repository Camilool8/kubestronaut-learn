import { caption, chip, chipSize, door, floor, lit, pod, podStatus, region, resource, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 18.4 scene: three teams, and the ways to give them a place. A dashed ground is a cluster, a solid one in it is a
 * namespace. The pictures go from sharing all to sharing nothing, and end in between.
 */
export interface TenancyState {
  picture: "question" | "share" | "common" | "own" | "virtual" | "mix";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  question: { picture: "question" },
  share: { picture: "share" },
  common: { picture: "common" },
  own: { picture: "own" },
  virtual: { picture: "virtual" },
  mix: { picture: "mix" },
  recap: { picture: "mix" },
} satisfies Record<string, TenancyState>;

type Picture = TenancyState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  question: ["team-1", "team-2", "team-3", "no-cluster", "name-teams", "name-how"],
  share: ["one", "api", "ns-1", "ns-2", "ns-3", "pod-1", "pod-2", "pod-3", "name-clu", "name-ns"],
  common: ["one", "api", "ns-1", "ns-2", "ns-3", "pod-1", "pod-2", "pod-3", "crd", "name-api", "name-crd"],
  own: ["c-1", "c-2", "c-3", "api-1", "api-2", "api-3", "pod-4", "pod-5", "pod-6", "name-own", "name-free"],
  virtual: ["one", "node", "v-1", "v-2", "v-3", "pod-7", "pod-8", "pod-9", "name-virt", "name-node"],
  mix: ["m-1", "m-2", "api-m", "api-n", "ns-4", "ns-5", "pod-10", "pod-11", "pod-12", "name-us", "name-them"],
};
const LIGHTS: Record<Picture, string> = { question: "no-cluster", share: "one", common: "crd", own: "c-1", virtual: "v-2", mix: "m-2" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const WHO = chipSize("identity");
/** Where three people stand in a circle, from its middle. */
const CREW = [[-0.6, 0.2], [0.35, -0.65], [0.5, 0.55]] as const;
const PAPER = note(1.4);
const POD = { w: 0.95, d: 1.1, h: 0.95 };
const SPOTS = [-3, 0, 3] as const;
const TEAMS = [-4.6, 0, 4.6].map((x) => seen(x, -2.4, { w: 2.7, d: 2.7, h: 0 }));
const ONE = seen(0, 0.4, { w: 7.4, d: 7.4, h: 0 });
const API = seen(0, -3.4, { w: 1.5, d: 1.5, h: 0.9 });
const GROUND = { w: 1.5, d: 1.5, h: 0 };
const CRD = seen(0, 3.8, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const SMALL = { w: 1.1, d: 1.1, h: 0.7 };
const MINI = { w: 0.95, d: 0.95, h: 0.65 };
const TINY = { w: 0.8, d: 0.92, h: 0.8 };
const OWN = [-5, 0, 5].map((x) => seen(x, 0, { w: 2.5, d: 2.5, h: 0 }));
const NODE = seen(0, 2, { w: 4.6, d: 4.6, h: 0.3 });
const LEFT = seen(-2.6, 0, { w: 5, d: 5, h: 0 });
const RIGHT = seen(5.2, 0, { w: 2.9, d: 2.9, h: 0 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["teams", "how", "clu", "cluSub", "ns", "crd", "crdSub", "api", "apiSub", "own", "ownSub", "free", "freeSub", "virt", "virtSub", "node", "nodeSub", "us", "usSub", "them", "themSub"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });
  const text = (id: string, title: LabelKey, sub: LabelKey[], anchor: Pt3, offset: Offset) => actors.set(id, caption(root, { title: label(title), ...(sub.length ? { sub: sub.map(label) } : {}), anchor, offset }));
  const above = (b: Box): Pt3 => [b.x + 0.1, b.y + 0.1, b.z + b.h];
  const below = (b: Box): Pt3 => [b.x + b.w - 0.1, b.y + b.d - 0.1, b.z];
  const make = (id: string, b: Box, kind: "pod" | "pod-alt" = "pod") => actors.set(`pod-${id}`, pod(root, { kind, at: b, size: b, id }));
  const gone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "ghost", at: b, size: b }));
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  /** What a Pod asks for: the ground it stands on. */
  const request = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, fill: true }));
  const plate = (id: string, b: Box) => actors.set(id, resource(root, { kind: "node", at: b, size: b }));
  /** A group: a circle with people in it. */
  const group = (id: string, b: Box, people: readonly (readonly [number, number])[] = CREW) => {
    const g = region(root, { at: b, size: b, shape: "round" });
    for (const [x, y] of people) chip(g, { look: "identity", at: { x: b.x + b.w / 2 + x - WHO.w / 2, y: b.y + b.d / 2 + y - WHO.d / 2, z: 0 } });
    actors.set(id, g);
  };
  /** A whole cluster, or a namespace in it. */
  const place = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, line: "dashed", fill: true }));
  const server = (id: string, b: Box) => {
    const g = resource(root, { kind: "control-plane", at: b, size: b, icon: "api" });
    door(g, { at: b, d: b.d, x: 0.35, w: b.w * 0.3, h: b.h * 0.6 });
    actors.set(id, g);
  };
  // The question.
  TEAMS.forEach((b, i) => group(`team-${i + 1}`, b));
  gone("no-cluster", seen(0, 2.9, { w: 2.4, d: 2.4, h: 0.3 }));
  text("name-teams", "teams", [], point(0, -3.8), [0, -40]);
  text("name-how", "how", [], below(seen(0, 2.9, { w: 2.4, d: 2.4, h: 0.3 })), [0, 40]);

  // One cluster, with a namespace for each team.
  place("one", ONE);
  server("api", API);
  SPOTS.forEach((x, i) => {
    request(`ns-${i + 1}`, seen(x, 0.8, GROUND));
    make(String(i + 1), seen(x, 0.5, POD));
  });
  paper("crd", CRD);
  text("name-clu", "clu", ["cluSub"], above(API), [40, -30]);
  text("name-ns", "ns", [], below(seen(0, 0.8, GROUND)), [0, 90]);
  text("name-api", "api", ["apiSub"], above(API), [40, -30]);
  text("name-crd", "crd", ["crdSub"], below(CRD), [40, 40]);

  // A cluster for each team.
  OWN.forEach((b, i) => {
    const x = [-5, 0, 5][i]!;
    place(`c-${i + 1}`, b);
    server(`api-${i + 1}`, seen(x - 0.9, 0, MINI));
    make(String(i + 4), seen(x + 0.9, 0, TINY));
  });
  text("name-own", "own", ["ownSub"], above(seen(-0.9, 0, MINI)), [10, -60]);
  text("name-free", "free", ["freeSub"], below(OWN[0]!), [-10, 40]);

  // An API server for each team, on nodes that they share.
  plate("node", NODE);
  SPOTS.forEach((x, i) => {
    server(`v-${i + 1}`, seen(x * 0.9, -2, SMALL));
    make(String(i + 7), seen(x * 0.75, 1.6, POD, 0.3));
  });
  text("name-virt", "virt", ["virtSub"], above(seen(0, -2, SMALL)), [10, -70]);
  text("name-node", "node", ["nodeSub"], below(NODE), [-20, 40]);

  // Some share, and one does not.
  place("m-1", LEFT);
  place("m-2", RIGHT);
  server("api-m", seen(-2.6, -2.4, SMALL));
  server("api-n", seen(4.2, 0, MINI));
  [-4.1, -1.1].forEach((x, i) => {
    request(`ns-${i + 4}`, seen(x, 0.6, GROUND));
    make(String(i + 10), seen(x, 0.3, POD));
  });
  make("12", seen(6.1, 0, TINY));
  text("name-us", "us", ["usSub"], below(LEFT), [-10, 40]);
  text("name-them", "them", ["themSub"], [RIGHT.x + 0.1, RIGHT.y + 0.1, 0], [0, -60]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: TenancyState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: TenancyState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<TenancyState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<TenancyState>({ view }) };
