import { app, caption, chip, chipSize, door, floor, glyph, link, lit, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { disc, note, shieldGlyph } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 12.4 scene: the API server drawn long, as in 3.5, now with the two halves of admission as its stations: first change, then check.
 * A sheet with a Deployment goes through them. A policy and its binding stand behind the second station.
 */
export interface DoorState {
  picture: "why" | "two" | "policy" | "binding" | "refused" | "webhook" | "allowed";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  why: { picture: "why" },
  two: { picture: "two" },
  policy: { picture: "policy" },
  binding: { picture: "binding" },
  refused: { picture: "refused" },
  webhook: { picture: "webhook" },
  recap: { picture: "allowed" },
} satisfies Record<string, DoorState>;

type Picture = DoorState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  why: ["kubectl", "api", "etcd", "sheet-in", "name-kubectl", "name-sheet-six", "name-api-may"],
  two: ["kubectl", "api", "etcd", "sheet-first", "name-change", "name-check"],
  policy: ["kubectl", "api", "etcd", "policy", "name-policy-off"],
  binding: ["kubectl", "api", "etcd", "policy", "binding", "joins", "name-policy", "name-binding"],
  refused: ["kubectl", "api", "etcd", "policy", "binding", "joins", "sheet-second", "name-policy", "name-sheet-second", "stamp-refused"],
  webhook: ["kubectl", "api", "etcd", "sheet-second", "hook", "asks", "name-hook", "name-api-asks"],
  allowed: ["kubectl", "api", "etcd", "policy", "binding", "joins", "sheet-etcd", "name-policy", "name-binding", "name-stored"],
};
const LIGHTS: Record<Picture, string> = { why: "sheet-in", two: "sheet-first", policy: "policy", binding: "binding", refused: "sheet-second", webhook: "hook", allowed: "sheet-etcd" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.15);
const API = seen(0, 1.6, { w: 6.4, d: 2.4, h: 0.6 });
const middle = API.y + API.d / 2;
const PAD = 1.7;
/** The two halves of admission, in order. */
const PADS = [0, 1].map((i) => ({ x: API.x + 1.6 + i * 2.4, y: middle - PAD / 2, z: API.h }));
const YOU: Box = { x: API.x - 3.9, y: middle - 0.8, z: 0, w: 1.6, d: 1.6, h: 0.8 };
const ETCD: Box = { x: API.x + API.w + 0.7, y: middle - 0.8, z: 0, w: 1.6, d: 1.6, h: 0.9 };
const sheetAt = (x: number, z: number): Box => ({ x: x - PAPER.w / 2, y: middle - PAPER.d / 2, z, w: PAPER.w, d: PAPER.d, h: 0.1 });
const SHEETS = { in: sheetAt(API.x - 0.8, 0), first: sheetAt(PADS[0]!.x + PAD / 2, API.h + 0.12), second: sheetAt(PADS[1]!.x + PAD / 2, API.h + 0.12), etcd: sheetAt(ETCD.x + 0.8, ETCD.h) };
const POLICY = seen(4.6, -3.2, { w: 1.7, d: 1.7, h: 0.5 });
const BINDING = seen(0, -4.4, { w: 1.7, d: 1.7, h: 0.5 });
const HOOK = seen(4.6, -3.2, { w: 1.7, d: 1.7, h: 0.8 });
const TAG = chipSize("tag");

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["kubectl", "api", "etcd", "sheet", "six", "three", "may", "change", "changeSub", "check", "checkSub", "policy", "rule", "noEffect", "binding", "where", "refused", "stored", "hook", "hookSub", "asks"] as const;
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
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  actors.set("kubectl", app(root, { at: YOU, size: YOU }));
  text("name-kubectl", "kubectl", [], below(YOU), [-40, 50]);
  const api = resource(root, { kind: "control-plane", at: API, size: API });
  door(api, { at: API, d: API.d, x: 0.3, w: 0.62, h: API.h * 0.8 });
  for (const at of PADS) solid(api, { kind: "control-plane", at, h: 0.12, shape: { ring: disc(PAD), w: PAD, d: PAD } });
  actors.set("api", api);
  text("name-api-may", "api", ["may"], [API.x + 3, API.y + API.d, 0.2], [-40, 70]);
  actors.set("etcd", solid(root, { kind: "control-plane", cls: "etcd", at: ETCD, h: ETCD.h, shape: { ring: disc(ETCD.w), w: ETCD.w, d: ETCD.d }, bands: [ETCD.h * 0.34, ETCD.h * 0.68], icon: "etcd", iconFrac: 0.6 }));

  // The Deployment that somebody sends, at each stop.
  for (const [id, b] of Object.entries(SHEETS)) paper(`sheet-${id}`, b);
  text("name-sheet-six", "sheet", ["six"], above(SHEETS.in), [40, -70]);
  text("name-sheet-second", "sheet", ["six"], [API.x + 4.4, API.y + API.d, 0.2], [-60, 70]);
  text("name-stored", "sheet", ["three"], [ETCD.x + 0.3, ETCD.y + ETCD.d, 0.3], [-80, 50]);
  text("name-change", "change", ["changeSub"], [PADS[0]!.x + 0.3, PADS[0]!.y + 0.2, API.h], [-10, -80]);
  text("name-check", "check", ["checkSub"], [PADS[1]!.x + PAD * 0.8, PADS[1]!.y + 0.2, API.h], [40, -70]);

  // Your own rule, and where it counts.
  const policy = resource(root, { kind: "config", at: POLICY, size: POLICY });
  glyph(policy, shieldGlyph(POLICY.w * 0.76), { x: POLICY.x + POLICY.w * 0.12, y: POLICY.y + POLICY.d * 0.12, z: POLICY.h });
  actors.set("policy", policy);
  text("name-policy-off", "policy", ["rule", "noEffect"], above(POLICY), [20, -60]);
  text("name-policy", "policy", ["rule"], above(POLICY), [20, -60]);
  const binding = resource(root, { kind: "config", at: BINDING, size: BINDING });
  chip(binding, { look: "tag", at: { x: BINDING.x + (BINDING.w - TAG.w) / 2, y: BINDING.y + (BINDING.d - TAG.d) / 2, z: BINDING.h } });
  actors.set("binding", binding);
  text("name-binding", "binding", ["where"], above(BINDING), [-50, -50]);
  actors.set("joins", link(root, point(1.7, -4), point(3, -3.6), { style: "selector", cls: "link link--match" }));
  seal("stamp-refused", "refused", point(5, 0));

  // A program of your own that the API server asks.
  actors.set("hook", app(root, { at: HOOK, size: HOOK }));
  text("name-hook", "hook", ["hookSub"], above(HOOK), [-40, -50]);
  text("name-api-asks", "api", ["asks"], [API.x + 3, API.y + API.d, 0.2], [-40, 70]);
  call("asks", point(2.6, 0.2), point(3.6, -1.5));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: DoorState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: DoorState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<DoorState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<DoorState>({ view }) };
