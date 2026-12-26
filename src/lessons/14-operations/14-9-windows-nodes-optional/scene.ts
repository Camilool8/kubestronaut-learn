import { caption, floor, glyph, lit, pod, podStatus, region, resource, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { loopGlyph } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 14.9 scene: the control plane, a Linux node and a Windows node, which has four panes on it.
 * A Pod without a wish lands on the wrong one. Then each node has its label, and each Pod says which one it wants.
 */
export interface MixedState {
  picture: "mixed" | "wrong" | "select" | "taint" | "limits";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  mixed: { picture: "mixed" },
  wrong: { picture: "wrong" },
  select: { picture: "select" },
  taint: { picture: "taint" },
  limits: { picture: "limits" },
  recap: { picture: "select" },
} satisfies Record<string, MixedState>;

type Picture = MixedState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  mixed: ["cp", "brain", "linux", "windows", "pane", "name-cp", "name-lin", "name-win"],
  wrong: ["cp", "brain", "linux", "windows", "pane", "pod-web-w", "stamp-bad", "name-web", "name-win-plain"],
  select: ["cp", "brain", "linux", "windows", "pane", "pod-web", "pod-iis", "name-tag-l", "name-tag-w"],
  taint: ["cp", "brain", "linux", "windows", "pane", "fence", "pod-web", "pod-iis", "name-taint"],
  limits: ["cp", "brain", "linux", "windows", "pane", "pod-web", "pod-iis", "name-no"],
};
const LIGHTS: Record<Picture, string> = { mixed: "windows", wrong: "pod-web-w", select: "pod-iis", taint: "fence", limits: "pod-iis" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PLATE = 0.3;
const SIZE = { w: 3, d: 3, h: PLATE };
const CP = seen(-6.1, 0, SIZE);
const [LINUX, WINDOWS] = [seen(0, 0, SIZE), seen(6.1, 0, SIZE)];
const BRAIN = seen(-6.1, 0, { w: 1.5, d: 1.5, h: 0.7 }, PLATE);
const POD = { w: 1.05, d: 1.2, h: 1.05 };
const WEB = seen(0, -0.6, POD, PLATE);
const ON_WINDOWS = seen(6.1, -0.9, POD, PLATE);
/** The window that marks the Windows node, on the front corner of its plate. */
const PANE = seen(6.1, 1.7, { w: 0.9, d: 0.9, h: 0 }, PLATE);

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["cp", "cpSub", "lin", "linSub", "win", "winSub", "tagL", "tagW", "pod", "podSub", "bad", "iis", "iisSub", "taint", "taintSub", "no", "noSub"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });
  const text = (id: string, title: LabelKey, sub: LabelKey[], anchor: Pt3, offset: Offset) => actors.set(id, caption(root, { title: label(title), ...(sub.length ? { sub: sub.map(label) } : {}), anchor, offset }));
  const above = (b: Box): Pt3 => [b.x + 0.1, b.y + 0.1, b.z + b.h];
  const make = (id: string, b: Box) => actors.set(`pod-${id}`, pod(root, { kind: "pod", at: b, size: b, id }));
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  const plate = (id: string, b: Box, kind: "node" | "control-plane" = "node") => actors.set(id, resource(root, { kind, at: b, size: b }));
  plate("cp", CP, "control-plane");
  const brain = resource(root, { kind: "control-plane", at: BRAIN, size: BRAIN });
  glyph(brain, loopGlyph(1.1), { x: BRAIN.x + 0.2, y: BRAIN.y + 0.2, z: PLATE + BRAIN.h });
  actors.set("brain", brain);
  plate("linux", LINUX);
  plate("windows", WINDOWS);
  // Four panes: the mark of the Windows node.
  const tile = (el: SVGGElement, i: number) => {
    const at = { x: PANE.x + (i % 2) * 0.5, y: PANE.y + Math.floor(i / 2) * 0.5, z: PLATE, w: 0.42, d: 0.42, h: 0.06 };
    return resource(el, { kind: "chip", at, size: at });
  };
  const pane = tile(root, 0);
  for (const i of [1, 2, 3]) tile(pane, i);
  actors.set("pane", pane);
  const foot = (b: Box): Pt3 => [b.x + b.w - 0.1, b.y + b.d - 0.1, 0];
  text("name-cp", "cp", ["cpSub"], above(BRAIN), [-10, -50]);
  text("name-lin", "lin", ["linSub"], foot(LINUX), [-20, 50]);
  text("name-win", "win", ["winSub"], foot(WINDOWS), [10, 50]);
  text("name-win-plain", "win", ["winSub"], foot(WINDOWS), [10, 50]);
  text("name-tag-l", "lin", ["tagL"], foot(LINUX), [-20, 50]);
  text("name-tag-w", "win", ["tagW"], foot(WINDOWS), [10, 50]);

  actors.set("fence", region(root, { at: { ...WINDOWS, z: PLATE }, size: WINDOWS, line: "dashed" }));
  make("web", WEB);
  make("web-w", ON_WINDOWS);
  make("iis", ON_WINDOWS);
  const top = above(ON_WINDOWS);
  text("name-web", "pod", ["podSub"], top, [10, -50]);
  text("name-no", "no", ["noSub"], top, [10, -50]);
  seal("stamp-bad", "bad", point(1.6, 3.8));
  text("name-taint", "taint", ["taintSub"], foot(WINDOWS), [10, 50]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: MixedState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: MixedState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, id === "pod-web-w" ? "starting" : "ready");
  }
}

export const scene: SceneScript<MixedState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<MixedState>({ view }) };
