import { caption, floor, link, lit, pod, podStatus, region, resource, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import type { IconId } from "../../../engine/shapes";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 16.1 scene: a chart is a folder with files. Helm makes a release of it: objects in the cluster that belong together.
 * Below the release, one Secret for each revision.
 */
export interface HelmState {
  picture: "copies" | "chart" | "installed" | "first" | "second" | "third";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  copies: { picture: "copies" },
  chart: { picture: "chart" },
  install: { picture: "installed" },
  record: { picture: "first" },
  upgrade: { picture: "second" },
  rollback: { picture: "third" },
  recap: { picture: "third" },
} satisfies Record<string, HelmState>;

type Picture = HelmState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  copies: ["copy-test", "copy-prod", "name-test", "name-prod"],
  chart: ["chart", "name-chart", "name-vals", "name-tmpl"],
  installed: ["chart", "makes", "release", "web", "pod-1", "pod-2", "name-chart", "name-rel"],
  first: ["chart", "makes", "release", "web", "pod-1", "pod-2", "rev-1", "name-rel", "name-one"],
  second: ["chart", "makes", "release", "web", "pod-3", "pod-4", "rev-1", "rev-2", "name-rel", "name-two"],
  third: ["chart", "makes", "release", "web", "pod-1", "pod-2", "rev-1", "rev-2", "rev-3", "name-rel", "name-three"],
};
const LIGHTS: Record<Picture, string> = { copies: "copy-prod", chart: "chart", installed: "release", first: "rev-1", second: "rev-2", third: "rev-3" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const FILE = note(0.85);
const POD = { w: 1, d: 1.15, h: 0.95 };
const PODS = [seen(4, -2.1, POD), seen(5, -0.7, POD)];
const RELEASE = seen(3.2, -1, { w: 3.3, d: 3.3, h: 0 });
const WEB = seen(1.9, -1, { w: 1.4, d: 1.4, h: 0.5 });
const REVISIONS = [0, 1, 2].map((i) => seen(1 + i * 2.2, 3, { w: 1.1, d: 1.1, h: 0.4 }));

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["test", "prod", "prodSub", "chart", "vals", "valsSub", "tmpl", "tmplSub", "rel", "one", "oneSub", "two", "twoSub", "three", "threeSub"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });
  const call = (id: string, from: Pt3, to: Pt3) => actors.set(id, link(root, from, to, { style: "call", cls: "link" }));
  const text = (id: string, title: LabelKey, sub: LabelKey[], anchor: Pt3, offset: Offset) => actors.set(id, caption(root, { title: label(title), ...(sub.length ? { sub: sub.map(label) } : {}), anchor, offset }));
  const below = (b: Box): Pt3 => [b.x + b.w - 0.1, b.y + b.d - 0.1, b.z];
  const block = (id: string, b: Box, icon: IconId, kind: "controller" | "network" | "config" = "controller") => actors.set(id, resource(root, { kind, at: b, size: b, icon }));
  /** A folder: a dark plate with its files on it, side by side. */
  const folder = (id: string, across: number, down: number, size: number, files: number, shift = 0) => {
    const b = seen(across, down, { w: size, d: size, h: 0.25 });
    const el = resource(root, { kind: "layer", at: b, size: b });
    for (let i = 0; i < files; i++) {
      const at = seen(across + shift + (i - (files - 1) / 2) * 1.5, down, { w: FILE.w, d: FILE.d, h: 0.08 }, 0.25);
      solid(el, { kind: "chip", cls: "chip", at, h: at.h, shape: FILE, marks: FILE.marks });
    }
    actors.set(id, el);
  };
  folder("copy-test", -3.4, 0, 2.9, 3);
  folder("copy-prod", 3.4, 0, 2.9, 3);
  folder("chart", -4.2, -1, 2.9, 3);
  text("name-test", "test", [], point(-3.4, -2.4, 0.25), [-10, -40]);
  text("name-prod", "prod", ["prodSub"], point(3.4, -2.4, 0.25), [10, -40]);
  text("name-chart", "chart", [], point(-4.2, -3.4, 0.25), [-10, -40]);
  text("name-vals", "vals", ["valsSub"], point(-4.2, -0.6, 0.25), [-30, 110]);
  text("name-tmpl", "tmpl", ["tmplSub"], point(-2.5, -0.7, 0.25), [40, 40]);

  // The release: what Helm made out of the chart.
  actors.set("release", region(root, { at: RELEASE, size: RELEASE, line: "dashed", fill: true }));
  call("makes", point(-1.3, -1), point(0, -1));
  block("web", WEB, "deploy");
  const make = (id: string, b: Box, kind: "pod" | "pod-alt" = "pod") => actors.set(`pod-${id}`, pod(root, { kind, at: b, size: b, id }));
  PODS.forEach((b, i) => {
    make(String(i + 1), b);
    make(String(i + 3), b, "pod-alt");
  });
  text("name-rel", "rel", [], [RELEASE.x + 0.1, RELEASE.y + 0.1, 0], [10, -40]);
  REVISIONS.forEach((b, i) => block(`rev-${i + 1}`, b, "secret", "config"));
  text("name-one", "one", ["oneSub"], below(REVISIONS[0]!), [-10, 30]);
  text("name-two", "two", ["twoSub"], below(REVISIONS[1]!), [-10, 30]);
  text("name-three", "three", ["threeSub"], below(REVISIONS[2]!), [-10, 30]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: HelmState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: HelmState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<HelmState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<HelmState>({ view }) };
