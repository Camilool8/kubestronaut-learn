import { chip, chipSize, floor, link, lit, pod, POD_SIZE, podStatus, region, resource, solid } from "../../../engine/builders";
import { backOf, frontOf, leftOf, rightOf, seen, type Offset } from "../../../engine/layout";
import { DIM_OPACITY } from "../../../engine/motion";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 3.2 scene: names, namespaces, labels and selectors, one picture per step, all drawn about the same centre. Two
 * Namespaces, `dev` and `prod`, each hold a Pod `web` and a Pod `api`; a selector lights the Pods it matches and the
 * others step back without their stickers.
 */
export interface NamesState {
  picture: "name" | "namespaces" | "initial" | "scoped" | "labels" | "selector" | "used-by" | "annotations" | "recap";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  name: { picture: "name" },
  namespaces: { picture: "namespaces" },
  initial: { picture: "initial" },
  "cluster-scoped": { picture: "scoped" },
  labels: { picture: "labels" },
  selector: { picture: "selector" },
  "used-by": { picture: "used-by" },
  annotations: { picture: "annotations" },
  recap: { picture: "recap" },
} satisfies Record<string, NamesState>;

/** The facts strip: the Pods a selector picks, of the four on the stage. */
export const facts = (s: NamesState) => [{ id: "matched", value: s.picture === "selector" || s.picture === "recap" ? 2 : s.picture === "used-by" ? 1 : 0, max: 4 }];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PLOT = { w: 4.4, d: 4.4, h: 0 };
const PLOTS = { dev: seen(-4.7, 0, PLOT), prod: seen(4.7, 0, PLOT) } as const;
/** The web Pods stand on the inner side of their plots, the api Pods on the outer side. */
const PODS = [
  { id: "dev-web", name: "podWeb", tags: ["web", "frontend"], box: seen(-3.1, -0.5, POD_SIZE), offset: [-14, -98] },
  { id: "dev-api", name: "podApi", tags: ["api", "backend"], box: seen(-6.3, -0.5, POD_SIZE), offset: [-46, -40] },
  { id: "prod-web", name: "podWeb", tags: ["web", "frontend"], box: seen(3.1, -0.5, POD_SIZE), offset: [14, -98] },
  { id: "prod-api", name: "podApi", tags: ["api", "backend"], box: seen(6.3, -0.5, POD_SIZE), offset: [46, -40] },
] as const;
const [DEV_WEB, , PROD_WEB] = PODS;

const BIG = { w: 2.4, d: 2.88, h: 2.35 };
const SYSTEM = [["nsDefault", 0, -4], ["nsSystem", -4.6, 0], ["nsPublic", 4.6, 0], ["nsLease", 0, 4]] as const;
const SVC = seen(-4.7, 2.45, { w: 1.7, d: 1.3, h: 0.45 });
const NODE = seen(0, 4.9, { w: 3.4, d: 3.4, h: 0.3 });

