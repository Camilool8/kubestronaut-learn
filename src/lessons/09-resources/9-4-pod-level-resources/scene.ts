import { caption, container, floor, lit, pod, podStatus, region, resource, rim } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 9.4 scene: the Pod shop from the inside, a tray as in 4.1, with two containers. First each container has a ground and a limit of its own
 * (as in 9.1), then one line around both. Then the node keeps one ground for the whole Pod, and logs gets a limit of its own as well.
 */
export interface BudgetState {
  picture: "each" | "shared" | "reserved" | "both";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  each: { picture: "each" },
  shared: { picture: "shared" },
  reserved: { picture: "reserved" },
  both: { picture: "both" },
  recap: { picture: "shared" },
} satisfies Record<string, BudgetState>;

type Picture = BudgetState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  each: ["pod-open", "name-open", "line-app", "line-logs", "app", "name-app", "logs", "name-logs"],
  shared: ["pod-open", "name-shared", "line-both", "app", "name-app-more", "logs", "name-logs-plain"],
  reserved: ["node", "name-node", "ground", "pod-open", "line-both", "app", "logs", "name-one"],
  both: ["pod-open", "name-shared", "line-both", "line-logs", "app", "name-app-plain", "logs", "name-own"],
};
const LIGHTS: Record<Picture, string> = { each: "line-app", shared: "line-both", reserved: "ground", both: "line-logs" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

/** The open Pod: a long tray down the x axis, on a node that is there only in one step. */
const LIFT = 0.35;
const TRAY = seen(0, 0, { w: 6.4, d: 3.4, h: 0.45 }, LIFT);
const TOP = LIFT + TRAY.h;
const NODE = seen(0, 0, { w: 8.6, d: 5.6, h: LIFT });
const GROUND: Box = { x: TRAY.x - 0.4, y: TRAY.y - 0.4, z: LIFT, w: TRAY.w + 0.8, d: TRAY.d + 0.8, h: 0 };
const BOX = { w: 1.35, d: 1.35, h: 1.15 };
const APP: Box = { x: TRAY.x + 1, y: TRAY.y + 1, z: TOP, ...BOX };
const LOGS: Box = { x: TRAY.x + 4.05, y: TRAY.y + 1, z: TOP, ...BOX };
const around = (b: Box, by: number): Box => ({ x: b.x - by, y: b.y - by, z: TOP, w: b.w + 2 * by, d: b.d + 2 * by, h: 0 });
const BOTH: Box = { x: TRAY.x + 0.3, y: TRAY.y + 0.35, z: TOP, w: TRAY.w - 0.6, d: TRAY.d - 0.7, h: 0 };

const LABEL_KEYS = ["app", "appSub", "logs", "logsSub", "pod", "podSub", "appMore", "appMoreSub", "node", "nodeSub", "one", "own", "refused", "tooBig"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });
  const text = (id: string, title: LabelKey, sub: LabelKey[], anchor: Pt3, offset: Offset) => actors.set(id, caption(root, { title: label(title), ...(sub.length ? { sub: sub.map(label) } : {}), anchor, offset }));
  const above = (b: Box): Pt3 => [b.x + 0.1, b.y + 0.1, b.z + b.h];
  const below = (b: Box): Pt3 => [b.x + b.w - 0.1, b.y + b.d - 0.1, b.z];
  /** What a Pod asks for: the ground it stands on. */
  const request = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, fill: true }));
  /** The most it may use: a dashed line around that ground. */
  const limit = (id: string, b: Box) => actors.set(id, region(root, { at: b, size: b, line: "dashed" }));
  const box = (id: string, b: Box) => actors.set(id, container(root, { at: b, size: b, cls: "container" }));
  actors.set("node", resource(root, { kind: "node", at: NODE, size: NODE, icon: { id: "node", at: { x: 7.6, y: 4.6 }, size: 0.7 } }));
  text("name-node", "node", ["nodeSub"], below(NODE), [-20, 40]);
  request("ground", GROUND);
  const g = pod(root, { kind: "pod", at: TRAY, size: TRAY, id: "open", icon: { at: { x: 0.2, y: TRAY.d - 0.85 }, size: 0.6 } });
  rim(g, TRAY);
  actors.set("pod-open", g);
  text("name-open", "pod", [], below(TRAY), [-20, 50]);
  text("name-shared", "pod", ["podSub"], below(TRAY), [-20, 50]);
  text("name-one", "pod", ["one"], above(APP), [-10, -90]);
  limit("line-app", around(APP, 0.45));
  limit("line-logs", around(LOGS, 0.45));
  limit("line-both", BOTH);
  box("app", APP);
  box("logs", LOGS);
  text("name-app", "app", ["appSub"], above(APP), [-10, -90]);
  text("name-app-more", "app", ["appMoreSub"], above(APP), [-10, -90]);
  text("name-app-plain", "app", [], above(APP), [-10, -90]);
  text("name-logs", "logs", ["logsSub"], above(LOGS), [20, -90]);
  text("name-logs-plain", "logs", [], above(LOGS), [20, -90]);
  text("name-own", "logs", ["own"], above(LOGS), [20, -90]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: BudgetState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: BudgetState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<BudgetState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<BudgetState>({ view }) };
