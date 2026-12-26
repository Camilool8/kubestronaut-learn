import { caption, door, floor, link, lit, resource, solid, stamp } from "../../../engine/builders";
import { seen } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 3.7 scene, on the stage of lesson 3.3: an old file, and the API server with the CronJob that it made. The API
 * server goes up one release and no longer knows the version in the file.
 */
export interface MigrationState {
  picture: "deprecated" | "warning" | "policy" | "removed" | "objects" | "fixed";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  deprecated: { picture: "deprecated" },
  warning: { picture: "warning" },
  policy: { picture: "policy" },
  removed: { picture: "removed" },
  objects: { picture: "objects" },
  fix: { picture: "fixed" },
  recap: { picture: "fixed" },
} satisfies Record<string, MigrationState>;

type Picture = MigrationState["picture"];
const before = (p: Picture) => p === "deprecated" || p === "warning" || p === "policy";
/** The fact: the versions of CronJob that the cluster knows. */
export const facts = (s: MigrationState) => [{ id: "served", value: before(s.picture) ? 2 : 1 }];
/** Line 1 of the manifest once it is fixed. */
export const codeLines = (s: MigrationState): Record<number, string> => (s.picture === "fixed" ? { 1: "apiVersion: batch/v1" } : {});

/* ---------------------------------------------------------------- layout (grid tiles) */

const API = seen(2.4, 0, { w: 3.1, d: 2.9, h: 1.1 });
const CARD = seen(2.4, 0, { w: 1.8, d: 1.8, h: 0.3 }, API.h);
const FILE = note(2.3);
const FILE_AT = seen(-4.8, 0, { w: FILE.w, d: FILE.d, h: 0.1 });

/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const { x, y } = seen(across, down, { w: 0, d: 0, h: 0 });
  return [x, y, 0];
};

const LABEL_KEYS = ["file", "old", "new", "api", "r24", "r25", "both", "one", "report", "asV1", "warning", "refused"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  actors.set("send", link(root, point(-2.5, 0), point(-0.9, 0), { style: "call", cls: "link" }));
  actors.set("file", solid(root, { kind: "chip", cls: "chip", at: FILE_AT, h: 0.1, shape: FILE, marks: FILE.marks }));
  for (const k of ["old", "new"] as const) {
    actors.set(`says-${k}`, caption(root, { title: label("file"), sub: [label(k)], anchor: [FILE_AT.x + 0.2, FILE_AT.y + 0.5, 0.1], offset: [-10, -80] }));
  }

  const api = resource(root, { kind: "control-plane", at: API, size: API });
  door(api, { at: API, d: API.d, x: API.w * 0.33, w: API.w * 0.36, h: API.h * 0.66 });
  actors.set("api", api);
  for (const [id, release, knows] of [["api-24", "r24", "both"], ["api-25", "r25", "one"]] as const) {
    actors.set(id, caption(root, { title: label("api"), sub: [label(release), label(knows)], anchor: [API.x + API.w, API.y + API.d * 0.6, 0.3], offset: [10, 84] }));
  }
  actors.set("card", resource(root, { kind: "controller", cls: "controller card", at: CARD, size: CARD, icon: "cronjob" }));
  const top: Pt3 = [CARD.x + 0.1, CARD.y + 0.1, CARD.z + CARD.h];
  actors.set("name-card", caption(root, { title: label("report"), anchor: top, offset: [20, -80] }));
  actors.set("read-card", caption(root, { title: label("report"), sub: [label("asV1")], anchor: top, offset: [20, -80] }));
  actors.set("warning", stamp(root, { at: point(-2.2, 2.5), text: label("warning") }));
  actors.set("refused", stamp(root, { at: point(-2.2, 2.5), text: label("refused") }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const BASE = ["file", "api", "card"];
const HOLDS: Record<Picture, readonly string[]> = {
  deprecated: [...BASE, "says-old", "send", "api-24", "name-card"],
  warning: [...BASE, "says-old", "send", "api-24", "name-card", "warning"],
  policy: [...BASE, "says-old", "api-24", "name-card"],
  removed: [...BASE, "says-old", "send", "api-25", "name-card", "refused"],
  objects: [...BASE, "says-old", "api-25", "read-card"],
  fixed: [...BASE, "says-new", "send", "api-25", "read-card"],
};
const LIGHTS: Record<Picture, string> = { deprecated: "file", warning: "file", policy: "api", removed: "api", objects: "card", fixed: "file" };
const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: MigrationState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: MigrationState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<MigrationState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<MigrationState>({ view }) };