const LABEL_KEYS = [
  "dev", "prod", "nsDefault", "nsSystem", "nsPublic", "nsLease", "tagApp", "tagTier", "query", "annotation", "note", "podWeb", "podApi", "uid", "node", "svc", "labelTitle",
] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey, v = "") => (labels[k] ?? "").replace(/\{[vq]\}/, v);
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  // The two Namespaces, then the four every cluster starts with.
  for (const key of ["dev", "prod"] as const) {
    const b = PLOTS[key];
    actors.set(`ns-${key}`, region(root, { at: b, size: b, fill: true, icon: { id: "ns", size: 0.8 }, sticker: { title: label(key), offset: [key === "dev" ? -30 : 30, 44], anchor: [b.x + b.w - 0.09, b.y + b.d - 0.09, 0] } }));
    // The same plot without its name, for the picture that is about the Pods' labels: their room is below the plots.
    actors.set(`plot-${key}`, region(root, { at: b, size: b, fill: true, icon: { id: "ns", size: 0.8 } }));
  }
  SYSTEM.forEach(([key, across, down], i) => {
    const b = seen(across, down, { w: 3.2, d: 3.2, h: 0 });
    const offset: Offset = across === 0 ? [i === 0 ? 40 : 40, i === 0 ? -30 : 34] : [across < 0 ? -20 : 20, 50];
    const anchor: Pt3 = across === 0 ? [b.x + b.w - 0.6, b.y + (i === 0 ? 0 : b.d), 0] : [b.x + (across < 0 ? 0.6 : b.w), b.y + (across < 0 ? b.d : 0.6), 0];
    actors.set(`sys-${i}`, region(root, { at: b, size: b, fill: true, icon: { id: "ns", size: 1.1 }, sticker: { title: label(key), offset, anchor } }));
  });
  actors.set("node", resource(root, { kind: "node", at: NODE, size: NODE, icon: { id: "node", at: { x: 1.1, y: 1.1 }, size: 1.2 }, sticker: { title: label("node"), offset: [40, 26], anchor: rightOf(NODE) } }));

  // What a selector picks: a dashed line from who asks to each Pod that matches.
  const asks = chipSize("tag");
  const ask = seen(0, 3.4, { ...asks });
  for (const p of [DEV_WEB, PROD_WEB]) {
    actors.set(`match-${p.id}`, link(root, [ask.x + ask.w / 2, ask.y + ask.d / 2, 0], [p.box.x + p.box.w / 2, p.box.y + p.box.d, 0], { style: "selector", cls: "link link--match" }));
  }
  actors.set("match-svc", link(root, [SVC.x + SVC.w / 2, SVC.y, 0], [DEV_WEB.box.x + DEV_WEB.box.w / 2, DEV_WEB.box.y + DEV_WEB.box.d, 0], { style: "selector", cls: "link link--match" }));

  // Each Pod three ways, in one place: with its name, with its labels, and bare for when it steps back.
  for (const p of PODS) {
    /** With its labels an api Pod's sticker is tall, so it stands below the Pod and never on it. */
    const below = p.name === "podApi";
    const sticker = (sub?: string[]) => ({
      title: label(p.name),
      ...(sub ? { sub } : {}),
      offset: (sub && below ? [p.offset[0] / 2, 92] : [...p.offset]) as Offset,
      anchor: p.offset[0] < 0 ? leftOf(p.box) : rightOf(p.box),
    });
    actors.set(`named-${p.id}`, pod(root, { kind: "pod", at: p.box, id: p.id, sticker: sticker() }));
    actors.set(`tagged-${p.id}`, pod(root, { kind: "pod", at: p.box, id: p.id, sticker: sticker([label("tagApp", p.tags[0]), label("tagTier", p.tags[1])]) }));
    if (p.id !== "dev-web") actors.set(`bare-${p.id}`, pod(root, { kind: "pod", at: p.box, id: p.id }));
  }
  actors.set("ask", chip(root, { look: "tag", at: ask, sticker: { title: label("query", "app=web"), offset: [20, 40], anchor: [ask.x + ask.w, ask.y + ask.d, asks.h] } }));
  actors.set("svc", resource(root, { kind: "network", at: SVC, size: SVC, icon: "svc", sticker: { title: label("svc"), sub: [label("query", "tier=frontend")], offset: [64, 30], anchor: rightOf(SVC) } }));

  // One Pod from close up: its name and UID, then a label on one side and an annotation on the other.
  const alone = seen(0, 0, BIG);
  actors.set("big", pod(root, { kind: "pod", at: alone, size: BIG, id: "big", sticker: { title: label("podWeb"), sub: [label("uid")], offset: [60, -20], anchor: rightOf(alone) } }));
  actors.set("big-bare", pod(root, { kind: "pod", at: alone, size: BIG, id: "big-bare", sticker: { title: label("podWeb"), offset: [-60, -30], anchor: backOf(alone) } }));
  const tagAt = seen(-5, 1.6, { ...asks });
  actors.set("big-tag", chip(root, { look: "tag", at: tagAt, sticker: { title: label("labelTitle"), sub: [label("tagApp", "web")], offset: [-30, 50], anchor: [tagAt.x + 0.02, tagAt.y + tagAt.d * 0.64, asks.h] } }));
  const sheet = note(1.7);
  const noteAt = seen(5.2, 1.6, { w: sheet.w, d: sheet.d, h: 0.08 });
  actors.set("big-note", solid(root, { kind: "chip", cls: "note", at: noteAt, h: 0.08, shape: sheet, marks: sheet.marks, sticker: { title: label("annotation"), sub: [label("note")], offset: [10, 70], anchor: frontOf(noteAt) } }));

  for (const [id, el] of actors) if (/^(named|tagged|bare|big$|big-bare)/.test(id)) podStatus(el, "ready");
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const all = (look: "named" | "tagged") => PODS.map((p) => `${look}-${p.id}`);
/** What each picture holds, in full view. */
const HOLDS: Record<Exclude<NamesState["picture"], "recap">, readonly string[]> = {
  name: ["big"],
  namespaces: ["ns-dev", "ns-prod", ...all("named")],
  initial: SYSTEM.map((_, i) => `sys-${i}`),
  scoped: ["ns-dev", "ns-prod", "node"],
  labels: ["plot-dev", "plot-prod", ...all("tagged")],
  selector: ["ns-dev", "ns-prod", "ask", "match-dev-web", "match-prod-web", "tagged-dev-web", "tagged-prod-web"],
  "used-by": ["ns-dev", "ns-prod", "svc", "match-svc", "tagged-dev-web"],
  annotations: ["big-bare", "big-tag", "big-note"],
};
/** What stays in the picture but steps back: dimmed, and without a sticker. */
const BACK: Partial<Record<NamesState["picture"], readonly string[]>> = {
  selector: ["bare-dev-api", "bare-prod-api"],
  "used-by": ["bare-dev-api", "bare-prod-web", "bare-prod-api"],
};
/** What a picture lights: what the selector picks, or the thing the step is about. */
const LIGHTS: Partial<Record<NamesState["picture"], readonly string[]>> = {
  scoped: ["node"],
  selector: ["tagged-dev-web", "tagged-prod-web"],
  "used-by": ["tagged-dev-web"],
  annotations: ["big-note"],
};
const ACTORS = [...new Set([...Object.values(HOLDS), ...Object.values(BACK)].flat())];

function view(s: NamesState): Record<string, ActorView> {
  // The recap is the selector's picture: names, namespaces, labels and what picks by them, together.
  const picture = s.picture === "recap" ? "selector" : s.picture;
  const o = (id: string) => (HOLDS[picture].includes(id) ? 1 : BACK[picture]?.includes(id) ? DIM_OPACITY : 0);
  return Object.fromEntries(ACTORS.map((id) => [id, { o: o(id), lit: LIGHTS[picture]?.includes(id) ?? false }]));
}

function render(actors: Map<string, SVGGElement>, s: NamesState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<NamesState> = { labelKeys: LABEL_KEYS, labelParams: { tagApp: ["v"], tagTier: ["v"], query: ["q"] }, build, render, view, ...pictures<NamesState>({ view }) };
