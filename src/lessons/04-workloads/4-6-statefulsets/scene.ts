import { caption, floor, link, lit, pod, POD_OPACITY, POD_SIZE, podStatus, resource, type PodStatus } from "../../../engine/builders";
import { seen, type Box } from "../../../engine/layout";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 4.6 scene: first the Deployment `web` of lesson 4.4, where a lost Pod comes back with a new name. Then the
 * StatefulSet `db`: three numbered Pods in a row, each with its own claim under it, and the headless Service `db`.
 */
export interface SetState {
  picture: "copies" | "numbered" | "claims" | "back" | "address" | "fewer";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  copies: { picture: "copies" },
  numbered: { picture: "numbered" },
  claims: { picture: "claims" },
  back: { picture: "back" },
  address: { picture: "address" },
  fewer: { picture: "fewer" },
  recap: { picture: "claims" },
} satisfies Record<string, SetState>;

type Picture = SetState["picture"];
const N = [0, 1, 2] as const;

/** The state of db-0, db-1 and db-2 in each picture. */
const DB: Record<Picture, readonly PodStatus[]> = {
  copies: ["absent", "absent", "absent"],
  numbered: ["ready", "starting", "absent"],
  claims: ["ready", "ready", "ready"],
  back: ["ready", "starting", "ready"],
  address: ["ready", "ready", "ready"],
  fewer: ["ready", "ready", "absent"],
};
/** The Pods of the Deployment: one is lost, and one with a new name takes over. */
const WEB: readonly PodStatus[] = ["ready", "ready", "terminating", "starting"];

/** The facts: the Pods that are ready. */
export const facts = (s: SetState) => [{ id: "ready", value: (s.picture === "copies" ? WEB : DB[s.picture]).filter((p) => p === "ready").length }];

/** Line 18 of the manifest: how many Pods you ask for. */
export const codeLines = (s: SetState): Record<number, string> => (s.picture === "fewer" ? { 18: "  replicas: 2" } : {});

/* ---------------------------------------------------------------- layout (grid tiles) */

const SLAB = seen(1.5, 0.4, { w: 6.4, d: 1.9, h: 0.35 });
const DEPLOY: Box = { x: SLAB.x - 3.3, y: SLAB.y + 0.05, z: 0, w: 1.8, d: 1.8, h: 0.6 };
const webAt = (i: number): Box => ({ x: SLAB.x + 1.9 + i * 1.1, y: SLAB.y + (SLAB.d - POD_SIZE.d) / 2, z: SLAB.h, ...POD_SIZE });

const BIG = { w: 1.4, d: 1.6, h: 1.2 };
const across = (i: number) => (i - 1) * 4;
const dbAt = (i: number) => seen(across(i), 0, BIG);
const claimAt = (i: number) => seen(across(i), 5, { w: 1.7, d: 1.7, h: 0.5 });
const TOP = seen(0, -6.8, { w: 1.9, d: 1.9, h: 0.6 });

/** A point on the floor as it looks: `x` across and `y` down from the centre. */
const point = (x: number, y: number): Pt3 => {
  const b = seen(x, y, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, 0];
};

