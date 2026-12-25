import { app, caption, card, floor, link, lit, region, server, solid } from "../../../engine/builders";
import { backOf, CENTRE, frontOf, leftOf, rightOf, type Box, type Offset } from "../../../engine/layout";
import { DIM_OPACITY } from "../../../engine/motion";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 1.1 scene: lesson 0.3's process and its cards, now on the server they run on. The server's own cards stand along
 * the back; each step gives the process one of its own in front of the server's, which steps back. What is limited is on
 * the process's left, what it sees on its right, and the two lines cross round it.
 */
export interface ByHandState {
  picture: "server" | "list" | "network" | "files" | "limit" | "runc" | "whole";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  "on-the-server": { picture: "server" },
  "own-list": { picture: "list" },
  "own-network": { picture: "network" },
  "own-files": { picture: "files" },
  limit: { picture: "limit" },
  runc: { picture: "runc" },
  recap: { picture: "whole" },
} satisfies Record<string, ByHandState>;

type Picture = ByHandState["picture"];
const OWN: Record<Picture, number> = { server: 0, list: 1, network: 2, files: 3, limit: 3, runc: 3, whole: 3 };
const LIMITED: readonly Picture[] = ["limit", "runc", "whole"];
/** The facts: what the process has for itself, and the limits on it. */
export const facts = (s: ByHandState) => [
  { id: "own", value: OWN[s.picture] },
  { id: "limits", value: LIMITED.includes(s.picture) ? 1 : 0 },
];

/* ---------------------------------------------------------------- layout (grid tiles) */

const SERVER: Box = { x: CENTRE - 4.4, y: CENTRE - 3.4, z: 0, w: 8.8, d: 6.8, h: 0.36 };
const TOP = SERVER.h;
const at = (dx: number, dy: number) => ({ x: CENTRE + dx, y: CENTRE + dy, z: TOP });
const PROCESS: Box = { ...at(-2, -0.95), w: 1.2, d: 1.2, h: 0.72 };
const OTHERS: Box[] = [
  { ...at(-0.4, 1.7), w: 1.2, d: 1.2, h: 0.72 },
  { ...at(1.9, 1.7), w: 1.2, d: 1.2, h: 0.72 },
];
const SIGNS = ["processes", "network", "files"] as const;
const COLUMN = { processes: -0.1, network: 1.2, files: 2.5 } as const;
const LIMIT = at(-3.5, -0.85);
const SMALL = { at: at(-2.5, -1.45), size: { w: 2.2, d: 2.2 } };
const CGROUP = { at: at(-3.8, -1.35), size: { w: 3.35, d: 2 } };
const NAMESPACES = { at: at(-2.4, -1.6), size: { w: 6.2, d: 2.5 } };
const CONTAINER = { at: at(-4.1, -1.85), size: { w: 8.2, d: 3 } };
const RUNC: Box = { ...at(1.2, 2.15), w: 1.1, d: 1.1, h: 0.66 };
const SHEET = note(1.1);
const CONFIG = at(-1.6, 2.1);

