import { caption, door, floor, glyph, link, lit, resource, solid } from "../../../engine/builders";
import { leftOf, rightOf, seen } from "../../../engine/layout";
import { loopGlyph, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 3.1 scene: a sheet, web.yaml, becomes an object on the API server, the amber card of lesson 2.2. You write its
 * spec from one side and a controller writes its status from the other; two numbers say whether your change was seen.
 */
export interface ObjectState {
  picture: "object" | "parts" | "stored" | "halves" | "changed" | "seen" | "whole";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  object: { picture: "object" },
  parts: { picture: "parts" },
  stored: { picture: "stored" },
  halves: { picture: "halves" },
  generation: { picture: "changed" },
  seen: { picture: "seen" },
  recap: { picture: "whole" },
} satisfies Record<string, ObjectState>;

type Picture = ObjectState["picture"];
const five = (p: Picture) => p === "changed" || p === "seen" || p === "whole";
/** The facts: the generation of the spec, and the one that the controller has seen. */
export const facts = ({ picture: p }: ObjectState) => [
  { id: "gen", value: five(p) ? 2 : 1 },
  { id: "seen", value: p === "seen" || p === "whole" ? 2 : 1 },
];
/** Line 6 of the manifest once you ask for five. */
export const codeLines = (s: ObjectState): Record<number, string> => (five(s.picture) ? { 6: "  replicas: 5" } : {});

/* ---------------------------------------------------------------- layout (grid tiles) */

const API = seen(0, 0, { w: 2.9, d: 2.7, h: 1.1 });
const CARD = seen(0, 0, { w: 1.7, d: 1.7, h: 0.3 }, API.h);
const CTRL = seen(6.4, 0, { w: 1.9, d: 1.9, h: 0.7 });

/** A sheet `k` tiles large, with as many lines of writing as it is given lengths. */
function sheet(k: number, lengths: readonly number[]) {
  const s = note(k);
  const [top, gap] = [0.4 * k, (0.58 * k) / lengths.length];
  const t = Math.min(0.07 * k, 0.16);
  const lines = lengths.map((l, i): [number, number][] => {
    const y = top + i * gap;
    return [[0.14 * k, y], [l * k, y], [l * k, y + t], [0.14 * k, y + t]];
  });
  return { ...s, marks: [...s.marks.slice(0, 2), ...lines], lines };
}
const FILE = sheet(2, [0.6, 0.72, 0.5]);
const FILE_AT = seen(-6.2, 0, { w: FILE.w, d: FILE.d, h: 0.1 });
const BIG = sheet(5.4, [0.66, 0.56, 0.7, 0.6]);
const BIG_AT = seen(0, 0, { w: BIG.w, d: BIG.d, h: 0.12 });
const OBJECT = sheet(3.8, [0.6, 0.72, 0.5, 0.66, 0.72, 0.56]);
const OBJECT_AT = seen(2.6, 0, { w: OBJECT.w, d: OBJECT.d, h: 0.12 });

/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const { x, y } = seen(across, down, { w: 0, d: 0, h: 0 });
  return [x, y, 0];
};

