import { app, caption, card, floor, layer, link, lit, region } from "../../../engine/builders";
import { backOf, CENTRE, leftOf, rightOf, type Box } from "../../../engine/layout";
import { DIM_OPACITY } from "../../../engine/motion";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";

/**
 * Lesson 0.3 scene: one process on the Linux kernel, in the middle of every picture. On its left is how much it uses,
 * which a cgroup limits; on its right is what it sees, which namespaces limit. The two lines cross round the process,
 * and a last line round both is what people call a container.
 */
export interface KernelState {
  picture: "process" | "cgroup" | "namespaces" | "lxc" | "recipe";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  "plain-process": { picture: "process" },
  cgroups: { picture: "cgroup" },
  namespaces: { picture: "namespaces" },
  lxc: { picture: "lxc" },
  recipe: { picture: "recipe" },
  recap: { picture: "recipe" },
} satisfies Record<string, KernelState>;

/** The facts: the kernel features round the process, and the types of namespace Linux has. */
export const facts = (s: KernelState) => [
  { id: "features", value: s.picture === "process" ? 0 : s.picture === "cgroup" ? 1 : 2 },
  { id: "nstypes", value: 8 },
];

/* ---------------------------------------------------------------- layout (grid tiles) */

const KERNEL: Box = { x: CENTRE - 4.4, y: CENTRE - 3, z: 0, w: 8.8, d: 5.8, h: 0.36 };
const TOP = KERNEL.h;
const PROCESS: Box = { x: CENTRE - 0.6, y: CENTRE - 0.55, z: TOP, w: 1.2, d: 1.2, h: 0.72 };
const at = (dx: number, dy: number) => ({ x: CENTRE + dx, y: CENTRE + dy, z: TOP });
const CPU = at(-3.3, -0.45);
const LIMIT = at(-2.1, -0.45);
/** The system's own process list and network, and the process's private ones. */
const GLOBAL = { processes: at(1.35, -2.55), network: at(2.65, -2.55) };
const OWN = { processes: at(1.3, -0.45), network: at(2.55, -0.45) };
const CGROUP = { at: at(-3.65, -0.95), size: { w: 4.75, d: 2 } };
const NAMESPACES = { at: at(-1, -1.2), size: { w: 4.9, d: 2.5 } };
const CONTAINER = { at: at(-3.95, -1.5), size: { w: 8.1, d: 3.1 } };
const LXC: Box = { x: CENTRE + 0.4, y: KERNEL.y + KERNEL.d + 0.9, z: 0, w: 1.2, d: 1.2, h: 0.72 };

