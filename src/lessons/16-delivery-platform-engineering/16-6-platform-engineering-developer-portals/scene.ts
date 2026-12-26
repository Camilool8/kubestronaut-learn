import { app, caption, floor, laptop, link, lit, pod, podStatus, resource } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 16.6 scene: a developer on the left, production on the right, and between them the stones of the way.
 * First they lie around, and each developer must find them. Then a team makes a road of them.
 */
export interface PlatformState {
  picture: "alone" | "team" | "path" | "portal" | "catalog" | "measure";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  alone: { picture: "alone" },
  team: { picture: "team" },
  path: { picture: "path" },
  portal: { picture: "portal" },
  catalog: { picture: "catalog" },
  measure: { picture: "measure" },
  recap: { picture: "portal" },
} satisfies Record<string, PlatformState>;

type Picture = PlatformState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  alone: ["laptop", "stones", "goal", "pod-1", "name-a", "name-b", "name-c", "name-d", "name-e", "name-f"],
  team: ["laptop", "half", "rest", "goal", "pod-1", "builders", "name-team", "name-you"],
  path: ["laptop", "road", "goal", "pod-1", "name-road", "name-prod"],
  portal: ["laptop", "portal", "road", "goal", "pod-1", "name-portal", "name-prod"],
  catalog: ["pod-2", "pod-3", "pod-4", "asks", "catalog", "tells", "owner", "name-alert", "name-cat", "name-own"],
  measure: ["bar-1", "bar-2", "bar-3", "name-k1", "name-k2", "name-k3"],
};
const LIGHTS: Record<Picture, string> = { alone: "laptop", team: "builders", path: "road", portal: "portal", catalog: "catalog", measure: "bar-1" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const POD = { w: 1, d: 1.15, h: 0.95 };
const LAPTOP = seen(-6.5, 0, { w: 1.5, d: 1.5, h: 0.2 });
const GOAL = seen(6.1, 0, { w: 1.9, d: 1.9, h: 0.3 });
const STONE = { w: 1, d: 1, h: 0.25 };
const SIX = [0, 1, 2, 3, 4, 5];
/** The six stones: as a road, and lying around. */
const ROAD = SIX.map((i) => seen(-2.75 + i * 1.3, 0, STONE));
const AROUND = [seen(-3.6, -1.7, STONE), seen(-0.2, -2.3, STONE), seen(2.6, -1.3, STONE), seen(-2.4, 1.6, STONE), seen(0.7, 1, STONE), seen(3.2, 2.1, STONE)];
const BUILDERS = seen(1, 3.4, { w: 1.6, d: 1.6, h: 0.2 });
const PORTAL = seen(-4.3, 0, { w: 0.95, d: 0.95, h: 0.8 });
const CATALOG = seen(0, 0, { w: 1.8, d: 1.8, h: 0.8 });
const OWNER = seen(5.2, 0, { w: 2, d: 2, h: 0.2 });
const SICK = [seen(-5.4, -2.2, POD), seen(-5.4, 0, POD), seen(-5.4, 2.2, POD)];
const BARS = [0.9, 0.5, 0.7].map((h, i) => seen((i - 1) * 3.6, 0, { w: 1.6, d: 1.6, h }));

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["you", "youSub", "prod", "a", "b", "c", "d", "e", "f", "team", "teamSub", "road", "roadSub", "portal", "portalSub", "alert", "alertSub", "cat", "catSub", "own", "k1", "k1Sub", "k2", "k2Sub", "k3", "k3Sub"] as const;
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
  actors.set("laptop", laptop(root, { at: LAPTOP, size: LAPTOP }));
  const stone = (el: SVGGElement, b: Box) => resource(el, { kind: "chip", at: b, size: b });
  /** Several stones as one object, so that they come and go together. */
  const stones = (id: string, all: readonly Box[]) => {
    const first = stone(root, all[0]!);
    all.slice(1).forEach((b) => stone(first, b));
    actors.set(id, first);
  };
  stones("stones", AROUND);
  stones("half", ROAD.slice(0, 3));
  stones("rest", [AROUND[1]!, AROUND[2]!, seen(4, 1.9, STONE)]);
  stones("road", ROAD);
  actors.set("goal", resource(root, { kind: "node", at: GOAL, size: GOAL }));
  make("1", seen(6.1, 0, POD, GOAL.h));
  text("name-you", "you", ["youSub"], below(LAPTOP), [-10, 50]);
  text("name-prod", "prod", [], below(GOAL), [-20, 50]);
  text("name-a", "a", [], above(AROUND[0]!), [-10, -40]);
  text("name-b", "b", [], above(AROUND[1]!), [0, -30]);
  text("name-c", "c", [], above(AROUND[2]!), [10, -50]);
  text("name-d", "d", [], below(AROUND[3]!), [-20, 40]);
  text("name-e", "e", [], below(AROUND[4]!), [-10, 60]);
  text("name-f", "f", [], below(AROUND[5]!), [10, 30]);

  // The team that makes the road, and the door to it.
  actors.set("builders", laptop(root, { at: BUILDERS, size: BUILDERS }));
  text("name-team", "team", ["teamSub"], below(BUILDERS), [-10, 40]);
  text("name-road", "road", ["roadSub"], above(ROAD[2]!), [0, -70]);
  actors.set("portal", app(root, { at: PORTAL, size: PORTAL }));
  text("name-portal", "portal", ["portalSub"], above(PORTAL), [-10, -60]);

  // The catalog knows who owns a Pod.
  SICK.forEach((b, i) => make(String(i + 2), b));
  actors.set("catalog", app(root, { at: CATALOG, size: CATALOG }));
  actors.set("owner", laptop(root, { at: OWNER, size: OWNER }));
  call("asks", point(-4.2, 0.2), point(-1.9, 0.2));
  call("tells", point(1.9, 0.2), point(3.3, 0.2));
  text("name-alert", "alert", ["alertSub"], below(SICK[2]!), [-10, 30]);
  text("name-cat", "cat", ["catSub"], above(CATALOG), [0, -60]);
  text("name-own", "own", [], below(OWNER), [-10, 50]);

  // Three questions about the platform.
  BARS.forEach((b, i) => actors.set(`bar-${i + 1}`, stone(root, b)));
  text("name-k1", "k1", ["k1Sub"], above(BARS[0]!), [-10, -50]);
  text("name-k2", "k2", ["k2Sub"], below(BARS[1]!), [-20, 60]);
  text("name-k3", "k3", ["k3Sub"], above(BARS[2]!), [0, -50]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: PlatformState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: PlatformState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, id === "pod-4" ? "failed" : "ready");
  }
}

export const scene: SceneScript<PlatformState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<PlatformState>({ view }) };
