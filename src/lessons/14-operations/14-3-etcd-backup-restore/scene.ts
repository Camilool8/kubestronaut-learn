import { caption, door, floor, link, lit, resource, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { cloud, disc, note } from "../../../engine/outlines";
import type { IconId } from "../../../engine/shapes";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 14.3 scene: the API server and etcd of 2.3, and next to etcd what is stored in it: the Deployment web. A backup is one file.
 * After the backup web is deleted and shop is new. The restore brings back web, and shop is lost.
 */
export interface BackupState {
  picture: "all" | "save" | "away" | "after" | "restore" | "back" | "members";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  all: { picture: "all" },
  save: { picture: "save" },
  away: { picture: "away" },
  after: { picture: "after" },
  restore: { picture: "restore" },
  back: { picture: "back" },
  members: { picture: "members" },
  recap: { picture: "back" },
} satisfies Record<string, BackupState>;

type Picture = BackupState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  all: ["api", "etcd", "stores", "web", "name-api", "name-etcd-all", "name-web"],
  save: ["api", "etcd", "stores", "web", "saves", "file", "name-etcd-runs", "name-file"],
  away: ["api", "etcd", "stores", "file", "cloud", "moves", "name-file-plain", "name-away"],
  after: ["api", "etcd", "stores", "no-web", "shop", "file", "name-web-gone", "name-shop", "name-file-plain"],
  restore: ["no-api", "file", "new-etcd", "fills", "name-stop", "name-new", "name-file-plain"],
  back: ["api", "etcd", "stores", "web", "no-shop", "name-back", "name-lost"],
  members: ["api", "etcd", "stores", "etcd-2", "etcd-3", "copies-2", "copies-3", "no-web", "name-three", "name-copy"],
};
const LIGHTS: Record<Picture, string> = { all: "etcd", save: "file", away: "cloud", after: "shop", restore: "new-etcd", back: "web", members: "etcd" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.4);
const API = seen(-4.6, 0, { w: 2.1, d: 2, h: 1.4 });
const ETCD = seen(0.4, 0, { w: 1.8, d: 1.8, h: 1 });
const FILE = seen(5.4, 0, { w: PAPER.w, d: PAPER.d, h: 0.1 });
/** Two more members, behind the first and in front of it. */
const MEMBERS = [seen(5, -2.8, ETCD), seen(5, 2.8, ETCD)] as const;
const OBJ = { w: 1.4, d: 1.4, h: 0.5 };
const WEB = seen(-1.6, 4.8, OBJ);
const SHOP = seen(2, 4.8, OBJ);
const CLOUD = cloud(2.8);
const PLACE = seen(5.4, 5.6, { w: CLOUD.w, d: CLOUD.d, h: 0.35 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["api", "etcd", "all", "web", "shop", "shopSub", "webGone", "deleted", "file", "fileSub", "runs", "away", "awaySub", "stop", "stopSub", "new", "newSub", "back", "backSub", "lost", "lostSub", "three", "threeSub", "copy"] as const;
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
  const api = resource(root, { kind: "control-plane", at: API, size: API, icon: "api" });
  door(api, { at: API, d: API.d, x: 0.5, w: 0.7, h: API.h * 0.6 });
  actors.set("api", api);
  const store = (id: string, b: Box) => actors.set(id, solid(root, { kind: "control-plane", cls: "etcd", at: b, h: b.h, shape: { ring: disc(b.w), w: b.w, d: b.d }, bands: [b.h * 0.34, b.h * 0.68], icon: "etcd", iconFrac: 0.6 }));
  store("etcd", ETCD);
  call("stores", point(-2.6, 0.2), point(-1.2, 0.2));
  text("name-api", "api", [], above(API), [-20, -40]);
  const top = above(ETCD);
  text("name-etcd-all", "etcd", ["all"], top, [20, -60]);
  text("name-etcd-runs", "etcd", ["runs"], top, [-20, -60]);
  text("name-three", "three", ["threeSub"], top, [-20, -60]);

  // What is stored in it.
  block("web", WEB, "deploy");
  block("shop", SHOP, "deploy");
  gone("no-web", WEB);
  gone("no-shop", SHOP);
  const [left, right] = [below(WEB), below(SHOP)];
  text("name-web", "web", [], left, [-40, 40]);
  text("name-web-gone", "webGone", ["deleted"], left, [-60, 30]);
  text("name-back", "back", ["backSub"], left, [-60, 30]);
  text("name-copy", "webGone", ["copy"], left, [-60, 30]);
  text("name-shop", "shop", ["shopSub"], right, [30, 40]);
  text("name-lost", "lost", ["lostSub"], right, [30, 40]);

  // The file, and where it goes.
  call("saves", point(2.2, 0.2), point(3.9, 0.2));
  paper("file", FILE);
  text("name-file", "file", ["fileSub"], above(FILE), [20, -50]);
  text("name-file-plain", "file", [], above(FILE), [20, -50]);
  actors.set("cloud", solid(root, { kind: "chip", cls: "cloud", at: PLACE, h: PLACE.h, shape: CLOUD, marks: [] }));
  call("moves", point(5.4, 1.5), point(5.4, 3.4));
  text("name-away", "away", ["awaySub"], [PLACE.x + 0.2, PLACE.y + PLACE.d * 0.8, 0.1], [-60, 30]);

  // The restore: nothing runs, and a new folder is filled from the file.
  gone("no-api", API);
  text("name-stop", "stop", ["stopSub"], above(API), [-20, -40]);
  store("new-etcd", ETCD);
  call("fills", point(3.9, 0.2), point(2.2, 0.2));
  text("name-new", "new", ["newSub"], below(ETCD), [10, 50]);

  // Three members: each change goes to all of them.
  store("etcd-2", MEMBERS[0]);
  store("etcd-3", MEMBERS[1]);
  call("copies-2", point(2, -0.8), point(3.4, -1.9));
  call("copies-3", point(2, 1.2), point(3.4, 2.2));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: BackupState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: BackupState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<BackupState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<BackupState>({ view }) };
