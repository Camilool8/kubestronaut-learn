import { app, caption, floor, lit, region, solid } from "../../../engine/builders";
import { leftOf, rightOf, seen, type Box, type Offset } from "../../../engine/layout";
import { cloud, helm, note } from "../../../engine/outlines";
import { place, setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 0.11 scene: the Kubernetes badge in a circle, the core. Three parts stand inside the circle; one leaves for good
 * and two move outside it. Then an API of the reader's own is added, also outside.
 */
export interface CoreState {
  picture: "inside" | "outside" | "added" | "places";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  "grew-inside": { picture: "inside" },
  "moved-out": { picture: "outside" },
  extend: { picture: "added" },
  "read-the-course": { picture: "places" },
  recap: { picture: "places" },
} satisfies Record<string, CoreState>;

/** The fact: the parts that are inside the core. */
export const facts = (s: CoreState) => [{ id: "inside", value: s.picture === "inside" ? 3 : 0 }];

/* ---------------------------------------------------------------- layout (grid tiles) */

const CORE = seen(0, 0.4, { w: 7.2, d: 7.2, h: 0 });
const WHEEL = helm(1.9);
const PROJECT = seen(0, -0.2, { w: WHEEL.w, d: WHEEL.d, h: 0.34 });
const PART = { w: 1.1, d: 1.1, h: 0.66 };
const SKY = cloud(1.8);
const CLOUD = seen(-3.1, 0, { w: SKY.w, d: SKY.d, h: 0.35 });
const DRIVER = seen(3.1, 0, PART);
const SHIM = seen(0, 3.4, PART);
/** Outside the circle: this far along the row. */
const OUT = 4;
const SHEET = note(1.5);
const OWN = seen(0, 8, { w: SHEET.w, d: SHEET.d, h: 0.08 });

const LABEL_KEYS = ["core", "cloud", "storage", "dockershim", "own", "coreHint", "plugged", "added"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  actors.set("core", region(root, { at: CORE, size: CORE, shape: "round", fill: true }));
  const rim: Pt3 = [CORE.x + CORE.w * 0.5, CORE.y + CORE.d, 0];
  actors.set("name-core", caption(root, { title: label("core"), anchor: rim, offset: [-60, 50] }));
  actors.set("place-core", caption(root, { title: label("core"), sub: [label("coreHint")], anchor: rim, offset: [-60, 50] }));
  actors.set("project", solid(root, { kind: "chip", cls: "project", at: PROJECT, h: PROJECT.h, shape: WHEEL, marks: WHEEL.marks }));

  actors.set("cloud", solid(root, { kind: "node", cls: "cloud", at: CLOUD, h: CLOUD.h, shape: SKY }));
  actors.set("storage", app(root, { at: DRIVER, size: PART }));
  actors.set("dockershim", app(root, { at: SHIM, size: PART, sticker: { title: label("dockershim"), offset: [50, 40], anchor: rightOf(SHIM) } }));
  const moved = (b: Box, by: number): Box => ({ ...b, x: b.x + by / 2, y: b.y - by / 2 });
  const name = (id: string, title: LabelKey, at: Pt3, offset: Offset, sub?: LabelKey) =>
    actors.set(id, caption(root, { title: label(title), anchor: at, offset, ...(sub ? { sub: [label(sub)] } : {}) }));
  name("cloud-in", "cloud", leftOf(CLOUD), [-50, -76]);
  name("cloud-out", "cloud", leftOf(moved(CLOUD, -OUT)), [-10, -56]);
  name("cloud-place", "cloud", leftOf(moved(CLOUD, -OUT)), [-10, -56], "plugged");
  name("storage-in", "storage", rightOf(DRIVER), [50, -76]);
  name("storage-out", "storage", rightOf(moved(DRIVER, OUT)), [10, -56]);
  name("storage-place", "storage", rightOf(moved(DRIVER, OUT)), [10, -56], "plugged");
  actors.set("own", solid(root, { kind: "chip", cls: "own", at: OWN, h: OWN.h, shape: SHEET, marks: SHEET.marks }));
  name("own-name", "own", rightOf(OWN), [40, 30]);
  name("own-place", "own", rightOf(OWN), [40, 30], "added");
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ALWAYS = ["core", "project", "cloud", "storage"];
const HOLDS: Record<CoreState["picture"], readonly string[]> = {
  inside: [...ALWAYS, "name-core", "dockershim", "cloud-in", "storage-in"],
  outside: [...ALWAYS, "name-core", "cloud-out", "storage-out"],
  added: [...ALWAYS, "name-core", "cloud-out", "storage-out", "own", "own-name"],
  places: [...ALWAYS, "place-core", "cloud-place", "storage-place", "own", "own-place"],
};
const LIGHTS: Record<CoreState["picture"], readonly string[]> = { inside: ["core"], outside: ["cloud", "storage"], added: ["own"], places: [] };
const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: CoreState): Record<string, ActorView> {
  const p = s.picture;
  const by = p === "inside" ? 0 : OUT / 2;
  const at = (id: string) => (id === "cloud" ? { at: { x: -by, y: by, z: 0 } } : id === "storage" ? { at: { x: by, y: -by, z: 0 } } : {});
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[p].includes(id) ? 1 : 0, lit: LIGHTS[p].includes(id), ...at(id) }]));
}

function render(actors: Map<string, SVGGElement>, s: CoreState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    if (a.at) place(el, a.at);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<CoreState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<CoreState>({ view }) };
