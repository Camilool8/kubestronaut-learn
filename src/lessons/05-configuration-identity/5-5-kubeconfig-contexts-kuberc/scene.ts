import { caption, chip, chipSize, door, floor, laptop, link, lit, region, resource, solid } from "../../../engine/builders";
import { frontOf, seen, type Box, type Offset } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 5.5 scene: your laptop, its kubeconfig file, and two clusters, each drawn as its API server, the part that
 * kubectl talks to. A context picks the cluster; then what the file is worth to somebody else, and the second file, kuberc.
 */
export interface ConfigFileState {
  picture: "file" | "context" | "dev" | "prod" | "stolen" | "kuberc";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  file: { picture: "file" },
  context: { picture: "context" },
  current: { picture: "dev" },
  switch: { picture: "prod" },
  careful: { picture: "stolen" },
  kuberc: { picture: "kuberc" },
  recap: { picture: "dev" },
} satisfies Record<string, ConfigFileState>;

type Picture = ConfigFileState["picture"];

const CLUSTERS = ["dev", "prod", "name-dev", "name-prod"];
const HOLDS: Record<Picture, readonly string[]> = {
  file: ["laptop", "name-laptop", "sheet", "name-sheet", "one", "calls-one"],
  context: ["group", "where", "who", "space"],
  dev: ["laptop", "on-dev", ...CLUSTERS, "calls-dev"],
  prod: ["laptop", "on-prod", ...CLUSTERS, "calls-prod"],
  stolen: ["copy", "key", "thief", "takes", "one", "calls-copy"],
  kuberc: ["laptop", "name-laptop", "file-config", "file-kuberc"],
};
const LIGHTS: Record<Picture, string> = { file: "sheet", context: "group", dev: "dev", prod: "prod", stolen: "copy", kuberc: "file-kuberc" };

/** The fact: the clusters in the picture. */
const COUNT: Record<Picture, number> = { file: 1, context: 1, dev: 2, prod: 2, stolen: 1, kuberc: 0 };
export const facts = (s: ConfigFileState) => [{ id: "clusters", value: COUNT[s.picture] }];

/** Line 25 of the file: the context in use. */
export const codeLines = (s: ConfigFileState): Record<number, string> => (s.picture === "prod" ? { 25: "current-context: prod" } : {});

/* ---------------------------------------------------------------- layout (grid tiles) */

const LAPTOP = seen(-5.4, 0, { w: 2.6, d: 2, h: 0.18 });
const BLOCK = { w: 2.2, d: 2, h: 1.1 };
const ONE = seen(5.4, 0, BLOCK);
const DEV = seen(5.2, -4.2, BLOCK);
const PROD = seen(5.2, 4.2, BLOCK);
const PAPER = note(1.8);
const PAPER_BOX = { w: PAPER.w, d: PAPER.d, h: 0.1 };
const PERSON = chipSize("identity");
const KEY = chipSize("token");

/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, 0];
};

