import { app, caption, card, floor, layer, lit, region, server } from "../../../engine/builders";
import { CENTRE, leftOf, type Box, type Offset } from "../../../engine/layout";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { CardSign } from "../../../engine/outlines";
import { svgEl } from "../../../engine/shapes";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 0.2 scene: lesson 0.1's three apps on one server with one operating system, and they never move. In front of
 * them lie the cards of what they see: first one shared set, then a set each, inside a wall each.
 */
export interface WallsState {
  picture: "one-os" | "chroot" | "limits" | "jail" | "zones";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  "one-os": { picture: "one-os" },
  chroot: { picture: "chroot" },
  "chroot-limits": { picture: "limits" },
  jail: { picture: "jail" },
  zones: { picture: "zones" },
  recap: { picture: "zones" },
} satisfies Record<string, WallsState>;

const VIEWS: Record<WallsState["picture"], number> = { "one-os": 0, chroot: 1, limits: 1, jail: 3, zones: 3 };
/** The facts strip: the apps, the one operating system, and how many things each app sees only its own of. */
export const facts = (s: WallsState) => [
  { id: "apps", value: 3 },
  { id: "os", value: 1 },
  { id: "views", value: VIEWS[s.picture] },
];

/* ---------------------------------------------------------------- layout (grid tiles) */

const COLUMNS = [0, 1, 2] as const;
const PITCH = 3;
/** The strip of the operating system beside the three columns, where its gear is. */
const STRIP = 1.2;
const DEPTH = 5;
const LONG: Box = { x: CENTRE - PITCH - 1.65 - STRIP / 2, y: CENTRE - DEPTH / 2, z: 0, w: 2 * PITCH + 3.3 + STRIP, d: DEPTH, h: 0.42 };
const OS: Box = { x: LONG.x + 0.15, y: LONG.y + 0.15, z: LONG.h, w: LONG.w - 0.3, d: LONG.d - 0.3, h: 0.26 };
const TOP = OS.z + OS.h;
const APP = { w: 1, d: 1, h: 0.62 };
const middle = (i: number) => CENTRE + STRIP / 2 + (i - 1) * PITCH;
const APPS = COLUMNS.map((i): Box => ({ x: middle(i) - APP.w / 2, y: OS.y + 0.42, z: TOP, ...APP }));
/** The two rows of cards in front of the apps. */
const ROWS = [OS.y + 1.85, OS.y + 3.1] as const;
const LEFT = -1.1;
const RIGHT = 0.1;
/** An app's own cards, in its column. */
const own = (i: number, sign: CardSign) => {
  const [dx, row] = { files: [LEFT, 0], processes: [RIGHT, 0], network: [LEFT, 1], limit: [RIGHT, 1], cpu: [0, 0] }[sign] as [number, 0 | 1];
  return { x: middle(i) + dx, y: ROWS[row], z: TOP };
};
/** The shared cards lie side by side in the middle of the front row. */
const SHARED = { processes: middle(1) - 1.7, network: middle(1) - 0.5, files: middle(1) + 0.7 } as const;
const shared = (sign: keyof typeof SHARED) => ({ x: SHARED[sign], y: ROWS[1], z: TOP });

