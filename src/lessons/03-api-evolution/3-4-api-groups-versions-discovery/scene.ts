import { app, caption, door, floor, link, lit, region, resource, solid } from "../../../engine/builders";
import { leftOf, rightOf, seen, type Box, type Offset } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 3.4 scene: three API groups, each a dotted line round the kinds in it; one kind in two versions; and then
 * kubectl and the API server, where every object has an address.
 */
export interface GroupsState {
  picture: "groups" | "names" | "versions" | "address" | "verbs" | "explain" | "whole";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  groups: { picture: "groups" },
  "api-version": { picture: "names" },
  versions: { picture: "versions" },
  address: { picture: "address" },
  verbs: { picture: "verbs" },
  explain: { picture: "explain" },
  recap: { picture: "whole" },
} satisfies Record<string, GroupsState>;

type Picture = GroupsState["picture"];
/** The facts: what the picture of the groups holds (a cluster has more of both). */
export const facts = (_: GroupsState) => [
  { id: "groups", value: 3 },
  { id: "kinds", value: 6 },
];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PLOT = { w: 3.3, d: 3.3, h: 0 };
const CUBE = { w: 1.25, d: 1.25, h: 0.55 };
/** The groups, left to right, each with two of its kinds. */
const GROUPS = [
  { id: "core", at: seen(-6.9, 0, PLOT), kinds: [["pod", "pod"], ["network", "svc"]] },
  { id: "apps", at: seen(0, 0, PLOT), kinds: [["controller", "deploy"], ["controller", "sts"]] },
  { id: "batch", at: seen(6.9, 0, PLOT), kinds: [["controller", "job"], ["controller", "cronjob"]] },
] as const;
const kindAt = (g: Box, i: number): Box => ({ x: g.x + (i ? 1.75 : 0.3), y: g.y + (i ? 0.3 : 1.75), z: 0, ...CUBE });

const HPA = seen(0, -3, { w: 2.2, d: 2.2, h: 0.7 });
const VERSIONS = [seen(-4.4, 3.4, { w: note(1.8).w, d: note(1.8).d, h: 0.1 }), seen(4.4, 3.4, { w: note(1.8).w, d: note(1.8).d, h: 0.1 })] as const;
const KUBECTL = seen(-6, 0, { w: 1.7, d: 1.7, h: 0.8 });
const API = seen(1.6, 0, { w: 2.9, d: 2.7, h: 1.1 });
const CARD = seen(1.6, 0, { w: 1.7, d: 1.7, h: 0.3 }, API.h);
const PAGE = note(2.2);
const PAGE_AT = seen(-2.6, 5.4, { w: PAGE.w, d: PAGE.d, h: 0.1 });

/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const { x, y } = seen(across, down, { w: 0, d: 0, h: 0 });
  return [x, y, 0];
};

