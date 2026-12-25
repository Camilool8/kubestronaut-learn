import { app, caption, door, floor, link, lit, resource, solid, stamp } from "../../../engine/builders";
import { leftOf, rightOf, seen } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 3.3 scene, on the stage of lesson 3.1: you on the left, with a command and then a file; the API server with
 * Deployment web in the middle; and on the right someone else, who changes the same object.
 */
export interface ApplyState {
  picture: "order" | "file" | "difference" | "second" | "managers" | "conflict" | "left" | "whole";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  order: { picture: "order" },
  apply: { picture: "file" },
  difference: { picture: "difference" },
  second: { picture: "second" },
  managers: { picture: "managers" },
  conflict: { picture: "conflict" },
  "ways-out": { picture: "left" },
  recap: { picture: "whole" },
} satisfies Record<string, ApplyState>;

type Picture = ApplyState["picture"];
const early = (p: Picture) => p === "order" || p === "file" || p === "difference";
/** The fact: the copies that the object in the cluster asks for. */
export const facts = (s: ApplyState) => [{ id: "live", value: early(s.picture) ? 3 : 5 }];
/** The manifest: a new image from the third picture on, and no replicas line once you leave that field to the other side. */
export const codeLines = ({ picture: p }: ApplyState): Record<number, string> => {
  const lines: Record<number, string> = {};
  if (p !== "order" && p !== "file") lines[17] = "        image: nginx:1.28";
  if (p === "left" || p === "whole") lines[6] = "  # replicas: set by someone else";
  return lines;
};

/* ---------------------------------------------------------------- layout (grid tiles) */

const API = seen(0, 0, { w: 2.9, d: 2.7, h: 1.1 });
const CARD = seen(0, 0, { w: 1.7, d: 1.7, h: 0.3 }, API.h);
const YOU = seen(-6.2, 0, { w: 1.7, d: 1.7, h: 0.8 });
const OTHER = seen(6.2, 0, { w: 1.7, d: 1.7, h: 0.8 });
const FILE = note(2);
const FILE_AT = seen(-6.2, 0, { w: FILE.w, d: FILE.d, h: 0.1 });

/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const { x, y } = seen(across, down, { w: 0, d: 0, h: 0 });
  return [x, y, 0];
};

const LABEL_KEYS = [
  "kubectl", "order", "file", "file3", "fileNew", "fileNone", "api", "deploy", "live3", "live5", "image", "byYou", "byOther", "other", "scale", "conflict",
] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  actors.set("send", link(root, point(-4.2, 0), point(-3.1, 0), { style: "call", cls: "link" }));
  actors.set("change", link(root, point(4.2, 0), point(3.1, 0), { style: "call", cls: "link" }));
  actors.set("kubectl", app(root, { at: YOU, size: YOU, sticker: { title: label("kubectl"), sub: [label("order")], anchor: leftOf(YOU), offset: [-10, -76] } }));
  actors.set("file", solid(root, { kind: "chip", cls: "chip", at: FILE_AT, h: 0.1, shape: FILE, marks: FILE.marks }));
  for (const k of ["file3", "fileNew", "fileNone"] as const) {
    actors.set(k, caption(root, { title: label("file"), sub: [label(k)], anchor: [FILE_AT.x + 0.2, FILE_AT.y + 0.5, 0.1], offset: [-20, -76] }));
  }

  const api = resource(root, { kind: "control-plane", at: API, size: API, sticker: { title: label("api"), offset: [-20, 84], anchor: [API.x + API.w * 0.7, API.y + API.d, 0.2] } });
  door(api, { at: API, d: API.d, x: API.w * 0.33, w: API.w * 0.36, h: API.h * 0.66 });
  actors.set("api", api);
  actors.set("card", resource(root, { kind: "controller", cls: "controller card", at: CARD, size: CARD, icon: "deploy" }));
  const says = (id: string, ...sub: LabelKey[]) => actors.set(id, caption(root, { title: label("deploy"), sub: sub.map(label), anchor: [CARD.x + 0.1, CARD.y + 0.1, CARD.z + CARD.h], offset: [0, -76] }));
  says("says-3", "live3");
  says("says-image", "live3", "image");
  says("says-5", "live5");
  says("says-who", "byYou", "byOther");

  actors.set("other", app(root, { at: OTHER, size: OTHER, sticker: { title: label("other"), sub: [label("scale")], anchor: rightOf(OTHER), offset: [20, 76] } }));
  actors.set("conflict", stamp(root, { at: point(-4.4, 2.9), text: label("conflict") }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const BASE = ["api", "card"];
const HOLDS: Record<Picture, readonly string[]> = {
  order: [...BASE, "kubectl", "send", "says-3"],
  file: [...BASE, "file", "file3", "send", "says-3"],
  difference: [...BASE, "file", "fileNew", "send", "says-image"],
  second: [...BASE, "file", "file3", "other", "change", "says-5"],
  managers: [...BASE, "file", "file3", "other", "says-who"],
  conflict: [...BASE, "file", "file3", "send", "other", "says-5", "conflict"],
  left: [...BASE, "file", "fileNone", "send", "other", "says-5"],
  whole: [...BASE, "file", "fileNone", "send", "other", "change", "says-5"],
};
const LIGHTS: Record<Picture, readonly string[]> = { order: ["kubectl"], file: ["file"], difference: ["file"], second: ["other"], managers: ["api"], conflict: ["file"], left: ["file"], whole: ["card"] };
const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: ApplyState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture].includes(id) }]));
}

function render(actors: Map<string, SVGGElement>, s: ApplyState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<ApplyState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<ApplyState>({ view }) };
