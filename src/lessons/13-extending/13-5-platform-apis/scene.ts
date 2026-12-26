import { app, caption, door, floor, glyph, link, lit, resource, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { cloud, loopGlyph, note, shieldGlyph } from "../../../engine/outlines";
import type { IconId } from "../../../engine/shapes";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 13.5 scene: a developer needs a database, and three teams must say yes. Then the platform team gives them one object, Database, and a controller
 * makes the Secret, the NetworkPolicy and the cloud database from it. Crossplane can be this controller.
 */
export interface PlatformState {
  picture: "tickets" | "api" | "controller" | "compose" | "free" | "cost";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  tickets: { picture: "tickets" },
  api: { picture: "api" },
  controller: { picture: "controller" },
  compose: { picture: "compose" },
  free: { picture: "free" },
  cost: { picture: "cost" },
  recap: { picture: "controller" },
} satisfies Record<string, PlatformState>;

type Picture = PlatformState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  tickets: ["dev", "team-1", "team-2", "team-3", "ask-1", "ask-2", "ask-3", "name-dev", "name-t1", "name-t2", "name-t3"],
  api: ["dev", "sends", "api", "wish", "name-dev-plain", "name-wish"],
  controller: ["api", "wish", "ctrl", "reads", "secret", "policy", "cloud", "makes-1", "makes-2", "makes-3", "name-ctrl", "name-cloud", "name-wish-plain"],
  compose: ["api", "wish", "xp", "recipe", "reads", "feeds", "secret", "policy", "cloud", "makes-1", "makes-2", "makes-3", "name-xp", "name-recipe"],
  free: ["git", "delivers", "dev", "sends", "api", "wish", "name-free", "name-git", "name-dev-plain"],
  cost: ["dev", "sends", "api", "wish", "ctrl", "reads", "name-dev-plain", "name-plat", "name-wish"],
};
const LIGHTS: Record<Picture, string> = { tickets: "dev", api: "wish", controller: "ctrl", compose: "recipe", free: "api", cost: "ctrl" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.25);
const BLOCK = { w: 1.6, d: 1.6, h: 0.7 };
const DEV = seen(-6, 0.4, { w: 1.7, d: 1.7, h: 0.8 });
const TEAMS = [-4.6, 0.4, 5.4].map((down) => seen(3.6, down, BLOCK)) as [Box, Box, Box];
const API = seen(-1.4, 0.4, { w: 2.2, d: 2.2, h: 1.1 });
const WISH = seen(-1.4, 0.4, { w: PAPER.w, d: PAPER.d, h: 0.1 }, API.h);
const CTRL = seen(3, 0.4, { w: 1.8, d: 1.8, h: 0.7 });
const SMALL = { w: 1.3, d: 1.3, h: 0.45 };
const SECRET = seen(6.6, -3.2, SMALL);
const POLICY = seen(7.2, 0.4, SMALL);
const CLOUD = cloud(2.6);
const DB = seen(6.6, 4.8, { w: CLOUD.w, d: CLOUD.d, h: 0.4 });
const RECIPE = seen(3, -5.2, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const GIT = seen(-1.4, -6.6, { w: 1.5, d: 1.5, h: 0.6 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["dev", "needs", "wish", "three", "t1", "t2", "t3", "api", "ctrl", "ctrlSub", "secret", "policy", "db", "dbSub", "xp", "xpSub", "recipe", "recipeSub", "free", "freeApi", "git", "gitSub", "plat", "platSub"] as const;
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
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  const block = (id: string, b: Box, icon: IconId, kind: "controller" | "network" | "config" = "controller") => actors.set(id, resource(root, { kind, at: b, size: b, icon }));
  // Today: one wish, three teams.
  actors.set("dev", app(root, { at: DEV, size: DEV }));
  text("name-dev", "dev", ["needs"], above(DEV), [-10, -50]);
  text("name-dev-plain", "dev", [], above(DEV), [-10, -50]);
  (["t1", "t2", "t3"] as const).forEach((k, i) => {
    const b = TEAMS[i]!;
    actors.set(`team-${i + 1}`, app(root, { at: b, size: BLOCK }));
    call(`ask-${i + 1}`, point(-4, 0.6 + (i - 1) * 0.5), point(1.9, [-3.8, 0.6, 5][i]!));
    text(`name-${k}`, k, [], [b.x + b.w - 0.1, b.y + 0.1, b.h], [50, -10]);
  });

  // The platform: one object on the API server.
  const api = resource(root, { kind: "control-plane", at: API, size: API });
  door(api, { at: API, d: API.d, x: 0.4, w: 0.6, h: API.h * 0.6 });
  actors.set("api", api);
  call("sends", point(-4.3, 0.6), point(-3.2, 0.6));
  paper("wish", WISH);
  text("name-wish", "wish", ["three"], above(WISH), [20, -60]);
  text("name-wish-plain", "wish", [], above(WISH), [-30, -60]);
  text("name-free", "freeApi", ["free"], below(API), [30, 60]);

  // A controller makes the real things, in the cluster and outside.
  const loop = (id: string) => {
    const g = resource(root, { kind: "controller", at: CTRL, size: CTRL });
    glyph(g, loopGlyph(1.15), { x: CTRL.x + 0.32, y: CTRL.y + 0.32, z: CTRL.h });
    actors.set(id, g);
  };
  loop("ctrl");
  actors.set("xp", app(root, { at: CTRL, size: CTRL }));
  call("reads", point(1.4, 0.6), point(0.4, 0.6));
  const foot = below(CTRL);
  text("name-ctrl", "ctrl", ["ctrlSub"], foot, [-40, 60]);
  text("name-xp", "xp", ["xpSub"], foot, [-40, 60]);
  text("name-plat", "plat", ["platSub"], foot, [10, 60]);
  call("makes-1", point(4.4, -0.8), point(5.4, -2));
  call("makes-2", point(4.8, 0.6), point(5.9, 0.6));
  call("makes-3", point(4.4, 2), point(5.3, 3.4));
  block("secret", SECRET, "secret", "config");
  const policy = resource(root, { kind: "network", at: POLICY, size: SMALL });
  glyph(policy, shieldGlyph(0.8), { x: POLICY.x + 0.25, y: POLICY.y + 0.25, z: POLICY.h });
  actors.set("policy", policy);
  actors.set("cloud", solid(root, { kind: "chip", cls: "cloud", at: DB, h: DB.h, shape: CLOUD, marks: [] }));
  text("name-cloud", "db", ["dbSub"], [DB.x + DB.w * 0.8, DB.y + DB.d * 0.8, 0], [0, 50]);

  // The recipe that Crossplane follows, and the Git repository in front of it all.
  paper("recipe", RECIPE);
  call("feeds", point(3, -3.8), point(3, -2.2));
  text("name-recipe", "recipe", ["recipeSub"], above(RECIPE), [20, -30]);
  actors.set("git", app(root, { at: GIT, size: GIT }));
  call("delivers", point(-1.4, -4.8), point(-1.4, -3.2));
  text("name-git", "git", ["gitSub"], above(GIT), [40, -20]);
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
  }
}

export const scene: SceneScript<PlatformState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<PlatformState>({ view }) };