const LABEL_KEYS = [
  "file", "yours", "api", "deploy", "spec", "status", "gen", "seen", "controller", "theirs", "apiVersion", "kind", "metadata", "specPart", "object", "uid", "created", "defaults",
] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey, n = 0) => (labels[k] ?? "").replace("{n}", String(n));
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  const paper = (at: typeof FILE_AT, s: typeof FILE) => solid(root, { kind: "chip", cls: "chip", at, h: at.h, shape: s, marks: s.marks });
  actors.set("send", link(root, point(-4.2, 0), point(-3.1, 0), { style: "call", cls: "link" }));
  actors.set("report", link(root, point(4.4, 0), point(3.1, 0), { style: "call", cls: "link" }));
  actors.set("file", paper(FILE_AT, FILE));
  const fileTop: Pt3 = [FILE_AT.x + 0.2, FILE_AT.y + 0.5, 0.1];
  actors.set("name-file", caption(root, { title: label("file"), anchor: fileTop, offset: [-20, -70] }));
  actors.set("name-yours", caption(root, { title: label("file"), sub: [label("yours")], anchor: fileTop, offset: [-20, -70] }));

  const api = resource(root, { kind: "control-plane", at: API, size: API, sticker: { title: label("api"), offset: [-20, 84], anchor: [API.x + API.w * 0.7, API.y + API.d, 0.2] } });
  door(api, { at: API, d: API.d, x: API.w * 0.33, w: API.w * 0.36, h: API.h * 0.66 });
  actors.set("api", api);
  actors.set("card", resource(root, { kind: "controller", cls: "controller card", at: CARD, size: CARD, icon: "deploy" }));
  const says = (id: string, sub: string[]) => actors.set(id, caption(root, { title: label("deploy"), ...(sub.length ? { sub } : {}), anchor: [CARD.x + 0.1, CARD.y + 0.1, CARD.z + CARD.h], offset: [0, -76] }));
  says("name-card", []);
  says("says-halves", [label("spec", 3), label("status", 3)]);
  says("says-changed", [label("gen", 2), label("seen", 1)]);
  says("says-seen", [label("gen", 2), label("seen", 2)]);
  says("says-whole", [label("spec", 5), label("status", 5)]);

  const ctrl = resource(root, { kind: "control-plane", at: CTRL, size: CTRL });
  glyph(ctrl, loopGlyph(CTRL.w * 0.74), { x: CTRL.x + CTRL.w * 0.13, y: CTRL.y + CTRL.d * 0.13, z: CTRL.h });
  actors.set("ctrl", ctrl);
  actors.set("name-ctrl", caption(root, { title: label("controller"), anchor: rightOf(CTRL), offset: [20, 80] }));
  actors.set("name-theirs", caption(root, { title: label("controller"), sub: [label("theirs")], anchor: rightOf(CTRL), offset: [20, 80] }));

  // The sheet from close up: a name beside each of its four lines, at the edge, since a white line cannot be seen on it.
  actors.set("big", paper(BIG_AT, BIG));
  (["apiVersion", "kind", "metadata", "specPart"] as const).forEach((k, i) => {
    const y = BIG.lines[i]![0]![1];
    const right = i % 2 === 1;
    actors.set(`part-${i}`, caption(root, { title: label(k), anchor: [BIG_AT.x + (right ? BIG_AT.w : 0), BIG_AT.y + y + 0.08, BIG_AT.h], offset: right ? [60, i === 1 ? -36 : 44] : [-60, i ? 40 : -40] }));
  });

  // The file, and the longer object that the cluster keeps.
  actors.set("grow", link(root, point(-4.2, 0), point(-1.9, 0), { style: "call", cls: "link" }));
  actors.set("long", paper(OBJECT_AT, OBJECT));
  actors.set("name-long", caption(root, { title: label("object"), sub: [label("uid"), label("created"), label("defaults")], anchor: leftOf({ ...OBJECT_AT, x: OBJECT_AT.x + 2.4, y: OBJECT_AT.y - 2.4 }), offset: [70, -60] }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const BASE = ["file", "api", "card"];
const HOLDS: Record<Picture, readonly string[]> = {
  object: [...BASE, "send", "name-file", "name-card"],
  parts: ["big", "part-0", "part-1", "part-2", "part-3"],
  stored: ["file", "name-file", "grow", "long", "name-long"],
  halves: [...BASE, "send", "name-yours", "says-halves", "ctrl", "name-theirs", "report"],
  changed: [...BASE, "send", "name-file", "says-changed", "ctrl", "name-ctrl"],
  seen: [...BASE, "name-file", "says-seen", "ctrl", "name-ctrl", "report"],
  whole: [...BASE, "send", "name-yours", "says-whole", "ctrl", "name-theirs", "report"],
};
const LIGHTS: Record<Picture, readonly string[]> = { object: ["card"], parts: [], stored: ["long"], halves: ["card"], changed: ["file"], seen: ["ctrl"], whole: ["card"] };
const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: ObjectState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture].includes(id) }]));
}

function render(actors: Map<string, SVGGElement>, s: ObjectState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<ObjectState> = {
  labelKeys: LABEL_KEYS, labelParams: { spec: ["n"], status: ["n"], gen: ["n"], seen: ["n"] }, build, render, view, ...pictures<ObjectState>({ view }),
};
