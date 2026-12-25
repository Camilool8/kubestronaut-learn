import { app, caption, card, chip, floor, image, imageLayer, imageLayers, link, lit, resource, rim } from "../../../engine/builders";
import { leftOf, rightOf, seen, type Box, type Offset } from "../../../engine/layout";
import { DIM_OPACITY } from "../../../engine/motion";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 1.3 scene: an image seen open, a teal tray (as an open Pod is a tray) with the programs that ship in it. One tray
 * with everything, then two with only the app carried across, then the last one alone. The closing steps go back to the
 * closed image of three layers.
 */
export interface BuildState {
  picture: "one" | "two" | "minimal" | "user" | "rebuild" | "buildpacks";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  "one-stage": { picture: "one" },
  "two-stages": { picture: "two" },
  minimal: { picture: "minimal" },
  "non-root": { picture: "user" },
  rebuild: { picture: "rebuild" },
  buildpacks: { picture: "buildpacks" },
  recap: { picture: "user" },
} satisfies Record<string, BuildState>;

type Picture = BuildState["picture"];
const EXTRAS: Partial<Record<Picture, number>> = { one: 3, two: 2 };
/** The fact: the programs in the image you ship that the app does not need. */
export const facts = (s: BuildState) => [{ id: "extras", value: EXTRAS[s.picture] ?? 0 }];

/* ---------------------------------------------------------------- layout (grid tiles) */

/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const { x, y } = seen(across, down, { w: 0, d: 0, h: 0 });
  return [x, y, 0.1];
};

const TRAY = { w: 3.8, d: 3.8, h: 0.34 };
const PROGRAM = { w: 1.2, d: 1.2, h: 0.68 };
const ONE = seen(0, 0.4, TRAY);
const FIRST = seen(-4.3, 0.4, TRAY);
const FINAL = seen(4.3, 0.4, TRAY);
/** Four places on a tray: back, right, left, front. */
const PLACES = [[0.5, 0.5], [2.1, 0.5], [0.5, 2.1], [2.1, 2.1]] as const;
const on = (t: Box, i: number): Box => ({ x: t.x + PLACES[i]![0], y: t.y + PLACES[i]![1], z: t.h, ...PROGRAM });
const PROGRAMS = ["app", "compiler", "packages", "shell"] as const;
/** The app alone in the middle of the tray, and who it runs as beside it. */
const ALONE: Box = { x: ONE.x + 0.55, y: ONE.y + 1.3, z: ONE.h, ...PROGRAM };
const WHO = { x: ONE.x + 2.2, y: ONE.y + 1.35, z: ONE.h };

const TILE = { w: 2.2, d: 2.2, h: 0.28 };
const BEFORE = imageLayers(seen(-3.4, 1, TILE), TILE, 0.1);
const AFTER = imageLayers(seen(3.4, 1, TILE), TILE, 0.1);
const SOURCE = seen(-5, 0.6, { w: 1, d: 1, h: 0.1 });
const PACK = seen(0, 0.6, { w: 1.7, d: 1.7, h: 0.9 });
const BUILT = seen(5, 0.6, { w: 1.8, d: 1.8, h: 0.24 });

