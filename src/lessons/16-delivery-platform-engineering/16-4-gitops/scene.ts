import { app, caption, floor, glyph, laptop, link, lit, pod, podStatus, region, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import type { IconId } from "../../../engine/shapes";
import { loopGlyph, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 16.4 scene: Git on the left, the cluster on the right. First a pipeline and a person reach into the cluster from outside.
 * Then a controller inside the cluster reads Git and makes the cluster the same.
 */
export interface GitopsState {
  picture: "push" | "git" | "agent" | "sync" | "heal" | "rules";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  push: { picture: "push" },
  git: { picture: "git" },
  agent: { picture: "agent" },
  sync: { picture: "sync" },
  heal: { picture: "heal" },
  rules: { picture: "rules" },
  recap: { picture: "agent" },
} satisfies Record<string, GitopsState>;

type Picture = GitopsState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  push: ["cluster", "web", "pod-1", "pod-2", "ci", "laptop", "reach-1", "reach-2", "name-ci", "name-you", "name-clu"],
  git: ["git", "cluster", "web", "pod-1", "pod-2", "name-git", "name-clu"],
  agent: ["git", "cluster", "argo", "pulls", "applies", "web", "pod-1", "pod-2", "name-git", "name-argo"],
  sync: ["git", "commit", "cluster", "argo", "pulls", "applies", "web", "pod-3", "pod-4", "name-com", "name-argo"],
  heal: ["git", "commit", "cluster", "argo", "pulls", "web", "pod-3", "pod-4", "no-1", "no-2", "low", "reach-3", "stamp-undo", "name-hand"],
  rules: ["git", "commit", "cluster", "argo", "pulls", "applies", "web", "pod-3", "pod-4", "secret", "name-rev", "name-sec"],
};
const LIGHTS: Record<Picture, string> = { push: "ci", git: "git", agent: "argo", sync: "commit", heal: "argo", rules: "git" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const FILE = note(0.85);
const POD = { w: 0.95, d: 1.1, h: 0.9 };
const PODS = [seen(4.4, -1.4, POD), seen(4.4, 0.4, POD)];
const MORE = [seen(5.7, -0.5, POD), seen(5.7, 1.2, POD)];
const CLUSTER = seen(3, 0, { w: 4.7, d: 4.7, h: 0 });
const ARGO = seen(0.1, 0, { w: 1.5, d: 1.5, h: 0.6 });
const WEB = seen(2.6, 0, { w: 1.3, d: 1.3, h: 0.5 });
const COMMIT = seen(-4.4, 0, { w: FILE.w, d: FILE.d, h: 0.08 }, 0.25);
const PIPE = seen(-4.8, -2.4, { w: 1.4, d: 1.4, h: 0.7 });
const LAPTOP = seen(-4.8, 2.4, { w: 1.4, d: 1.4, h: 0.2 });
const LOW = seen(-3.5, 4.1, { w: 1.4, d: 1.4, h: 0.2 });
const SECRET = seen(-5.2, 3.8, { w: 1.2, d: 1.2, h: 0.4 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["ci", "ciSub", "you", "youSub", "git", "gitSub", "clu", "argo", "argoSub", "com", "comSub", "hand", "handSub", "undo", "rev", "revSub", "sec", "secSub"] as const;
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
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  const block = (id: string, b: Box, icon: IconId, kind: "controller" | "network" | "config" = "controller") => actors.set(id, resource(root, { kind, at: b, size: b, icon }));
  actors.set("cluster", region(root, { at: CLUSTER, size: CLUSTER, line: "dashed", fill: true }));
  text("name-clu", "clu", [], [CLUSTER.x + 0.1, CLUSTER.y + 0.1, 0], [10, -30]);

  // From outside: a pipeline and a person.
  actors.set("ci", app(root, { at: PIPE, size: PIPE }));
  actors.set("laptop", laptop(root, { at: LAPTOP, size: LAPTOP }));
  call("reach-1", point(-3.4, -1.9), point(1.3, -0.4));
  call("reach-2", point(-3.4, 2), point(1.3, 0.6));
  text("name-ci", "ci", ["ciSub"], above(PIPE), [-10, -40]);
  text("name-you", "you", ["youSub"], below(LAPTOP), [-10, 40]);

  // Git, and the controller that reads it.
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
  folder("git", -5.1, 0, 2.4, 1, -0.75);
  actors.set("commit", solid(root, { kind: "chip", cls: "chip", at: COMMIT, h: COMMIT.h, shape: FILE, marks: FILE.marks }));
  text("name-git", "git", ["gitSub"], point(-5.1, -2, 0.25), [-10, -50]);
  text("name-rev", "rev", ["revSub"], point(-5.1, -2, 0.25), [-10, -50]);
  text("name-com", "com", ["comSub"], point(-4.3, -0.3, 0.33), [0, -120]);
  const argo = resource(root, { kind: "controller", at: ARGO, size: ARGO });
  glyph(argo, loopGlyph(1.1), { x: ARGO.x + 0.2, y: ARGO.y + 0.2, z: ARGO.h });
  actors.set("argo", argo);
  call("pulls", point(-1.4, 0.2), point(-2.7, 0.2));
  call("applies", point(1.2, 0.2), point(1.5, 0.2));
  text("name-argo", "argo", ["argoSub"], below(ARGO), [-10, 80]);
  block("web", WEB, "deploy");
  const make = (id: string, b: Box, kind: "pod" | "pod-alt" = "pod") => actors.set(`pod-${id}`, pod(root, { kind, at: b, size: b, id }));
  PODS.forEach((b, i) => {
    make(String(i + 1), b);
    make(String(i + 3), b, "pod-alt");
  });

  // A change by hand, and what happens to it.
  MORE.forEach((b, i) => gone(`no-${i + 1}`, b));
  actors.set("low", laptop(root, { at: LOW, size: LOW }));
  call("reach-3", point(-2.2, 3.6), point(1.9, 1.2));
  text("name-hand", "hand", ["handSub"], below(LOW), [-10, 30]);
  seal("stamp-undo", "undo", point(4.6, 3.2));
  block("secret", SECRET, "secret", "config");
  text("name-sec", "sec", ["secSub"], below(SECRET), [10, 30]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: GitopsState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: GitopsState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<GitopsState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<GitopsState>({ view }) };
