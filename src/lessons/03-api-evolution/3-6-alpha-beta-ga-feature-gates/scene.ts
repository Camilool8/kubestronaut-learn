import { caption, floor, glyph, lit, resource, timeline, timelineTo } from "../../../engine/builders";
import { seen } from "../../../engine/layout";
import { switchGlyph } from "../../../engine/outlines";
import { place, setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 3.6 scene: a timeline with three points, alpha, beta and stable. A new feature, a block with its feature gate
 * as a switch on top, goes from one to the next.
 */
export interface StageState {
  picture: "stages" | "alpha" | "beta" | "stable" | "names" | "gates" | "whole";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  stages: { picture: "stages" },
  alpha: { picture: "alpha" },
  beta: { picture: "beta" },
  stable: { picture: "stable" },
  names: { picture: "names" },
  gates: { picture: "gates" },
  recap: { picture: "whole" },
} satisfies Record<string, StageState>;

type Picture = StageState["picture"];
const STAGE: Record<Picture, 0 | 1 | 2 | 3> = { stages: 0, alpha: 1, beta: 2, stable: 3, names: 3, gates: 2, whole: 3 };
/** The fact: the stages that the feature has reached. */
export const facts = (s: StageState) => [{ id: "stage", value: STAGE[s.picture] }];

/* ---------------------------------------------------------------- layout (grid tiles) */

const BAR = seen(0, 0.4, { w: 9.4, d: 0.34, h: 0.1 });
const STOPS = [1.3, 4.7, 8.1] as const;
const CUBE = { w: 1.7, d: 1.7, h: 0.8 };
/** The feature's place at a stage: behind the point, so that the point and its name stay in view. */
const cubeAt = (i: number) => ({ x: BAR.x + STOPS[i]! - CUBE.w / 2, y: BAR.y - CUBE.d - 0.5, z: 0 });
const NAMES = ["alpha", "beta", "stable"] as const;
const VERSIONS = ["vAlpha", "vBeta", "vStable"] as const;

const LABEL_KEYS = [...NAMES, ...VERSIONS, "feature", "featureA", "featureB", "off", "on", "always"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  actors.set("bar", timeline(root, { at: BAR, length: BAR.w, stops: STOPS.map((x) => ({ x })) }));
  NAMES.forEach((k, i) => {
    const anchor: Pt3 = [BAR.x + STOPS[i]!, BAR.y + 0.62, 0];
    const offset: [number, number] = [-30, 64];
    actors.set(`name-${i}`, caption(root, { title: label(k), anchor, offset }));
    actors.set(`version-${i}`, caption(root, { title: label(k), sub: [label(VERSIONS[i]!)], anchor, offset }));
  });

  const block = (id: string, i: number, on: boolean, says: LabelKey) => {
    const at = cubeAt(i);
    const g = resource(root, { kind: "control-plane", at, size: CUBE });
    glyph(g, switchGlyph(CUBE.w * 0.66, on), { x: at.x + CUBE.w * 0.17, y: at.y + CUBE.d * 0.17, z: CUBE.h });
    actors.set(id, g);
    actors.set(`says-${id}`, caption(root, { title: label("feature"), sub: [label(says)], anchor: [at.x + 0.15, at.y + 0.15, CUBE.h], offset: [10, -76] }));
  };
  // Two features side by side need names of their own.
  (["featureA", "featureB"] as const).forEach((k, i) => {
    const at = cubeAt(i);
    actors.set(k, caption(root, { title: label(k), sub: [label(i ? "on" : "off")], anchor: [at.x + 0.15, at.y + 0.15, CUBE.h], offset: [10, -76] }));
  });
  block("off", 0, false, "off");
  block("on", 1, true, "on");
  block("always", 2, true, "always");
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const HOLDS: Record<Picture, readonly string[]> = {
  stages: ["bar", "name-0", "name-1", "name-2"],
  alpha: ["bar", "name-0", "name-1", "name-2", "off", "says-off"],
  beta: ["bar", "name-0", "name-1", "name-2", "on", "says-on"],
  stable: ["bar", "name-0", "name-1", "name-2", "always", "says-always"],
  names: ["bar", "version-0", "version-1", "version-2"],
  gates: ["bar", "name-0", "name-1", "name-2", "off", "featureA", "on", "featureB"],
  whole: ["bar", "name-0", "name-1", "name-2", "always", "says-always"],
};
const LIGHTS: Partial<Record<Picture, string>> = { alpha: "off", beta: "on", stable: "always", whole: "always" };
const ACTORS = [...new Set(Object.values(HOLDS).flat())];
const HOME = { x: 0, y: 0, z: 0 };
/** A block arrives from the stage before it, along the bar. */
const BEFORE = { x: STOPS[0] - STOPS[1], y: 0, z: 0 };
const moves = (id: string, p: Picture) => (id === "on" ? { at: STAGE[p] < 2 ? BEFORE : HOME } : id === "always" ? { at: STAGE[p] < 3 ? BEFORE : HOME } : {});

function view(s: StageState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id, ...moves(id, s.picture) }]));
}

function render(actors: Map<string, SVGGElement>, s: StageState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (a.at) place(el, a.at);
  }
  const bar = actors.get("bar");
  if (bar) timelineTo(bar, STAGE[s.picture]);
}

export const scene: SceneScript<StageState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<StageState>({ view }) };
