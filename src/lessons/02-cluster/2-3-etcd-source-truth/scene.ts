import { caption, door, floor, link, lit, resource, solid, stamp } from "../../../engine/builders";
import { leftOf, seen, type Box, type Offset } from "../../../engine/layout";
import { DIM_OPACITY } from "../../../engine/motion";
import { disc } from "../../../engine/outlines";
import { place, setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 2.3 scene: lesson 2.1's API server and etcd. etcd becomes three members, a write goes round them, and members go
 * down one at a time; then three members beside four.
 */
export interface StoreState {
  picture: "one" | "three" | "write" | "one-down" | "two-down" | "sizes";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  store: { picture: "one" },
  three: { picture: "three" },
  write: { picture: "write" },
  "lose-one": { picture: "one-down" },
  "lose-two": { picture: "two-down" },
  odd: { picture: "sizes" },
  recap: { picture: "write" },
} satisfies Record<string, StoreState>;

type Picture = StoreState["picture"];
const SPARE: Record<Picture, number> = { one: 0, three: 1, write: 1, "one-down": 0, "two-down": 0, sizes: 1 };
/** The fact: how many more members can fail before changes stop. */
export const facts = (s: StoreState) => [{ id: "spare", value: SPARE[s.picture] }];

/* ---------------------------------------------------------------- layout (grid tiles) */

const API = seen(-5.2, 0, { w: 2.1, d: 1.9, h: 1.5 });
const CYL = { w: 1.6, d: 1.6, h: 1 };
const MEMBERS = [seen(0.4, 0, CYL), seen(5, -2.8, CYL), seen(5, 2.8, CYL)] as const;
const SMALL = { w: 1.3, d: 1.3, h: 0.8 };
const GROUPS = [
  [seen(-5.6, -1.2, SMALL), seen(-3, -1.2, SMALL), seen(-4.3, 1.4, SMALL)],
  [seen(3, -1.2, SMALL), seen(5.6, -1.2, SMALL), seen(3, 1.4, SMALL), seen(5.6, 1.4, SMALL)],
] as const;

/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const { x, y } = seen(across, down, { w: 0, d: 0, h: 0 });
  return [x, y, 0];
};

const LABEL_KEYS = ["api", "etcd", "leader", "follower", "down", "stored", "refused", "three", "four", "canLose"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });
  const etcd = (id: string, b: Box) =>
    actors.set(id, solid(root, { kind: "control-plane", cls: "etcd", at: b, h: b.h, shape: { ring: disc(b.w), w: b.w, d: b.d }, bands: [b.h * 0.34, b.h * 0.68], icon: "etcd", iconFrac: 0.6 }));

  const api = resource(root, { kind: "control-plane", at: API, size: API, icon: "api", sticker: { title: label("api"), offset: [-30, -56], anchor: leftOf(API) } });
  door(api, { at: API, d: API.d, x: API.w * 0.33, w: API.w * 0.36, h: API.h * 0.66 });
  actors.set("api", api);
  actors.set("asks", link(root, point(-3, 0), point(-1.5, 0), { style: "call", cls: "link" }));

  const [m0, m1, m2] = MEMBERS;
  actors.set("copies-1", link(root, point(2.1, -0.9), point(3.4, -1.8), { style: "call", cls: "link" }));
  actors.set("copies-2", link(root, point(2.1, 0.9), point(3.4, 1.8), { style: "call", cls: "link" }));
  etcd("member-1", m1);
  etcd("member-0", m0);
  etcd("member-2", m2);
  const names: [string, LabelKey, LabelKey | null, Box, Offset][] = [
    ["name-0", "etcd", null, m0, [-10, -70]],
    ["leads", "etcd", "leader", m0, [-10, -70]],
    ["follows-1", "etcd", "follower", m1, [30, -40]],
    ["follows-2", "etcd", "follower", m2, [30, 60]],
    ["down-1", "etcd", "down", m1, [30, -40]],
    ["down-2", "etcd", "down", m2, [30, 60]],
  ];
  for (const [id, title, sub, b, offset] of names) {
    // A cylinder has no corner: the point of its top edge that is furthest right, as seen.
    const r = (b.w / 2) * Math.SQRT1_2;
    const anchor: Pt3 = b === m0 ? [b.x + 0.25, b.y + 0.25, b.h] : [b.x + b.w / 2 + r, b.y + b.d / 2 - r, b.h];
    actors.set(id, caption(root, { title: label(title), ...(sub ? { sub: [label(sub)] } : {}), anchor, offset }));
  }
  const under: Pt3 = [...(point(0.4, 3.2).slice(0, 2) as [number, number]), 0];
  actors.set("stored", stamp(root, { at: under, text: label("stored") }));
  actors.set("refused", stamp(root, { at: under, text: label("refused") }));

  GROUPS.forEach((g, i) => {
    g.forEach((b, j) => etcd(`size-${i}-${j}`, b));
    const first = g[0];
    actors.set(`name-size-${i}`, caption(root, { title: label(i ? "four" : "three"), sub: [label("canLose")], anchor: [first.x + 0.2, first.y + 0.2, first.h], offset: [-10, -70] }));
  });
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ALL = ["api", "asks", "member-0", "member-1", "member-2"];
const HOLDS: Record<Picture, readonly string[]> = {
  one: ["api", "asks", "member-0", "name-0"],
  three: ["api", "asks", "member-0", "member-1", "member-2", "leads", "follows-1", "follows-2"],
  write: [...ALL, "leads", "follows-1", "follows-2", "copies-1", "copies-2", "stored"],
  "one-down": [...ALL, "leads", "follows-1", "down-2", "copies-1", "stored"],
  "two-down": [...ALL, "name-0", "down-1", "down-2", "refused"],
  sizes: [...GROUPS.flatMap((g, i) => g.map((_, j) => `size-${i}-${j}`)), "name-size-0", "name-size-1"],
};
const LIGHTS: Record<Picture, readonly string[]> = {
  one: ["member-0"],
  three: ["member-0"],
  write: ["member-0", "member-1"],
  "one-down": ["member-0", "member-1"],
  "two-down": [],
  sizes: [],
};
/** Members that are down: dimmed, still in their place. */
const DOWN: Partial<Record<Picture, readonly string[]>> = { "one-down": ["member-2"], "two-down": ["member-1", "member-2"], sizes: ["size-0-2", "size-1-3"] };
const ACTORS = [...new Set(Object.values(HOLDS).flat())];
/** A follower comes out of the first member, whose copy it gets. */
const HOME = { x: 0, y: 0, z: 0 };
const from = (i: 1 | 2) => ({ x: MEMBERS[0].x - MEMBERS[i].x, y: MEMBERS[0].y - MEMBERS[i].y, z: 0 });

function view(s: StoreState): Record<string, ActorView> {
  const p = s.picture;
  const o = (id: string) => (!HOLDS[p].includes(id) ? 0 : DOWN[p]?.includes(id) ? DIM_OPACITY : 1);
  return Object.fromEntries(
    ACTORS.map((id) => [
      id,
      {
        o: o(id),
        lit: LIGHTS[p].includes(id),
        ...(id === "member-1" || id === "member-2" ? { at: p === "one" ? from(id === "member-1" ? 1 : 2) : HOME } : {}),
      },
    ]),
  );
}

function render(actors: Map<string, SVGGElement>, s: StoreState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    if (a.at) place(el, a.at);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<StoreState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<StoreState>({ view }) };
