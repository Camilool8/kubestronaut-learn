import { caption, floor, glyph, link, lit, pod, POD_OPACITY, POD_SIZE, podStatus, resource, stamp, type PodStatus } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { shieldGlyph } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 4.9 scene: two nodes and the three Pods of the Deployment `web`. Node-1 is emptied, first with nothing to stop
 * it, and then with a PodDisruptionBudget that wants two Pods ready at all times.
 */
export interface DrainState {
  picture: "before" | "together" | "budget" | "first" | "refused" | "moved";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  before: { picture: "before" },
  together: { picture: "together" },
  budget: { picture: "budget" },
  first: { picture: "first" },
  refused: { picture: "refused" },
  moved: { picture: "moved" },
  recap: { picture: "budget" },
} satisfies Record<string, DrainState>;

type Picture = DrainState["picture"];
const PODS = ["a", "b", "c", "d", "e"] as const;
type PodId = (typeof PODS)[number];

/** Pods a and b are on node-1, c is on node-2, and d and e are the ones that take over there. */
const STATUS: Record<Picture, Partial<Record<PodId, PodStatus>>> = {
  before: { a: "ready", b: "ready", c: "ready" },
  together: { a: "terminating", b: "terminating", c: "ready", d: "starting", e: "starting" },
  budget: { a: "ready", b: "ready", c: "ready" },
  first: { a: "terminating", b: "ready", c: "ready", d: "starting" },
  refused: { b: "ready", c: "ready", d: "starting" },
  moved: { c: "ready", d: "ready", e: "ready" },
};
const statusOf = (p: Picture, id: PodId): PodStatus => STATUS[p][id] ?? "absent";

/** The fact: the Pods that are ready. */
export const facts = (s: DrainState) => [{ id: "ready", value: PODS.filter((id) => statusOf(s.picture, id) === "ready").length }];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PLATE = { w: 3.7, d: 3.7, h: 0.3 };
const NODES = [seen(-4.6, 1.8, PLATE), seen(4.6, 1.8, PLATE)] as const;
const spot = (n: Box, i: number): Box => {
  const [dx, dy] = ([[0.35, 0.35], [2, 0.35], [0.35, 1.95]] as const)[i]!;
  return { x: n.x + dx, y: n.y + dy, z: n.h, ...POD_SIZE };
};
const PLACE: Record<PodId, Box> = { a: spot(NODES[0], 0), b: spot(NODES[0], 1), c: spot(NODES[1], 0), d: spot(NODES[1], 1), e: spot(NODES[1], 2) };
const RULE = seen(4.2, -8.4, { w: 2, d: 2, h: 0.6 });

/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, 0];
};

const LABEL_KEYS = ["node1", "node2", "closed", "empty", "pdb", "needs", "notYet"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  // The budget selects the Pods of `web`, on whatever node they are.
  actors.set("picks-0", link(root, point(2.5, -7.2), point(-2.8, -2), { style: "selector", cls: "link link--match" }));
  actors.set("picks-1", link(root, point(4.2, -6), point(4.2, -3.2), { style: "selector", cls: "link link--match" }));
  const pdb = resource(root, { kind: "config", at: RULE, size: RULE, sticker: { title: label("pdb"), sub: [label("needs")], anchor: [RULE.x + 0.15, RULE.y + RULE.d - 0.2, RULE.h], offset: [-46, -26] } });
  glyph(pdb, shieldGlyph(RULE.w * 0.76), { x: RULE.x + RULE.w * 0.12, y: RULE.y + RULE.d * 0.12, z: RULE.h });
  actors.set("pdb", pdb);

  NODES.forEach((n, i) => {
    actors.set(`node-${i}`, resource(root, { kind: "node", at: n, size: n, icon: { id: "node", at: { x: 2.65, y: 2.65 }, size: 0.75 } }));
    // From the outer front edge, so that a name with two lines stands beside the node and not on its corner.
    const at = { anchor: (i ? [n.x + n.w, n.y + 1, 0.1] : [n.x + 1, n.y + n.d, 0.1]) as Pt3, offset: [i ? 10 : -10, 74] as Offset };
    actors.set(`name-${i}`, caption(root, { title: label(i ? "node2" : "node1"), ...at }));
    if (i) return;
    actors.set("name-closed", caption(root, { title: label("node1"), sub: [label("closed")], ...at }));
    actors.set("name-empty", caption(root, { title: label("node1"), sub: [label("empty")], ...at }));
  });
  for (const id of PODS) actors.set(`pod-${id}`, pod(root, { kind: "pod", at: PLACE[id], id }));
  const b = PLACE.b;
  actors.set("wait", stamp(root, { at: [b.x + 0.1, b.y + 0.1, b.z + b.h + 1.3], text: label("notYet") }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const RULED = ["pdb", "picks-0", "picks-1"];
const REST: Record<Picture, readonly string[]> = {
  before: ["name-0"],
  together: ["name-closed"],
  budget: ["name-0", ...RULED],
  first: ["name-closed", ...RULED],
  refused: ["name-closed", ...RULED, "wait"],
  moved: ["name-empty", "pdb", "picks-1"],
};
const LIGHTS: Record<Picture, string> = { before: "node-0", together: "node-0", budget: "pdb", first: "pod-d", refused: "pod-b", moved: "node-0" };
const holds = (p: Picture): readonly string[] => ["node-0", "node-1", "name-1", ...REST[p], ...PODS.filter((id) => STATUS[p][id]).map((id) => `pod-${id}`)];
const ACTORS = [...new Set((Object.keys(REST) as Picture[]).flatMap(holds))];
const podOf = (id: string): PodId | undefined => PODS.find((p) => id === `pod-${p}`);

function view(s: DrainState): Record<string, ActorView> {
  const held = holds(s.picture);
  return Object.fromEntries(ACTORS.map((id) => {
    const p = podOf(id);
    return [id, { o: !held.includes(id) ? 0 : p ? POD_OPACITY[statusOf(s.picture, p)] : 1, lit: LIGHTS[s.picture] === id }];
  }));
}

function render(actors: Map<string, SVGGElement>, s: DrainState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    const p = podOf(id);
    if (p) podStatus(el, statusOf(s.picture, p));
  }
}

export const scene: SceneScript<DrainState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<DrainState>({ view }) };