const LABEL_KEYS = ["laptop", "sheet", "sheetSub", "cluster", "group", "where", "whereSub", "who", "whoSub", "space", "spaceSub", "atDev", "atProd", "dev", "prod", "copy", "copySub", "thief", "config", "configSub", "kuberc", "kubercSub"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });
  /** A cluster, seen as its API server. */
  const cluster = (b: Box, sticker?: { title: string; sub?: string[]; anchor: Pt3; offset: Offset }) => {
    const g = resource(root, { kind: "control-plane", at: b, size: b, icon: { id: "api", at: { x: 1.1, y: 1 }, size: 1.1 }, ...(sticker ? { sticker } : {}) });
    door(g, { at: b, d: b.d, x: b.w * 0.33, w: b.w * 0.32, h: b.h * 0.66 });
    return g;
  };
  const sheet = (b: Box, title: LabelKey, sub: LabelKey, anchor: Pt3, offset: Offset) =>
    solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks, sticker: { title: label(title), sub: [label(sub)], anchor, offset } });

  // Your laptop and its file.
  actors.set("laptop", laptop(root, { at: LAPTOP, size: LAPTOP }));
  const mine = { anchor: [LAPTOP.x + 0.4, LAPTOP.y + 0.1, LAPTOP.h + 0.9] as Pt3, offset: [-10, -60] as Offset };
  actors.set("name-laptop", caption(root, { title: label("laptop"), ...mine }));
  actors.set("on-dev", caption(root, { title: label("laptop"), sub: [label("atDev")], ...mine }));
  actors.set("on-prod", caption(root, { title: label("laptop"), sub: [label("atProd")], ...mine }));
  const paper = seen(-5.4, 5.4, PAPER_BOX);
  actors.set("sheet", solid(root, { kind: "chip", cls: "chip", at: paper, h: paper.h, shape: PAPER, marks: PAPER.marks }));
  actors.set("name-sheet", caption(root, { title: label("sheet"), sub: [label("sheetSub")], anchor: frontOf(paper), offset: [40, 40] }));

  // One cluster, then two.
  actors.set("calls-one", link(root, point(-2.3, 0), point(2.8, 0), { style: "call", cls: "link" }));
  actors.set("one", cluster(ONE, { title: label("cluster"), anchor: [ONE.x + 0.15, ONE.y + 0.15, ONE.h], offset: [20, -56] }));
  actors.set("calls-dev", link(root, point(-2.4, -0.6), point(2.6, -3.7), { style: "call", cls: "link" }));
  actors.set("calls-prod", link(root, point(-2.4, 0.6), point(2.6, 3.9), { style: "call", cls: "link" }));
  actors.set("dev", cluster(DEV));
  actors.set("prod", cluster(PROD));
  actors.set("name-dev", caption(root, { title: label("dev"), anchor: [DEV.x + 0.15, DEV.y + 0.15, DEV.h], offset: [20, -46] }));
  actors.set("name-prod", caption(root, { title: label("prod"), anchor: [PROD.x + PROD.w * 0.8, PROD.y + PROD.d, 0.2], offset: [16, 50] }));

  // A context: three things under one name. The plot runs across the screen, so its three things stand in a row.
  const ring = seen(0, 0.4, { w: 6.6, d: 6.6, h: 0 });
  actors.set("group", region(root, { at: ring, size: ring, line: "dashed", sticker: { title: label("group"), anchor: [ring.x + 0.1, ring.y + 0.1, 0], offset: [40, -30] } }));
  const where = seen(0, -2.2, BLOCK);
  actors.set("where", cluster(where, { title: label("where"), sub: [label("whereSub")], anchor: [where.x + 0.1, where.y + where.d - 0.1, where.h], offset: [-60, -40] }));
  const who = seen(-2.7, 1.8, PERSON);
  actors.set("who", chip(root, { look: "identity", at: who, sticker: { title: label("who"), sub: [label("whoSub")], anchor: [who.x + 0.1, who.y + who.d - 0.1, who.h], offset: [-30, 70] } }));
  const plot = seen(2.6, 2.2, { w: 1.9, d: 1.9, h: 0 });
  actors.set("space", region(root, { at: plot, size: plot, fill: true, icon: { id: "ns", size: 0.9 }, sticker: { title: label("space"), sub: [label("spaceSub")], anchor: [plot.x + plot.w - 0.1, plot.y + 0.9, 0], offset: [30, 64] } }));

  // Somebody else has a copy of the file.
  const copy = seen(-5.4, -2.8, PAPER_BOX);
  actors.set("copy", sheet(copy, "copy", "copySub", [copy.x + 0.3, copy.y + 0.3, copy.h], [-10, -56]));
  const key = seen(-2.6, -2.8, KEY);
  actors.set("key", chip(root, { look: "token", at: key }));
  const thief = seen(-5.4, 4.4, PERSON);
  actors.set("takes", link(root, point(-5.4, -0.7), point(-5.4, 2.8), { style: "call", cls: "link" }));
  actors.set("thief", chip(root, { look: "identity", at: thief, sticker: { title: label("thief"), anchor: [thief.x + 0.1, thief.y + thief.d - 0.1, thief.h], offset: [-10, 50] } }));
  actors.set("calls-copy", link(root, point(-3.6, 3.8), point(2.9, 0.8), { style: "call", cls: "link" }));

  // The two files: one for the clusters, one for your habits.
  const first = seen(2.6, -3.4, PAPER_BOX);
  const second = seen(2.6, 3.4, PAPER_BOX);
  actors.set("file-config", sheet(first, "config", "configSub", [first.x + first.w - 0.2, first.y + 0.3, first.h], [30, -40]));
  actors.set("file-kuberc", sheet(second, "kuberc", "kubercSub", [second.x + second.w - 0.2, second.y + 0.3, second.h], [30, 60]));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: ConfigFileState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: ConfigFileState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<ConfigFileState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<ConfigFileState>({ view }) };
