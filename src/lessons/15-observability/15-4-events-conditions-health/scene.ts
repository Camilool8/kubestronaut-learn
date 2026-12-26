import { caption, floor, glyph, lit, pod, podStatus, resource, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import type { IconId } from "../../../engine/shapes";
import { disc, note, tickGlyph } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 15.4 scene: a Pod on the left. At the top, its events: one sheet for each thing that happened.
 * Below, its conditions: one round lamp for each question, with a tick when the answer is yes.
 */
export interface TellState {
  picture: "events" | "warning" | "hour" | "lamps" | "notready" | "others" | "both";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  events: { picture: "events" },
  warnings: { picture: "warning" },
  hour: { picture: "hour" },
  conditions: { picture: "lamps" },
  ready: { picture: "notready" },
  others: { picture: "others" },
  recap: { picture: "both" },
} satisfies Record<string, TellState>;

type Picture = TellState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  events: ["pod-web", "event-1", "event-2", "event-3", "event-4", "name-pod", "name-e1", "name-e4"],
  warning: ["pod-slow", "event-1", "event-2", "event-3", "event-4", "event-5", "name-warn"],
  hour: ["pod-web", "old-1", "old-2", "old-3", "old-4", "old-5", "name-hour"],
  lamps: ["pod-web", "lamp-1", "lamp-2", "lamp-3", "lamp-4", "name-c1", "name-c4"],
  notready: ["pod-slow", "lamp-1", "lamp-2", "off-3", "off-4", "name-run", "name-no"],
  others: ["web", "lamp-1", "lamp-2", "name-dep", "name-avail"],
  both: ["pod-web", "event-1", "event-2", "event-3", "event-4", "lamp-1", "lamp-2", "lamp-3", "lamp-4", "name-ev", "name-co"],
};
const LIGHTS: Record<Picture, string> = { events: "event-4", warning: "event-5", hour: "old-1", lamps: "lamp-4", notready: "off-4", others: "lamp-1", both: "pod-web" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.15);
const POD = seen(-5.4, 0.2, { w: 1.7, d: 1.9, h: 1.6 });
const WEB = seen(-5.4, 0.2, { w: 1.8, d: 1.8, h: 0.8 });
const SHEETS = [0, 1, 2, 3, 4].map((i) => seen(-2 + i * 2.1, -1.8, { w: PAPER.w, d: PAPER.d, h: 0.1 }));
const LAMP = 1.1;
const LAMPS = [0, 1, 2, 3].map((i) => seen(-2 + i * 2.5, 1.8, { w: LAMP, d: LAMP, h: 0.25 }));

const LABEL_KEYS = ["pod", "e1", "e4", "warn", "warnSub", "hour", "hourSub", "c1", "c4", "c4Sub", "no", "noSub", "run", "runSub", "dep", "avail", "availSub", "ev", "evSub", "co", "coSub"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });
  const text = (id: string, title: LabelKey, sub: LabelKey[], anchor: Pt3, offset: Offset) => actors.set(id, caption(root, { title: label(title), ...(sub.length ? { sub: sub.map(label) } : {}), anchor, offset }));
  const above = (b: Box): Pt3 => [b.x + 0.1, b.y + 0.1, b.z + b.h];
  const below = (b: Box): Pt3 => [b.x + b.w - 0.1, b.y + b.d - 0.1, b.z];
  const make = (id: string, b: Box) => actors.set(`pod-${id}`, pod(root, { kind: "pod", at: b, size: b, id }));
  const gone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "ghost", at: b, size: b }));
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  const block = (id: string, b: Box, icon: IconId, kind: "controller" | "network" | "config" = "controller") => actors.set(id, resource(root, { kind, at: b, size: b, icon }));
  make("web", POD);
  make("slow", POD);
  block("web", WEB, "deploy");
  text("name-pod", "pod", [], above(POD), [-10, -40]);
  text("name-run", "run", ["runSub"], above(POD), [-10, -50]);
  text("name-dep", "dep", [], above(WEB), [-10, -50]);

  // Events: a sheet for each thing that happened.
  SHEETS.forEach((b, i) => {
    paper(`event-${i + 1}`, b);
    gone(`old-${i + 1}`, b);
  });
  text("name-e1", "e1", [], above(SHEETS[0]!), [0, -40]);
  text("name-e4", "e4", [], above(SHEETS[3]!), [10, -40]);
  text("name-warn", "warn", ["warnSub"], above(SHEETS[4]!), [-20, -50]);
  text("name-hour", "hour", ["hourSub"], above(SHEETS[2]!), [0, -50]);
  text("name-ev", "ev", ["evSub"], above(SHEETS[1]!), [0, -50]);

  // Conditions: a lamp for each question.
  LAMPS.forEach((b, i) => {
    const lamp = solid(root, { kind: "config", cls: "lamp", at: b, h: b.h, shape: { ring: disc(LAMP), w: LAMP, d: LAMP } });
    glyph(lamp, tickGlyph(LAMP * 0.6), { x: b.x + LAMP * 0.2, y: b.y + LAMP * 0.2, z: b.h });
    actors.set(`lamp-${i + 1}`, lamp);
    if (i > 1) actors.set(`off-${i + 1}`, solid(root, { kind: "ghost", cls: "lamp", at: b, h: b.h, shape: { ring: disc(LAMP), w: LAMP, d: LAMP } }));
  });
  text("name-c1", "c1", [], below(LAMPS[0]!), [-10, 50]);
  text("name-c4", "c4", ["c4Sub"], below(LAMPS[3]!), [0, 50]);
  text("name-no", "no", ["noSub"], below(LAMPS[3]!), [0, 50]);
  text("name-avail", "avail", ["availSub"], below(LAMPS[0]!), [0, 50]);
  text("name-co", "co", ["coSub"], below(LAMPS[1]!), [0, 50]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: TellState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: TellState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, id === "pod-slow" ? "starting" : "ready");
  }
}

export const scene: SceneScript<TellState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<TellState>({ view }) };
