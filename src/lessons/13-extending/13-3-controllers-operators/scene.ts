import { caption, door, floor, glyph, link, lit, resource, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { loopGlyph, note } from "../../../engine/outlines";
import type { IconId } from "../../../engine/shapes";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 13.3 scene: a Certificate, a custom resource, lies on the API server. cert-manager, the controller of 7.3, reads it and writes the Secret.
 * Somebody deletes the Secret, and it comes back. With the operator stopped, it does not.
 */
export interface OperatorState {
  picture: "missing" | "operator" | "declare" | "heals" | "stopped" | "knows";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  missing: { picture: "missing" },
  operator: { picture: "operator" },
  declare: { picture: "declare" },
  heals: { picture: "heals" },
  stopped: { picture: "stopped" },
  knows: { picture: "knows" },
  recap: { picture: "declare" },
} satisfies Record<string, OperatorState>;

type Picture = OperatorState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  missing: ["api", "cert", "ctrl", "reads", "name-cert-stored", "name-ctrl"],
  operator: ["api", "ctrl", "crd-1", "crd-2", "brings", "name-api", "name-cm", "name-kinds"],
  declare: ["api", "cert", "ctrl", "reads", "secret", "writes", "name-cert", "name-cm-plain", "name-secret"],
  heals: ["api", "cert", "ctrl", "reads", "secret", "writes", "name-cert", "name-cm-plain", "name-again"],
  stopped: ["api", "cert", "no-ctrl", "no-secret", "name-says", "name-stop", "name-gone"],
  knows: ["api", "cert", "ctrl", "reads", "db-1", "db-2", "db-3", "runs", "name-admin", "name-dbop"],
};
const LIGHTS: Record<Picture, string> = { missing: "ctrl", operator: "crd-1", declare: "secret", heals: "secret", stopped: "no-ctrl", knows: "ctrl" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.25);
const API = seen(-5, 0, { w: 2.3, d: 2.3, h: 1.1 });
const CERT = seen(-5, 0, { w: PAPER.w, d: PAPER.d, h: 0.1 }, API.h);
const CTRL = seen(0.5, 0, { w: 1.9, d: 1.9, h: 0.7 });
const SECRET = seen(5.4, 0, { w: 1.6, d: 1.6, h: 0.5 });
const CRDS = [seen(-1.6, -5.4, { w: PAPER.w, d: PAPER.d, h: 0.1 }), seen(1.2, -5.4, { w: PAPER.w, d: PAPER.d, h: 0.1 })] as const;
/** The three Pods of a database. */
const DB = ([[5.4, -2.2], [4.1, 1.8], [6.7, 1.8]] as const).map(([x, y]) => seen(x, y, { w: 1.1, d: 1.25, h: 1.1 }));

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["api", "cert", "certSub", "stored", "ctrl", "loop", "cm", "cmSub", "kinds", "kindsSub", "secret", "secretSub", "again", "stop", "stopSub", "says", "gone", "goneSub", "dbop", "dbopSub", "admin", "adminSub"] as const;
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
  const block = (id: string, b: Box, icon: IconId, kind: "controller" | "network" | "config" = "controller") => actors.set(id, resource(root, { kind, at: b, size: b, icon }));
  const api = resource(root, { kind: "control-plane", at: API, size: API });
  door(api, { at: API, d: API.d, x: 0.4, w: 0.6, h: API.h * 0.6 });
  actors.set("api", api);
  text("name-api", "api", [], below(API), [-30, 50]);
  paper("cert", CERT);
  const top = above(CERT);
  text("name-cert", "cert", ["certSub"], top, [-20, -60]);
  text("name-cert-stored", "cert", ["stored"], top, [-20, -60]);
  text("name-says", "cert", ["says"], top, [-20, -60]);
  text("name-admin", "admin", ["adminSub"], top, [-20, -60]);

  // The controller of 7.3, with its loop.
  const ctrl = resource(root, { kind: "controller", at: CTRL, size: CTRL });
  glyph(ctrl, loopGlyph(1.2), { x: CTRL.x + 0.35, y: CTRL.y + 0.35, z: CTRL.h });
  actors.set("ctrl", ctrl);
  gone("no-ctrl", CTRL);
  call("reads", point(-1.3, 0.2), point(-2.9, 0.2));
  const head = above(CTRL);
  text("name-ctrl", "ctrl", ["loop"], head, [30, -60]);
  text("name-cm", "cm", ["cmSub"], below(CTRL), [40, 40]);
  text("name-cm-plain", "cm", [], head, [30, -60]);
  text("name-stop", "stop", ["stopSub"], head, [30, -60]);
  text("name-dbop", "dbop", ["dbopSub"], head, [30, -60]);
  CRDS.forEach((b, i) => actors.set(`crd-${i + 1}`, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.fold, icon: "crd", iconFrac: 0.62 })));
  call("brings", point(-2.5, -4.2), point(-3.7, -2.6));
  text("name-kinds", "kinds", ["kindsSub"], above(CRDS[1]), [30, -30]);

  // What it makes.
  call("writes", point(2.3, 0.2), point(3.7, 0.2));
  block("secret", SECRET, "secret", "config");
  gone("no-secret", SECRET);
  const foot = below(SECRET);
  text("name-secret", "secret", ["secretSub"], foot, [20, 50]);
  text("name-again", "secret", ["again"], foot, [20, 50]);
  text("name-gone", "gone", ["goneSub"], foot, [20, 50]);
  DB.forEach((b, i) => actors.set(`db-${i + 1}`, resource(root, { kind: "pod", at: b, size: b, icon: "pod" })));
  call("runs", point(2.3, 0.2), point(3.6, 0.2));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: OperatorState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: OperatorState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<OperatorState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<OperatorState>({ view }) };