const LABEL_KEYS = ["server", "process", "others", "container", "procList", "network", "files", "namespaces", "cgroup", "limit", "runc", "config"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];
const NAMES = { processes: "procList", network: "network", files: "files" } as const satisfies Record<(typeof SIGNS)[number], LabelKey>;

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });
  actors.set("server", server(root, { at: SERVER, size: SERVER, sticker: { title: label("server"), offset: [-30, 50], anchor: [SERVER.x + 0.1, SERVER.y + SERVER.d - 0.6, SERVER.h] } }));

  const end = (r: typeof CGROUP, dx: number, dy: number): Pt3 => [r.at.x + r.size.w * dx, r.at.y + r.size.d * dy, TOP];
  actors.set("small", region(root, { ...SMALL, line: "dotted", fill: true, sticker: { title: label("container"), offset: [-50, -50], anchor: end(SMALL, 0, 0.6) } }));
  actors.set("container", region(root, { ...CONTAINER, line: "dotted", fill: true, sticker: { title: label("container"), offset: [50, 40], anchor: end(CONTAINER, 1, 0.85) } }));
  actors.set("cgroup", region(root, { ...CGROUP }));
  actors.set("namespaces", region(root, { ...NAMESPACES, line: "dashed" }));
  actors.set("name-cgroup", caption(root, { title: label("cgroup"), anchor: end(CGROUP, 0, 0.75), offset: [-50, 30] }));
  actors.set("name-namespaces", caption(root, { title: label("namespaces"), anchor: end(NAMESPACES, 1, 0.8), offset: [50, 40] }));

  for (const sign of SIGNS) {
    actors.set(`global-${sign}`, card(root, { sign, at: at(COLUMN[sign], -3.05) }));
    actors.set(`own-${sign}`, card(root, { sign, at: at(COLUMN[sign], -0.85) }));
  }
  actors.set("limit", card(root, { sign: "limit", at: LIMIT }));
  actors.set("process", app(root, { at: PROCESS, size: PROCESS, cls: "app process" }));
  actors.set("name-process", caption(root, { title: label("process"), anchor: backOf(PROCESS), offset: [-30, -84] }));
  OTHERS.forEach((b, i) => actors.set(`other-${i}`, app(root, { at: b, size: b, cls: "app process" })));
  actors.set("name-others", caption(root, { title: label("others"), anchor: rightOf(OTHERS[1]!), offset: [40, 50] }));

  // runc reads the sheet and makes the container.
  actors.set("config", solid(root, { kind: "chip", cls: "config", at: CONFIG, h: 0.08, shape: SHEET, marks: SHEET.marks, sticker: { title: label("config"), offset: [-40, 50], anchor: [CONFIG.x + 0.1, CONFIG.y + SHEET.d - 0.1, TOP + 0.08] } }));
  actors.set("reads", link(root, [CONFIG.x + SHEET.w + 0.2, RUNC.y + 0.55, TOP], [RUNC.x - 0.35, RUNC.y + 0.55, TOP], { style: "call", cls: "link" }));
  actors.set("makes", link(root, [RUNC.x + 0.55, RUNC.y - 0.05, TOP], [RUNC.x + 0.55, CONTAINER.at.y + CONTAINER.size.d + 0.08, TOP], { style: "call", cls: "link" }));
  actors.set("runc", app(root, { at: RUNC, size: RUNC, sticker: { title: label("runc"), offset: [40, 40], anchor: frontOf(RUNC) } }));

  const front = (sign: (typeof SIGNS)[number]): Pt3 => [CENTRE + COLUMN[sign] + 0.9, CENTRE + 0.1, TOP + 0.1];
  const OFFSETS: Record<(typeof SIGNS)[number], Offset> = { processes: [-30, 100], network: [-20, 100], files: [-10, 100] };
  for (const sign of SIGNS) {
    actors.set(`name-own-${sign}`, caption(root, { title: label(NAMES[sign]), anchor: front(sign), offset: OFFSETS[sign] }));
  }
  actors.set("name-global-processes", caption(root, { title: label("procList"), anchor: [CENTRE + COLUMN.processes + 0.9, CENTRE - 2.95, TOP + 0.1], offset: [30, -60] }));
  actors.set("name-limit", caption(root, { title: label("limit"), anchor: leftOf({ ...LIMIT, w: 1, d: 1, h: 0.1 }), offset: [-40, -60] }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const own = (n: number) => SIGNS.slice(0, n).map((s) => `own-${s}`);
const names = (n: number) => SIGNS.slice(0, n).map((s) => `name-own-${s}`);
const GLOBALS = SIGNS.map((s) => `global-${s}`);
const BASE = ["server", "process", ...GLOBALS];
const SEES = [...BASE, "namespaces", "name-namespaces"];
/** The finished container: the server's own cards leave, so the picture is about what is inside the line. */
const WHOLE = ["server", "process", "namespaces", "cgroup", "limit", "container", ...own(3)];
const HOLDS: Record<Picture, readonly string[]> = {
  server: ["server", "process", "small", "other-0", "other-1", "name-others", "name-process", "global-processes", "name-global-processes"],
  list: [...SEES, ...own(1), ...names(1), "name-process"],
  network: [...SEES, ...own(2), ...names(2)],
  files: [...SEES, ...own(3), ...names(3)],
  limit: [...BASE, "namespaces", ...own(3), "cgroup", "limit", "name-cgroup", "name-limit", "name-process"],
  runc: [...WHOLE, "config", "runc", "reads", "makes"],
  whole: [...WHOLE, ...names(3), "name-limit"],
};
const LIGHTS: Partial<Record<Picture, readonly string[]>> = {
  server: ["global-processes"],
  list: ["own-processes"],
  network: ["own-network"],
  files: ["own-files"],
  limit: ["limit"],
  runc: ["runc"],
};
const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: ByHandState): Record<string, ActorView> {
  const p = s.picture;
  // The server's card steps back once the process has one of its own.
  const behind = p === "server" ? [] : GLOBALS.slice(0, OWN[p]);
  const o = (id: string) => (!HOLDS[p].includes(id) ? 0 : behind.includes(id) ? DIM_OPACITY : 1);
  return Object.fromEntries(ACTORS.map((id) => [id, { o: o(id), lit: LIGHTS[p]?.includes(id) ?? false }]));
}

function render(actors: Map<string, SVGGElement>, s: ByHandState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<ByHandState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<ByHandState>({ view }) };
