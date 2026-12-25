import { app, caption, chip, chipSize, floor, glyph, image, laptop, link, lit, region, resource, server, solid } from "../../../engine/builders";
import { leftOf, rightOf, seen, type Box, type Offset } from "../../../engine/layout";
import { helm, note, slotsGlyph } from "../../../engine/outlines";
import { place, setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 0.8 scene: three systems side by side, drawn as lesson 0.5 draws Borg, with Kubernetes as its badge. Then the
 * companies turn to Kubernetes, as they did in 0.6; one app runs on three products; and Docker's image goes to Kubernetes.
 */
export interface WarsState {
  picture: "three" | "setup" | "added" | "certified" | "after";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  "three-ways": { picture: "three" },
  "cost-of-choice": { picture: "setup" },
  converge: { picture: "added" },
  certified: { picture: "certified" },
  "docker-after": { picture: "after" },
  recap: { picture: "added" },
} satisfies Record<string, WarsState>;

/** The fact: the companies the lesson names that added Kubernetes to what they sell. */
export const facts = (s: WarsState) => [{ id: "added", value: s.picture === "three" || s.picture === "setup" ? 0 : 4 }];

/* ---------------------------------------------------------------- layout (grid tiles) */

const ROW = [-5.6, 0, 5.6] as const;
const PLATE = 0.36;
const APP = { w: 1, d: 1, h: 0.62 };
const SERVERS = ROW.map((r) => seen(r, 3, { w: 2.7, d: 2.7, h: PLATE })) as [Box, Box, Box];
const APPS = ROW.map((r) => seen(r, 2.8, APP, PLATE)) as [Box, Box, Box];
const SYSTEM = { w: 1.8, d: 1.8, h: 0.8 };
const SWARM = seen(ROW[0], -4.4, SYSTEM);
const MESOS = seen(ROW[1], -4.4, SYSTEM);
const WHEEL = helm(2.4);
const PROJECT = seen(0, 0.4, { w: WHEEL.w, d: WHEEL.d, h: 0.4 });
/** Where the badge stands, from the middle: third in the row, or at the end of Docker's line. */
const THIRD = { x: 2.8 - 2.4, y: -2.8 - 2.4, z: 0 };
const LAST = { x: 2.7, y: -2.7, z: 0 };
const HERE = { x: 0, y: 0, z: 0 };
const SHEET = note(1.7);
const SETUPS = ROW.map((r) => seen(r, 1.2, { w: SHEET.w, d: SHEET.d, h: 0.08 })) as [Box, Box, Box];
const WHO = chipSize("identity");
const who = (across: number, down: number): Box => seen(across, down, WHO);
const COMPANIES = [
  ["docker", who(-5, -2.2)],
  ["microsoft", who(5, -2.2)],
  ["mesosphere", who(-5, 3)],
  ["amazon", who(5, 3)],
] as const;
/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const { x, y } = seen(across, down, { w: 0, d: 0, h: 0 });
  return [x, y, 0];
};
const JOINS: Record<(typeof COMPANIES)[number][0], [Pt3, Pt3]> = {
  docker: [point(-4, -1.7), point(-2.3, -0.8)],
  microsoft: [point(4, -1.7), point(2.3, -0.8)],
  mesosphere: [point(-4, 2.6), point(-2.3, 1.8)],
  amazon: [point(4, 2.6), point(2.3, 1.8)],
};
/** On a certified product: the small badge at the back, the app in front. */
const MINI = helm(1.25);
const minis = ROW.map((r) => seen(r - 0.95, 0.6, { w: MINI.w, d: MINI.d, h: 0.2 }, PLATE)) as [Box, Box, Box];
const same = ROW.map((r) => seen(r + 0.95, 0.6, APP, PLATE)) as [Box, Box, Box];
const PRODUCTS = ROW.map((r) => seen(r, 0.8, { w: 2.9, d: 2.9, h: PLATE })) as [Box, Box, Box];

const LAPTOP = seen(-6, 0.4, { w: 3.2, d: 2.8, h: 0.32 });
const IMAGE = seen(0, 0.4, { w: 1.5, d: 1.5, h: 0.2 });

