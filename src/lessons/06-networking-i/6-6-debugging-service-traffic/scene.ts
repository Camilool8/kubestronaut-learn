import { caption, chip, chipSize, floor, link, lit, pod, POD_SIZE, podStatus, resource, solid, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 6.6 scene: the way of one call, from Pod a to the Service, its list and a web Pod. The call fails, and each picture
 * looks at one part of the way: the name, the list, the labels, the Pod itself, the port.
 */
export interface FixState {
  picture: "fails" | "name" | "empty" | "labels" | "direct" | "works";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  fails: { picture: "fails" },
  name: { picture: "name" },
  list: { picture: "empty" },
  labels: { picture: "labels" },
  direct: { picture: "direct" },
  works: { picture: "works" },
  recap: { picture: "works" },
} satisfies Record<string, FixState>;

type Picture = FixState["picture"];

const WAY = ["pod-a", "name-a", "svc", "pod-web"];
const HOLDS: Record<Picture, readonly string[]> = {
  fails: [...WAY, "calls", "name-svc", "name-web", "stamp-fails"],
  name: ["pod-a", "name-a", "ask", "answer", "pod-dns", "name-dns"],
  empty: [...WAY, "calls", "name-svc", "name-web", "sheet", "name-empty"],
  labels: ["svc", "looks-for", "pod-web", "has", "tag"],
  direct: [...WAY, "name-svc-port", "name-web-port", "direct"],
  works: [...WAY, "calls", "sends", "name-svc", "name-web-port", "sheet", "name-list", "stamp-works"],
};
const LIGHTS: Record<Picture, string> = { fails: "", name: "pod-dns", empty: "sheet", labels: "svc", direct: "pod-web", works: "pod-web" };

/** The fact: the mistakes that are still in the manifest. */
const LEFT: Record<Picture, number> = { fails: 2, name: 2, empty: 2, labels: 1, direct: 1, works: 0 };
export const facts = (s: FixState) => [{ id: "left", value: LEFT[s.picture] }];

/** The two lines with a mistake, once they are right. */
export const codeLines = (s: FixState): Record<number, string> => {
  const lines: Record<number, string> = {};
  if (LEFT[s.picture] < 2) lines[7] = "    app: web";
  if (LEFT[s.picture] < 1) lines[10] = "    targetPort: 80";
  return lines;
};

/* ---------------------------------------------------------------- layout (grid tiles) */

const A = seen(-6.4, 0, POD_SIZE);
const SVC = seen(-0.6, 0, { w: 1.9, d: 1.6, h: 0.55 });
const WEB = seen(5.8, 0, { w: 1.2, d: 1.4, h: 1.15 });
const DNS = seen(5.8, 0, { w: 1.2, d: 1.4, h: 1.15 });
const PAPER = note(1.6);
const SHEET = seen(-0.6, 5, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const TAG = chipSize("tag");

/** A point as it looks: `across` and `down` from the centre, on the floor or on a node. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["podA", "svc", "web", "dns", "dnsSays", "slice", "empty", "ips", "looksFor", "wrong", "has", "sendsTo", "listens", "fails", "works"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });
  const call = (id: string, from: Pt3, to: Pt3, cls = "link") => actors.set(id, link(root, from, to, { style: "call", cls }));
  const text = (id: string, title: LabelKey, sub: LabelKey[], anchor: Pt3, offset: Offset) => actors.set(id, caption(root, { title: label(title), ...(sub.length ? { sub: sub.map(label) } : {}), anchor, offset }));
  const above = (b: Box): Pt3 => [b.x + 0.1, b.y + 0.1, b.z + b.h];
  const below = (b: Box): Pt3 => [b.x + b.w - 0.1, b.y + b.d - 0.1, b.z];

  call("calls", point(-4.9, 0), point(-2.9, 0));
  call("sends", point(1.7, 0), point(4, 0));
  call("ask", point(-4.9, -0.5), point(4, -3));
  call("answer", point(4, -2), point(-4.9, 0.5));
  actors.set("direct", link(root, point(-5.2, -1), point(4.2, -1), { style: "call", via: [point(-3.4, -4.6), point(2.6, -4.6)], cls: "link" }));

  actors.set("pod-a", pod(root, { kind: "pod", at: A, id: "a" }));
  text("name-a", "podA", [], above(A), [-8, -56]);
  actors.set("pod-dns", pod(root, { kind: "pod-alt", at: DNS, size: DNS, id: "dns" }));
  text("name-dns", "dns", ["dnsSays"], above(DNS), [0, -60]);
  actors.set("pod-web", pod(root, { kind: "pod", at: WEB, size: WEB, id: "web" }));
  text("name-web", "web", [], below(WEB), [10, 60]);
  text("name-web-port", "web", ["listens"], below(WEB), [10, 70]);
  text("has", "web", ["has"], above(WEB), [0, -70]);
  actors.set("svc", resource(root, { kind: "network", at: SVC, size: SVC, icon: "svc" }));
  text("name-svc", "svc", [], above(SVC), [0, -70]);
  text("name-svc-port", "svc", ["sendsTo"], below(SVC), [-10, 60]);
  text("looks-for", "svc", ["looksFor", "wrong"], above(SVC), [-20, -70]);
  const tag = seen(5.8, 4, TAG);
  actors.set("tag", chip(root, { look: "tag", at: tag }));

  actors.set("sheet", solid(root, { kind: "chip", cls: "chip", at: SHEET, h: SHEET.h, shape: PAPER, marks: PAPER.marks }));
  const corner: Pt3 = [SHEET.x + 0.2, SHEET.y + SHEET.d - 0.2, SHEET.h];
  text("name-empty", "slice", ["empty"], corner, [-90, 20]);
  text("name-list", "slice", ["ips"], corner, [-90, 20]);
  actors.set("stamp-fails", stamp(root, { at: point(2.5, 4.4, 0.2), text: label("fails") }));
  actors.set("stamp-works", stamp(root, { at: point(3, 4.6, 0.2), text: label("works") }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: FixState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: FixState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<FixState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<FixState>({ view }) };
