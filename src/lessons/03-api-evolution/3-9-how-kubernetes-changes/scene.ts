import { caption, chip, door, floor, link, lit, region, resource, solid, timeline, timelineTo } from "../../../engine/builders";
import { leftOf, rightOf, seen, type Box } from "../../../engine/layout";
import { helm, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 3.9 scene: three groups, a plan that leads to a release, the releases on the timeline of lesson 3.6, and an API
 * server beside a node, whose versions may differ.
 */
export interface ChangeState {
  picture: "groups" | "plan" | "releases" | "support" | "skew" | "order";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  groups: { picture: "groups" },
  plan: { picture: "plan" },
  releases: { picture: "releases" },
  support: { picture: "support" },
  skew: { picture: "skew" },
  order: { picture: "order" },
  recap: { picture: "support" },
} satisfies Record<string, ChangeState>;

type Picture = ChangeState["picture"];
/** The fact: how many minor versions a kubelet may be behind the API server. */
export const facts = (_: ChangeState) => [{ id: "behind", value: 3 }];

/* ---------------------------------------------------------------- layout (grid tiles) */

const CIRCLE = { w: 3, d: 3, h: 0 };
const GROUPS = [-5, 0, 5].map((across) => seen(across, 0, CIRCLE));
const AUTHOR = seen(-5.6, 0, CIRCLE);
/** Three people in a circle. */
const PEOPLE = [[0.55, 1.25], [1.45, 0.45], [1.6, 1.55]] as const;
const SHEET = note(2.2);
const SHEET_AT = seen(-0.4, 0, { w: SHEET.w, d: SHEET.d, h: 0.1 });
const WHEEL = helm(2.4);
const WHEEL_AT = seen(5.2, 0, { w: WHEEL.w, d: WHEEL.d, h: 0.2 });
const BAR = seen(0, 0, { w: 11, d: 0.34, h: 0.1 });
const STOPS = [1.2, 4.1, 7, 9.9] as const;
const VERSIONS = ["r35", "r36", "r37", "r38"] as const;
const API = seen(-3.6, 0, { w: 2.7, d: 2.5, h: 1.2 });
const NODE = seen(4, 0, { w: 3.6, d: 3, h: 0.3 });
const KUBELET: Box = { x: NODE.x + 1, y: NODE.y + 0.7, z: NODE.h, w: 1.6, d: 1.6, h: 0.6 };

/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const { x, y } = seen(across, down, { w: 0, d: 0, h: 0 });
  return [x, y, 0];
};

const LABEL_KEYS = [
  "sigNode", "sigNetwork", "sigStorage", "kep", "plan", "release", "r35", "r36", "r37", "r38", "fixes", "ended", "api", "now", "kubelet", "range", "first", "then",
] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  // A SIG is people from many companies: a circle with three of them in it.
  const group = (at: Box, k: LabelKey, offset: [number, number], above = false) => {
    const edge = above ? 0.15 : 0.85;
    const g = region(root, { at, size: at, shape: "round" });
    for (const [x, y] of PEOPLE) chip(g, { look: "identity", at: { x: at.x + x, y: at.y + y, z: 0 } });
    caption(g, { title: label(k), anchor: [at.x + at.w * edge, at.y + at.d * edge, 0], offset });
    return g;
  };
  (["sigNode", "sigNetwork", "sigStorage"] as const).forEach((k, i) => {
    actors.set(k, group(GROUPS[i]!, k, [(i - 1) * 20, i === 1 ? -70 : 60], i === 1));
  });

  actors.set("writes", link(root, point(-3.3, 0), point(-2, 0), { style: "call", cls: "link" }));
  actors.set("becomes", link(root, point(1.6, 0), point(3.3, 0), { style: "call", cls: "link" }));
  actors.set("author", group(AUTHOR, "sigNode", [0, 60]));
  actors.set("kep", solid(root, { kind: "chip", cls: "chip", at: SHEET_AT, h: 0.1, shape: SHEET, marks: SHEET.marks, sticker: { title: label("kep"), sub: [label("plan")], anchor: [SHEET_AT.x + 0.2, SHEET_AT.y + 0.5, 0.1], offset: [0, -80] } }));
  actors.set("wheel", solid(root, { kind: "chip", cls: "chip", at: WHEEL_AT, h: 0.2, shape: WHEEL, marks: WHEEL.marks, sticker: { title: label("release"), anchor: [WHEEL_AT.x + WHEEL_AT.w * 0.5, WHEEL_AT.y + WHEEL_AT.d, 0.1], offset: [10, 60] } }));

  const bar = timeline(root, { at: BAR, length: BAR.w, stops: STOPS.map((x) => ({ x })) });
  timelineTo(bar, STOPS.length);
  actors.set("bar", bar);
  VERSIONS.forEach((k, i) => {
    // Two names above the bar and two below it.
    const up = i % 2 === 1;
    const anchor: Pt3 = up ? [BAR.x + STOPS[i]!, BAR.y - 0.2, 0.2] : [BAR.x + STOPS[i]!, BAR.y + 0.62, 0];
    const offset: [number, number] = up ? [30, -70] : [-30, 60];
    actors.set(`name-${k}`, caption(root, { title: label(k), anchor, offset }));
    actors.set(`life-${k}`, caption(root, { title: label(k), sub: [label(i ? "fixes" : "ended")], anchor, offset }));
  });

  actors.set("then", link(root, point(-1.2, 0), point(0.9, 0), { style: "call", cls: "link" }));
  const api = resource(root, { kind: "control-plane", at: API, size: API, icon: "api" });
  door(api, { at: API, d: API.d, x: API.w * 0.33, w: API.w * 0.36, h: API.h * 0.66 });
  actors.set("api", api);
  actors.set("node", resource(root, { kind: "node", at: NODE, size: NODE }));
  actors.set("kubelet", resource(root, { kind: "node", at: KUBELET, size: KUBELET, icon: "kubelet" }));
  const apiSays = (id: string, sub: LabelKey) => actors.set(id, caption(root, { title: label("api"), sub: [label(sub)], anchor: leftOf(API), offset: [10, -90] }));
  apiSays("api-now", "now");
  apiSays("api-first", "first");
  const nodeSays = (id: string, sub: LabelKey) => actors.set(id, caption(root, { title: label("kubelet"), sub: [label(sub)], anchor: rightOf(KUBELET), offset: [10, -84] }));
  nodeSays("node-range", "range");
  nodeSays("node-then", "then");
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const PAIR = ["api", "node", "kubelet"];
const HOLDS: Record<Picture, readonly string[]> = {
  groups: ["sigNode", "sigNetwork", "sigStorage"],
  plan: ["author", "writes", "kep", "becomes", "wheel"],
  releases: ["bar", ...VERSIONS.map((k) => `name-${k}`)],
  support: ["bar", ...VERSIONS.map((k) => `life-${k}`)],
  skew: [...PAIR, "api-now", "node-range"],
  order: [...PAIR, "api-first", "node-then", "then"],
};
const LIGHTS: Partial<Record<Picture, string>> = { plan: "kep", skew: "kubelet", order: "api" };
const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: ChangeState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: ChangeState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<ChangeState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<ChangeState>({ view }) };