const LABEL_KEYS = [
  "core", "apps", "batch", "kCore1", "kCore2", "kApps1", "kApps2", "kBatch1", "kBatch2", "vCore", "vApps", "vBatch", "scaler", "v1", "v2", "same",
  "kubectl", "api", "deploy", "path1", "path2", "get", "getHttp", "field", "means",
] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  const kinds: Record<string, [LabelKey, LabelKey, LabelKey]> = { core: ["kCore1", "kCore2", "vCore"], apps: ["kApps1", "kApps2", "vApps"], batch: ["kBatch1", "kBatch2", "vBatch"] };
  for (const { id, at, kinds: has } of GROUPS) {
    const [one, two, version] = kinds[id]!;
    actors.set(`group-${id}`, region(root, { at, size: at, line: "dotted" }));
    has.forEach(([kind, icon], i) => actors.set(`${id}-${i}`, resource(root, { kind, at: kindAt(at, i), size: CUBE, icon })));
    const anchor: Pt3 = [at.x + at.w * 0.5, at.y + at.d, 0];
    const offset: Offset = [id === "core" ? -16 : id === "batch" ? 16 : 0, 70];
    actors.set(`kinds-${id}`, caption(root, { title: label(id), sub: [label(one), label(two)], anchor, offset }));
    actors.set(`names-${id}`, caption(root, { title: label(id), sub: [label(version)], anchor, offset }));
  }

  // One object, read in two versions.
  actors.set("scaler", resource(root, { kind: "controller", at: HPA, size: HPA, icon: "hpa", sticker: { title: label("scaler"), sub: [label("same")], anchor: rightOf(HPA), offset: [40, -60] } }));
  VERSIONS.forEach((at, i) => {
    const s = note(1.8);
    actors.set(`read-${i}`, link(root, point(i ? 1.3 : -1.3, -0.6), point(i ? 3.4 : -3.4, 1.5), { style: "call", cls: "link" }));
    actors.set(`version-${i}`, solid(root, { kind: "chip", cls: "chip", at, h: 0.1, shape: s, marks: s.marks, sticker: { title: label(i ? "v2" : "v1"), anchor: [at.x + at.w * 0.5, at.y + at.d, 0.1], offset: [i ? 16 : -16, 56] } }));
  });

  // An address on the API server, and what is done with it.
  actors.set("call", link(root, point(-4, 0), point(-1.5, 0), { style: "call", cls: "link" }));
  actors.set("kubectl", app(root, { at: KUBECTL, size: KUBECTL }));
  actors.set("name-kubectl", caption(root, { title: label("kubectl"), anchor: leftOf(KUBECTL), offset: [-10, 84] }));
  actors.set("says-get", caption(root, { title: label("get"), sub: [label("getHttp")], anchor: point(-2.8, 0), offset: [-10, -84] }));
  const api = resource(root, { kind: "control-plane", at: API, size: API, sticker: { title: label("api"), offset: [30, 74], anchor: [API.x + API.w, API.y + API.d * 0.4, 0.3] } });
  door(api, { at: API, d: API.d, x: API.w * 0.33, w: API.w * 0.36, h: API.h * 0.66 });
  actors.set("api", api);
  actors.set("card", resource(root, { kind: "controller", cls: "controller card", at: CARD, size: CARD, icon: "deploy" }));
  const top: Pt3 = [CARD.x + 0.1, CARD.y + 0.1, CARD.z + CARD.h];
  actors.set("name-card", caption(root, { title: label("deploy"), anchor: top, offset: [40, -84] }));
  actors.set("path", caption(root, { title: label("deploy"), sub: [label("path1"), label("path2")], anchor: top, offset: [0, -84] }));
  actors.set("page", solid(root, { kind: "chip", cls: "chip", at: PAGE_AT, h: 0.1, shape: PAGE, marks: PAGE.marks, sticker: { title: label("field"), sub: [label("means")], anchor: [PAGE_AT.x + PAGE_AT.w * 0.4, PAGE_AT.y + PAGE_AT.d, 0.1], offset: [-40, 44] } }));
  actors.set("answer", link(root, point(0, 2.3), point(-1.2, 3.7), { style: "call", cls: "link" }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ALL = GROUPS.flatMap((g) => [`group-${g.id}`, `${g.id}-0`, `${g.id}-1`]);
const SERVER = ["kubectl", "name-kubectl", "call", "api", "card"];
const HOLDS: Record<Picture, readonly string[]> = {
  groups: [...ALL, "kinds-core", "kinds-apps", "kinds-batch"],
  names: [...ALL, "names-core", "names-apps", "names-batch"],
  versions: ["scaler", "read-0", "read-1", "version-0", "version-1"],
  address: [...SERVER, "path"],
  verbs: [...SERVER, "says-get", "name-card"],
  explain: [...SERVER, "page", "answer", "name-card"],
  whole: [...ALL, "names-core", "names-apps", "names-batch"],
};
const LIGHTS: Record<Picture, readonly string[]> = { groups: ["apps-0"], names: ["apps-0", "core-1"], versions: ["scaler"], address: ["card"], verbs: ["kubectl"], explain: ["page"], whole: [] };
const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: GroupsState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture].includes(id) }]));
}

function render(actors: Map<string, SVGGElement>, s: GroupsState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<GroupsState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<GroupsState>({ view }) };
