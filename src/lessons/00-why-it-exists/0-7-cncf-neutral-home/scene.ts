import { caption, chip, chipSize, floor, layer, link, lit, region, solid } from "../../../engine/builders";
import { leftOf, rightOf, seen, type Box, type Offset } from "../../../engine/layout";
import { helm } from "../../../engine/outlines";
import { place, setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 0.7 scene: the project's badge from lesson 0.6 is Google's, then moves into the foundation's place, which was
 * empty at the end of 0.6. It stays there while the people who decide, and then the three maturity levels, come beside it.
 */
export interface HomeState {
  picture: "owned" | "given" | "deciders" | "levels";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  "one-owner": { picture: "owned" },
  foundation: { picture: "given" },
  "who-decides": { picture: "deciders" },
  maturity: { picture: "levels" },
  recap: { picture: "given" },
} satisfies Record<string, HomeState>;

/** The fact: how many organizations started the foundation. */
export const facts = (s: HomeState) => [{ id: "founders", value: s.picture === "owned" ? 0 : 22 }];

/* ---------------------------------------------------------------- layout (grid tiles) */

const WHEEL = helm(2.6);
const SIDE = 5.2;
/** Where the badge ends up: in the foundation, and on the top level. */
const PROJECT = seen(SIDE, 0.4, { w: WHEEL.w, d: WHEEL.d, h: 0.4 });
const HOME = seen(SIDE, 0.4, { w: 3.5, d: 3.5, h: 0 });
/** While it is Google's, the badge stands in the middle. */
const BEFORE = { x: -2.9, y: 2.9, z: 0 };
const WHO = chipSize("identity");
const who = (across: number, down: number): Box => seen(across, down, WHO);
const GOOGLE = who(-6.2, 0.4);
/** The other companies that join the foundation. */
const OTHERS = [who(-3.8, -1), who(-3.8, 1.8), who(-1.4, 0.4)];
const trio = (across: number): Box[] => [who(across - 0.9, 0.4), who(across + 0.9, -0.6), who(across + 0.9, 1.4)];
const BOARD = trio(-5.8);
const TOC = trio(-0.5);
const LEVEL = { w: 2.6, d: 2.6 };
const LEVELS = [
  ["sandbox", { ...seen(-SIDE, 0.4, { ...LEVEL, h: 0.3 }) }],
  ["incubating", { ...seen(0, 0.4, { ...LEVEL, h: 1 }) }],
  ["graduated", { ...seen(SIDE, 0.4, { ...LEVEL, h: 1.7 }) }],
] as const;
const TOP = { x: 0, y: 0, z: 1.7 };
/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const { x, y } = seen(across, down, { w: 0, d: 0, h: 0 });
  return [x, y, 0];
};

const LABEL_KEYS = ["google", "kubernetes", "foundation", "cncf", "others", "board", "money", "toc", "joins", "code", "sandbox", "trial", "incubating", "some", "graduated", "many"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  const front: Pt3 = [HOME.x + HOME.w * 0.9, HOME.y + HOME.d, 0];
  actors.set("empty", region(root, { at: HOME, size: HOME, fill: true, line: "dashed", sticker: { title: label("foundation"), offset: [30, 60], anchor: front } }));
  actors.set("home", region(root, { at: HOME, size: HOME, fill: true, sticker: { title: label("cncf"), offset: [30, 60], anchor: front } }));

  actors.set("google", chip(root, { look: "identity", at: GOOGLE, sticker: { title: label("google"), offset: [-20, 56], anchor: leftOf(GOOGLE) } }));
  actors.set("owns", link(root, point(-5, 0.4), point(-2.9, 0.4), { style: "owner", cls: "link" }));
  OTHERS.forEach((b, i) => actors.set(`other-${i}`, chip(root, { look: "identity", at: b })));
  actors.set("name-others", caption(root, { title: label("others"), anchor: rightOf(OTHERS[0]!), offset: [20, -56] }));

  const group = (id: string, boxes: Box[], title: LabelKey, sub: LabelKey, from: number, offset: Offset) => {
    boxes.forEach((b, i) => actors.set(`${id}-${i}`, chip(root, { look: "identity", at: b })));
    actors.set(`name-${id}`, caption(root, { title: label(title), sub: [label(sub)], anchor: rightOf(boxes[from]!), offset }));
  };
  group("board", BOARD, "board", "money", 1, [-20, -70]);
  group("toc", TOC, "toc", "joins", 2, [-30, 70]);

  const words = { sandbox: "trial", incubating: "some", graduated: "many" } as const;
  for (const [k, b] of LEVELS) {
    actors.set(k, layer(root, { at: b, size: b, sticker: { title: label(k), sub: [label(words[k])], offset: k === "sandbox" ? [-30, 56] : k === "graduated" ? [20, 56] : [-30, -64], anchor: k === "incubating" ? [b.x + 0.12, b.y + 0.12, b.h] : [b.x + b.w * 0.6, b.y + b.d, b.h * 0.3] } }));
  }

  actors.set("project", solid(root, { kind: "chip", cls: "project", at: PROJECT, h: PROJECT.h, shape: WHEEL, marks: WHEEL.marks }));
  const top = (dx: number, dz: number): Pt3 => [PROJECT.x + dx + PROJECT.w * 0.72, PROJECT.y - dx + PROJECT.d * 0.1, PROJECT.h + dz];
  actors.set("name-before", caption(root, { title: label("kubernetes"), anchor: top(BEFORE.x, 0), offset: [30, -66] }));
  actors.set("name-home", caption(root, { title: label("kubernetes"), anchor: top(0, 0), offset: [20, -66] }));
  actors.set("name-code", caption(root, { title: label("kubernetes"), sub: [label("code")], anchor: top(0, 0), offset: [20, -66] }));
  actors.set("name-top", caption(root, { title: label("kubernetes"), anchor: top(0, TOP.z), offset: [20, -56] }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const HOLDS: Record<HomeState["picture"], readonly string[]> = {
  owned: ["google", "owns", "project", "name-before", "empty"],
  given: ["google", "other-0", "other-1", "other-2", "name-others", "home", "project", "name-home"],
  deciders: ["board-0", "board-1", "board-2", "name-board", "toc-0", "toc-1", "toc-2", "name-toc", "project", "name-code"],
  levels: ["sandbox", "incubating", "graduated", "project", "name-top"],
};
const LIGHTS: Record<HomeState["picture"], readonly string[]> = { owned: ["google"], given: ["home"], deciders: [], levels: ["graduated"] };
const ACTORS = [...new Set(Object.values(HOLDS).flat())];
const HERE = { x: 0, y: 0, z: 0 };

function view(s: HomeState): Record<string, ActorView> {
  const p = s.picture;
  const at = p === "owned" ? BEFORE : p === "levels" ? TOP : HERE;
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[p].includes(id) ? 1 : 0, lit: LIGHTS[p].includes(id), ...(id === "project" ? { at } : {}) }]));
}

function render(actors: Map<string, SVGGElement>, s: HomeState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    if (a.at) place(el, a.at);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<HomeState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<HomeState>({ view }) };
