import { app, caption, chip, chipSize, door, floor, glyph, link, lit, region, resource, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { loopGlyph, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 20.1 scene: a model that only writes text, far from the cluster. Then a program with a loop, one plug for all, a server
 * that offers tools, and at the end the key that opens the door.
 */
export interface AgentState {
  picture: "text" | "loop" | "plug" | "roles" | "offers" | "where" | "key";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  text: { picture: "text" },
  loop: { picture: "loop" },
  plug: { picture: "plug" },
  roles: { picture: "roles" },
  offers: { picture: "offers" },
  where: { picture: "where" },
  key: { picture: "key" },
  recap: { picture: "key" },
} satisfies Record<string, AgentState>;

type Picture = AgentState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  text: ["q", "in", "model-1", "out", "ans", "api-1", "name-q", "name-model", "name-ans", "name-api"],
  loop: ["model-2", "agent", "asks", "gives", "does", "api-2", "name-model-2", "name-agent", "name-api-2"],
  plug: ["apps", "mcp", "tools", "l-1", "l-2", "l-3", "r-1", "r-2", "r-3", "name-apps", "name-mcp", "name-tools"],
  roles: ["agent-2", "srv", "api-2", "h-1", "h-2", "name-host", "name-srv", "name-api-2"],
  offers: ["srv-2", "t-1", "t-2", "t-3", "o-1", "o-2", "o-3", "name-srv-2", "name-list", "name-logs", "name-dele"],
  where: ["mach", "far", "agent-3", "srv-3", "srv-4", "over", "name-mach", "name-far"],
  key: ["srv-5", "key-1", "api-2", "k-1", "k-2", "name-srv-5", "name-key", "name-api-2"],
};
const LIGHTS: Record<Picture, string> = { text: "model-1", loop: "agent", plug: "mcp", roles: "srv", offers: "t-3", where: "srv-3", key: "key-1" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const PAPER = note(1.5);
const at = (across: number, down: number, z = 0): Box => seen(across, down, { w: PAPER.w, d: PAPER.d, h: 0.1 }, z);
const APP = { w: 1.5, d: 1.5, h: 0.9 };
const API = { w: 1.7, d: 1.7, h: 1.1 };
const KEY = chipSize("token");
const SMALL = { w: 1.2, d: 1.2, h: 0.6 };
const MIDDLE = seen(0, 0, APP);
const DOWNS = [-3.6, 0, 3.6] as const;
const ROW = [-4.6, 0, 4.6] as const;
const MACHINE = seen(-3, 0, { w: 5, d: 5, h: 0 });
const FAR = seen(4.6, 0, { w: 2.8, d: 2.8, h: 0 });

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["q", "model", "modelSub", "ans", "api", "apiSub", "asks", "agent", "agentSub", "apps", "mcp", "mcpSub", "tools", "host", "hostSub", "srv", "list", "logs", "dele", "mach", "far", "farSub", "key", "keySub"] as const;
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
  const paper = (id: string, b: Box) => actors.set(id, solid(root, { kind: "chip", cls: "chip", at: b, h: b.h, shape: PAPER, marks: PAPER.marks }));
  const stone = (id: string, b: Box) => actors.set(id, resource(root, { kind: "chip", at: b, size: b }));
  const tool = (id: string, b: Box) => actors.set(id, app(root, { at: b, size: b }));
  const server = (id: string, b: Box) => {
    const g = resource(root, { kind: "control-plane", at: b, size: b, icon: "api" });
    door(g, { at: b, d: b.d, x: 0.35, w: b.w * 0.3, h: b.h * 0.6 });
    actors.set(id, g);
  };
  /** The files of a model: three sheets in a pile. */
  const pile = (id: string, b: Box, sheet: ReturnType<typeof note>) => {
    const first = solid(root, { kind: "chip", cls: "chip", at: b, h: 0.12, shape: sheet, marks: [] });
    [1, 2].forEach((i) => solid(first, { kind: "chip", cls: "chip", at: { x: b.x, y: b.y, z: b.z + i * 0.22 }, h: 0.12, shape: sheet, marks: i === 2 ? sheet.marks : [] }));
    actors.set(id, first);
  };
  /** Several sheets as one object. */
  const sheets = (id: string, all: readonly Box[]) => {
    const one = (parent: SVGGElement, at: Box) => solid(parent, { kind: "chip", cls: "chip", at, h: 0.1, shape: PAPER, marks: PAPER.marks });
    const first = one(root, all[0]!);
    all.slice(1).forEach((b) => one(first, b));
    actors.set(id, first);
  };
  /** An agent: a program with a loop in it. */
  const agent = (id: string, b: Box) => {
    const g = resource(root, { kind: "app", at: b, size: b });
    glyph(g, loopGlyph(b.w * 0.62), { x: b.x + b.w * 0.19, y: b.y + b.d * 0.19, z: b.h });
    actors.set(id, g);
  };
  const key = (id: string, b: Box) => actors.set(id, chip(root, { look: "token", at: b }));
  // Text goes in, and text comes out.
  paper("q", at(-6, 0));
  pile("model-1", at(-2.4, 0), PAPER);
  paper("ans", at(1.2, 0));
  server("api-1", seen(5.4, 0, API));
  call("in", point(-4.8, 0), point(-3.8, 0));
  call("out", point(-1, 0), point(0, 0));
  text("name-q", "q", [], below(at(-6, 0)), [10, 60]);
  text("name-model", "model", ["modelSub"], above(at(-2.4, 0, 0.5)), [-10, -60]);
  text("name-ans", "ans", [], below(at(1.2, 0)), [10, 60]);
  text("name-api", "api", ["apiSub"], above(seen(5.4, 0, API)), [10, -50]);

  // A program between the model and the cluster.
  pile("model-2", at(-4.8, 0), PAPER);
  agent("agent", MIDDLE);
  server("api-2", seen(4.8, 0, API));
  call("asks", point(-3.4, -0.5), point(-1.5, -0.5));
  call("gives", point(-1.5, 0.5), point(-3.4, 0.5));
  call("does", point(1.5, 0), point(3.2, 0));
  text("name-model-2", "model", ["asks"], above(at(-4.8, 0, 0.5)), [-10, -60]);
  text("name-agent", "agent", ["agentSub"], below(MIDDLE), [10, 60]);
  text("name-api-2", "api", [], above(seen(4.8, 0, API)), [10, -50]);

  // One plug for all.
  const APPS = DOWNS.map((down) => seen(-4.8, down, SMALL));
  const first = resource(root, { kind: "app", at: APPS[0]!, size: APPS[0]! });
  APPS.slice(1).forEach((b) => resource(first, { kind: "app", at: b, size: b }));
  actors.set("apps", first);
  stone("mcp", seen(0, 0, { w: 1.6, d: 1.6, h: 0.5 }));
  sheets("tools", DOWNS.map((down) => at(4.8, down)));
  DOWNS.forEach((down, i) => {
    call(`l-${i + 1}`, point(-3.4, down * 0.85), point(-1.6, down * 0.25));
    call(`r-${i + 1}`, point(1.6, down * 0.25), point(3.4, down * 0.85));
  });
  text("name-apps", "apps", [], above(APPS[0]!), [-10, -40]);
  text("name-mcp", "mcp", ["mcpSub"], below(seen(0, 0, { w: 1.6, d: 1.6, h: 0.5 })), [-20, 80]);
  text("name-tools", "tools", [], above(at(4.8, DOWNS[0])), [10, -40]);

  // Host, server, cluster.
  agent("agent-2", seen(-4.8, 0, APP));
  tool("srv", MIDDLE);
  call("h-1", point(-3.3, 0), point(-1.5, 0));
  call("h-2", point(1.5, 0), point(3.2, 0));
  text("name-host", "host", ["hostSub"], above(seen(-4.8, 0, APP)), [-10, -60]);
  text("name-srv", "srv", [], below(MIDDLE), [-20, 60]);

  // What the server offers.
  tool("srv-2", seen(0, -2.6, APP));
  ROW.forEach((x, i) => {
    paper(`t-${i + 1}`, at(x, 2.2));
    call(`o-${i + 1}`, point(x * 0.3, -1.2), point(x * 0.75, 1));
  });
  text("name-srv-2", "srv", [], above(seen(0, -2.6, APP)), [10, -40]);
  text("name-list", "list", [], below(at(-4.6, 2.2)), [-10, 40]);
  text("name-logs", "logs", [], below(at(0, 2.2)), [-20, 40]);
  text("name-dele", "dele", [], below(at(4.6, 2.2)), [-20, 40]);

  // On your machine, or somewhere else.
  actors.set("mach", region(root, { at: MACHINE, size: MACHINE, fill: true }));
  actors.set("far", region(root, { at: FAR, size: FAR, fill: true }));
  agent("agent-3", seen(-3, -2.1, APP));
  tool("srv-3", seen(-3, 2.1, APP));
  tool("srv-4", seen(4.6, 0, APP));
  call("over", point(-1.5, -1.9), point(3, -0.5));
  text("name-mach", "mach", [], above(seen(-3, -2.1, APP)), [-10, -40]);
  text("name-far", "far", ["farSub"], below(FAR), [-20, 50]);

  // The key.
  tool("srv-5", seen(-4.8, 0, APP));
  key("key-1", seen(0, 0, KEY));
  call("k-1", point(-3.3, 0), point(-1, 0));
  call("k-2", point(1, 0), point(3.2, 0));
  text("name-srv-5", "srv", [], above(seen(-4.8, 0, APP)), [-10, -60]);
  text("name-key", "key", ["keySub"], below(seen(0, 0, KEY)), [-20, 70]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: AgentState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: AgentState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<AgentState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<AgentState>({ view }) };
