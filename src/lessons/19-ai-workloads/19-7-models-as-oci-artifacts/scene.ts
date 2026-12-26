import { caption, container, floor, image, link, lit, pod, podStatus, registry, resource, rim, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { disc, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 19.7 scene: a Pod gets its program from a registry and its model from a bucket. Then the model moves into the
 * registry too, and comes into the Pod as a volume.
 */
export interface ArtifactState {
  picture: "two" | "any" | "pack" | "mount" | "lock" | "once";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  two: { picture: "two" },
  any: { picture: "any" },
  pack: { picture: "pack" },
  mount: { picture: "mount" },
  lock: { picture: "lock" },
  once: { picture: "once" },
  recap: { picture: "once" },
} satisfies Record<string, ArtifactState>;

type Picture = ArtifactState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  two: ["reg", "bucket", "pod-1", "g-1", "g-2", "name-reg", "name-buc", "name-pod"],
  any: ["reg-2", "img", "model", "p-1", "p-2", "name-img", "name-art", "name-reg2"],
  pack: ["sheet-w", "sheet-c", "sheet-r", "name-w", "name-c", "name-r"],
  mount: ["reg-3", "pulls", "pod-in", "server", "model-2", "mounts", "name-srv", "name-folder"],
  lock: ["pod-in", "server", "model-2", "stamp-lock", "name-srv", "name-folder"],
  once: ["node", "model-3", "pod-2", "pod-3", "m-1", "m-2", "name-once", "name-second"],
};
const LIGHTS: Record<Picture, string> = { two: "bucket", any: "model", pack: "sheet-w", mount: "model-2", lock: "model-2", once: "model-3" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.5);
const at = (across: number, down: number, z = 0): Box => seen(across, down, { w: PAPER.w, d: PAPER.d, h: 0.1 }, z);
const LOW = 0.3;
const POD = { w: 1.1, d: 1.25, h: 1.05 };
const REG = { w: 2.2, d: 1.6, h: 1.1 };
const SMALL = note(1.2);
const BIG = note(2.4);
const TRAY = seen(2.6, 0, { w: 5, d: 5, h: 0.3 });
const SERVER = seen(1.1, 0, { w: 1.3, d: 1.3, h: 1.1 }, 0.3);
const FILES = seen(4.3, 0, { w: SMALL.w, d: SMALL.d, h: 0.56 }, 0.3);
const NODE = seen(0, 0.4, { w: 6, d: 6, h: LOW });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["reg", "regSub", "buc", "bucSub", "pod", "podSub", "img", "art", "artSub", "reg2", "w", "wSub", "c", "r", "folder", "srv", "lock", "once", "onceSub", "second", "secondSub"] as const;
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
  const make = (id: string, b: Box, kind: "pod" | "pod-alt" = "pod") => actors.set(`pod-${id}`, pod(root, { kind, at: b, size: b, id }));
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  const box = (id: string, b: Box) => actors.set(id, container(root, { at: b, size: b, cls: "container" }));
  const plate = (id: string, b: Box) => actors.set(id, resource(root, { kind: "node", at: b, size: b }));
  /** A database or a store: a brown cylinder with bands. */
  const store = (id: string, b: Box) => actors.set(id, solid(root, { kind: "app", cls: "store", at: b, h: b.h, shape: { ring: disc(b.w), w: b.w, d: b.d }, bands: [b.h * 0.34, b.h * 0.68] }));
  /** A Pod seen from the inside: a tray that its containers stand in. */
  const tray = (id: string, b: Box) => {
    const g = pod(root, { kind: "pod", at: b, size: b, icon: { at: { x: b.w - 0.95, y: b.d - 0.95 }, size: 0.7 } });
    rim(g, b);
    actors.set(`pod-${id}`, g);
  };
  /** The files of a model: three sheets in a pile. */
  const pile = (id: string, b: Box, sheet: ReturnType<typeof note>) => {
    const first = solid(root, { kind: "chip", cls: "chip", at: b, h: 0.12, shape: sheet, marks: [] });
    [1, 2].forEach((i) => solid(first, { kind: "chip", cls: "chip", at: { x: b.x, y: b.y, z: b.z + i * 0.22 }, h: 0.12, shape: sheet, marks: i === 2 ? sheet.marks : [] }));
    actors.set(id, first);
  };
  // Two places to get things from.
  actors.set("reg", registry(root, { at: seen(-4, -2.9, REG), size: REG }));
  store("bucket", seen(-4, 2.9, { w: 1.9, d: 1.9, h: 1.1 }));
  make("1", seen(4, 0, POD));
  call("g-1", point(2.4, -0.4), point(-2, -2.4));
  call("g-2", point(2.4, 0.4), point(-2, 2.4));
  text("name-reg", "reg", ["regSub"], above(seen(-4, -2.9, REG)), [-10, -30]);
  text("name-buc", "buc", ["bucSub"], below(seen(-4, 2.9, { w: 1.9, d: 1.9, h: 1.1 })), [-10, 36]);
  text("name-pod", "pod", ["podSub"], above(seen(4, 0, POD)), [10, -60]);

  // An image and a model go into the same registry.
  actors.set("reg-2", registry(root, { at: seen(4, 0, REG), size: REG }));
  const LAYER = { w: 1.5, d: 1.5, h: 0.3 };
  actors.set("img", image(root, { at: seen(-3.8, -2.2, LAYER), size: LAYER }));
  pile("model", at(-3.8, 2.4), PAPER);
  call("p-1", point(-2, -1.8), point(1.8, -0.4));
  call("p-2", point(-2, 2), point(1.8, 0.4));
  text("name-img", "img", [], above({ ...seen(-3.8, -2.2, LAYER), h: 1 }), [-10, -40]);
  text("name-art", "art", ["artSub"], below(at(-3.8, 2.4)), [-10, 40]);
  text("name-reg2", "reg2", [], above(seen(4, 0, REG)), [10, -60]);

  // What is in the parcel.
  actors.set("sheet-w", solid(root, { kind: "chip", cls: "chip", at: seen(-4, 0, { w: BIG.w, d: BIG.d, h: 0.5 }), h: 0.5, shape: BIG, marks: BIG.marks }));
  paper("sheet-c", at(1, 0));
  paper("sheet-r", at(5, 0));
  text("name-w", "w", ["wSub"], above(seen(-4, 0, { w: BIG.w, d: BIG.d, h: 0.5 })), [-10, -60]);
  text("name-c", "c", [], below(at(1, 0)), [-10, 60]);
  text("name-r", "r", [], above(at(5, 0)), [10, -60]);

  // The model comes into the Pod as a folder.
  actors.set("reg-3", registry(root, { at: seen(-5.8, 0, REG), size: REG }));
  tray("in", TRAY);
  box("server", SERVER);
  pile("model-2", FILES, SMALL);
  call("pulls", point(-2.4, 0), point(-3.7, 0));
  actors.set("mounts", link(root, point(2.2, 0.3, 0.3), point(3.2, 0.3, 0.3), { style: "mount", cls: "link" }));
  text("name-srv", "srv", [], above(SERVER), [-20, -70]);
  text("name-folder", "folder", [], above(FILES), [20, -70]);
  seal("stamp-lock", "lock", point(4, 2, 0.3));

  // One copy on the node, for two Pods.
  plate("node", NODE);
  pile("model-3", at(0, 1.6, LOW), PAPER);
  make("2", seen(-2.4, 0, POD, LOW));
  make("3", seen(2.4, 0, POD, LOW));
  const mount = (id: string, from: Pt3, to: Pt3) => actors.set(id, link(root, from, to, { style: "mount", cls: "link" }));
  mount("m-1", point(-1.8, 1, LOW), point(-0.9, 1.4, LOW));
  mount("m-2", point(1.8, 1, LOW), point(0.9, 1.4, LOW));
  text("name-once", "once", ["onceSub"], below(at(0, 1.6, LOW)), [-20, 80]);
  text("name-second", "second", ["secondSub"], above(seen(2.4, 0, POD, LOW)), [10, -60]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: ArtifactState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: ArtifactState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<ArtifactState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<ArtifactState>({ view }) };
