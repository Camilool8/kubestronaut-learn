import { app, caption, door, floor, glyph, lit, resource, solid } from "../../../engine/builders";
import { leftOf, seen, type Box, type Offset } from "../../../engine/layout";
import { disc, note, tickGlyph } from "../../../engine/outlines";
import { svgEl } from "../../../engine/shapes";
import { place, setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 3.5 scene: the API server drawn long, with its four checks as stations on it. The sheet that kubectl sends
 * goes from one to the next, each station it leaves gets a tick, and the sheet ends on etcd.
 */
export interface PathState {
  /** Where the sheet is: 0 beside kubectl, 1 to 4 on a station, 5 on etcd. */
  at: 0 | 1 | 2 | 3 | 4 | 5;
  /** Whether all the stations are named at once. */
  all: boolean;
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  request: { at: 0, all: false },
  authentication: { at: 1, all: false },
  authorization: { at: 2, all: false },
  admission: { at: 3, all: false },
  validation: { at: 4, all: false },
  stored: { at: 5, all: false },
  recap: { at: 5, all: true },
} satisfies Record<string, PathState>;

/** The fact: the checks behind the sheet. */
export const facts = (s: PathState) => [{ id: "passed", value: Math.max(0, s.at - 1) }];

/* ---------------------------------------------------------------- layout (grid tiles) */

const API = seen(0, 0, { w: 8, d: 2.2, h: 0.6 });
const PAD = 1.4;
const PITCH = 1.9;
const mid = API.y + API.d / 2;
const padAt = (i: number) => ({ x: API.x + 0.45 + i * PITCH, y: mid - PAD / 2, z: API.h });
const YOU: Box = { x: API.x - 4, y: mid - 0.8, z: 0, w: 1.6, d: 1.6, h: 0.8 };
const ETCD: Box = { x: API.x + API.w + 0.8, y: mid - 0.8, z: 0, w: 1.6, d: 1.6, h: 0.9 };
const PAD_H = 0.12;
const SHEET = note(0.95);
/** The sheet's place at each stop: beside kubectl, on a station, on etcd. */
const stop = (i: number): Pt3 => {
  const y = mid - SHEET.d / 2;
  if (i === 0) return [API.x - 1.65, y, 0];
  if (i === 5) return [ETCD.x + ETCD.w / 2 - SHEET.w / 2, y, ETCD.h];
  const p = padAt(i - 1);
  return [p.x + PAD / 2 - SHEET.w / 2, y, p.z + PAD_H];
};

const CHECKS = ["authn", "authz", "admission", "validation"] as const;
const LABEL_KEYS = ["kubectl", "sends", "api", "etcd", "authn", "authnAsks", "authz", "authzAsks", "admission", "admissionAsks", "validation", "validationAsks", "stored", "storedSays"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  actors.set("kubectl", app(root, { at: YOU, size: YOU }));
  actors.set("name-kubectl", caption(root, { title: label("kubectl"), anchor: leftOf(YOU), offset: [0, 90] }));
  actors.set("says-kubectl", caption(root, { title: label("kubectl"), sub: [label("sends")], anchor: [YOU.x + YOU.w, YOU.y, YOU.h], offset: [26, -36] }));

  const api = resource(root, { kind: "control-plane", at: API, size: API });
  door(api, { at: API, d: API.d, x: 0.3, w: 0.62, h: API.h * 0.8 });
  actors.set("api", api);
  actors.set("name-api", caption(root, { title: label("api"), anchor: [API.x + 2.6, API.y + API.d, 0.2], offset: [-40, 76] }));

  CHECKS.forEach((k, i) => {
    const at = padAt(i);
    solid(api, { kind: "control-plane", at, h: PAD_H, shape: { ring: disc(PAD), w: PAD, d: PAD } });
    // Only the sign comes and goes: the station under it stays.
    const tick = svgEl(root, "g", { class: "tick" });
    glyph(tick, tickGlyph(PAD * 0.6), { x: at.x + PAD * 0.2, y: at.y + PAD * 0.2, z: at.z + PAD_H });
    actors.set(`tick-${i}`, tick);
    const anchor: Pt3 = [at.x + PAD * 0.5, at.y + 0.05, at.z + PAD_H];
    actors.set(`asks-${i}`, caption(root, { title: label(k), sub: [label(`${k}Asks`)], anchor, offset: [30, -90] }));
    // All four at once: two above the row and two below it, so that no line crosses a name.
    const below = i % 2 === 1;
    const offset: Offset = below ? [-60, 84] : [40, -84];
    actors.set(`name-${i}`, caption(root, { title: label(k), anchor: below ? [at.x + PAD * 0.5, API.y + API.d, 0.3] : anchor, offset }));
  });

  actors.set("etcd", solid(root, { kind: "control-plane", cls: "etcd", at: ETCD, h: ETCD.h, shape: { ring: disc(ETCD.w), w: ETCD.w, d: ETCD.d }, bands: [ETCD.h * 0.34, ETCD.h * 0.68], icon: "etcd", iconFrac: 0.6 }));
  actors.set("name-etcd", caption(root, { title: label("etcd"), anchor: [ETCD.x + 0.25, ETCD.y + ETCD.d - 0.2, 0.3], offset: [-60, 44] }));

  const [x, y, z] = stop(0);
  actors.set("sheet", solid(root, { kind: "chip", cls: "chip", at: { x, y, z }, h: 0.1, shape: SHEET, marks: SHEET.marks }));
  actors.set("says-stored", caption(root, { title: label("stored"), sub: [label("storedSays")], anchor: [ETCD.x + ETCD.w * 0.75, ETCD.y + 0.3, ETCD.h + 0.1], offset: [10, -80] }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = ["kubectl", "name-kubectl", "says-kubectl", "api", "name-api", ...CHECKS.flatMap((_, i) => [`tick-${i}`, `asks-${i}`, `name-${i}`]), "etcd", "name-etcd", "sheet", "says-stored"];

function shows(id: string, { at, all }: PathState): boolean {
  const [part, n] = id.split("-") as [string, string];
  const i = Number(n);
  if (part === "tick") return at > i + 1;
  if (part === "asks") return !all && at === i + 1;
  if (id === "says-kubectl") return at === 0;
  if (id === "name-kubectl") return at > 0;
  if (id === "says-stored") return at === 5 && !all;
  if (id === "name-api") return !all;
  return part !== "name" || Number.isNaN(i) || all;
}

function view(s: PathState): Record<string, ActorView> {
  const [from, to] = [stop(0), stop(s.at)];
  return Object.fromEntries(
    ACTORS.map((id) => [
      id,
      {
        o: shows(id, s) ? 1 : 0,
        lit: id === "sheet",
        ...(id === "sheet" ? { at: { x: to[0] - from[0], y: to[1] - from[1], z: to[2] - from[2] } } : {}),
      },
    ]),
  );
}

function render(actors: Map<string, SVGGElement>, s: PathState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (a.at) place(el, a.at);
  }
}

export const scene: SceneScript<PathState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<PathState>({ view }) };