const LABEL_KEYS = ["kernel", "process", "cpuMem", "procList", "network", "cgroup", "limit", "namespaces", "lxc", "container"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });
  actors.set("kernel", layer(root, { at: KERNEL, size: KERNEL, gear: { x: 0.3, y: KERNEL.d - 1.1, size: 0.85 }, sticker: { title: label("kernel"), offset: [-40, -40], anchor: leftOf(KERNEL) } }));

  const end = (r: typeof CGROUP, dx: number, dy: number): [number, number, number] => [r.at.x + r.size.w * dx, r.at.y + r.size.d * dy, TOP];
  actors.set("container", region(root, { ...CONTAINER, line: "dotted", fill: true, sticker: { title: label("container"), offset: [50, 40], anchor: end(CONTAINER, 1, 0.8) } }));
  actors.set("cgroup", region(root, { ...CGROUP, sticker: { title: label("cgroup"), offset: [-70, 80], anchor: end(CGROUP, 0.3, 1) } }));
  actors.set("namespaces", region(root, { ...NAMESPACES, line: "dashed", sticker: { title: label("namespaces"), offset: [50, -40], anchor: end(NAMESPACES, 1, 0.12) } }));

  for (const sign of ["processes", "network"] as const) {
    actors.set(`global-${sign}`, card(root, { sign, at: GLOBAL[sign] }));
    actors.set(`own-${sign}`, card(root, { sign, at: OWN[sign] }));
  }
  actors.set("cpu", card(root, { sign: "cpu", at: CPU }));
  actors.set("limit", card(root, { sign: "limit", at: LIMIT }));
  actors.set("process", app(root, { at: PROCESS, size: PROCESS, cls: "app process", sticker: { title: label("process"), offset: [14, -96], anchor: backOf(PROCESS) } }));

  // LXC is a program outside the kernel, and it drives both features.
  actors.set("to-cgroup", link(root, [LXC.x, LXC.y + 0.3, 0.3], end(CGROUP, 0.62, 1), { style: "call", cls: "link" }));
  actors.set("to-namespaces", link(root, [LXC.x + LXC.w, LXC.y + 0.3, 0.3], end(NAMESPACES, 0.75, 1), { style: "call", cls: "link" }));
  actors.set("lxc", app(root, { at: LXC, size: LXC, sticker: { title: label("lxc"), offset: [-50, 30], anchor: leftOf(LXC) } }));

  const right = (p: { x: number; y: number }): [number, number, number] => [p.x + 0.98, p.y + 0.1, TOP + 0.1];
  const front = (p: { x: number; y: number }): [number, number, number] => [p.x + 0.9, p.y + 0.98, TOP + 0.1];
  actors.set("name-cpu", caption(root, { title: label("cpuMem"), anchor: backOf({ ...CPU, w: 1, d: 1, h: 0.1 }), offset: [-24, -84] }));
  actors.set("name-limit", caption(root, { title: label("limit"), anchor: front(LIMIT), offset: [-20, 110] }));
  actors.set("name-global-processes", caption(root, { title: label("procList"), anchor: right(GLOBAL.processes), offset: [10, -70] }));
  actors.set("name-global-network", caption(root, { title: label("network"), anchor: right(GLOBAL.network), offset: [50, -20] }));
  actors.set("name-own-processes", caption(root, { title: label("procList"), anchor: front(OWN.processes), offset: [-10, 90] }));
  actors.set("name-own-network", caption(root, { title: label("network"), anchor: rightOf({ ...OWN.network, w: 1, d: 1, h: 0.1 }), offset: [70, 40] }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const GLOBALS = ["global-processes", "global-network"];
const OWNS = ["own-processes", "own-network"];
const BOTH = ["kernel", "process", "cpu", "limit", "cgroup", "namespaces", ...OWNS];
const HOLDS: Record<KernelState["picture"], readonly string[]> = {
  process: ["kernel", "process", "cpu", ...GLOBALS, "name-cpu", "name-global-processes", "name-global-network"],
  cgroup: ["kernel", "process", "cpu", "limit", "cgroup", ...GLOBALS, "name-cpu", "name-limit"],
  namespaces: [...BOTH, "name-own-processes", "name-own-network"],
  lxc: [...BOTH, "lxc", "to-cgroup", "to-namespaces"],
  recipe: [...BOTH, "container"],
};
/** The system's own list and network step back once the process has private ones. */
const BACK: Partial<Record<KernelState["picture"], readonly string[]>> = { namespaces: GLOBALS, lxc: GLOBALS, recipe: GLOBALS };
const LIGHTS: Partial<Record<KernelState["picture"], readonly string[]>> = {
  process: ["process"],
  cgroup: ["limit"],
  namespaces: OWNS,
  lxc: ["lxc"],
};
const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: KernelState): Record<string, ActorView> {
  const p = s.picture;
  const o = (id: string) => (HOLDS[p].includes(id) ? 1 : BACK[p]?.includes(id) ? DIM_OPACITY : 0);
  return Object.fromEntries(ACTORS.map((id) => [id, { o: o(id), lit: LIGHTS[p]?.includes(id) ?? false }]));
}

function render(actors: Map<string, SVGGElement>, s: KernelState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<KernelState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<KernelState>({ view }) };
