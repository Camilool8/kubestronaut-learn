import { app, caption, card, floor, laptop, link, lit, resource, stamp } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 15.5 scene: the chart of 15.2, now with a line across it. Above the line, a message goes to the person on call.
 * Then the month as a long bar, with a small part that may go wrong, and four numbers about the team.
 */
export interface AlertState {
  picture: "rule" | "noise" | "wait" | "symptoms" | "goal" | "spent" | "team";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  rule: { picture: "rule" },
  noise: { picture: "noise" },
  wait: { picture: "wait" },
  symptoms: { picture: "symptoms" },
  goal: { picture: "goal" },
  budget: { picture: "spent" },
  team: { picture: "team" },
  recap: { picture: "wait" },
} satisfies Record<string, AlertState>;

type Picture = AlertState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  rule: ["chart-high", "line", "sends", "laptop", "name-line", "name-you"],
  noise: ["chart-blips", "line", "sends", "laptop", "name-five"],
  wait: ["chart-high", "line", "to-am", "am", "from-am", "laptop", "name-ten", "name-am"],
  symptoms: ["chart-high", "line", "sends", "laptop", "cpu", "name-err", "name-cpu"],
  goal: ["month", "budget", "name-goal", "name-bud"],
  spent: ["month", "no-budget", "stamp-stop", "name-spent"],
  team: ["k-1", "k-2", "k-3", "k-4", "name-k1", "name-k2", "name-k3", "name-k4"],
};
const LIGHTS: Record<Picture, string> = { rule: "chart-high", noise: "laptop", wait: "am", symptoms: "chart-high", goal: "budget", spent: "no-budget", team: "k-1" };

/** Nothing here is worth counting. */
export const facts = () => [];

/* ---------------------------------------------------------------- layout (grid tiles) */

const STEP = 1.3;
const LINE = 0.75;
const LAPTOP = seen(6.3, 0, { w: 2, d: 2, h: 0.2 });
const MANAGER = seen(1.9, 0, { w: 1.4, d: 1.4, h: 0.7 });
const CPU = seen(6.3, 3.4, { w: 1, d: 1, h: 0.1 });
/** Thirty days as one long bar, and the part of it that may go wrong. */
const MONTH: Box = { ...seen(-0.8, 0, { w: 7, d: 1.2, h: 0.4 }), w: 6, d: 1.2 };
const BUDGET: Box = { ...MONTH, x: MONTH.x + 6.15, w: 0.85 };
const NUMBERS = [seen(-5.1, 0, { w: 1.5, d: 1.5, h: 0.5 }), seen(-1.7, 0, { w: 1.5, d: 1.5, h: 0.9 }), seen(1.7, 0, { w: 1.5, d: 1.5, h: 0.3 }), seen(5.1, 0, { w: 1.5, d: 1.5, h: 0.6 })];

/** A point as it looks: `across` and `down` from the centre, on the floor or `z` above it. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["line", "you", "youSub", "five", "fiveSub", "am", "amSub", "ten", "tenSub", "err", "errSub", "cpu", "cpuSub", "goal", "goalSub", "bud", "budSub", "spent", "spentSub", "stop", "k1", "k1Sub", "k2", "k2Sub", "k3", "k3Sub", "k4", "k4Sub"] as const;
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
  const seal = (id: string, text: LabelKey, at: Pt3) => actors.set(id, stamp(root, { at, text: label(text) }));
  /** A chart: one white bar for each number, the newest on the right. */
  const chart = (id: string, across: number, down: number, heights: readonly number[]) => {
    const bar = (el: SVGGElement, h: number, i: number) => {
      const b = seen(across + i * STEP, down, { w: 0.7, d: 0.7, h });
      return resource(el, { kind: "chip", at: b, size: b });
    };
    const newest = bar(root, heights.at(-1)!, heights.length - 1);
    heights.slice(0, -1).forEach((h, i) => bar(newest, h, i));
    actors.set(id, newest);
  };
  chart("chart-high", -7, 0, [0.35, 0.4, 1.3, 1.5, 1.4]);
  chart("chart-blips", -7, 0, [0.35, 1.2, 0.3, 1.1, 0.4]);
  // The line across the chart, in front of the bars.
  actors.set("line", link(root, point(-7.8, 0.5, LINE), point(-0.9, 0.5, LINE), { style: "selector", cls: "link" }));
  const mid: Pt3 = point(-7 + STEP * 2, 0.7);
  text("name-line", "line", [], point(-7.6, 0.5, LINE), [10, -70]);
  text("name-err", "err", ["errSub"], point(-7 + STEP * 3, 0, 1.6), [0, -50]);
  text("name-ten", "ten", ["tenSub"], mid, [-20, 60]);

  // Who gets the message.
  actors.set("laptop", laptop(root, { at: LAPTOP, size: LAPTOP }));
  call("sends", point(-0.3, 0.2), point(4.4, 0.2));
  const foot: Pt3 = [LAPTOP.x + LAPTOP.w - 0.1, LAPTOP.y + LAPTOP.d - 0.1, 0];
  text("name-you", "you", ["youSub"], foot, [-10, 50]);
  text("name-five", "five", ["fiveSub"], foot, [-10, 50]);
  actors.set("am", app(root, { at: MANAGER, size: MANAGER }));
  call("to-am", point(-0.9, 0.2), point(0.4, 0.2));
  call("from-am", point(3.3, 0.2), point(4.4, 0.2));
  text("name-am", "am", ["amSub"], above(MANAGER), [0, -60]);
  actors.set("cpu", card(root, { sign: "cpu", at: CPU }));
  text("name-cpu", "cpu", ["cpuSub"], below(CPU), [-60, 40]);

  // The month, and its budget.
  actors.set("month", resource(root, { kind: "layer", at: MONTH, size: MONTH }));
  actors.set("budget", resource(root, { kind: "chip", at: BUDGET, size: BUDGET }));
  gone("no-budget", BUDGET);
  text("name-goal", "goal", ["goalSub"], [MONTH.x + 1.5, MONTH.y, 0.4], [30, -50]);
  text("name-bud", "bud", ["budSub"], [BUDGET.x + 0.6, BUDGET.y, 0.4], [40, -40]);
  text("name-spent", "spent", ["spentSub"], [BUDGET.x + 0.6, BUDGET.y, 0.4], [40, -40]);
  seal("stamp-stop", "stop", point(-3.4, 2.6));

  // Four numbers about the team.
  NUMBERS.forEach((b, i) => actors.set(`k-${i + 1}`, resource(root, { kind: "chip", at: b, size: b })));
  text("name-k1", "k1", ["k1Sub"], above(NUMBERS[0]!), [-10, -50]);
  text("name-k2", "k2", ["k2Sub"], below(NUMBERS[1]!), [-40, 50]);
  text("name-k3", "k3", ["k3Sub"], above(NUMBERS[2]!), [0, -50]);
  text("name-k4", "k4", ["k4Sub"], below(NUMBERS[3]!), [-10, 50]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: AlertState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: AlertState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
  }
}

export const scene: SceneScript<AlertState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<AlertState>({ view }) };