const LABEL_KEYS = ["image", "inside", "firstStage", "final", "app", "compiler", "packages", "shell", "user", "lastMonth", "today", "source", "buildpacks"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  const under = (t: Box): Pt3 => [t.x + 0.6, t.y + t.d, t.h];
  const tray = (t: Box, title?: LabelKey) => {
    const g = resource(root, { kind: "storage", at: t, size: TRAY, cls: "open-image", ...(title ? { sticker: { title: label(title), offset: [-40, 60], anchor: under(t) } } : {}) });
    rim(g, t);
    return g;
  };
  const OFFSETS: Offset[] = [[-30, -80], [50, -50], [-50, -40], [40, 60]];
  const programs = (name: string, t: Box, which: readonly number[], named: boolean) => {
    for (const i of which) {
      const b = on(t, i);
      const anchor = i === 0 ? ([b.x + 0.12, b.y + 0.12, b.z + b.h] as Pt3) : i === 2 ? leftOf(b) : rightOf(b);
      actors.set(`${name}-${PROGRAMS[i]}`, app(root, { at: b, size: PROGRAM, ...(named ? { sticker: { title: label(PROGRAMS[i]!), offset: OFFSETS[i]!, anchor } } : {}) }));
    }
  };
  actors.set("tray-one", tray(ONE, "inside"));
  programs("one", ONE, [0, 1, 2, 3], true);

  actors.set("tray-first", tray(FIRST));
  actors.set("name-first", caption(root, { title: label("firstStage"), anchor: under(FIRST), offset: [-40, 60] }));
  programs("first", FIRST, [0, 1, 2, 3], false);
  actors.set("copy", link(root, point(-0.9, 0.4), point(0.7, 0.4), { style: "call", cls: "link" }));
  actors.set("tray-final", tray(FINAL, "final"));
  programs("final", FINAL, [0, 2, 3], true);

  actors.set("tray-small", tray(ONE, "final"));
  actors.set("alone", app(root, { at: ALONE, size: PROGRAM, sticker: { title: label("app"), offset: [-40, -70], anchor: leftOf(ALONE) } }));
  actors.set("who", chip(root, { look: "identity", at: WHO }));
  actors.set("name-user", caption(root, { title: label("user"), anchor: [WHO.x + 0.9, WHO.y + 0.2, ONE.h + 0.1], offset: [50, -50] }));

  // The closed image again: last month's, and today's on a new base.
  BEFORE.forEach((b, i) => actors.set(`before-${i}`, imageLayer(root, { at: b, size: b, top: i === 2 })));
  AFTER.forEach((b, i) => actors.set(`after-${i}`, imageLayer(root, { at: b, size: b, top: i === 2 })));
  actors.set("name-before", caption(root, { title: label("lastMonth"), anchor: leftOf(BEFORE[2]!), offset: [-30, -60] }));
  actors.set("name-after", caption(root, { title: label("today"), anchor: rightOf(AFTER[2]!), offset: [30, -60] }));
  actors.set("again", link(root, point(-0.9, 0.8), point(0.9, 0.8), { style: "call", cls: "link" }));

  actors.set("source", card(root, { sign: "files", at: SOURCE, sticker: { title: label("source"), offset: [-20, 60], anchor: leftOf(SOURCE) } }));
  actors.set("reads", link(root, point(-3.7, 0.7), point(-2, 0.7), { style: "call", cls: "link" }));
  actors.set("pack", app(root, { at: PACK, size: PACK, sticker: { title: label("buildpacks"), offset: [-30, -80], anchor: leftOf(PACK) } }));
  actors.set("builds", link(root, point(1.9, 0.7), point(3, 0.7), { style: "call", cls: "link" }));
  actors.set("built", image(root, { at: BUILT, size: BUILT, gap: 0.08, sticker: { title: label("image"), offset: [30, -60], anchor: rightOf({ ...BUILT, h: 0.88 }) } }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const HOLDS: Record<Picture, readonly string[]> = {
  one: ["tray-one", "one-app", "one-compiler", "one-packages", "one-shell"],
  two: ["tray-first", "name-first", "first-app", "first-compiler", "first-packages", "first-shell", "copy", "tray-final", "final-app", "final-packages", "final-shell"],
  minimal: ["tray-small", "alone"],
  user: ["tray-small", "alone", "who", "name-user"],
  rebuild: ["before-0", "before-1", "before-2", "after-0", "after-1", "after-2", "again", "name-before", "name-after"],
  buildpacks: ["source", "reads", "pack", "builds", "built"],
};
/** The first stage is not shipped: all of it but the app steps back. */
const BACK: Partial<Record<Picture, readonly string[]>> = {
  two: ["tray-first", "first-compiler", "first-packages", "first-shell"],
  rebuild: ["before-0", "before-1", "before-2"],
};
const LIGHTS: Record<Picture, readonly string[]> = {
  one: ["one-compiler", "one-packages", "one-shell"],
  two: ["final-app"],
  minimal: ["alone"],
  user: ["who"],
  rebuild: ["after-0"],
  buildpacks: ["pack"],
};
const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: BuildState): Record<string, ActorView> {
  const p = s.picture;
  const o = (id: string) => (!HOLDS[p].includes(id) ? 0 : BACK[p]?.includes(id) ? DIM_OPACITY : 1);
  return Object.fromEntries(ACTORS.map((id) => [id, { o: o(id), lit: LIGHTS[p].includes(id) }]));
}

function render(actors: Map<string, SVGGElement>, s: BuildState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<BuildState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<BuildState>({ view }) };