const LABEL_KEYS = ["swarm", "mesos", "kubernetes", "setup", "again", "docker", "microsoft", "mesosphere", "amazon", "onDocker", "onMesosphere", "onMicrosoft", "same", "laptop", "builds", "image", "runs"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  for (const [k, b] of [["swarm", SWARM], ["mesos", MESOS]] as const) {
    const g = resource(root, { kind: "control-plane", cls: "system", at: b, size: b, sticker: { title: label(k), offset: [k === "swarm" ? -26 : -2, -56], anchor: k === "swarm" ? leftOf(b) : [b.x + 0.1, b.y + 0.1, b.h] } });
    glyph(g, slotsGlyph(b.w * 0.6), { x: b.x + b.w * 0.2, y: b.y + b.d * 0.2, z: b.h });
    actors.set(k, g);
  }
  ROW.forEach((r, i) => actors.set(`runs-${i}`, link(root, point(r, -2.1), point(r, -0.1), { style: "call", cls: "link" })));
  SERVERS.forEach((b, i) => actors.set(`server-${i}`, server(root, { at: b, size: b })));
  APPS.forEach((b, i) => actors.set(`app-${i}`, app(root, { at: b, size: APP })));

  SETUPS.forEach((b, i) => {
    if (i === 0) {
      actors.set("setup-0", solid(root, { kind: "chip", cls: "setup", at: b, h: b.h, shape: SHEET, marks: SHEET.marks, sticker: { title: label("setup"), offset: [-30, 60], anchor: [b.x + 0.3, b.y + b.d, b.h] } }));
      return;
    }
    actors.set(`setup-${i}`, region(root, { at: b, size: b, line: "dashed", ...(i === 1 ? { sticker: { title: label("again"), offset: [40, 60] as Offset, anchor: [b.x + b.w, b.y + b.d * 0.8, 0] as Pt3 } } : {}) }));
  });

  for (const [k, b] of COMPANIES) {
    const left = b.x + b.w / 2 < PROJECT.x + PROJECT.w / 2 - 1 && (k === "docker" || k === "mesosphere");
    const up = k === "docker" || k === "microsoft";
    actors.set(`join-${k}`, link(root, ...JOINS[k], { style: "call", cls: "link" }));
    actors.set(`who-${k}`, chip(root, { look: "identity", at: b, sticker: { title: label(k), offset: [left ? -30 : 30, up ? -50 : 50], anchor: left ? leftOf(b) : rightOf(b) } }));
  }

  const names = ["onDocker", "onMesosphere", "onMicrosoft"] as const;
  PRODUCTS.forEach((b, i) => {
    actors.set(`product-${i}`, server(root, { at: b, size: b, sticker: { title: label(names[i]!), offset: i === 1 ? [-50, -70] : [i === 2 ? 20 : -20, 66], anchor: i === 1 ? [b.x + 0.15, b.y + 0.15, PLATE] : [b.x + 1.3, b.y + b.d, PLATE * 0.5] } }));
    const m = minis[i]!;
    actors.set(`mini-${i}`, solid(root, { kind: "chip", cls: "project", at: m, h: m.h, shape: MINI, marks: MINI.marks }));
    actors.set(`same-${i}`, app(root, { at: same[i]!, size: APP }));
  });
  actors.set("name-same", caption(root, { title: label("same"), anchor: rightOf(same[2]!), offset: [0, -70] }));

  actors.set("laptop", laptop(root, { at: LAPTOP, size: LAPTOP, sticker: { title: label("laptop"), sub: [label("builds")], offset: [-20, 70], anchor: [LAPTOP.x + 1.2, LAPTOP.y + LAPTOP.d, LAPTOP.h] } }));
  actors.set("built", link(root, point(-2.7, 0.6), point(-1.7, 0.6), { style: "call", cls: "link" }));
  actors.set("image", image(root, { at: IMAGE, size: IMAGE, sticker: { title: label("image"), offset: [20, -64], anchor: [IMAGE.x + IMAGE.w * 0.9, IMAGE.y + 0.1, 0.7] } }));
  actors.set("started", link(root, point(1.9, 0.6), point(2.9, 0.6), { style: "call", cls: "link" }));

  actors.set("project", solid(root, { kind: "chip", cls: "project", at: PROJECT, h: PROJECT.h, shape: WHEEL, marks: WHEEL.marks }));
  const top = (o: { x: number; y: number }): Pt3 => [PROJECT.x + o.x + PROJECT.w * 0.72, PROJECT.y + o.y + PROJECT.d * 0.1, PROJECT.h];
  actors.set("name-third", caption(root, { title: label("kubernetes"), anchor: top(THIRD), offset: [10, -50] }));
  actors.set("name-middle", caption(root, { title: label("kubernetes"), anchor: top(HERE), offset: [-10, -76] }));
  actors.set("name-last", caption(root, { title: label("kubernetes"), sub: [label("runs")], anchor: top(LAST), offset: [10, -64] }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const each = (id: string) => [0, 1, 2].map((i) => `${id}-${i}`);
const HOLDS: Record<WarsState["picture"], readonly string[]> = {
  three: ["swarm", "mesos", "project", "name-third", ...each("runs"), ...each("server"), ...each("app")],
  setup: ["swarm", "mesos", "project", "name-third", ...each("setup")],
  added: ["project", "name-middle", ...COMPANIES.flatMap(([k]) => [`who-${k}`, `join-${k}`])],
  certified: [...each("product"), ...each("mini"), ...each("same"), "name-same"],
  after: ["laptop", "built", "image", "started", "project", "name-last"],
};
const LIGHTS: Record<WarsState["picture"], readonly string[]> = { three: [], setup: ["setup-0"], added: ["project"], certified: each("same"), after: ["image"] };
const PLACES: Record<WarsState["picture"], { x: number; y: number; z: number }> = { three: THIRD, setup: THIRD, added: HERE, certified: HERE, after: LAST };
const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: WarsState): Record<string, ActorView> {
  const p = s.picture;
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[p].includes(id) ? 1 : 0, lit: LIGHTS[p].includes(id), ...(id === "project" ? { at: PLACES[p] } : {}) }]));
}

function render(actors: Map<string, SVGGElement>, s: WarsState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    if (a.at) place(el, a.at);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<WarsState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<WarsState>({ view }) };
