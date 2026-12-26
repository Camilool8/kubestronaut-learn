import { caption, chip, chipSize, container, floor, glyph, layer, link, lit, pod, podStatus, resource, rim, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note, shieldGlyph } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 12.6 scene: the Pod app, open as in 5.1, on the kernel that all Pods of the node share. Each step takes one thing away from an attacker
 * in the container: the root user, its rights, the files, the rare calls to the kernel.
 */
export interface HardenState {
  picture: "plain" | "user" | "caps" | "files" | "calls" | "userns" | "done";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  plain: { picture: "plain" },
  user: { picture: "user" },
  caps: { picture: "caps" },
  files: { picture: "files" },
  calls: { picture: "calls" },
  userns: { picture: "userns" },
  recap: { picture: "done" },
} satisfies Record<string, HardenState>;

type Picture = HardenState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  plain: ["kernel", "pod-app", "box", "key-1", "key-2", "key-3", "name-root", "name-rights", "name-kernel"],
  user: ["kernel", "pod-app", "box", "key-1", "key-2", "key-3", "name-user", "name-rights"],
  caps: ["kernel", "pod-app", "box", "name-none"],
  files: ["kernel", "pod-app", "box", "sheet", "volume", "mount", "name-files", "name-vol"],
  calls: ["kernel", "pod-app", "box", "filter", "to-filter", "to-kernel", "name-filter", "name-kernel"],
  userns: ["kernel", "pod-app", "box", "card-in", "card-out", "maps", "name-inside", "name-outside"],
  done: ["kernel", "pod-app", "box", "sheet", "filter", "to-filter", "to-kernel", "name-less", "name-files", "name-filter-low"],
};
const LIGHTS: Record<Picture, string> = { plain: "box", user: "box", caps: "box", files: "sheet", calls: "filter", userns: "card-out", done: "box" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.2);
/** The kernel, the open Pod on it, and the container in the Pod. */
const KERNEL = seen(0, 1.8, { w: 7.6, d: 7.6, h: 0.35 });
const TRAY = seen(0, 0.6, { w: 5.2, d: 5.2, h: 0.4 }, KERNEL.h);
const TOP = KERNEL.h + TRAY.h;
const BOX = seen(-1.8, -0.4, { w: 1.7, d: 1.7, h: 1.4 }, TOP);
const SHEET = seen(1.8, -1.4, { w: PAPER.w, d: PAPER.d, h: 0.1 }, TOP);
const VOLUME = seen(1, 2.6, { w: 1.4, d: 1.4, h: 0.4 }, TOP);
const FILTER = seen(1.6, 2, { w: 1.4, d: 1.4, h: 0.4 }, TOP);
const KEY = chipSize("token");
const KEYS = ([[1.2, -1.6], [2.7, -0.3], [1.2, 1]] as const).map(([x, y]) => seen(x, y, KEY, TOP));
const CARD = chipSize("identity");
const CARD_IN = seen(1.8, 0, CARD, TOP);
const CARD_OUT = seen(5.4, 3.4, CARD, KERNEL.h);

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["ctr", "root", "user", "kernel", "shared", "rights", "some", "none", "files", "ro", "vol", "volSub", "filter", "filterSub", "inside", "outside", "rootWord", "nobody", "att", "less"] as const;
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
  const box = (id: string, b: Box) => actors.set(id, container(root, { at: b, size: b, cls: "container" }));
  actors.set("kernel", layer(root, { at: KERNEL, size: KERNEL }));
  text("name-kernel", "kernel", ["shared"], below(KERNEL), [40, 30]);
  const tray = pod(root, { kind: "pod", at: TRAY, size: TRAY, icon: { at: { x: 0.3, y: 0.3 }, size: 0.62 }, id: "app" });
  rim(tray, TRAY);
  actors.set("pod-app", tray);
  box("box", BOX);
  text("name-root", "ctr", ["root"], above(BOX), [-30, -60]);
  text("name-user", "ctr", ["user"], above(BOX), [-30, -60]);
  text("name-none", "ctr", ["none"], above(BOX), [-30, -60]);
  text("name-less", "att", ["less"], above(BOX), [-30, -60]);

  // The rights of root, as keys.
  KEYS.forEach((b, i) => actors.set(`key-${i + 1}`, chip(root, { look: "token", at: b })));
  text("name-rights", "rights", ["some"], above(KEYS[0]!), [50, -70]);

  // The files, and the one place to write.
  paper("sheet", SHEET);
  text("name-files", "files", ["ro"], above(SHEET), [40, -60]);
  actors.set("volume", resource(root, { kind: "storage", at: VOLUME, size: VOLUME, icon: "vol" }));
  actors.set("mount", link(root, [VOLUME.x + 0.2, VOLUME.y + 0.6, TOP], [BOX.x + BOX.w, BOX.y + BOX.d - 0.3, TOP], { style: "mount", cls: "link" }));
  text("name-vol", "vol", ["volSub"], below(VOLUME), [60, 70]);

  // What may go to the kernel.
  const rule = resource(root, { kind: "config", at: FILTER, size: FILTER });
  glyph(rule, shieldGlyph(FILTER.w * 0.76), { x: FILTER.x + FILTER.w * 0.12, y: FILTER.y + FILTER.d * 0.12, z: FILTER.z + FILTER.h });
  actors.set("filter", rule);
  text("name-filter", "filter", ["filterSub"], above(FILTER), [70, -110]);
  text("name-filter-low", "filter", ["filterSub"], [FILTER.x + 0.2, FILTER.y + FILTER.d, TOP], [-70, 90]);
  call("to-filter", point(-0.6, 0.6, TOP), point(0.4, 1.4, TOP));
  call("to-kernel", point(2.2, 3.3, TOP), point(3, 5, KERNEL.h));

  // One user, with two names.
  actors.set("card-in", chip(root, { look: "identity", at: CARD_IN }));
  actors.set("card-out", chip(root, { look: "identity", at: CARD_OUT }));
  actors.set("maps", link(root, point(2.6, 0.8, TOP), point(4.8, 2.9, KERNEL.h), { style: "selector", cls: "link link--match" }));
  text("name-inside", "inside", ["rootWord"], above(CARD_IN), [30, -90]);
  text("name-outside", "outside", ["nobody"], below(CARD_OUT), [10, 60]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: HardenState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: HardenState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<HardenState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<HardenState>({ view }) };
