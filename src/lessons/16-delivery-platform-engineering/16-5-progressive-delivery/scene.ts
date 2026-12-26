import { caption, floor, link, lit, pod, podStatus, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import type { IconId } from "../../../engine/shapes";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 16.5 scene: five old Pods in blue at the top, new Pods in purple below. A Rollout on the left says how many of each.
 * On the right: the chart with the errors, a gateway, or two Services.
 */
export interface ProgressiveState {
  picture: "all" | "rollout" | "few" | "more" | "judge" | "share" | "both";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  all: { picture: "all" },
  rollout: { picture: "rollout" },
  few: { picture: "few" },
  more: { picture: "more" },
  judge: { picture: "judge" },
  share: { picture: "share" },
  both: { picture: "both" },
  recap: { picture: "few" },
} satisfies Record<string, ProgressiveState>;

type Picture = ProgressiveState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  all: ["dep", "pod-6", "pod-7", "pod-8", "pod-9", "pod-10", "owns-2", "errors", "name-dep", "name-err"],
  rollout: ["ro", "pod-1", "pod-2", "pod-3", "pod-4", "pod-5", "owns-1", "name-ro"],
  few: ["ro", "pod-1", "pod-2", "pod-3", "pod-4", "pod-6", "owns-1", "owns-2", "name-ro", "name-few"],
  more: ["ro", "pod-1", "pod-2", "pod-6", "pod-7", "pod-8", "owns-1", "owns-2", "name-ro", "name-more"],
  judge: ["ro", "pod-1", "pod-2", "pod-3", "pod-4", "pod-5", "no-6", "owns-1", "errors", "stamp-stop", "name-ana"],
  share: ["ro", "pod-1", "pod-2", "pod-3", "pod-4", "pod-5", "pod-6", "owns-1", "owns-2", "gateway", "some", "name-gw"],
  both: ["pod-1", "pod-2", "pod-3", "pod-4", "pod-6", "pod-7", "pod-8", "pod-9", "active", "preview", "to-active", "to-preview", "name-act", "name-pre"],
};
const LIGHTS: Record<Picture, string> = { all: "errors", rollout: "ro", few: "pod-6", more: "ro", judge: "errors", share: "gateway", both: "active" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.5);
const STEP = 1.15;
const POD = { w: 0.95, d: 1.1, h: 0.9 };
const at = (i: number, down: number) => seen(-2.6 + i * 1.35, down, POD);
const FIVE = [0, 1, 2, 3, 4];
const OLD = -1.9;
const NEW = 1.6;
const ROLLOUT = seen(-5.8, 0, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const DEP = seen(-5.8, 0, { w: 1.6, d: 1.6, h: 0.55 });
const GATEWAY = seen(5.8, 0, { w: 1.6, d: 1.6, h: 0.5 });
const ACTIVE = seen(5.8, OLD, { w: 1.5, d: 1.5, h: 0.5 });
const PREVIEW = seen(5.8, NEW, { w: 1.5, d: 1.5, h: 0.5 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["dep", "depSub", "err", "errSub", "ro", "roSub", "few", "fewSub", "more", "moreSub", "ana", "anaSub", "stop", "gw", "gwSub", "act", "actSub", "pre", "preSub"] as const;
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
  const gone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "ghost", at: b, size: b }));
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  const block = (id: string, b: Box, icon: IconId, kind: "controller" | "network" | "config" = "controller") => actors.set(id, resource(root, { kind, at: b, size: b, icon }));
  block("dep", DEP, "deploy");
  paper("ro", ROLLOUT);
  actors.set("owns-1", link(root, point(-4.6, -0.5), point(-3.7, -1.1), { style: "owner", cls: "link" }));
  actors.set("owns-2", link(root, point(-4.6, 0.6), point(-3.7, 1.2), { style: "owner", cls: "link" }));
  text("name-dep", "dep", ["depSub"], above(DEP), [-10, -60]);
  text("name-ro", "ro", ["roSub"], above(ROLLOUT), [-10, -60]);

  // Five old Pods, and up to five new ones.
  const make = (id: string, b: Box, kind: "pod" | "pod-alt" = "pod") => actors.set(`pod-${id}`, pod(root, { kind, at: b, size: b, id }));
  for (const i of FIVE) make(String(i + 1), at(i, OLD));
  for (const i of FIVE) make(String(i + 6), at(i, NEW), "pod-alt");
  gone("no-6", at(0, NEW));
  const under: Pt3 = point(-2.6, NEW + 1);
  text("name-few", "few", ["fewSub"], under, [10, 40]);
  text("name-more", "more", ["moreSub"], under, [10, 40]);

  // The errors of the new version.
  /** A chart: one white bar for each number, the newest on the right. */
  const chart = (id: string, across: number, down: number, heights: readonly number[]) => {
    const bar = (el: SVGGElement, h: number, i: number) => {
      const b = seen(across + i * STEP, down, { w: 0.7, d: 0.7, h });
      return resource(el, { kind: "chip", at: b, size: b });
    };
    const newest = bar(root, heights.at(-1)!, heights.length - 1);
    heights.slice(0, -1).forEach((h, i) => bar(newest, h, i));
    actors.set(id, newest);
  };
  chart("errors", 4.6, 0.4, [0.3, 0.3, 1.6]);
  text("name-err", "err", ["errSub"], point(4.6 + STEP * 2, 1), [-20, 60]);
  text("name-ana", "ana", ["anaSub"], point(4.6 + STEP * 2, 1), [-20, 60]);
  seal("stamp-stop", "stop", point(0.2, NEW + 0.2));

  // The way of the users.
  block("gateway", GATEWAY, "svc", "network");
  actors.set("some", link(root, point(4.4, 0.4), point(-1.7, NEW - 0.1), { style: "selector", cls: "link" }));
  text("name-gw", "gw", ["gwSub"], above(GATEWAY), [-10, -60]);
  block("active", ACTIVE, "svc", "network");
  block("preview", PREVIEW, "svc", "network");
  call("to-active", point(4.4, OLD + 0.1), point(2.5, OLD + 0.1));
  call("to-preview", point(4.4, NEW + 0.1), point(2.5, NEW + 0.1));
  text("name-act", "act", ["actSub"], above(ACTIVE), [-10, -50]);
  text("name-pre", "pre", ["preSub"], below(PREVIEW), [-10, 50]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: ProgressiveState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: ProgressiveState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<ProgressiveState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<ProgressiveState>({ view }) };