const LABEL_KEYS = ["os", "files", "processes", "network", "shared", "jail", "zone", "limit"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  // The server and its operating system are one thing here: neither ever changes.
  const ground = svgEl(root, "g", { class: "ground" });
  server(ground, { at: LONG, size: LONG });
  layer(ground, { at: OS, size: OS, gear: { x: 0.2, y: OS.d - 1.15, size: 0.9 } });
  actors.set("ground", ground);

  /** A name stands off the front corner of a card, or off its left one. */
  const named = (title: LabelKey, at: { x: number; y: number }, side: "front" | "left", offset: Offset) => ({
    sticker: { title: label(title), offset, anchor: [side === "front" ? at.x + 0.9 : at.x + 0.02, at.y + (side === "front" ? 0.98 : 0.9), TOP + 0.1] as Pt3 },
  });

  // What is shared lies on one plate; the plate is shorter once the files are no longer on it.
  for (const n of [3, 2] as const) {
    const at = { x: SHARED.processes - 0.2, y: ROWS[1] - 0.2, z: TOP };
    actors.set(`shared-${n}`, region(root, { at, size: { w: n * 1.2 + 0.2, d: 1.4 }, fill: true, line: "dashed", sticker: { title: label("shared"), offset: [-60, 10], anchor: [at.x, at.y + 1.3, TOP] } }));
  }
  actors.set("shared-processes", card(root, { sign: "processes", at: shared("processes"), ...named("processes", shared("processes"), "front", [-40, 76]) }));
  actors.set("shared-network", card(root, { sign: "network", at: shared("network"), ...named("network", shared("network"), "front", [16, 84]) }));
  actors.set("shared-files", card(root, { sign: "files", at: shared("files"), ...named("files", shared("files"), "front", [50, 50]) }));

  // A wall round each app comes with the two cards it makes private: the processes and the network address.
  COLUMNS.forEach((i) => {
    const wall = svgEl(root, "g", { class: "wall" });
    region(wall, { at: { x: middle(i) - 1.35, y: OS.y + 0.2, z: TOP }, size: { w: 2.7, d: 4.25 }, fill: true });
    const [processes, network] = [own(i, "processes"), own(i, "network")];
    card(wall, { sign: "processes", at: processes, ...(i === 2 ? named("processes", processes, "front", [70, 20]) : {}) });
    card(wall, { sign: "network", at: network, ...(i === 0 ? named("network", network, "left", [-40, 40]) : {}) });
    actors.set(`wall-${i}`, wall);
    actors.set(`app-${i}`, app(root, { at: APPS[i]!, size: APP }));
    const [files, limit] = [own(i, "files"), own(i, "limit")];
    actors.set(`files-${i}`, card(root, { sign: "files", at: files, ...(i === 0 ? named("files", files, "left", [-70, -56]) : {}) }));
    actors.set(`limit-${i}`, card(root, { sign: "limit", at: limit, ...(i === 2 ? named("limit", limit, "front", [50, 40]) : {}) }));
  });

  actors.set("name-os", caption(root, { title: label("os"), anchor: leftOf(OS), offset: [-30, -64] }));
  for (const name of ["jail", "zone"] as const) actors.set(`name-${name}`, caption(root, { title: label(name), anchor: [middle(2) + 1.35, OS.y + 0.5, TOP], offset: [40, -40] }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const three = (id: string) => COLUMNS.map((i) => `${id}-${i}`);
const STILL = ["ground", ...three("app")];
const CHROOT = [...three("files"), "shared-2", "shared-processes", "shared-network"];
/** What each picture adds to the server, its operating system and the three apps. */
const HOLDS: Record<WallsState["picture"], readonly string[]> = {
  "one-os": ["shared-3", "shared-files", "shared-processes", "shared-network", "name-os"],
  chroot: CHROOT,
  limits: CHROOT,
  jail: [...three("wall"), ...three("files"), "name-jail"],
  zones: [...three("wall"), ...three("files"), ...three("limit"), "name-zone"],
};
const LIGHTS: Record<WallsState["picture"], readonly string[]> = {
  "one-os": [],
  chroot: three("files"),
  limits: ["shared-processes", "shared-network"],
  jail: [],
  zones: three("limit"),
};
const CHANGING = [...new Set(Object.values(HOLDS).flat())];

function view(s: WallsState): Record<string, ActorView> {
  return {
    ...Object.fromEntries(STILL.map((id) => [id, { o: 1 }])),
    ...Object.fromEntries(CHANGING.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture].includes(id) }])),
  };
}

function render(actors: Map<string, SVGGElement>, s: WallsState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<WallsState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<WallsState>({ view }) };