const LABEL_KEYS = ["deploy", "lost", "lostSub", "fresh", "freshSub", "sts", "svc", "svcSub", "db", "dbStarting", "dbSame", "address", "claim", "kept"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey, n = 0) => (labels[k] ?? "").replace("{n}", String(n));
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  // The Deployment of lesson 4.4, its ReplicaSet and four Pods, of which one goes and one comes.
  const mid = SLAB.y + SLAB.d / 2;
  actors.set("web-owns", link(root, [DEPLOY.x + DEPLOY.w + 0.1, mid, 0], [SLAB.x - 0.1, mid, 0], { style: "owner", cls: "link" }));
  actors.set("web", resource(root, { kind: "controller", at: DEPLOY, size: DEPLOY, icon: "deploy", sticker: { title: label("deploy"), anchor: [DEPLOY.x + 0.15, DEPLOY.y + 0.15, DEPLOY.h], offset: [0, -76] } }));
  actors.set("web-rs", resource(root, { kind: "set", at: SLAB, size: SLAB, icon: { id: "rs", at: { x: 0.35, y: 0.45 }, size: 1 } }));
  WEB.forEach((_, i) => actors.set(`web-${i}`, pod(root, { kind: "pod", at: webAt(i), id: `web-${i}` })));
  const lost = webAt(2);
  const fresh = webAt(3);
  actors.set("web-lost", caption(root, { title: label("lost"), sub: [label("lostSub")], anchor: [lost.x + 0.12, lost.y + 0.12, lost.z + lost.h], offset: [10, -104] }));
  actors.set("web-fresh", caption(root, { title: label("fresh"), sub: [label("freshSub")], anchor: [fresh.x + 0.1, fresh.y + fresh.d, fresh.z + 0.1], offset: [-40, 84] }));

  // What stands behind the row: the StatefulSet that owns the Pods, or the Service that gives them their names.
  for (const i of N) {
    const from = point(across(i) * 0.3, -5);
    const to = point(across(i) * 0.85, -1.9);
    // Only the Pods that exist have an owner's line: the third one has to wait.
    if (i < 2) actors.set(`owns-${i}`, link(root, from, to, { style: "owner", cls: "link" }));
    actors.set(`picks-${i}`, link(root, from, to, { style: "selector", cls: "link link--match" }));
  }
  const topAnchor: Pt3 = [TOP.x + TOP.w - 0.15, TOP.y + 0.2, TOP.h];
  actors.set("sts", resource(root, { kind: "controller", at: TOP, size: TOP, icon: "sts", sticker: { title: label("sts"), anchor: topAnchor, offset: [50, -36] } }));
  actors.set("svc", resource(root, { kind: "network", at: TOP, size: TOP, icon: "svc", sticker: { title: label("svc"), sub: [label("svcSub")], anchor: topAnchor, offset: [50, -36] } }));

  for (const i of N) {
    const p = dbAt(i);
    const c = claimAt(i);
    actors.set(`mount-${i}`, link(root, point(across(i), 1.7), point(across(i), 3.5), { style: "mount", cls: "link" }));
    actors.set(`db-${i}`, pod(root, { kind: "pod", at: p, size: BIG, id: `db-${i}` }));
    const foot: Pt3 = [p.x + p.w - 0.1, p.y + p.d - 0.1, 0];
    const head: Pt3 = [p.x + 0.15, p.y + 0.15, p.h];
    const side = (i - 1) * 14;
    if (i === 0) actors.set("foot-0", caption(root, { title: label("db", i), anchor: foot, offset: [side, 50] }));
    if (i === 1) actors.set("foot-starting", caption(root, { title: label("db", i), sub: [label("dbStarting")], anchor: foot, offset: [side, 50] }));
    actors.set(`name-${i}`, caption(root, { title: label("address", i), anchor: foot, offset: [side, 50] }));
    actors.set(`head-${i}`, caption(root, { title: label("db", i), anchor: head, offset: [side, -46] }));
    if (i === 1) actors.set("head-same", caption(root, { title: label("db", i), sub: [label("dbSame")], anchor: head, offset: [side, -56] }));
    const under: Pt3 = [c.x + c.w - 0.1, c.y + c.d - 0.1, 0];
    const claim = (sub?: string[]) => resource(root, { kind: "storage", at: c, size: c, icon: "pvc", sticker: { title: label("claim", i), ...(sub ? { sub } : {}), anchor: under, offset: [side, 46] } });
    actors.set(`claim-${i}`, claim());
    if (i === 2) actors.set("claim-kept", claim([label("kept")]));
  }
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const row = (id: string, only: readonly number[] = N) => only.map((i) => `${id}-${i}`);
const HOLDS: Record<Picture, readonly string[]> = {
  copies: ["web", "web-owns", "web-rs", ...WEB.map((_, i) => `web-${i}`), "web-lost", "web-fresh"],
  numbered: ["sts", ...row("owns", [0, 1]), ...row("db", [0, 1]), "foot-0", "foot-starting"],
  claims: [...row("db"), ...row("head"), ...row("mount"), ...row("claim")],
  back: [...row("db"), ...row("head", [0, 2]), "head-same", ...row("mount"), ...row("claim")],
  address: ["svc", ...row("picks"), ...row("db"), ...row("name")],
  fewer: [...row("db", [0, 1]), ...row("head", [0, 1]), ...row("mount", [0, 1]), ...row("claim", [0, 1]), "claim-kept"],
};
const LIGHTS: Record<Picture, string> = { copies: "web-3", numbered: "sts", claims: "", back: "db-1", address: "svc", fewer: "claim-kept" };
const ACTORS = [...new Set(Object.values(HOLDS).flat())];
const POD = /^(db|web)-(\d)$/;

function statusOf(p: Picture, id: string): PodStatus | undefined {
  const m = POD.exec(id);
  if (!m) return undefined;
  if (m[1] === "web") return p === "copies" ? WEB[Number(m[2])] : "absent";
  return DB[p][Number(m[2])];
}

function view(s: SetState): Record<string, ActorView> {
  const p = s.picture;
  return Object.fromEntries(ACTORS.map((id) => {
    const status = statusOf(p, id);
    return [id, { o: !HOLDS[p].includes(id) ? 0 : status ? POD_OPACITY[status] : 1, lit: LIGHTS[p] === id }];
  }));
}

function render(actors: Map<string, SVGGElement>, s: SetState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    const status = statusOf(s.picture, id);
    if (status) podStatus(el, status);
  }
}

export const scene: SceneScript<SetState> = {
  labelKeys: LABEL_KEYS,
  labelParams: { db: ["n"], address: ["n"], claim: ["n"] },
  build,
  render,
  view,
  ...pictures<SetState>({ view }),
};
