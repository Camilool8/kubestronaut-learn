import { app, caption, floor, layer, lit, machine, region, server } from "../../../engine/builders";
import { CENTRE, leftOf, rightOf, type Box } from "../../../engine/layout";
import { DIM_OPACITY } from "../../../engine/motion";
import { place, setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import { svgEl } from "../../../engine/shapes";

/**
 * Lesson 0.1 scene: the same three apps in every picture, each in its own column of one row. Only what is under them
 * changes: one server, a server each, then one server again with a hypervisor and a virtual machine each.
 */
export interface ServersState {
  picture: "shared" | "one-each" | "idle" | "hypervisor" | "guest-os";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  "shared-server": { picture: "shared" },
  "one-each": { picture: "one-each" },
  idle: { picture: "idle" },
  hypervisor: { picture: "hypervisor" },
  "guest-os": { picture: "guest-os" },
  recap: { picture: "guest-os" },
} satisfies Record<string, ServersState>;

/** The facts strip: the apps, the physical servers, and the operating systems to run. */
export const facts = (s: ServersState) => [
  { id: "apps", value: 3 },
  { id: "machines", value: s.picture === "one-each" || s.picture === "idle" ? 3 : 1 },
  { id: "os", value: s.picture === "shared" ? 1 : 3 },
];

/* ---------------------------------------------------------------- layout (grid tiles) */

const COLUMNS = [0, 1, 2] as const;
const PITCH = 3.2;
/** A block `w` by `d` in the middle of a column, moved by `dx` and `dy`, at height `z`. */
const inColumn = (i: number, w: number, d: number, h: number, z: number, dx = 0, dy = 0): Box => ({
  x: CENTRE + (i - 1) * PITCH + dx - w / 2,
  y: CENTRE + dy - d / 2,
  z,
  w,
  d,
  h,
});

const SERVER_H = 0.42;
const SLAB_H = 0.26;
const VM_H = 0.3;
const APP = { w: 1, d: 1, h: 0.62 };

const LONG = inColumn(1, 2 * PITCH + 2.8, 2.8, SERVER_H, 0);
const onLong = (h: number): Box => ({ x: LONG.x + 0.15, y: LONG.y + 0.15, z: SERVER_H, w: LONG.w - 0.3, d: LONG.d - 0.3, h });
const OS = onLong(SLAB_H);
const HYPERVISOR = onLong(SLAB_H);
const SERVERS = COLUMNS.map((i) => inColumn(i, 2.8, 2.8, SERVER_H, 0));
const SYSTEMS = COLUMNS.map((i) => inColumn(i, 2.5, 2.5, SLAB_H, SERVER_H));
const VMS = COLUMNS.map((i) => inColumn(i, 2.4, 2.4, VM_H, SERVER_H + SLAB_H));
const GUESTS = COLUMNS.map((i) => inColumn(i, 2, 2, SLAB_H, SERVER_H + SLAB_H + VM_H));

/** On a server an app takes the back one of four places; in a virtual machine it leaves room for the guest's gear. */
const HALF = 0.58;
const ASIDE = 0.25;
const APPS = COLUMNS.map((i) => inColumn(i, APP.w, APP.d, APP.h, SERVER_H + SLAB_H, -HALF, -HALF));
/** What App B takes of the shared server. */
const GRABBED = { x: CENTRE - 3.1, y: OS.y + 0.12, z: SERVER_H + SLAB_H, w: 5.05, d: OS.d - 0.24, h: 0 };

const LABEL_KEYS = ["server", "os", "appA", "appB", "appC", "grabbed", "unused", "vm", "hypervisor", "guestOs"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];
const APP_KEYS = ["appA", "appB", "appC"] as const;

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  actors.set("server", server(root, { at: LONG, size: LONG }));
  SERVERS.forEach((b, i) => actors.set(`server-${i}`, server(root, { at: b, size: b })));
  actors.set("os", layer(root, { at: OS, size: OS, gear: { x: 0.3, y: 1.35, size: 0.8 }, sticker: { title: label("os"), offset: [-34, -56], anchor: [OS.x, OS.y + OS.d - 0.2, OS.z + OS.h] } }));
  SYSTEMS.forEach((b, i) =>
    actors.set(`os-${i}`, layer(root, { at: b, size: b, gear: { x: 0.35, y: 1.42, size: 0.72 } })),
  );
  actors.set("hypervisor", layer(root, { at: HYPERVISOR, size: HYPERVISOR, sticker: { title: label("hypervisor"), offset: [-64, 76], anchor: [HYPERVISOR.x + 2.85, HYPERVISOR.y + HYPERVISOR.d, HYPERVISOR.z + HYPERVISOR.h] } }));
  actors.set("grabbed", region(root, { at: GRABBED, size: GRABBED, fill: true, sticker: { title: label("grabbed"), offset: [-70, 96], anchor: [GRABBED.x + 1.8, GRABBED.y + GRABBED.d, GRABBED.z] } }));

  // What nothing uses: two empty places beside each app and the gear.
  const unused = svgEl(root, "g", { class: "unused" });
  for (const b of APPS) {
    region(unused, { at: { ...b, x: b.x + 2 * HALF }, size: APP, line: "dashed" });
    region(unused, { at: { ...b, x: b.x + 2 * HALF, y: b.y + 2 * HALF }, size: APP, line: "dashed" });
  }
  actors.set("unused", unused);

  VMS.forEach((b, i) => actors.set(`vm-${i}`, machine(root, { at: b, size: b, ...(i === 0 ? { sticker: { title: label("vm"), offset: [-44, 20] as [number, number], anchor: leftOf(b) } } : {}) })));
  GUESTS.forEach((b, i) => actors.set(`guest-${i}`, layer(root, { at: b, size: b, gear: { x: 0.16, y: 1.2, size: 0.6 }, ...(i === 2 ? { sticker: { title: label("guestOs"), offset: [58, 26] as [number, number], anchor: rightOf(b) } } : {}) })));
  APPS.forEach((b, i) => actors.set(`app-${i}`, app(root, { at: b, size: APP, cls: "app", sticker: { title: label(APP_KEYS[i]!), offset: [26, -50], anchor: rightOf(b) } })));

  actors.set("name-server", caption(root, { title: label("server"), anchor: [LONG.x + LONG.w, LONG.y + 2.2, SERVER_H], offset: [30, 40] }));
  const last = SERVERS[2]!;
  actors.set("name-servers", caption(root, { title: label("server"), anchor: [last.x + last.w, last.y + 2.2, SERVER_H], offset: [30, 40] }));
  const first = SYSTEMS[0]!;
  actors.set("name-systems", caption(root, { title: label("os"), anchor: leftOf(first), offset: [-34, -56] }));
  const slot = APPS[0]!;
  actors.set("name-unused", caption(root, { title: label("unused"), anchor: [slot.x + 2 * HALF + 0.1, slot.y + 2 * HALF + APP.d, slot.z], offset: [-70, 84] }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const three = (id: string) => COLUMNS.map((i) => `${id}-${i}`);
/** What stands under and beside the apps in each picture. */
const HOLDS: Record<ServersState["picture"], readonly string[]> = {
  shared: ["server", "os", "grabbed", "name-server"],
  "one-each": [...three("server"), ...three("os"), "name-servers", "name-systems"],
  idle: [...three("server"), ...three("os"), "unused", "name-servers", "name-unused"],
  hypervisor: ["server", "hypervisor", ...three("vm"), "name-server"],
  "guest-os": ["server", "hypervisor", ...three("vm"), ...three("guest")],
};
const LIGHTS: Partial<Record<ServersState["picture"], readonly string[]>> = {
  shared: ["app-1"],
  hypervisor: ["hypervisor"],
  "guest-os": three("guest"),
};
/** Where the apps stand, from the place `build` drew them. */
const STAND: Record<ServersState["picture"], { x: number; y: number; z: number }> = {
  shared: { x: 0, y: 0, z: 0 },
  "one-each": { x: 0, y: 0, z: 0 },
  idle: { x: 0, y: 0, z: 0 },
  hypervisor: { x: HALF + ASIDE, y: HALF - ASIDE, z: VM_H },
  "guest-os": { x: HALF + ASIDE, y: HALF - ASIDE, z: VM_H + SLAB_H },
};
const UNDER = [...new Set(Object.values(HOLDS).flat())];

function view(s: ServersState): Record<string, ActorView> {
  const p = s.picture;
  const on = (id: string) => LIGHTS[p]?.includes(id) ?? false;
  return {
    ...Object.fromEntries(UNDER.map((id) => [id, { o: HOLDS[p].includes(id) ? 1 : 0, lit: on(id) }])),
    // App A and App C suffer when App B takes most of the one server.
    ...Object.fromEntries(three("app").map((id) => [id, { o: p === "shared" && id !== "app-1" ? DIM_OPACITY : 1, at: STAND[p], lit: on(id) }])),
  };
}

function render(actors: Map<string, SVGGElement>, s: ServersState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    if (a.at) place(el, a.at);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<ServersState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<ServersState>({ view }) };
